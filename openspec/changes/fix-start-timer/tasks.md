# Implementation Tasks

## 1. Diagnosis & Fix
- [ ] 1.1 Check `server/index.js`: `socket.on('start_debate')`.
  - It calls `initializeAgents()`, then `io.emit('debate_status', { status: 'running' })`, then `startAutoRotation()`, then `nextTurn()`.
  - `nextTurn` sends a system message `进入阶段：裁判开场` and then `processTurn`.
  - `processTurn` calls LLM (`agent.speak`). **This is the bottleneck**.
  - If LLM takes time (e.g. 10s), the user sees "Timer Start" (or button click) but nothing happens for 10s.
- [ ] 1.2 **Optimization**:
  - Add an immediate feedback message "System: Debate starting, Judge is preparing..." so user knows it's loading.
  - Or, pre-generate the opening statement? (Likely dynamic).
  - Ensure the frontend shows a "Thinking..." or "Preparing..." state for the active agent (Judge) immediately.

## 2. Frontend Feedback
- [ ] 2.1 In `DebatePage.jsx`, ensure `agentsStatus` update (which `processTurn` emits as `thinking`) is visually prominent.
- [ ] 2.2 Verify if `Judge` status becomes `thinking` immediately.

## 3. Verification
- [ ] 3.1 Click Start.
- [ ] 3.2 Should see "Judge is thinking" status immediately.
- [ ] 3.3 Should hear audio as soon as LLM returns.
