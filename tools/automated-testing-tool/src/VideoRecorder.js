const fs = require('fs-extra');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

class VideoRecorder {
  constructor(options = {}) {
    this.page = null;
    this.frames = [];
    this.isRecording = false;
    this.startTime = null;
    this.frameInterval = null;
    
    this.options = {
      enabled: options.enabled ?? true,
      format: options.format ?? 'webm',
      codec: options.codec ?? 'libvpx',
      fps: options.fps ?? 30,
      width: options.width ?? 1920,
      height: options.height ?? 1080,
      bitrate: options.bitrate ?? 2000000
    };
  }

  attachToPage(page) {
    this.page = page;
  }

  startRecording(label = 'recording') {
    if (!this.page || !this.options.enabled) {
      console.log('⚠️ 视频录制未启用或未附加页面');
      return;
    }

    if (this.isRecording) {
      console.log('⚠️ 已在录制中');
      return;
    }

    this.isRecording = true;
    this.startTime = Date.now();
    this.currentLabel = label;
    this.frames = [];

    console.log(`🎬 开始视频录制 (${this.options.fps} FPS, ${this.options.width}x${this.options.height})`);

    const frameInterval = 1000 / this.options.fps;
    this.frameInterval = setInterval(async () => {
      if (this.isRecording) {
        await this.captureFrame();
      }
    }, frameInterval);
  }

  async captureFrame() {
    if (!this.page || !this.isRecording) return;

    try {
      const screenshot = await this.page.screenshot({
        type: 'png',
        clip: {
          x: 0,
          y: 0,
          width: this.options.width,
          height: this.options.height
        }
      });

      this.frames.push({
        timestamp: Date.now() - this.startTime,
        data: screenshot
      });
    } catch (error) {
      console.error(`❌ 帧捕获失败: ${error.message}`);
    }
  }

  stopRecording() {
    if (!this.isRecording) return;

    this.isRecording = false;
    
    if (this.frameInterval) {
      clearInterval(this.frameInterval);
      this.frameInterval = null;
    }

    const duration = (Date.now() - this.startTime) / 1000;
    console.log(`⏹️ 视频录制已停止 (时长: ${duration.toFixed(2)}秒, 帧数: ${this.frames.length})`);

    return {
      label: this.currentLabel,
      duration,
      frameCount: this.frames.length,
      fps: this.frames.length / duration
    };
  }

  async exportAsWebM(outputPath) {
    if (this.frames.length === 0) {
      console.log('⚠️ 没有录制帧可导出');
      return null;
    }

    console.log('🎥 正在导出WebM视频...');

    try {
      const ffmpeg = require('fluent-ffmpeg');
      
      await fs.ensureDir(path.dirname(outputPath));
      
      return new Promise((resolve, reject) => {
        const command = ffmpeg();
        
        command
          .inputFormat('image2pipe')
          .inputFPS(this.options.fps)
          .size(`${this.options.width}x${this.options.height}`)
          .videoCodec(this.options.codec)
          .videoBitrate(this.options.bitrate)
          .outputOptions([
            '-crf 10',
            '-deadline realtime',
            '-error-resilient 1'
          ])
          .output(outputPath)
          .on('end', () => {
            const stats = fs.statSync(outputPath);
            console.log(`✅ 视频已导出: ${outputPath} (${this.formatSize(stats.size)})`);
            resolve({
              path: outputPath,
              size: stats.size,
              duration: this.frames.length / this.options.fps
            });
          })
          .on('error', (err) => {
            console.error(`❌ 视频导出失败: ${err.message}`);
            reject(err);
          });

        for (const frame of this.frames) {
          command.input(frame.data);
        }

        command.run();
      });
    } catch (error) {
      console.error(`❌ FFmpeg不可用，无法导出视频: ${error.message}`);
      return this.exportAsImages(outputPath.replace('.webm', '-frames'));
    }
  }

  async exportAsImages(outputDir) {
    await fs.ensureDir(outputDir);
    const exported = [];

    console.log('📁 正在导出帧为图片...');

    for (let i = 0; i < this.frames.length; i++) {
      const frame = this.frames[i];
      const filename = `frame-${String(i).padStart(6, '0')}.png`;
      const filepath = path.join(outputDir, filename);
      await fs.writeFile(filepath, frame.data);
      exported.push(filepath);
    }

    console.log(`✅ 已导出 ${exported.length} 帧到 ${outputDir}`);
    
    return {
      type: 'frames',
      directory: outputDir,
      count: exported.length
    };
  }

  async exportAll(outputDir, namingPattern = 'timestamp') {
    const date = new Date(this.startTime);
    const timestamp = date.toISOString().replace(/[:.]/g, '-');
    
    let outputPath;
    switch (namingPattern) {
      case 'timestamp':
        outputPath = path.join(outputDir, `${timestamp}-${this.currentLabel}.${this.options.format}`);
        break;
      case 'uuid':
        outputPath = path.join(outputDir, `${uuidv4()}.${this.options.format}`);
        break;
      case 'label':
        outputPath = path.join(outputDir, `${this.currentLabel}.${this.options.format}`);
        break;
      default:
        outputPath = path.join(outputDir, `${timestamp}-${this.currentLabel}.${this.options.format}`);
    }

    if (this.options.format === 'webm') {
      return await this.exportAsWebM(outputPath);
    } else {
      return await this.exportAsImages(outputDir);
    }
  }

  formatSize(bytes) {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(2)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }

  getFrames() {
    return this.frames;
  }

  clearFrames() {
    this.frames = [];
  }

  isCurrentlyRecording() {
    return this.isRecording;
  }
}

module.exports = VideoRecorder;