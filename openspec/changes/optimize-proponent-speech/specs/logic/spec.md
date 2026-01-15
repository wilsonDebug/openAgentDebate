## ADDED Requirements

### Requirement: Switch Protection
The system SHALL prevent manual turn switching while an agent is actively speaking.
#### Scenario: Active Speech
- **GIVEN** an agent is speaking (`isSpeaking` is true)
- **WHEN** the user attempts to click "Next Turn"
- **THEN** the action SHALL be ignored
- **AND** the button SHALL appear disabled.

### Requirement: Content Integrity
The system SHALL verify that the text content appears to be a complete sentence before processing the turn completion.
#### Scenario: Sentence Check
- **WHEN** a message is received
- **THEN** the system checks for terminal punctuation (`. ? ! 。 ！？`).
- **IF** punctuation is missing, a warning SHALL be logged (but playback proceeds to avoid stalling).

### Requirement: Silence Buffer
The system SHALL wait for a minimum of 2 seconds (implemented as 5s) of silence after speech ends before automatically advancing.
