# Implementation Tasks

## 1. Code Refactoring
- [ ] 1.1 In `useTextToSpeech.js`, move the `const cancel = useCallback(...)` block to appear *before* `const speak = useCallback(...)`.
- [ ] 1.2 Verify dependency arrays are correct after reordering.

## 2. Verification
- [ ] 2.1 Reload the page and ensure no `ReferenceError` appears in console.
- [ ] 2.2 Verify TTS still works (Start Debate -> Audio plays).
