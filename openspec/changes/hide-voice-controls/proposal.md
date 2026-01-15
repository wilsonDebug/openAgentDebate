# Change: Hide Voice Controls and Remove Redundant UI

## Why
The user requested to hide all voice configuration options and remove a specific redundant UI element (the empty "Waiting for speaker" div). This streamlines the interface and prevents user access to voice settings as requested.

## What Changes
- **UI Cleanup**:
  - Remove the "Waiting for speaker..." container (`current-speaker-display`) from `DebatePage.jsx` if it's confirmed redundant.
  - Remove the "Voice Settings" button (🔊) from the main toolbar.
  - Hide/Remove the "Rate" slider in the audio control panel.
  - Remove the "Voice Settings" button in the audio control panel (if any remain).
- **Code Cleanup**:
  - Remove `showVoiceConfig` state and related handlers in `DebatePage.jsx` if no longer used.
  - (Optional) Keep `VoiceConfigPanel.jsx` file but detach it from the UI, or delete if full removal is implied (assuming "Hide" means UI removal, keeping code for potential future use is safer unless "delete code" is explicit. User said "remove invalid element" for the div, and "hide voice settings". I will interpret "hide" as removing entry points).

## Impact
- **Affected Specs**: `ui`
- **Affected Code**: `frontend/src/pages/DebatePage.jsx`
