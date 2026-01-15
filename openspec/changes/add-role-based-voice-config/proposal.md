# Change: Add Role-Based Voice Configuration

## Why
The current system uses hardcoded voice settings or simple defaults. Users requested a comprehensive voice configuration system to customize the auditory experience for different roles (Judge, Proponent, Opponent), enhancing immersion and character distinction.

## What Changes
- **Voice Configuration Module**:
  - A new UI panel (`VoiceConfigPanel`) with a 3-column layout for Judge, Proponent, and Opponent.
  - Configurable parameters: Voice (Lang/Gender), Pitch (0.5-2.0), Rate (0.5-2.0).
  - Presets: "Court Mode" (Judge), "Debate Mode" (Proponent), "Rebuttal Mode" (Opponent).
- **Persistence**:
  - Save/Load settings to `localStorage`.
  - Import/Export settings as JSON.
- **Preview**:
  - Real-time TTS preview button for each role.
  - Simulated waveform visualization (CSS animation).
- **Integration**:
  - Update `useTextToSpeech` to respect these dynamic configurations instead of hardcoded logic.

## Impact
- **Affected Specs**: `ui`, `audio-system`
- **Affected Code**: `frontend/src/components/VoiceConfigPanel.jsx`, `frontend/src/hooks/useTextToSpeech.js`, `frontend/src/pages/DebatePage.jsx`
