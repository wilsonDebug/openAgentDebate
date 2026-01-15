const fs = require('fs-extra');
const path = require('path');

class MediaExporter {
  constructor(options = {}) {
    this.options = {
      directory: options.directory ?? './test-output',
      naming: options.naming ?? 'timestamp',
      compress: options.compress ?? false,
      createSubdirectories: options.createSubdirectories ?? true
    };
    
    this.sessionData = {
      screenshots: [],
      videos: [],
      logs: [],
      metadata: null
    };
  }

  setMetadata(metadata) {
    this.sessionData.metadata = {
      ...metadata,
      exportTime: new Date().toISOString()
    };
  }

  addScreenshot(buffer) {
    this.sessionData.screenshots.push(buffer);
  }

  addVideo(videoData) {
    this.sessionData.videos.push(videoData);
  }

  addLog(log) {
    this.sessionData.logs.push({
      timestamp: Date.now(),
      ...log
    });
  }

  async exportScreenshots(outputDir) {
    await fs.ensureDir(outputDir);
    const exported = [];

    for (const screenshot of this.sessionData.screenshots) {
      const filename = this.generateFilename(screenshot, 'screenshot', outputDir);
      await fs.writeFile(filename, screenshot.data);
      exported.push({
        path: filename,
        size: screenshot.size,
        timestamp: screenshot.timestamp,
        label: screenshot.label
      });
    }

    console.log(`💾 已导出 ${exported.length} 张截图`);
    return exported;
  }

  async exportVideos(videoData, outputDir) {
    await fs.ensureDir(outputDir);
    
    if (!videoData) {
      return [];
    }

    if (videoData.type === 'frames') {
      return await this.exportFramesAsVideo(videoData, outputDir);
    } else if (videoData.path) {
      return [videoData];
    }
    
    return [];
  }

  async exportFramesAsVideo(videoData, outputDir) {
    const framesDir = videoData.directory;
    const outputPath = path.join(outputDir, 'video-from-frames.webm');
    
    try {
      const ffmpeg = require('fluent-ffmpeg');
      
      return new Promise((resolve, reject) => {
        ffmpeg()
          .input(`${framesDir}/frame-%06d.png`)
          .inputFPS(30)
          .size('1920x1080')
          .videoCodec('libvpx')
          .videoBitrate(2000000)
          .outputOptions(['-crf 10', '-deadline realtime'])
          .output(outputPath)
          .on('end', () => {
            const stats = fs.statSync(outputPath);
            console.log(`✅ 帧序列已合成为视频: ${outputPath}`);
            resolve([{
              path: outputPath,
              size: stats.size,
              type: 'webm'
            }]);
          })
          .on('error', reject)
          .run();
      });
    } catch (error) {
      console.log('⚠️ FFmpeg不可用，保留帧序列目录');
      return [{
        type: 'frames',
        directory: framesDir,
        count: videoData.count
      }];
    }
  }

  async exportAll(baseOutputDir) {
    await fs.ensureDir(baseOutputDir);
    
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const sessionDir = path.join(baseOutputDir, `test-session-${timestamp}`);
    
    const screenshotsDir = path.join(sessionDir, 'screenshots');
    const videosDir = path.join(sessionDir, 'videos');
    const reportsDir = path.join(sessionDir, 'reports');
    
    const screenshotResults = await this.exportScreenshots(screenshotsDir);
    const videoResults = await this.exportVideos(this.sessionData.videos[0], videosDir);
    
    await this.exportReport(reportsDir, screenshotResults, videoResults);
    
    console.log(`📦 所有媒体数据已导出到: ${sessionDir}`);
    
    return {
      directory: sessionDir,
      screenshots: screenshotResults,
      videos: videoResults,
      report: path.join(reportsDir, 'report.html')
    };
  }

  async exportReport(reportsDir, screenshots, videos) {
    await fs.ensureDir(reportsDir);
    
    const html = this.generateHTMLReport(screenshots, videos);
    const reportPath = path.join(reportsDir, 'report.html');
    await fs.writeFile(reportPath, html);
    
    console.log(`📄 测试报告已生成: ${reportPath}`);
  }

  generateHTMLReport(screenshots, videos) {
    const screenshotItems = screenshots.map(s => `
      <div class="screenshot-item">
        <img src="../screenshots/${path.basename(s.path)}" alt="${s.label}">
        <p>${s.label} - ${new Date(s.timestamp).toLocaleString()}</p>
      </div>
    `).join('');

    const videoItems = videos.map(v => `
      <div class="video-item">
        ${v.type === 'frames' 
          ? `<p>帧序列目录: ${v.directory} (${v.count}帧)</p>`
          : `<video controls src="../videos/${path.basename(v.path)}"></video>`
        }
      </div>
    `).join('');

    return `
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>自动化测试报告</title>
  <style>
    body { font-family: Arial, sans-serif; margin: 20px; background: #f5f5f5; }
    h1 { color: #333; }
    h2 { color: #666; border-bottom: 2px solid #667eea; padding-bottom: 10px; }
    .screenshot-item { margin: 20px 0; padding: 20px; background: white; border-radius: 10px; }
    .screenshot-item img { max-width: 100%; height: auto; border-radius: 5px; }
    .screenshot-item p { color: #666; margin-top: 10px; }
    .video-item { margin: 20px 0; padding: 20px; background: white; border-radius: 10px; }
    .video-item video { max-width: 100%; }
    .metadata { background: #e8e8e8; padding: 20px; border-radius: 10px; margin-bottom: 20px; }
  </style>
</head>
<body>
  <h1>🎬 自动化测试报告</h1>
  
  <div class="metadata">
    <h2>测试元数据</h2>
    <p>生成时间: ${new Date().toLocaleString()}</p>
    <p>截图数量: ${screenshots.length}</p>
    <p>视频数量: ${videos.length}</p>
  </div>

  <h2>📸 截图</h2>
  ${screenshotItems}

  <h2>🎥 视频</h2>
  ${videoItems}
</body>
</html>`;
  }

  generateFilename(buffer, type, outputDir) {
    const date = new Date(buffer.timestamp);
    const timestamp = date.toISOString().replace(/[:.]/g, '-');
    
    let filename;
    switch (this.options.naming) {
      case 'timestamp':
        filename = `${timestamp}-${type}-${buffer.label}.${buffer.format}`;
        break;
      case 'uuid':
        filename = `${buffer.id}.${buffer.format}`;
        break;
      case 'label':
        filename = `${buffer.label}.${buffer.format}`;
        break;
      default:
        filename = `${timestamp}-${type}-${buffer.label}.${buffer.format}`;
    }
    
    return path.join(outputDir, filename);
  }

  clearSession() {
    this.sessionData = {
      screenshots: [],
      videos: [],
      logs: [],
      metadata: null
    };
  }
}

module.exports = MediaExporter;