## MODIFIED Requirements

### Requirement: Visual Feedback
系统MUST提供清晰的视觉反馈，包括Legend角色说明的显示。

#### Scenario: Display legend as fixed bottom panel
- **WHEN** 用户点击"角色说明"按钮
- **THEN** 系统MUST在页面底部中央显示Legend面板
- **AND** Legend面板MUST使用固定定位，不遮挡3D场景
- **AND** Legend面板MUST位于谈判桌下方，不遮盖成员
- **AND** Legend面板MUST显示三个角色卡片（正方、反方、裁判）
- **AND** Legend面板高度MUST不超过视口的35%

#### Scenario: Legend panel expand and collapse
- **WHEN** 用户点击Legend面板的展开/收起按钮
- **THEN** 面板MUST展开或收起内容区域
- **AND** 展开时显示完整的角色信息
- **AND** 收起时只显示标题栏
- **AND** 收起后用户可以重新展开查看

#### Scenario: Legend panel position and sizing
- **WHEN** Legend面板显示时
- **THEN** 面板MUST固定在页面底部20px处
- **AND** 面板MUST水平居中（left: 50%, transform: translateX(-50%)）
- **AND** 面板宽度MUST为页面的90%，最大900px
- **AND** 面板MUST在移动端自适应（宽度95%，最大高度40vh）

#### Scenario: Legend content layout
- **WHEN** Legend面板展开时
- **THEN** 三个角色卡片MUST横向排列
- **AND** 每个卡片MUST显示角色图标、名称、描述和当前成员
- **AND** 卡片MUST使用角色对应的颜色标识
- **AND** 成员数量MUST显示在每个卡片上