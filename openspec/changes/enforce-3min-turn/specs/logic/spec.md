## ADDED Requirements

### Requirement: Minimum Turn Duration
The system SHALL ensure a turn lasts at least 3 minutes.
#### Scenario: Short Speech
- **GIVEN** an agent finishes speaking in 1 minute
- **WHEN** the speech ends
- **THEN** the system SHALL wait 2 minutes before switching turns.

#### Scenario: Long Speech
- **GIVEN** an agent speaks for 4 minutes
- **WHEN** the speech ends
- **THEN** the system SHALL switch turns (after a brief buffer), NOT cutting off the speech at 3 minutes.

### Requirement: Default Speed
The system SHALL default to 1.5x playback speed.
