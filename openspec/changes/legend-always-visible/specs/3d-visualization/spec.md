## MODIFIED Requirements

### Requirement: Visual Feedback
系统MUST提供清晰的视觉反馈，包括Legend角色说明的持续显示。

#### Scenario: Legend always visible at bottom
- **WHEN** 用户进入辩论页面
- **THEN** Legend角色说明面板MUST始终显示在页面底部
- **AND** 无需点击任何按钮即可查看角色信息
- **AND** Legend面板MUST占用底部280px高度
- **AND** 三个角色卡片（正方、反方、裁判）MUST横向排列显示

#### Scenario: Scene adjusts for Legend space
- **WHEN** Legend面板显示在底部
- **THEN** 3D场景MUST自动向上移动
- **AND** scene-wrapper的margin-bottomMUST为280px
- **AND** 谈判桌MUST不被Legend面板遮挡
- **AND** 3D场景内容可见且完整

#### Scenario: Legend compact layout
- **WHEN** Legend面板显示时
- **THEN** 面板MUST只显示三个角色卡片的核心信息
- **AND** 隐藏介绍文字、颜色对照表和提示
- **AND** 每个卡片MUST显示：角色图标、名称、描述、成员数量
- **AND** 卡片MUST使用角色对应的颜色标识

#### Scenario: Legend collapsible
- **WHEN** 用户点击Legend面板的展开/收起按钮
- **THEN** 面板MUST展开或收起内容区域
- **AND** 收起状态下只显示标题栏（高度约60px）
- **AND** 展开状态下显示完整的角色卡片（最大高度280px）