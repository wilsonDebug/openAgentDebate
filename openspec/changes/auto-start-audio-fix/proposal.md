# Change: Auto Start Audio and Fix TTS Error

## Why
1. **User Request**: The user wants to remove the "Click anywhere to enable audio" overlay. The system should automatically start reading text when new messages arrive after the debate starts.
2. **Error Fix**: A `TypeError: Cannot read properties of undefined (reading 'toLowerCase')` was reported in `useTextToSpeech.js`. This likely happens when `role` is undefined/null in `getVoiceConfig`.

## What Changes
- **Remove Overlay**:
  - Delete the "ui-overlay" click-to-start mask in `DebatePage.jsx`.
  - Ensure audio context/speech starts automatically (browsers might block this without interaction, but user explicitly asked to remove the mask. We will remove the mask and rely on the "Start Debate" button click to unlock audio context).
- **Fix TTS Error**:
  - In `useTextToSpeech.js`, add a guard clause in `getVoiceConfig` to handle `role` being undefined or null. Default to empty string or 'unknown'.
- **Auto-Play Logic**:
  - Verify that when `messages` update, `speak` is triggered automatically (this logic likely exists but needs to be robust without the overlay gate).

## Impact
- **Affected Specs**: `ui/audio-control`
- **Affected Code**: 
  - `frontend/src/pages/DebatePage.jsx`
  - `frontend/src/hooks/useTextToSpeech.js`
