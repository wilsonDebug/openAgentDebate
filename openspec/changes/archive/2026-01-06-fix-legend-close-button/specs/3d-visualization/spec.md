## MODIFIED Requirements

### Requirement: Visual Feedback
系统MUST提供清晰的视觉反馈。

#### Scenario: Close button hover effect
- **WHEN** 用户将鼠标悬停在关闭按钮上
- **THEN** 系统MUST将按钮背景色变亮（从rgba(255, 255, 255, 0.2)变为rgba(255, 255, 255, 0.3)）
- **AND** 按钮MUST保持原始方向，不发生旋转
- **AND** 过渡动画MUST持续时间为0.2秒

#### Scenario: Close button click effect
- **WHEN** 用户点击关闭按钮
- **THEN** 系统MUST将按钮轻微缩放至95%（scale(0.95)）
- **AND** 背景色MUST进一步变亮（rgba(255, 255, 255, 0.4)）
- **AND** 系统MUST触发onClose事件关闭Legend窗口
- **AND** 事件冒泡MUST被阻止，不会触发遮罩层的关闭事件

#### Scenario: Close button functionality
- **WHEN** 用户点击关闭按钮
- **THEN** Legend组件的showLegend状态MUST设置为false
- **AND** Legend窗口MUST从DOM中移除
- **AND** 用户MUST可以重新打开Legend窗口