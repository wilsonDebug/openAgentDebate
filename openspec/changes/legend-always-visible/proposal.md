# Change: Legend始终显示在底部，谈判桌自动上移

## Why
用户需求变更：
1. Legend角色说明需要始终显示在页面底部，不需要点击按钮才显示
2. 谈判桌需要向上移动，给Legend腾出空间
3. 确保3D场景不遮挡Legend内容

## What Changes
- Legend组件始终渲染在页面底部，不再依赖showLegend状态控制显示
- 移除"角色说明"按钮的Legend显示功能
- 调整3D场景容器（scene-wrapper）的margin-bottom，为Legend腾出280px空间
- 优化Legend样式，使其更紧凑（最大高度280px）
- 简化Legend内容，隐藏介绍文字、颜色对照表和提示，只保留三个角色卡片

## Impact
- Affected specs: 3d-visualization
- Affected code:
  - frontend/src/pages/DebatePage.jsx（添加scene-wrapper，Legend始终显示）
  - frontend/src/App.css（调整scene-wrapper和ui-overlay样式）
  - frontend/src/components/Legend.css（优化紧凑布局）
  - frontend/src/components/Legend.jsx（简化内容）
- User experience:
  - Legend始终可见，不需要点击按钮
  - 谈判桌自动上移，不会被Legend遮挡
  - 界面布局更加合理

## Design Rationale
1. **空间分配**: 使用280px作为Legend高度，为三个角色卡片提供足够空间
2. **自动调整**: scene-wrapper的margin-bottom确保3D场景内容不被Legend遮挡
3. **紧凑设计**: 隐藏不必要的介绍文字，只显示核心信息
4. **响应式**: 在移动设备上Legend最大高度为40vh