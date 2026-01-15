# Change: Add Advanced Voice Presets

## Why
Users require distinct voice personas (e.g., "Middle-aged Uncle", "Young Girl") to enhance the debate experience. Manual tuning of pitch and rate is often insufficient or difficult for users to get right.

## What Changes
- **Voice Configuration Panel**:
  - Add a "Voice Mode" selector with presets:
    - **Middle-aged Uncle (中年大叔)**: Low pitch, slower rate, male voice.
    - **Young Girl (年轻小妹)**: High pitch, faster rate, female voice.
    - **Middle-aged Sister (中年大姐)**: Medium pitch, normal rate, female voice.
  - Applying a preset automatically updates Pitch, Rate, and attempts to select a matching Gender voice from available system voices.
- **Voice Logic**:
  - Enhance `useTextToSpeech` (or the panel logic) to heuristically select voices based on "Male"/"Female" tags in voice names if available.

## Impact
- **Affected Specs**: `audio-system`
- **Affected Code**: `frontend/src/components/VoiceConfigPanel.jsx`
