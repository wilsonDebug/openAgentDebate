const fs = require('fs-extra');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

class ScreenshotCapture {
  constructor(options = {}) {
    this.page = null;
    this.buffers = [];
    this.captureInterval = null;
    
    this.options = {
      enabled: options.enabled ?? true,
      format: options.format ?? 'png',
      quality: options.quality ?? 90,
      frequency: options.frequency ?? 500,
      captureFullPage: options.captureFullPage ?? true
    };
  }

  attachToPage(page) {
    this.page = page;
  }

  async capture(label = 'screenshot') {
    if (!this.page || !this.options.enabled) return null;

    const screenshotOptions = {
      type: this.options.format
    };

    if (this.options.format === 'jpeg' || this.options.format === 'jpg') {
      screenshotOptions.quality = this.options.quality;
    }

    if (this.options.captureFullPage) {
      screenshotOptions.fullPage = true;
    }

    try {
      const screenshot = await this.page.screenshot(screenshotOptions);
      const buffer = {
        id: uuidv4(),
        label,
        timestamp: Date.now(),
        data: screenshot,
        format: this.options.format,
        size: screenshot.length
      };
      
      this.buffers.push(buffer);
      console.log(`📸 截图已捕获: ${label} (${this.formatSize(buffer.size)})`);
      
      return buffer;
    } catch (error) {
      console.error(`❌ 截图失败: ${error.message}`);
      return null;
    }
  }

  startAutoCapture(label = 'auto') {
    if (this.captureInterval) {
      console.log('⚠️ 自动截图已在运行中');
      return;
    }

    console.log(`🎬 开始自动截图 (间隔: ${this.options.frequency}ms)`);
    
    this.captureInterval = setInterval(async () => {
      await this.capture(`${label}-${Date.now()}`);
    }, this.options.frequency);
  }

  stopAutoCapture() {
    if (this.captureInterval) {
      clearInterval(this.captureInterval);
      this.captureInterval = null;
      console.log('⏹️ 自动截图已停止');
    }
  }

  async exportAll(outputDir, namingPattern = 'timestamp') {
    await fs.ensureDir(outputDir);
    const exported = [];

    for (const buffer of this.buffers) {
      const filename = this.generateFilename(buffer, namingPattern, outputDir);
      await fs.writeFile(filename, buffer.data);
      exported.push(filename);
      console.log(`💾 已导出: ${filename}`);
    }

    return exported;
  }

  generateFilename(buffer, pattern, outputDir) {
    const date = new Date(buffer.timestamp);
    const timestamp = date.toISOString().replace(/[:.]/g, '-');
    
    let filename;
    switch (pattern) {
      case 'timestamp':
        filename = `${timestamp}-${buffer.label}.${buffer.format}`;
        break;
      case 'uuid':
        filename = `${buffer.id}.${buffer.format}`;
        break;
      case 'label':
        filename = `${buffer.label}.${buffer.format}`;
        break;
      default:
        filename = `${timestamp}-${buffer.label}.${buffer.format}`;
    }
    
    return path.join(outputDir, filename);
  }

  formatSize(bytes) {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(2)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }

  getBuffers() {
    return this.buffers;
  }

  clearBuffers() {
    this.buffers = [];
  }
}

module.exports = ScreenshotCapture;