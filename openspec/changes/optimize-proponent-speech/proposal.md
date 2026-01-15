# Change: Optimize Proponent Speech Control

## Why
The user requires a robust speech control mechanism, particularly for the Proponent, to ensure no premature switching occurs. This includes integrity checks (complete sentences), strict timing (2s+ silence), and protection against forced switching.

## What Changes
- **Content Integrity**:
  - Implement a check in `DebatePage.jsx` to verify if the message ends with valid punctuation (`. ? ! 。 ！？`).
  - If incomplete, logically handle it (e.g., treat as valid but log warning, or append pause).
- **Switch Protection**:
  - Disable the "Next Turn" button in the UI while `isSpeaking` or `isPreparing` is true.
  - This prevents manual override during active speech.
- **Timing Logic**:
  - The `useTextToSpeech` hook already implements a 5s delay (satisfying the >2s requirement). We will verify this logic is robust.
- **Start/End Detection**:
  - Leverage existing `onStart` / `onEnd` callbacks to enforce the state lock.

## Impact
- **Affected Specs**: `logic/speech-control`
- **Affected Code**: 
  - `frontend/src/pages/DebatePage.jsx`
  - `frontend/src/hooks/useTextToSpeech.js`
