# Implementation Tasks

## 1. Update useTextToSpeech.js
- [ ] 1.1 In `utterance.onerror` handler, inspect `e.error`.
- [ ] 1.2 If `e.error` is 'interrupted' or 'canceled':
  - Log a debug message (or suppress).
  - Do **not** trigger the `onError` callback (which resets UI to "error state").
  - Do **not** trigger the 5s auto-advance (since this usually means a new `speak` call just happened which has its own logic).
- [ ] 1.3 Ensure `keepAlive` interval is cleared in all cases.

## 2. Verification
- [ ] 2.1 Trigger rapid speech changes.
- [ ] 2.2 Verify no red errors in console.
- [ ] 2.3 Verify flow continues normally.
