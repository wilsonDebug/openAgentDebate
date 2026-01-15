## 1. Frontend Implementation
- [x] 1.1 Implement `StreamingMessage` logic in `DebatePage.jsx`.
- [x] 1.2 Update `useTextToSpeech` to fully support `onBoundary` and `onEnd` callbacks with 200% speed.
- [x] 1.3 Integrate `turn_completed` socket emission upon playback completion.

## 2. Backend Implementation
- [x] 2.1 Remove `setTimeout` rotation logic.
- [x] 2.2 Add `turn_completed` event listener to trigger `nextTurn`.

## 3. Verification
- [ ] 3.1 Verify text appears in sync with audio.
- [ ] 3.2 Verify next turn only starts after audio ends.
- [ ] 3.3 Verify 200% speed setting.
