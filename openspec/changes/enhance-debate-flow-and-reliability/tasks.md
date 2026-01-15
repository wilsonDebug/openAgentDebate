# Implementation Tasks

## 1. 3D Visualization Enhancements
- [x] 1.1 Update `Avatar.jsx` to display role labels below the name.
- [x] 1.2 Update `Scene.jsx` to pass the `role` prop to `Avatar` components.

## 2. Audio & TTS Core Improvements
- [x] 2.1 Update `useTextToSpeech.js` to default to rate 2.0 with pitch preservation.
- [x] 2.2 Implement `onBoundary` event support in `speak` function options.
- [x] 2.3 Verify audio file loading and error handling (add detailed error logs).

## 3. Frontend Streaming & Flow Control
- [x] 3.1 Implement `StreamingMessage` logic in `DebatePage.jsx` (state: `isStreaming`, `streamingContent`).
- [x] 3.2 Update `speak` call in `DebatePage.jsx` to use `onBoundary` for real-time text updates.
- [x] 3.3 Implement synchronization logic: Ensure next turn triggers ONLY after `onEnd`.
- [x] 3.4 Add Manual Skip/Sync button in `DebatePage.jsx`.

## 4. Reliability & Buffering
- [x] 4.1 Implement local buffering strategy: Prefetch next audio if possible (or handle loading state gracefully).
- [x] 4.2 Add "Loading..." indicator or pause text display when audio is stalling (monitor `onmark` or `onstart` latency).
- [x] 4.3 Implement dynamic rate adjustment logic (if `onBoundary` isn't precise enough, adjust text speed).

## 5. Backend Coordination
- [x] 5.1 Ensure backend waits for `turn_completed` event before switching turns (already partially done, verify).
- [x] 5.2 Handle potential race conditions if multiple `turn_completed` events are sent.

## 6. Verification
- [ ] 6.1 Test 200% speed quality.
- [ ] 6.2 Test sync accuracy (text vs audio).
- [ ] 6.3 Test manual skip button.
- [ ] 6.4 Test behavior under simulated network lag (local buffering).
