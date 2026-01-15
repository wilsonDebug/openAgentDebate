# Change: 添加无头浏览器自动化测试工具

## Why
用户需要验证Legend关闭按钮的修复效果，但无法手动截图和录制视频。需要创建一个自动化测试工具，能够：
- 在无头浏览器模式下运行测试
- 实时捕获屏幕截图和视频
- 支持自定义截图频率、视频分辨率和格式
- 支持将媒体数据导出为文件

## What Changes
- 创建新的 `automated-testing-tool` 目录
- 实现基于Puppeteer的无头浏览器测试工具
- 支持屏幕截图功能（自定义频率、格式、质量）
- 支持视频录制功能（自定义分辨率、帧率、格式）
- 实现内存中的媒体数据捕获和导出
- 提供CLI接口和配置文件
- 编写测试用例验证Legend按钮修复

## Impact
- Affected specs: 3d-visualization
- Affected code: 新增 `tools/automated-testing-tool/` 目录
- Dependencies: 添加 puppeteer, puppeteer-video, fluent-ffmpeg
- User experience: 提供自动化测试和验证能力

## Non-Functional Requirements
- 性能: 截图和录制不应显著影响测试执行速度
- 可靠性: 媒体捕获必须在整个测试过程中保持稳定
- 可用性: 提供简单的CLI接口和配置文件
- 可扩展性: 支持自定义测试用例和验证规则