# Change: Enhance Debate Flow and Reliability

## Why
The current debate system lacks precise synchronization between audio playback and text display, leading to a disjointed user experience. Additionally, network instability can cause audio delays, and the fixed-speed playback is too slow for efficient information consumption. The user has requested a comprehensive upgrade to support 200% playback speed with pitch preservation, streaming text display, and robust exception handling.

## What Changes
- **Audio Processing**:
  - Increase speech playback speed to 200% with pitch preservation.
  - Implement `onBoundary` event handling for word-level synchronization.
- **Flow Control**:
  - Implement streaming text display (word-by-word) synchronized with audio.
  - Enforce strict turn switching: Next turn only starts after BOTH text is fully displayed AND audio is fully played.
  - Add dynamic text display rate adjustment (±5% tolerance) to match 200% audio speed.
- **Reliability & Exception Handling**:
  - Add local buffering mechanism for network instability.
  - Auto-pause text display if audio loading is delayed.
  - Add manual "Skip/Sync" button for forced flow correction.
- **3D Visualization**:
  - Add role labels (Proponent/Opponent/Judge) to 3D Avatars for better identification.

## Impact
- **Affected Specs**: `debate-flow`, `3d-visualization` (minor)
- **Affected Code**: 
  - Frontend: `DebatePage.jsx`, `useTextToSpeech.js`, `Avatar.jsx`
  - Backend: `server/index.js` (turn management logic)
