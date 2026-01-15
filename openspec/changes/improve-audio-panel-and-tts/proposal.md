# Change: Improve Audio Panel and TTS Reliability

## Why
- The audio control panel obstructs content on small screens; users need to move it.
- Low-end devices require optimized drag performance.
- Debate content (TTS) reliability is critical; current implementation needs robust error handling and synchronization verification.

## What Changes
- **Audio Control Panel**:
  - Add smooth drag functionality (Touch/Mouse).
  - Add boundary detection.
  - Optimize rendering for low-end devices (CSS transforms + requestAnimationFrame).
- **TTS & Data Sync**:
  - Verify and enhance real-time message processing.
  - Add connection status checks before TTS.
  - Implement retry mechanism for failed speech.
  - Ensure UI updates are synchronized with audio state.

## Impact
- **Affected Specs**: `ui/control-panel`, `audio/tts` (will create deltas)
- **Affected Code**: 
  - `frontend/src/pages/DebatePage.jsx`
  - `frontend/src/hooks/useTextToSpeech.js`
