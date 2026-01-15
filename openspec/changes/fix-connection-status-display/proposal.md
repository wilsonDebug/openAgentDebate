# Change: 修复AgentConnectionStatus组件显示问题

## Why
用户反馈状态连接信息消失，经过分析发现以下问题：

1. **布局冲突**：`AgentConnectionStatus` 组件在文档流中渲染，但被绝对定位的 `MemberPanel`（z-index: 20）和 `ui-overlay`（z-index: 10）覆盖
2. **定位缺失**：`AgentConnectionStatus` 组件没有设置定位和 z-index，导致在层级堆叠中被遮挡
3. **显示规则不明确**：缺少明确的组件显示规则和层级定义

## What Changes
- 为 `AgentConnectionStatus` 组件添加固定定位，确保始终可见
- 设置合适的 z-index 值，确保在其他组件之上
- 调整组件位置，避免与其他 UI 元素重叠
- 定义明确的显示规则和交互逻辑

## Impact
- Affected specs: 3d-visualization, agent-system
- Affected code:
  - frontend/src/components/AgentConnectionStatus.css（添加定位和 z-index）
  - frontend/src/App.css（调整相关布局）
- User experience:
  - 状态连接信息始终可见
  - 按钮可以正常点击和交互
  - 布局更加合理，避免重叠

## Design Rationale
1. **定位策略**：使用固定定位将状态面板固定在页面底部中央，确保始终可见
2. **层级管理**：设置 z-index 为 100，高于其他 UI 组件
3. **空间分配**：避免与 ui-overlay（左侧）和 MemberPanel（右侧）重叠
4. **响应式设计**：在小屏幕设备上调整位置和大小

## OpenSpec Compliance
- 遵循 OpenSpec 规范，创建结构化的变更提案
- 定义明确的验收标准和测试用例
- 确保变更可追溯和可验证
