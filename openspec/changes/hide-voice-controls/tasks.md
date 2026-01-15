# Implementation Tasks

## 1. Remove "Waiting for Speaker" Div
- [ ] 1.1 In `DebatePage.jsx`, locate the `div.current-speaker-display` containing the "Waiting for speaker..." text.
- [ ] 1.2 Verify if it has other uses (it displays current speaker name when active).
  - *Analysis*: The user asked to remove the *invalid* element. If it displays "Waiting...", it's likely the placeholder state. The container itself is used for active speaker display.
  - *Refinement*: I should ONLY remove the "Waiting for speaker..." text/span, or hide the container *when* it's empty/waiting. If the user wants the *entire* div removed if "confirmed invalid", I must check if it ever shows valid data. It does: `currentSpeakerId ? (...) : (...)`.
  - *Decision*: The user pointed to the specific `div` with `Waiting for speaker...`. If I remove the *entire* logic branch for the placeholder, it's safer. If the user wants the entire *component* removed, I need to check if they still want to see *who is speaking*. Assuming they just want the "Waiting" clutter gone.

## 2. Hide Voice Settings UI
- [ ] 2.1 In `DebatePage.jsx`, remove the "🔊" button from the main toolbar.
- [ ] 2.2 In `DebatePage.jsx`, remove the "Voice Config" button/logic from the Audio Panel (if present).
- [ ] 2.3 In `DebatePage.jsx`, remove/hide the "Rate" slider in the Audio Panel.
- [ ] 2.4 Remove `VoiceConfigPanel` import and usage in `DebatePage.jsx`.

## 3. Verification
- [ ] 3.1 Verify "Waiting for speaker" text is gone.
- [ ] 3.2 Verify active speaker display still works (if I only removed the placeholder).
- [ ] 3.3 Verify Voice Settings button is gone.
- [ ] 3.4 Verify Rate slider is gone.
