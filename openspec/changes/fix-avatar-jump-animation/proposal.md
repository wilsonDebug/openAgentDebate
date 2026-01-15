# 修复 Avatar 发言跳动动画

## 问题描述
用户反馈 Avatar 在发言时未能按预期的 5秒间隔进行跳动动画。

## 需求
1. 实现精确的 5秒间隔跳动。
2. 仅在 `isSpeaking` 状态下触发。
3. 动画参数可配置。
4. 添加调试日志。

## 诊断计划
1. 检查 `Avatar.jsx` 中的动画循环。
2. 确认 `isSpeaking` 状态传递是否正确。
3. 检查是否有物理引擎冲突（如果使用了 physics）。

## 变更计划
1. 修改 `frontend/src/components/Avatar.jsx`。
2. 使用 `useFrame` 配合 `state.clock` 或 `setInterval` 实现计时。
3. 提取配置到 `frontend/src/config/avatarConfig.js` (如果不存在则创建)。
