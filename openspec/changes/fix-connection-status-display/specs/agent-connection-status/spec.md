# Agent Connection Status Display

## Purpose
定义Agent连接状态显示组件的功能需求，包括显示位置、触发条件、交互逻辑和视觉设计。

## Requirements

### Requirement: Button Component Definition
系统必须提供一个紧凑的连接状态显示按钮，用于快速查看Agent连接状态。

#### Scenario: Button displays connection status
- **WHEN** 用户查看页面
- **THEN** 状态按钮始终可见
- **AND** 显示服务器连接状态图标（🟢 在线 / 🔴 离线）
- **AND** 显示在线Agent数量（X/4 在线）
- **AND** 显示展开/收起图标（▶ 收起 / ▼ 展开）

#### Scenario: Button positioning
- **WHEN** 页面加载完成
- **THEN** 按钮固定在页面底部中央
- **AND** 使用固定定位（position: fixed）
- **AND** 距离底部 20px
- **AND** 水平居中对齐
- **AND** z-index 为 100，确保在其他组件之上

#### Scenario: Button interaction
- **WHEN** 用户点击状态按钮
- **THEN** 切换状态面板的展开/收起状态
- **AND** 按钮图标相应更新
- **AND** 状态面板以动画效果展开/收起

### Requirement: Status Panel Display Rules
系统必须定义状态面板的显示规则和布局。

#### Scenario: Panel expanded state
- **WHEN** 状态面板处于展开状态
- **THEN** 显示所有Agent的详细连接信息
- **AND** 显示Agent名称、状态、连接时长、数据速率、最后活动时间
- **AND** 显示服务器整体连接状态
- **AND** 面板高度自动适应内容

#### Scenario: Panel collapsed state
- **WHEN** 状态面板处于收起状态
- **THEN** 只显示紧凑的状态按钮
- **AND** 隐藏详细连接信息
- **AND** 按钮保持可见和可交互

#### Scenario: Panel positioning
- **WHEN** 状态面板展开
- **THEN** 面板位于按钮上方
- **AND** 使用固定定位
- **AND** 底部与按钮顶部对齐
- **AND** 水平居中对齐
- **AND** z-index 为 100

### Requirement: Z-Index Hierarchy
系统必须定义明确的层级堆叠顺序，确保组件正确显示。

#### Scenario: Component layering
- **WHEN** 多个组件同时显示
- **THEN** 层级顺序为：
  - Legend（z-index: 1000）- 最高
  - AgentConnectionStatus（z-index: 100）
  - MemberPanel（z-index: 20）
  - ui-overlay（z-index: 10）
  - scene-wrapper（默认层级）

#### Scenario: Prevent overlap
- **WHEN** 组件可能重叠
- **THEN** AgentConnectionStatus 避免与 ui-overlay（左侧）和 MemberPanel（右侧）重叠
- **AND** 使用固定定位在底部中央
- **AND** 设置合适的左右边距

### Requirement: Visual Design
系统必须提供清晰、直观的视觉设计。

#### Scenario: Button styling
- **WHEN** 状态按钮显示
- **THEN** 使用白色背景
- **AND** 圆角边框（border-radius: 6px）
- **AND** 阴影效果（box-shadow）
- **AND** 悬停时背景变浅，阴影加深
- **AND** 点击时有轻微位移反馈

#### Scenario: Status indicators
- **WHEN** 显示Agent状态
- **THEN** 在线状态使用绿色（#4CAF50）
- **AND** 发言中状态使用蓝色（#2196F3）
- **AND** 离线状态使用红色（#F44336）
- **AND** 连接中状态使用橙色（#FF9800）

#### Scenario: Panel styling
- **WHEN** 状态面板展开
- **THEN** 使用浅灰色背景（#f5f5f5）
- **AND** 卡片式布局显示Agent信息
- **AND** 使用网格布局（2列）
- **AND** 悬停效果增强交互体验

### Requirement: Responsive Design
系统必须支持不同屏幕尺寸的响应式布局。

#### Scenario: Desktop display
- **WHEN** 屏幕宽度 > 768px
- **THEN** 状态面板使用 2 列网格布局
- **AND** 按钮宽度自适应
- **AND** 面板最大宽度为 600px

#### Scenario: Mobile display
- **WHEN** 屏幕宽度 <= 768px
- **THEN** 状态面板使用 1 列布局
- **AND** 按钮字体大小减小
- **AND** 面板最大宽度为 90vw
- **AND** 调整内边距和间距

### Requirement: Performance
系统必须确保状态显示的性能。

#### Scenario: Real-time updates
- **WHEN** Agent状态变化
- **THEN** 状态信息在 100ms 内更新
- **AND** 使用 React 优化渲染
- **AND** 避免不必要的重渲染

#### Scenario: Animation performance
- **WHEN** 展开/收起状态面板
- **THEN** 动画使用 CSS transition
- **AND** 动画时长为 300ms
- **AND** 使用 transform 而非 position 属性以获得更好性能

## Non-Functional Requirements

### Requirement: Accessibility
状态显示组件必须满足可访问性要求。

#### Scenario: Keyboard navigation
- **WHEN** 用户使用键盘导航
- **THEN** 状态按钮可以通过 Tab 键聚焦
- **AND** 可以通过 Enter 或 Space 键激活
- **AND** 聚焦状态有明显的视觉指示

#### Scenario: Screen reader support
- **WHEN** 用户使用屏幕阅读器
- **THEN** 状态按钮有合适的 ARIA 标签
- **AND** 状态变化有适当的 aria-live 区域

### Requirement: Cross-browser Compatibility
状态显示组件必须在所有主流浏览器中正常工作。

#### Scenario: Browser compatibility
- **WHEN** 用户使用不同浏览器
- **THEN** 组件在 Chrome、Firefox、Safari、Edge 中正常显示
- **AND** CSS 特性使用前缀或回退方案
- **AND** 动画效果在各浏览器中一致

## Acceptance Criteria
- 状态按钮始终可见，不被其他组件遮挡
- 点击按钮可以正确切换展开/收起状态
- 状态面板在展开时显示所有Agent的详细连接信息
- 状态面板在收起时只显示紧凑的按钮
- 组件在不同屏幕尺寸下正确响应
- 所有交互都有视觉反馈
- 组件性能满足实时更新要求
- 组件满足可访问性标准
- 组件在所有主流浏览器中正常工作
