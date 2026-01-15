# Implementation Tasks

## 1. UI Updates
- [ ] 1.1 In `VoiceConfigPanel.jsx`, add a "Voice Mode" dropdown for each role.
- [ ] 1.2 Implement the preset application logic:
  - **Uncle**: Pitch 0.7, Rate 0.9, Gender 'male'.
  - **Girl**: Pitch 1.4, Rate 1.2, Gender 'female'.
  - **Sister**: Pitch 1.1, Rate 1.0, Gender 'female'.
- [ ] 1.3 Implement voice auto-selection logic: Search `availableVoices` for names containing "Male"/"Female" or "Xiaoxiao"/"Yunyang" (common Azure names) to match the preset gender.

## 2. Testing
- [ ] 2.1 Verify that selecting "Uncle" switches to a lower pitch and (if available) a male voice.
- [ ] 2.2 Verify that "Girl" switches to a higher pitch and female voice.
