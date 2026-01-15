# Implementation Tasks

## 1. Core Logic & Hook Updates
- [x] 1.1 Update `useTextToSpeech.js` to accept a configuration object.
- [x] 1.2 Implement `getVoiceConfig(role)` to read from the dynamic configuration state.
- [x] 1.3 Add `previewVoice(config, text)` function to the hook.

## 2. UI Implementation
- [x] 2.1 Create `VoiceConfigPanel.jsx`.
  - Implement 3-column layout.
  - Add sliders for Pitch (0.5-2.0) and Rate (0.5-2.0).
  - Add Voice selector (filtered by language).
  - Add "Preview" button with waveform animation.
  - Add "Reset" and "Save" buttons.
  - Add Import/Export functionality.
- [x] 2.2 Define default presets for Judge, Proponent, and Opponent.

## 3. Integration
- [x] 3.1 Add "Voice Settings" button to `DebatePage.jsx` (e.g., near Audio Panel).
- [x] 3.2 Lift voice configuration state to `DebatePage` or a Context, so it persists and is accessible to `useTextToSpeech`.
- [x] 3.3 Ensure `localStorage` persistence works on page reload.

## 4. Verification
- [ ] 4.1 Verify distinct voices for each role during debate.
- [ ] 4.2 Verify persistence after refresh.
- [ ] 4.3 Verify Import/Export.
