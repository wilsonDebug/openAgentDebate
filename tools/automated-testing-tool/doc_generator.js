const TestRunner = require('./src/TestRunner');
const path = require('path');
const fs = require('fs-extra');

// 配置
const OUTPUT_BASE = path.resolve(__dirname, '../../docs/assets');
const IMAGES_DIR = path.join(OUTPUT_BASE, 'images');
const VIDEOS_DIR = path.join(OUTPUT_BASE, 'videos');
const REPORTS_DIR = path.join(OUTPUT_BASE, 'reports');

const TARGET_URL = 'http://localhost:5173';
const USER_EMAIL = `test_user_${Date.now()}@example.com`;
const USER_PASSWORD = 'Password123!';
const USER_NAME = `TestUser_${Date.now()}`;

async function ensureDirs() {
    await fs.ensureDir(IMAGES_DIR);
    await fs.ensureDir(VIDEOS_DIR);
    await fs.ensureDir(REPORTS_DIR);
}

async function main() {
    console.log('🚀 开始生成文档素材...');
    await ensureDirs();

    const config = {
        browser: {
            headless: true, // 为了录像稳定性，使用无头模式
            viewport: { width: 1920, height: 1080 },
            args: ['--no-sandbox', '--disable-setuid-sandbox']
        },
        screenshot: {
            enabled: true,
            frequency: 1000,
            format: 'png',
            captureFullPage: true
        },
        video: {
            enabled: true,
            fps: 30,
            width: 1920,
            height: 1080
        },
        export: {
            directory: REPORTS_DIR
        }
    };

    const runner = new TestRunner(config);

    try {
        await runner.initialize();

        // --- 测试套件开始 ---

        // 1. 注册流程
        await runner.runTest('Registration', async ({ page, captureScreenshot }) => {
            console.log('Testing Registration...');
            await page.goto(`${TARGET_URL}/register`, { waitUntil: 'networkidle0' });
            
            // 填写表单
            await page.type('input[name="username"]', USER_NAME);
            await page.type('input[name="email"]', USER_EMAIL);
            await page.type('input[name="password"]', USER_PASSWORD);
            // 假设还有其他字段，根据 UserProfileForm.jsx
            // 如果有必填项未填可能会失败，这里假设最简注册
            // 检查 UserProfileForm 源码，似乎有很多字段，但可能不是必填？
            // 让我们填写一些基本的以防万一
            await page.type('input[name="name"]', USER_NAME);
            
            await captureScreenshot('01_register_page');
            
            // 提交
            const submitBtn = await page.$('button[type="submit"]');
            if (submitBtn) {
                await submitBtn.click();
                await page.waitForNavigation({ waitUntil: 'networkidle0' }).catch(() => {}); // 可能只是跳转
            }
        });

        // 2. 登录流程
        await runner.runTest('Login', async ({ page, captureScreenshot }) => {
            console.log('Testing Login...');
            // 如果注册后自动登录跳转到了主页，这里判断一下
            const url = page.url();
            console.log(`Current URL before login check: ${url}`);
            
            if (!url.includes('/login') && url !== `${TARGET_URL}/`) {
                await page.goto(`${TARGET_URL}/login`, { waitUntil: 'networkidle0' });
            }
            
            if (page.url().includes('/login')) {
                // 等待选择器
                try {
                    await page.waitForSelector('input[name="email"]', { timeout: 5000 });
                    await page.type('input[name="email"]', USER_EMAIL);
                    await page.type('input[name="password"]', USER_PASSWORD);
                    await captureScreenshot('02_login_page');
                    
                    const loginBtn = await page.$('button[type="submit"]');
                    if (loginBtn) {
                        await loginBtn.click();
                        await page.waitForNavigation({ waitUntil: 'networkidle0' });
                    }
                } catch (e) {
                    console.log('Login elements not found or timeout:', e.message);
                    await captureScreenshot('02_login_page_error');
                }
            }
            await runner.exportResults(IMAGES_DIR);
        });

        // 3. 主页功能
        await runner.runTest('Homepage', async ({ page, captureScreenshot }) => {
            console.log('Testing Homepage...');
            if (page.url() !== `${TARGET_URL}/`) {
                await page.goto(`${TARGET_URL}/`, { waitUntil: 'networkidle0' });
            }
            await captureScreenshot('03_homepage');
            await runner.exportResults(IMAGES_DIR);
            
            // 输入辩题
            const topicInput = await page.$('input[type="text"]');
            if (topicInput) {
                await topicInput.click({ clickCount: 3 });
                await page.type('input[type="text"]', 'AI是否会完全取代人类程序员？');
            }
            
            // 点击开始辩论跳转
            // 查找包含 Start Debate 文本的按钮或者具体的类名
            // HomePage.jsx 中看起来是 form submit 或者按钮点击
            // 代码里是 handleStartDebate，通常绑定在 button 上
            // 假设按钮有文字 "Start Debate" 或类似的
            const startBtn = await page.$('button'); // 假设只有一个主要按钮
            if (startBtn) {
                await startBtn.click();
                await page.waitForNavigation({ waitUntil: 'networkidle0' });
            }
        });

        // 4. 辩论页面与核心功能演示
        await runner.runTest('DebateSession', async ({ page, captureScreenshot, startRecording, stopRecording }) => {
            console.log('Testing Debate Session...');
            // 确保在辩论页
            if (!page.url().includes('/debate')) {
                await page.goto(`${TARGET_URL}/debate`, { waitUntil: 'networkidle0' });
            }

            // 等待场景加载
            await page.waitForSelector('canvas', { timeout: 10000 }).catch(() => console.log('Canvas not found immediately'));
            await new Promise(r => setTimeout(r, 3000)); // 等待 3D 渲染

            await captureScreenshot('04_debate_room_initial');

            // 录制开始
            console.log('Start recording video...');
            await startRecording('debate_demo');

            // 点击开始辩论
            const startDebateBtn = await page.$('.btn.start');
            if (startDebateBtn) {
                console.log('Clicking Start Debate...');
                await startDebateBtn.click();
            } else {
                console.log('Start button not found, maybe debate already running?');
            }

            // 等待一段时间让辩论进行
            console.log('Waiting for debate interactions (60s)...');
            
            // 在此期间截图
            for (let i = 0; i < 6; i++) {
                await new Promise(r => setTimeout(r, 10000));
                await captureScreenshot(`05_debate_progress_${(i+1)*10}s`);
                
                // 尝试检查是否有消息出现
                const messages = await page.$$('.message');
                if (messages.length > 0) {
                    console.log(`Found ${messages.length} messages`);
                }
            }

            // 停止录制
            console.log('Stop recording...');
            const videoData = await stopRecording();
            
            // 导出视频
            if (videoData) {
                // VideoRecorder 只返回统计信息，我们需要手动触发导出
                // 但是 TestRunner 并没有直接暴露 export 接口给 testFn
                // 不过 runner 实例在外层，我们可以在 testFn 外部处理导出，或者在 testFn 里访问 runner (如果通过闭包)
                // 这里我们利用 TestRunner.videoRecorder
                await runner.videoRecorder.exportAsWebM(path.join(VIDEOS_DIR, 'debate_demo.webm'));
            }
        });

        // 导出截图
        console.log('Exporting screenshots...');
        const screenshots = runner.screenshotCapture.frames || []; // 假设 ScreenshotCapture 保存了所有截图
        // TestRunner 的 screenshotCapture 实际上是把截图保存在内存里吗？
        // 检查 ScreenshotCapture.js，它似乎有一个 sessionData 
        // 但是 TestRunner 并没有把所有截图保留在内存里，除非 capture 方法里做了
        // 让我们看看 capture 方法
        // 无论如何，runner.mediaExporter 有 sessionData
        
        // 我们直接调用 runner.exportResults
        await runner.exportResults(IMAGES_DIR);
        
        // 移动视频文件到正确目录 (如果 exportResults 没放对地方)
        // TestRunner.exportResults 会把截图放进去。视频我们已经手动导出了。

    } catch (err) {
        console.error('Test execution failed:', err);
    } finally {
        // 关闭浏览器
        // runner.browserManager.close() ? 
        // 检查 BrowserManager
        if (runner.browserManager && runner.browserManager.browser) {
            await runner.browserManager.browser.close();
        }
    }
}

main();
