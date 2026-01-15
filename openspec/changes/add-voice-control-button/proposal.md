# Change: Add Voice Control Button

## Why
Users need a convenient way to access the voice configuration settings. Currently, the access point is buried or less prominent. Adding a dedicated button in the main control toolbar improves accessibility and usability.

## What Changes
- **UI Enhancement**:
  - Add a "Voice Settings" button (icon: 🔊 or ⚙️) to the main control toolbar in `DebatePage.jsx`.
  - The button will toggle the `VoiceConfigPanel`.
  - Ensure responsive design and consistent styling with existing buttons.

## Impact
- **Affected Specs**: `ui`
- **Affected Code**: `frontend/src/pages/DebatePage.jsx`
