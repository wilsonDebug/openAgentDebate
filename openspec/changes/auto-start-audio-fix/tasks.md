# Implementation Tasks

## 1. Fix TTS TypeError
- [ ] 1.1 In `useTextToSpeech.js`, inside `getVoiceConfig`, add: `if (!role) return { ...defaults };` or `const r = (role || '').toLowerCase();`.

## 2. Remove Audio Overlay
- [ ] 2.1 In `DebatePage.jsx`, remove the `hasInteracted` state and the overlay `div` that prompts "Click anywhere to enable audio".
- [ ] 2.2 Ensure the "Start Debate" button or any initial interaction is sufficient to initialize audio if needed (Web Audio API usually requires *one* user gesture). Since "Start Debate" is a button, clicking it counts as the gesture.

## 3. Verification
- [ ] 3.1 Verify no overlay on load.
- [ ] 3.2 Verify `TypeError` is gone when `role` might be missing.
- [ ] 3.3 Verify audio starts playing when debate messages appear.
