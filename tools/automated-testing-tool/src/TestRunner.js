const BrowserManager = require('./BrowserManager');
const ScreenshotCapture = require('./ScreenshotCapture');
const VideoRecorder = require('./VideoRecorder');
const MediaExporter = require('./MediaExporter');

class TestRunner {
  constructor(config = {}) {
    this.browserManager = new BrowserManager(config.browser);
    this.screenshotCapture = new ScreenshotCapture(config.screenshot);
    this.videoRecorder = new VideoRecorder(config.video);
    this.mediaExporter = new MediaExporter(config.export);
    
    this.config = config;
    this.testResults = [];
    this.isRunning = false;
  }

  async initialize() {
    await this.browserManager.launch();
    this.screenshotCapture.attachToPage(this.browserManager.getPage());
    this.videoRecorder.attachToPage(this.browserManager.getPage());
    this.isRunning = true;
    return this;
  }

  async navigate(url) {
    await this.browserManager.navigate(url);
    return this;
  }

  async runTest(testName, testFn) {
    if (!this.isRunning) {
      throw new Error('测试运行器未初始化，请先调用 initialize()');
    }

    console.log(`\n🧪 开始测试: ${testName}`);
    const startTime = Date.now();
    
    try {
      const result = await testFn({
        page: this.browserManager.getPage(),
        browser: this.browserManager,
        captureScreenshot: this.screenshotCapture.capture.bind(this.screenshotCapture),
        startRecording: this.videoRecorder.startRecording.bind(this.videoRecorder),
        stopRecording: this.videoRecorder.stopRecording.bind(this.videoRecorder)
      });
      
      const duration = Date.now() - startTime;
      const testResult = {
        name: testName,
        status: 'passed',
        duration,
        result
      };
      
      this.testResults.push(testResult);
      console.log(`✅ 测试通过: ${testName} (${duration}ms)`);
      
      return testResult;
    } catch (error) {
      const duration = Date.now() - startTime;
      const testResult = {
        name: testName,
        status: 'failed',
        duration,
        error: error.message
      };
      
      this.testResults.push(testResult);
      console.error(`❌ 测试失败: ${testName} - ${error.message}`);
      
      return testResult;
    }
  }

  async runTestSuite(tests) {
    console.log(`\n🚀 开始测试套件，共 ${tests.length} 个测试`);
    
    for (const test of tests) {
      await this.runTest(test.name, test.fn);
    }
    
    return this.testResults;
  }

  async startRecording(label = 'test-recording') {
    this.videoRecorder.startRecording(label);
  }

  async stopRecording() {
    return this.videoRecorder.stopRecording();
  }

  async captureScreenshot(label = 'screenshot') {
    return await this.screenshotCapture.capture(label);
  }

  async exportResults(outputDir) {
    console.log('\n📦 正在导出测试结果...');
    
    const screenshots = await this.screenshotCapture.exportAll(outputDir, 'screenshot');
    const videoData = await this.videoRecorder.exportAll(outputDir, 'video');
    
    if (videoData) {
      this.mediaExporter.addVideo(videoData);
    }
    
    this.mediaExporter.setMetadata({
      testResults: this.testResults,
      totalTests: this.testResults.length,
      passed: this.testResults.filter(r => r.status === 'passed').length,
      failed: this.testResults.filter(r => r.status === 'failed').length
    });
    
    const exportResult = await this.mediaExporter.exportAll(outputDir);
    
    return exportResult;
  }

  async cleanup() {
    this.screenshotCapture.stopAutoCapture();
    await this.browserManager.close();
    this.isRunning = false;
    console.log('🧹 测试清理完成');
  }

  getResults() {
    return this.testResults;
  }

  printSummary() {
    const passed = this.testResults.filter(r => r.status === 'passed').length;
    const failed = this.testResults.filter(r => r.status === 'failed').length;
    const total = this.testResults.length;
    
    console.log('\n========== 测试结果汇总 ==========');
    console.log(`总计: ${total} | 通过: ${passed} | 失败: ${failed}`);
    console.log('==================================\n');
    
    if (failed > 0) {
      console.log('失败的测试:');
      this.testResults
        .filter(r => r.status === 'failed')
        .forEach(r => console.log(`  ❌ ${r.name}: ${r.error}`));
    }
  }
}

module.exports = TestRunner;