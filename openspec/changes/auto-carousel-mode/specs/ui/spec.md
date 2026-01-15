## ADDED Requirements

### Requirement: Automatic Turn Switching
The system SHALL automatically advance to the next speaker when the current turn is complete.
#### Scenario: Audio Finish
- **GIVEN** an agent is speaking
- **WHEN** the audio playback finishes
- **THEN** the system waits for a grace period (e.g., 3 seconds or immediate) and triggers the next turn.

### Requirement: Remove Manual Skip
The system SHALL NOT provide a manual "Skip" button in the primary interface.
#### Scenario: UI Layout
- **WHEN** the user views the audio controls
- **THEN** the "Skip" (⏭️) button is NOT visible.

### Requirement: Robust Error Recovery
The system SHALL proceed to the next turn if audio fails to load.
#### Scenario: Audio Error
- **WHEN** the TTS engine fails to load audio for a turn
- **THEN** the system waits 3 seconds and automatically advances to the next speaker.
