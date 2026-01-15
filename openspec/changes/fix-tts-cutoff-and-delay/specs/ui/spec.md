## ADDED Requirements

### Requirement: Playback Continuity
The system SHALL prevent the browser from pausing or cutting off long speech utterances.
#### Scenario: Long Speech
- **GIVEN** an agent is reading a long paragraph (>15 seconds)
- **WHEN** playback continues
- **THEN** the audio SHALL NOT stop prematurely.

### Requirement: Turn Transition Delay
The system SHALL wait for a fixed duration after speech completion before advancing.
#### Scenario: Turn End
- **WHEN** the audio playback finishes successfully
- **THEN** the system SHALL wait **5 seconds**.
- **AND** THEN trigger the next turn.
