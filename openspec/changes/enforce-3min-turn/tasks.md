# Implementation Tasks

## 1. Update useTextToSpeech.js
- [ ] 1.1 Remove `setTimeout(..., 5000)` wrappers in `onEnd` and `onError`.
- [ ] 1.2 Call callbacks immediately (or with minimal 500ms buffer).

## 2. Update DebatePage.jsx
- [ ] 2.1 Change `playbackRate` default state to `1.5`.
- [ ] 2.2 Add `speechStartTimeRef`.
- [ ] 2.3 In `speak` options:
  - `onStart`: Set `speechStartTimeRef.current = Date.now()`.
  - `onEnd`:
    - `elapsed = Date.now() - speechStartTimeRef.current`.
    - `minDuration = 3 * 60 * 1000`.
    - `delay = elapsed < minDuration ? (minDuration - elapsed) : 5000`.
    - Log: `[Timing] Speech: ${elapsed}ms. Wait: ${delay}ms. Total: ${elapsed + delay}ms`.
    - `setTimeout(() => emit('turn_completed'), delay)`.

## 3. Verification
- [ ] 3.1 Verify 1.5x speed.
- [ ] 3.2 Verify short speech waits ~3 mins.
- [ ] 3.3 Verify long speech finishes completely.
