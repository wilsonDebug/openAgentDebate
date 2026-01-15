# Implementation Tasks

## 1. UI Updates
- [ ] 1.1 In `DebatePage.jsx`, locate the Audio Control Panel.
- [ ] 1.2 Remove the "Skip" (⏭️) button and its container.
- [ ] 1.3 Adjust layout styles to remove gaps left by the button.

## 2. Auto-Advance Logic
- [ ] 2.1 In `DebatePage.jsx` (or `useTextToSpeech`), implement the auto-advance logic.
  - Current logic likely waits for manual interaction or audio end.
  - Add a `useEffect` or modify `onEnd` callback of TTS to trigger `handleNextTurn` automatically.
  - **Constraint**: "Every 3 seconds".
    - If audio is *shorter* than 3s, wait until 3s total elapsed?
    - If audio is *longer* than 3s, wait for audio to finish? (Prioritizing "Sync with audio").
    - If no audio (error), wait 3s then next.
- [ ] 2.2 Implement `handleAudioError` to trigger the auto-advance timer (3s) to skip the failed turn.

## 3. Verification
- [ ] 3.1 Verify "Skip" button is gone.
- [ ] 3.2 Verify system automatically moves to next speaker after audio ends.
- [ ] 3.3 Verify 3s delay/interval behavior (especially on error).
