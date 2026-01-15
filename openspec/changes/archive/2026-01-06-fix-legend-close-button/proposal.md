# Change: 修复Legend关闭按钮旋转和点击问题

## Why
用户反馈Legend组件的关闭按钮在鼠标悬停时会旋转，导致用户体验不佳。同时需要确保按钮点击后能够正确关闭窗口。

## What Changes
- 移除关闭按钮在hover状态下的旋转效果（`transform: rotate(90deg)`）
- 保留active状态下的缩放效果（`transform: scale(0.95)`）
- 确保按钮的onClick事件正确绑定到onClose函数
- 验证事件冒泡已被正确阻止

## Impact
- Affected specs: 3d-visualization
- Affected code: frontend/src/components/Legend.css
- User experience: 改善了关闭按钮的交互体验