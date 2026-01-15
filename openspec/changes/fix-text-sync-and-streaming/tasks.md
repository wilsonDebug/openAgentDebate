# Implementation Tasks

## 1. Update useTextToSpeech.js
- [ ] 1.1 Change `speak` signature to `(text, role, options = {})`.
- [ ] 1.2 Destructure `onStart`, `onEnd`, `onError`, `onBoundary`, `pitch`, `rate`, `volume` from `options`.
- [ ] 1.3 Assign `utterance.onstart` and `utterance.onboundary`.
- [ ] 1.4 Update `getVoiceConfig` call to use the `role` argument.

## 2. Update DebatePage.jsx
- [ ] 2.1 Update `speak` call to include `onError` handler.
- [ ] 2.2 `onError` should set `setIsPreparing(false)` and `setIsStreaming(false)` and maybe show full text fallback.

## 3. Verification
- [ ] 3.1 Verify "Loading audio..." disappears once audio starts.
- [ ] 3.2 Verify text appears character-by-character (or word-by-word) in sync with audio.
