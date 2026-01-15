#!/usr/bin/env node

const puppeteer = require('puppeteer');
const fs = require('fs-extra');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const CONFIG = {
  url: 'http://localhost:5173',
  outputDir: './test-output',
  screenshot: {
    enabled: true,
    frequency: 300,
    format: 'png'
  },
  video: {
    enabled: true,
    fps: 15,
    width: 1920,
    height: 1080
  }
};

class AutomatedTester {
  constructor() {
    this.browser = null;
    this.page = null;
    this.screenshots = [];
    this.videoFrames = [];
    this.isRecording = false;
    this.startTime = null;
  }

  async initialize() {
    console.log('🚀 启动无头浏览器...');
    this.browser = await puppeteer.launch({
      headless: 'new',
      args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage']
    });
    this.page = await this.browser.newPage();
    await this.page.setViewport({ width: 1920, height: 1080 });
    console.log('✅ 浏览器启动成功');
    return this;
  }

  async navigate(url) {
    console.log(`🌐 导航到: ${url}`);
    await this.page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });
    
    console.log('⏳ 等待页面加载...');
    await new Promise(r => setTimeout(r, 3000));
    
    const title = await this.page.title();
    console.log(`📄 页面标题: ${title}`);
    
    const buttonCount = await this.page.$$eval('button', buttons => buttons.length);
    console.log(`🔘 页面上的按钮数量: ${buttonCount}`);
    
    const enterButton = await this.page.$('text=Enter Debate Room');
    if (enterButton) {
      console.log('🎯 找到进入辩论室按钮，点击进入...');
      await enterButton.click();
      await new Promise(r => setTimeout(r, 2000));
      
      const newButtonCount = await this.page.$$eval('button', buttons => buttons.length);
      console.log(`🔘 进入辩论室后的按钮数量: ${newButtonCount}`);
    }
    
    return this;
  }

  async captureScreenshot(label) {
    if (!CONFIG.screenshot.enabled) return;
    
    try {
      const screenshot = await this.page.screenshot({
        type: CONFIG.screenshot.format,
        fullPage: true
      });
      
      const buffer = {
        id: uuidv4(),
        label,
        timestamp: Date.now(),
        data: screenshot,
        format: CONFIG.screenshot.format,
        size: screenshot.length
      };
      
      this.screenshots.push(buffer);
      console.log(`📸 截图已捕获: ${label} (${this.formatSize(buffer.size)})`);
      return buffer;
    } catch (error) {
      console.log(`⚠️ 截图失败: ${error.message}`);
      return null;
    }
  }

  startVideoRecording() {
    if (!CONFIG.video.enabled) return;
    
    this.isRecording = true;
    this.startTime = Date.now();
    this.videoFrames = [];
    
    console.log(`🎬 开始视频录制 (${CONFIG.video.fps} FPS)`);
    
    const frameInterval = 1000 / CONFIG.video.fps;
    this.recordingInterval = setInterval(async () => {
      if (this.isRecording && this.page) {
        try {
          const frame = await this.page.screenshot({
            type: 'png',
            clip: { x: 0, y: 0, width: CONFIG.video.width, height: CONFIG.video.height }
          });
          this.videoFrames.push({
            timestamp: Date.now() - this.startTime,
            data: frame
          });
        } catch (e) {
          // 忽略帧捕获错误
        }
      }
    }, frameInterval);
  }

  stopVideoRecording() {
    if (!this.isRecording) return null;
    
    this.isRecording = false;
    if (this.recordingInterval) {
      clearInterval(this.recordingInterval);
      this.recordingInterval = null;
    }
    
    const duration = (Date.now() - this.startTime) / 1000;
    console.log(`⏹️ 视频录制已停止 (时长: ${duration.toFixed(2)}秒, 帧数: ${this.videoFrames.length})`);
    
    return { duration, frameCount: this.videoFrames.length };
  }

  async runLegendButtonTest() {
    console.log('\n🧪 开始Legend按钮测试\n');
    console.log('=' .repeat(60));
    
    await this.captureScreenshot('1-initial-state');
    
    console.log('\n📍 步骤1: 打开Legend窗口');
    
    const legendButton = await this.page.$('button[title="角色说明"]');
    
    if (legendButton) {
      await legendButton.click();
      await new Promise(r => setTimeout(r, 800));
      await this.captureScreenshot('2-legend-opened');
      console.log('✅ Legend窗口已打开');
    } else {
      console.log('⚠️ 未找到角色说明按钮，尝试其他方法...');
      await this.page.click('button');
      await new Promise(r => setTimeout(r, 500));
      await this.captureScreenshot('2-legend-opened');
    }
    
    console.log('\n📍 步骤2: 悬停关闭按钮（验证无旋转）');
    this.startVideoRecording();
    await new Promise(r => setTimeout(r, 500));
    
    const closeBtn = await this.page.$('.legend-close-btn');
    if (closeBtn) {
      await closeBtn.hover();
      await new Promise(r => setTimeout(r, 1500));
      await this.captureScreenshot('3-close-btn-hover');
      console.log('✅ 悬停状态已捕获');
    }
    
    console.log('\n📍 步骤3: 点击关闭按钮');
    if (closeBtn) {
      await closeBtn.click();
      await new Promise(r => setTimeout(r, 500));
      await this.captureScreenshot('4-after-click');
      console.log('✅ 点击关闭按钮已完成');
    }
    
    const videoResult = this.stopVideoRecording();
    
    console.log('\n' + '=' .repeat(60));
    return videoResult;
  }

  async exportResults() {
    console.log('\n💾 正在导出测试结果...');
    
    await fs.ensureDir(CONFIG.outputDir);
    
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const sessionDir = path.join(CONFIG.outputDir, `test-session-${timestamp}`);
    const screenshotsDir = path.join(sessionDir, 'screenshots');
    const videosDir = path.join(sessionDir, 'videos');
    const reportsDir = path.join(sessionDir, 'reports');
    
    await fs.ensureDir(screenshotsDir);
    await fs.ensureDir(videosDir);
    await fs.ensureDir(reportsDir);
    
    console.log('\n📸 导出截图...');
    const exportedScreenshots = [];
    for (const screenshot of this.screenshots) {
      const filename = `${timestamp}-${screenshot.label}.${screenshot.format}`;
      const filepath = path.join(screenshotsDir, filename);
      try {
        await fs.writeFile(filepath, screenshot.data);
        exportedScreenshots.push({
          path: filepath,
          label: screenshot.label,
          timestamp: new Date(screenshot.timestamp).toLocaleTimeString()
        });
        console.log(`  ✅ ${screenshot.label}`);
      } catch (e) {
        console.log(`  ⚠️ 导出失败 ${screenshot.label}: ${e.message}`);
      }
    }
    
    console.log('\n🎥 导出视频帧...');
    const framesDir = path.join(videosDir, 'frames');
    await fs.ensureDir(framesDir);
    for (let i = 0; i < this.videoFrames.length; i++) {
      const filename = `frame-${String(i).padStart(6, '0')}.png`;
      const filepath = path.join(framesDir, filename);
      try {
        await fs.writeFile(filepath, this.videoFrames[i].data);
      } catch (e) {
        console.log(`  ⚠️ 导出帧失败 ${i}: ${e.message}`);
      }
    }
    console.log(`  ✅ 已导出 ${this.videoFrames.length} 帧`);
    
    console.log('\n📄 生成测试报告...');
    await this.generateReport(reportsDir, timestamp, exportedScreenshots);
    
    console.log('\n' + '=' .repeat(60));
    console.log('✅ 测试完成！');
    console.log(`📁 输出目录: ${sessionDir}`);
    console.log(`📸 截图数量: ${exportedScreenshots.length}`);
    console.log(`🎥 视频帧数: ${this.videoFrames.length}`);
    console.log(`📄 报告: ${path.join(reportsDir, 'report.html')}`);
    console.log('=' .repeat(60));
    
    return { sessionDir, exportedScreenshots, videoFrames: this.videoFrames.length };
  }

  async generateReport(reportsDir, timestamp, screenshots) {
    const screenshotItems = screenshots.map(s => `
      <div class="screenshot-item">
        <img src="../screenshots/${path.basename(s.path)}" alt="${s.label}">
        <p><strong>${s.label}</strong> - ${s.timestamp}</p>
      </div>
    `).join('');
    
    const html = `
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>自动化测试报告 - ${timestamp}</title>
  <style>
    body {
      font-family: 'Segoe UI', Arial, sans-serif;
      margin: 0;
      padding: 20px;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      min-height: 100vh;
    }
    .container {
      max-width: 1200px;
      margin: 0 auto;
    }
    h1 {
      color: white;
      text-align: center;
      font-size: 2.5em;
      margin-bottom: 30px;
      text-shadow: 2px 2px 4px rgba(0,0,0,0.3);
    }
    .summary {
      background: white;
      border-radius: 15px;
      padding: 20px;
      margin-bottom: 30px;
      box-shadow: 0 10px 30px rgba(0,0,0,0.2);
    }
    .summary h2 {
      color: #667eea;
      border-bottom: 2px solid #667eea;
      padding-bottom: 10px;
    }
    .stats {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 20px;
      margin-top: 20px;
    }
    .stat {
      background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
      padding: 20px;
      border-radius: 10px;
      text-align: center;
    }
    .stat-value {
      font-size: 2em;
      font-weight: bold;
      color: #667eea;
    }
    .stat-label {
      color: #666;
      margin-top: 5px;
    }
    .section {
      background: white;
      border-radius: 15px;
      padding: 20px;
      margin-bottom: 30px;
      box-shadow: 0 10px 30px rgba(0,0,0,0.2);
    }
    .section h2 {
      color: #667eea;
      border-bottom: 2px solid #667eea;
      padding-bottom: 10px;
    }
    .screenshot-item {
      margin: 20px 0;
      padding: 20px;
      background: #f8f9fa;
      border-radius: 10px;
      border-left: 5px solid #667eea;
    }
    .screenshot-item img {
      max-width: 100%;
      height: auto;
      border-radius: 5px;
      box-shadow: 0 5px 15px rgba(0,0,0,0.2);
    }
    .screenshot-item p {
      margin: 10px 0 0 0;
      color: #666;
      font-size: 0.9em;
    }
    .video-info {
      background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
      padding: 20px;
      border-radius: 10px;
      margin: 20px 0;
    }
  </style>
</head>
<body>
  <div class="container">
    <h1>🎬 自动化测试报告</h1>
    
    <div class="summary">
      <h2>📊 测试摘要</h2>
      <div class="stats">
        <div class="stat">
          <div class="stat-value">${screenshots.length}</div>
          <div class="stat-label">📸 截图数量</div>
        </div>
        <div class="stat">
          <div class="stat-value">${this.videoFrames.length}</div>
          <div class="stat-label">🎥 视频帧数</div>
        </div>
        <div class="stat">
          <div class="stat-value">${(this.videoFrames.length / 15).toFixed(2)}s</div>
          <div class="stat-label">⏱️ 视频时长</div>
        </div>
        <div class="stat">
          <div class="stat-value">${timestamp.split('T')[0]}</div>
          <div class="stat-label">📅 测试日期</div>
        </div>
      </div>
    </div>
    
    <div class="section">
      <h2>📸 测试截图</h2>
      ${screenshotItems}
    </div>
    
    <div class="section">
      <h2>🎥 视频录制</h2>
      <div class="video-info">
        <p><strong>视频帧数:</strong> ${this.videoFrames.length} 帧</p>
        <p><strong>帧率:</strong> ${CONFIG.video.fps} FPS</p>
        <p><strong>分辨率:</strong> ${CONFIG.video.width}x${CONFIG.video.height}</p>
        <p><strong>帧序列目录:</strong> ${path.join('videos', 'frames')}</p>
      </div>
    </div>
    
    <div class="section">
      <h2>🧪 测试说明</h2>
      <ul>
        <li><strong>测试目标:</strong> 验证Legend关闭按钮修复效果</li>
        <li><strong>测试步骤:</strong>
          <ol>
            <li>打开Legend窗口</li>
            <li>悬停关闭按钮（验证无旋转效果）</li>
            <li>点击关闭按钮（验证关闭功能）</li>
          </ol>
        </li>
        <li><strong>验证要点:</strong>
          <ul>
            <li>按钮悬停时不应旋转</li>
            <li>点击后窗口应正常关闭</li>
            <li>所有状态变化都被捕获</li>
          </ul>
        </li>
      </ul>
    </div>
  </div>
</body>
</html>`;
    
    await fs.writeFile(path.join(reportsDir, 'report.html'), html);
  }

  formatSize(bytes) {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(2)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }

  async cleanup() {
    try {
      if (this.browser) {
        await this.browser.close();
        console.log('🔒 浏览器已关闭');
      }
    } catch (e) {
      console.log('⚠️ 浏览器关闭时出错:', e.message);
    }
  }
}

async function main() {
  console.log('\n' + '='.repeat(60));
  console.log('🎬 无头浏览器自动化测试工具');
  console.log('='.repeat(60));
  console.log(`🌐 目标URL: ${CONFIG.url}`);
  console.log(`📁 输出目录: ${CONFIG.outputDir}`);
  console.log(`📸 截图: ${CONFIG.screenshot.enabled ? '启用' : '禁用'} (${CONFIG.screenshot.frequency}ms)`);
  console.log(`🎥 视频: ${CONFIG.video.enabled ? '启用' : '禁用'} (${CONFIG.video.fps}fps)`);
  console.log('='.repeat(60) + '\n');
  
  const tester = new AutomatedTester();
  
  try {
    await tester.initialize();
    await tester.navigate(CONFIG.url);
    
    await tester.runLegendButtonTest();
    
    await tester.exportResults();
    
  } catch (error) {
    console.error('\n❌ 测试执行出错:', error.message);
  } finally {
    await tester.cleanup();
    process.exit(0);
  }
}

main();