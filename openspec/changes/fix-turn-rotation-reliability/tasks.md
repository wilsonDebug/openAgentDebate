# Implementation Tasks

## 1. Frontend Logic Fixes
- [x] 1.1 In `DebatePage.jsx`, verify `lastMsg.role` casing handling. Ensure 'Judge' (and potentially 'judge') is covered in the `turn_completed` check.
- [x] 1.2 Add console logs for `turn_completed` emission debugging.
- [x] 1.3 (Optional) Implement a simple frontend timeout: if stuck in `isStreaming` for too long after audio should have ended, force completion.

## 2. Backend Watchdog & Logic
- [x] 2.1 In `server/index.js`, implement `TurnWatchdog` class or logic.
  - Monitor `currentTurn` state.
  - If status is `speaking_complete_waiting` for > 30s, log warning and force `nextTurn()`.
- [x] 2.2 Enhance `nextTurn` logic to ensure robust transition even if previous state was messy.
- [x] 2.3 Add detailed `[Flow]` logs for every state transition and signal receipt.

## 3. Verification
- [ ] 3.1 Simulate full debate flow.
- [ ] 3.2 Verify Judge -> Proponent transition works 100%.
- [ ] 3.3 Verify watchdog triggers if client disconnects during speech (simulate by closing tab).
