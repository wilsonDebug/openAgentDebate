# Change: 重构Legend组件显示方式和交互

## Why
用户反馈：
1. 之前使用弹出窗口形式会遮盖3D场景内容
2. 弹出窗口的关闭按钮点击事件可能存在问题
3. 需要将Legend改为固定位置显示，浮动在谈判桌下方，不遮盖成员

## What Changes
- 将Legend从弹出窗口改为固定底部卡片式设计
- 移除弹出窗口的遮罩层（overlay）
- 将关闭按钮改为展开/收起按钮
- Legend始终显示在页面底部中央，不遮挡3D场景
- 限制Legend高度，确保不遮盖谈判桌成员
- 简化内容显示，移除不必要的详细信息

## Impact
- Affected specs: 3d-visualization
- Affected code: 
  - frontend/src/components/Legend.css（完全重写）
  - frontend/src/components/Legend.jsx（重构组件逻辑）
  - frontend/src/pages/DebatePage.jsx（调整使用方式）
- User experience: 
  - Legend现在固定在底部，不会遮挡3D场景
  - 用户可以通过展开/收起按钮控制显示
  - 内容更简洁，信息更清晰

## Design Rationale
1. **固定位置**: 使用`position: fixed; bottom: 20px; left: 50%; transform: translateX(-50%)`确保居中显示在底部
2. **高度限制**: `max-height: 35vh`确保不遮盖3D场景的主要区域
3. **展开/收起**: 替代关闭按钮，提供更好的用户体验
4. **紧凑布局**: 横向排列三个角色卡片，节省空间