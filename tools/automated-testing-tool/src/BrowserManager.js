const puppeteer = require('puppeteer');

class BrowserManager {
  constructor(options = {}) {
    this.browser = null;
    this.page = null;
    this.options = {
      headless: options.headless ?? true,
      viewport: options.viewport ?? { width: 1920, height: 1080 },
      userAgent: options.userAgent ?? 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-gpu',
        '--window-size=1920,1080'
      ]
    };
  }

  async launch() {
    console.log('🚀 启动无头浏览器...');
    
    this.browser = await puppeteer.launch({
      headless: this.options.headless ? 'new' : false,
      args: this.options.args,
      defaultViewport: this.options.viewport
    });

    this.page = await this.browser.newPage();
    
    // Listen to console logs
    this.page.on('console', msg => console.log('PAGE LOG:', msg.text()));
    this.page.on('pageerror', err => console.log('PAGE ERROR:', err.toString()));

    await this.page.setUserAgent(this.options.userAgent);
    
    console.log('✅ 浏览器启动成功');
    return this;
  }

  async navigate(url) {
    console.log(`🌐 导航到: ${url}`);
    await this.page.goto(url, { waitUntil: 'networkidle0' });
    return this;
  }

  async close() {
    if (this.browser) {
      await this.browser.close();
      this.browser = null;
      this.page = null;
      console.log('🔒 浏览器已关闭');
    }
  }

  getPage() {
    return this.page;
  }

  async evaluate(script) {
    return await this.page.evaluate(script);
  }

  async click(selector) {
    await this.page.click(selector);
  }

  async hover(selector) {
    await this.page.hover(selector);
  }

  async waitForSelector(selector) {
    await this.page.waitForSelector(selector);
  }

  async waitForTimeout(ms) {
    await new Promise(resolve => setTimeout(resolve, ms));
  }
}

module.exports = BrowserManager;