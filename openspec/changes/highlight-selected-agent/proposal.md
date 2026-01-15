# 选中 Agent 高亮名称功能

## 需求描述
用户要求实现点击 Agent 时，其头顶的名称标签文字颜色变为黄色 (RGB: 255, 255, 0)，以作为选中标识。
取消选中或选中其他 Agent 时，恢复默认颜色。

## 变更计划
1. **Scene.jsx**: 添加状态管理 `selectedAgentId`，并将其传递给 `Avatar` 组件。实现点击处理逻辑。
2. **Avatar.jsx**: 接收 `isSelected` 和 `onClick` 属性。在 `Html` 组件的 className 中根据状态添加 `selected` 类。
3. **Avatar.css**: 添加 `.avatar-nameplate.selected` 样式，设置 `color: #FFFF00`。

## 验证方法
1. 点击任意 Agent，观察名称颜色是否变为黄色。
2. 点击空白处或其他 Agent，观察颜色是否恢复。
