## ADDED Requirements

### Requirement: Auto-Audio Initialization
The system SHALL NOT require a dedicated full-screen overlay to enable audio.
#### Scenario: Audio Start
- **GIVEN** the debate page is loaded
- **WHEN** the user clicks "Start Debate" (or any functional button)
- **THEN** audio playback is enabled for subsequent messages.

### Requirement: Robust Voice Configuration
The system SHALL handle missing role information gracefully without crashing.
#### Scenario: Missing Role
- **WHEN** `getVoiceConfig` is called with `null` or `undefined` role
- **THEN** it returns a default configuration instead of throwing `TypeError`.
