# Implementation Tasks

## 1. Fix onEnd Calls
- [ ] 1.1 In `useTextToSpeech.js`, locate all invocations of `onEnd()`.
- [ ] 1.2 Replace `if (onEnd) onEnd()` with `if (typeof onEnd === 'function') onEnd()`.
- [ ] 1.3 Check the empty text handler, `utterance.onend`, `utterance.onerror`, and fallback timeouts.

## 2. Verification
- [ ] 2.1 Reload and run debate.
- [ ] 2.2 Verify no console errors when a turn ends or errors out.
