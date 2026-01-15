#!/usr/bin/env node

const puppeteer = require('puppeteer');
const path = require('path');

async function openTestReport() {
  console.log('🚀 启动浏览器...');
  
  const browser = await puppeteer.launch({
    headless: false,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });
  
  const page = await browser.newPage();
  await page.setViewport({ width: 1920, height: 1080 });
  
  const reportPath = path.resolve(__dirname, 'test-output/test-session-2026-01-06T01-44-38-639Z/reports/report.html');
  const reportUrl = `file://${reportPath}`;
  
  console.log(`🌐 打开测试报告: ${reportUrl}`);
  await page.goto(reportUrl, { waitUntil: 'networkidle0' });
  
  console.log('✅ 浏览器已启动，测试报告已打开');
  console.log('📋 请在浏览器中查看测试结果截图和视频');
  
  await new Promise(() => {
    console.log('\n⏸️ 浏览器正在运行，按 Ctrl+C 关闭');
  });
}

openTestReport().catch(console.error);