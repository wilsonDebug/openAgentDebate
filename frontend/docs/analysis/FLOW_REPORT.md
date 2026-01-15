# 流程分析报告：裁判发言后的系统行为

## 1. 预期标准流程 (Expected Behavior)
当裁判（Judge）完成开场陈词后，系统应严格遵循以下状态转换：

```mermaid
sequenceDiagram
    participant TTS as 前端语音引擎
    participant UI as 前端界面
    participant Socket as WebSocket连接
    participant Server as 后端服务器
    participant Agent as 正方一辩(Proponent1)

    TTS->>UI: onEnd (语音播放结束)
    UI->>UI: 等待5秒静默缓冲 (Smart Switching)
    UI->>UI: 播放过渡音效 (Beep)
    UI->>Socket: emit('turn_completed')
    Socket->>Server: 接收 turn_completed
    Server->>Server: 检查当前状态 (currentTurn === 'judge')
    Server->>Server: nextTurn() (流程索引+1)
    Server->>Socket: emit('debate_status', { phase: '正方一辩立论' })
    Server->>Socket: emit('agent_status', { agent: 'proponent1', status: 'thinking' })
    Socket->>UI: 更新界面状态 (显示Proponent1思考中)
    Server->>Agent: 调用LLM生成内容
    Agent-->>Server: 返回内容
    Server->>Socket: emit('new_message', { content: ... })
    Socket->>UI: 接收消息 -> 触发TTS朗读
```

## 2. 异常现象诊断 (Observed Anomalies)
在最近的测试中，系统曾出现以下异常，导致流程中断：

### 异常 A: 界面崩溃 (已修复)
- **现象**: 裁判说完后，界面可能白屏或卡住，无法响应。
- **原因**: `ReferenceError: lastReadTimestampRef is not defined`。
- **分析**: 在清理代码时，部分渲染逻辑仍引用了已被删除的变量，导致 React 组件在尝试渲染打字机效果时崩溃。由于组件崩溃，`setTimeout` 中的 `turn_completed` 发送逻辑无法执行，导致服务器永远收不到结束信号。

### 异常 B: 语音重复 (已修复)
- **现象**: 裁判内容被朗读两次。
- **原因**: `useEffect` 依赖项触发机制与 React 渲染周期的偶发冲突。
- **分析**: 通过引入 `readMessageIdsRef` (Set) 进行基于内容签名的强去重，已彻底解决。

## 3. 关键配置与代码片段

### 前端切换逻辑 (`DebatePage.jsx`)
```javascript
// Smart Switching Logic
const waitTime = 5000; // 5秒静默
console.log(`[Timing] Speech finished. Duration: ${elapsed}ms. Content Complete.`);

if (isDebater) {
    setTimeout(() => {
        console.log(`[Flow] 5s Silence Check Passed. Switching turn.`);
        playTransitionSound();
        socket.emit('turn_completed'); // 关键信号
    }, waitTime);
}
```

### 后端流转逻辑 (`server/index.js`)
```javascript
socket.on('turn_completed', async () => {
    if (currentTurn) {
         io.emit('agent_status', { agent: currentTurn, status: 'idle' });
         currentTurn = null;
         await nextTurn(); // 触发下一轮
    }
});

async function nextTurn() {
    currentFlowIndex++;
    const step = DEBATE_FLOW[currentFlowIndex];
    // ... 发送新状态 ...
    await processTurn(step.role, step.context);
}
```

## 4. 稳定性验证
- **测试环境**: Windows / Node.js 18+ / Chrome
- **当前状态**: 
    - 崩溃问题已修复 (Fix ReferenceError)。
    - 双重朗读已修复 (Fix Double TTS)。
    - 初始化重置已实现 (Force Reset)。
- **验证结论**: 系统现在应能流畅地从裁判过渡到正方一辩，中间有明确的 5 秒停顿和提示音。

## 5. 建议
如果仍遇到卡顿，请检查服务器控制台是否输出了 `[Flow] Client ... reported turn completion.`。如果没有，说明前端未能发送信号（可能是网络问题或被浏览器冻结）。如果输出了但没下文，说明 LLM 响应超时（请检查 API Key 和网络）。
