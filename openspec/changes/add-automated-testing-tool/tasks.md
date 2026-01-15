## 1. 基础设施准备
- [ ] 1.1 创建 tools/automated-testing-tool 目录结构
- [ ] 1.2 创建 package.json，添加依赖（puppeteer, fluent-ffmpeg, yargs）
- [ ] 1.3 安装依赖包
- [ ] 1.4 创建配置文件 (config.json)

## 2. 核心模块实现
- [ ] 2.1 创建 BrowserManager - 浏览器生命周期管理
- [ ] 2.2 创建 ScreenshotCapture - 屏幕截图功能
- [ ] 2.3 创建 VideoRecorder - 视频录制功能
- [ ] 2.4 创建 MediaExporter - 媒体数据导出功能
- [ ] 2.5 创建 TestRunner - 测试执行引擎

## 3. CLI接口实现
- [ ] 3.1 创建命令行入口 (cli.js)
- [ ] 3.2 实现参数解析（URL、频率、分辨率、格式等）
- [ ] 3.3 实现进度显示和日志输出
- [ ] 3.4 实现错误处理和退出码

## 4. 测试用例开发
- [ ] 4.1 创建 LegendButtonTest - 测试关闭按钮悬停不旋转
- [ ] 4.2 创建 LegendButtonClickTest - 测试点击关闭功能
- [ ] 4.3 创建 OverlayClickTest - 测试遮罩层关闭功能
- [ ] 4.4 创建 VisualValidationTest - 视觉验证测试

## 5. 验证和归档
- [ ] 5.1 运行自动化测试验证修复
- [ ] 5.2 捕获测试结果截图和视频
- [ ] 5.3 导出测试报告
- [ ] 5.4 归档变更提案