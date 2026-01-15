# Implementation Tasks

## 1. UI Protection
- [ ] 1.1 In `DebatePage.jsx`, locate the "Next Turn" (`btn next`) button.
- [ ] 1.2 Add `disabled={isSpeaking || isPreparing}` prop to prevent manual switching during speech.
- [ ] 1.3 Add visual feedback (opacity/cursor) for the disabled state.

## 2. Integrity Check
- [ ] 2.1 In `DebatePage.jsx`, before calling `speak`, check `lastMsg.content`.
- [ ] 2.2 Verify it ends with `/[.!?。！？]$/`.
- [ ] 2.3 Log a validation message: `[SpeechControl] Content integrity check: PASS/FAIL`.

## 3. Verification
- [ ] 3.1 Start debate.
- [ ] 3.2 Try to click "Next Turn" while agent is speaking (should be disabled).
- [ ] 3.3 Verify in console that integrity checks are passing.
- [ ] 3.4 Confirm the 5s delay persists.
