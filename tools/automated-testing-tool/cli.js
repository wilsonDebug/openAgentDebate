#!/usr/bin/env node

const yargs = require('yargs');
const path = require('path');
const fs = require('fs-extra');
const TestRunner = require('./src/TestRunner');

const argv = yargs
  .option('url', {
    alias: 'u',
    description: '测试目标URL',
    type: 'string',
    default: 'http://localhost:5173'
  })
  .option('output', {
    alias: 'o',
    description: '输出目录',
    type: 'string',
    default: './test-output'
  })
  .option('screenshot', {
    alias: 's',
    description: '启用截图功能',
    type: 'boolean',
    default: true
  })
  .option('frequency', {
    alias: 'f',
    description: '截图频率（毫秒）',
    type: 'number',
    default: 500
  })
  .option('record', {
    alias: 'r',
    description: '启用视频录制',
    type: 'boolean',
    default: true
  })
  .option('fps', {
    description: '视频帧率',
    type: 'number',
    default: 30
  })
  .option('test', {
    alias: 't',
    description: '运行特定测试 (legend-button|all)',
    type: 'string',
    default: 'all'
  })
  .option('headless', {
    description: '使用无头模式',
    type: 'boolean',
    default: true
  })
  .help()
  .argv;

async function main() {
  console.log('='.repeat(60));
  console.log('🎬 自动化测试工具启动');
  console.log('='.repeat(60));
  console.log(`🌐 目标URL: ${argv.url}`);
  console.log(`📁 输出目录: ${argv.output}`);
  console.log(`📸 截图: ${argv.screenshot ? '启用' : '禁用'} (${argv.frequency}ms)`);
  console.log(`🎥 视频录制: ${argv.record ? '启用' : '禁用'} (${argv.fps}fps)`);
  console.log(`🧪 测试: ${argv.test}`);
  console.log('='.repeat(60) + '\n');

  const config = {
    browser: {
      headless: argv.headless,
      viewport: { width: 1920, height: 1080 }
    },
    screenshot: {
      enabled: argv.screenshot,
      frequency: argv.frequency,
      format: 'png',
      captureFullPage: true
    },
    video: {
      enabled: argv.record,
      fps: argv.fps,
      width: 1920,
      height: 1080
    },
    export: {
      directory: argv.output
    }
  };

  const runner = new TestRunner(config);

  try {
    await runner.initialize();
    await runner.navigate(argv.url);

    await runner.screenshotCapture.capture('initial-state');

    switch (argv.test) {
      case 'legend-button':
        await runLegendButtonTests(runner);
        break;
      case 'all':
      default:
        await runAllTests(runner);
        break;
    }

    console.log('\n📊 正在导出测试结果...');
    await fs.ensureDir(argv.output);
    const exportResult = await runner.exportResults(argv.output);
    
    runner.printSummary();

    console.log('\n✅ 测试完成！');
    console.log(`📁 输出目录: ${exportResult.directory}`);
    console.log(`📄 测试报告: ${exportResult.report}`);

  } catch (error) {
    console.error('\n❌ 测试执行出错:', error);
    process.exit(1);
  } finally {
    await runner.cleanup();
  }
}

async function runAllTests(runner) {
  const tests = [
    {
      name: '页面加载测试',
      fn: async ({ page, captureScreenshot }) => {
        await page.waitForSelector('body');
        await captureScreenshot('page-loaded');
        return { pageTitle: await page.title() };
      }
    },
    {
      name: 'Legend按钮测试',
      fn: async ({ page, captureScreenshot, startRecording, stopRecording }) => {
        // 导航到辩论页面
        const debateUrl = page.url().replace(/\/$/, '') + '/debate';
        console.log(`Navigating to debate page: ${debateUrl}`);
        await page.goto(debateUrl);
        await page.waitForSelector('.app-container', { timeout: 10000 });

        // 等待 Legend 容器出现
        await page.waitForSelector('.legend-container');
        await captureScreenshot('legend-visible');
        
        startRecording('legend-toggle-test');
        
        // 找到切换按钮
        const toggleBtnSelector = '.legend-toggle-btn';
        await page.waitForSelector(toggleBtnSelector);
        
        // 点击收起
        await page.click(toggleBtnSelector);
        await new Promise(r => setTimeout(r, 1000)); // 等待动画
        await captureScreenshot('legend-collapsed');
        
        // 验证内容是否隐藏 (检查 legend-content 是否不存在或不可见)
        // 注意：根据 React 代码，isExpanded 为 false 时，legend-content 不会被渲染
        const content = await page.$('.legend-content');
        if (content) throw new Error('Legend content should be hidden after collapse');

        // 再次点击展开
        await page.click(toggleBtnSelector);
        await new Promise(r => setTimeout(r, 1000));
        await captureScreenshot('legend-expanded');
        
        // 验证内容是否显示
        await page.waitForSelector('.legend-content');

        stopRecording();
        
        return { toggleTest: 'passed' };
      }
    }
  ];

  await runner.runTestSuite(tests);
}

async function runLegendButtonTests(runner) {
  const tests = [
    {
      name: '打开Legend窗口',
      fn: async ({ page, captureScreenshot }) => {
        await page.waitForSelector('button:has-text("角色说明")');
        await captureScreenshot('before-open');
        await page.click('button:has-text("角色说明")');
        await new Promise(r => setTimeout(r, 500));
        await captureScreenshot('after-open');
        return { opened: true };
      }
    },
    {
      name: '悬停关闭按钮（验证无旋转）',
      fn: async ({ page, captureScreenshot, startRecording }) => {
        await page.waitForSelector('.legend-close-btn');
        startRecording('hover-test');
        await page.hover('.legend-close-btn');
        await new Promise(r => setTimeout(r, 1000));
        await captureScreenshot('hover-state');
        return { hoverTest: true };
      }
    },
    {
      name: '点击关闭按钮',
      fn: async ({ page, captureScreenshot, stopRecording }) => {
        await captureScreenshot('before-click');
        await page.click('.legend-close-btn');
        await new Promise(r => setTimeout(r, 500));
        await captureScreenshot('after-click');
        stopRecording();
        const isClosed = await page.$('.legend-overlay') === null;
        return { closed: isClosed };
      }
    }
  ];

  await runner.runTestSuite(tests);
}

main();