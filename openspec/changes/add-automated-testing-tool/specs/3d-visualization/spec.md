## ADDED Requirements

### Requirement: Automated Testing Tool
系统MUST提供无头浏览器自动化测试工具，支持实时捕获屏幕截图和视频录制。

#### Scenario: Headless browser initialization
- **WHEN** 启动自动化测试工具
- **THEN** 系统MUST创建无头Chrome浏览器实例
- **AND** 浏览器MUST配置为headless模式
- **AND** 浏览器MUST支持自定义视窗大小
- **AND** 浏览器MUST支持自定义用户代理

#### Scenario: Screenshot capture with custom frequency
- **WHEN** 启用屏幕截图功能
- **THEN** 系统MUST按照指定频率捕获屏幕截图
- **AND** 截图MUST支持PNG、JPEG、WEBP格式
- **AND** 截图MUST支持自定义质量设置（1-100）
- **AND** 截图MUST保存到内存缓冲区
- **AND** 截图MUST包含完整视窗内容

#### Scenario: Video recording with custom settings
- **WHEN** 启用视频录制功能
- **THEN** 系统MUST按照指定分辨率录制视频
- **AND** 视频MUST支持MP4、WebM格式
- **AND** 视频MUST支持自定义帧率（1-60 FPS）
- **AND** 视频MUST使用H.264或VP9编码器
- **AND** 视频MUST保存到内存缓冲区

#### Scenario: Memory-based media capture
- **WHEN** 捕获屏幕截图或视频时
- **THEN** 系统MUST将媒体数据保存在内存中
- **AND** 系统MUST支持内存缓冲区管理
- **AND** 系统MUST防止内存泄漏
- **AND** 系统MUST支持大文件分块处理

#### Scenario: Media data export
- **WHEN** 测试完成后需要导出媒体数据
- **THEN** 系统MUST支持导出为文件
- **AND** 系统MUST支持导出到指定目录
- **AND** 系统MUST支持批量导出
- **AND** 系统MUST提供文件命名规则
- **AND** 导出MUST支持进度显示

### Requirement: Test Automation Framework
系统MUST提供测试自动化框架，支持自动化UI测试和验证。

#### Scenario: Automated UI interaction
- **WHEN** 执行自动化测试
- **THEN** 系统MUST支持自动点击元素
- **AND** 系统MUST支持自动输入文本
- **AND** 系统MUST支持自动滚动页面
- **AND** 系统MUST支持等待元素加载
- **AND** 系统MUST支持元素定位（CSS、XPath）

#### Scenario: Visual change detection
- **WHEN** 对比两次截图时
- **THEN** 系统MUST检测视觉变化
- **AND** 系统MUST生成差异图像
- **AND** 系统MUST计算相似度百分比
- **AND** 系统MUST支持忽略特定区域

#### Scenario: Test result validation
- **WHEN** 测试执行完成后
- **THEN** 系统MUST自动验证测试结果
- **AND** 系统MUST生成测试报告
- **AND** 报告MUST包含截图和视频链接
- **AND** 报告MUST包含执行时间统计
- **AND** 报告MUST包含失败原因说明

### Requirement: Legend Button Verification
系统MUST提供专门的测试用例验证Legend关闭按钮的修复效果。

#### Scenario: Verify button hover no rotation
- **WHEN** 打开Legend窗口并将鼠标移动到关闭按钮上
- **THEN** 系统MUST捕获悬停状态的截图
- **AND** 系统MUST验证按钮没有旋转
- **AND** 系统MUST记录验证结果

#### Scenario: Verify button click closes window
- **WHEN** 点击关闭按钮
- **THEN** 系统MUST捕获点击前后的截图
- **AND** 系统MUST录制点击过程的视频
- **AND** 系统MUST验证窗口已关闭
- **AND** 系统MUST记录关闭时间

#### Scenario: Generate verification report
- **WHEN** 所有测试用例执行完成后
- **THEN** 系统MUST生成可视化验证报告
- **AND** 报告MUST包含所有截图和视频
- **AND** 报告MUST包含测试结果汇总
- **AND** 报告MUST可以导出为HTML格式