# Change: Enforce 3-Minute Turn Duration and 1.5x Speed

## Why
The user requested a strict timing control:
1.  **Speed**: 1.5x playback rate by default.
2.  **Turn Duration**: Must be at least 3 minutes (180,000 ms).
3.  **Switch Condition**: Turn switches ONLY when (Time >= 3m) AND (Content Finished).
4.  **No Cutoff**: If speech takes > 3m, it must finish.

## What Changes
- **TTS Hook**:
  - Remove the hardcoded 5s delay in `useTextToSpeech.js` to allow `DebatePage` to control precise timing.
- **Debate Logic**:
  - Set default `playbackRate` to 1.5.
  - In `DebatePage.jsx`, track `speechStartTime`.
  - In `onEnd`, calculate remaining time to reach 3 minutes.
  - If remaining > 0, wait. If < 0, wait a small buffer (e.g. 5s) for smoothness.

## Impact
- **Affected Specs**: `logic/timing`
- **Affected Code**: 
  - `frontend/src/pages/DebatePage.jsx`
  - `frontend/src/hooks/useTextToSpeech.js`
