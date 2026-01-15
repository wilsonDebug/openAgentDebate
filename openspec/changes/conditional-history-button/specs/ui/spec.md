## ADDED Requirements

### Requirement: Conditional History Access
The system SHALL only display the history access button for agents that have contributed to the debate.
#### Scenario: No History
- **GIVEN** an agent "Proponent 1" has not spoken yet
- **WHEN** the user views the Member Panel
- **THEN** the "History" button for "Proponent 1" is NOT visible.

#### Scenario: With History
- **GIVEN** "Proponent 1" has sent at least one message
- **WHEN** the user views the Member Panel
- **THEN** the "History" button is visible and clickable.

### Requirement: Smooth Transition
The system SHALL animate the appearance and disappearance of the history button.
#### Scenario: First Message
- **WHEN** a new message arrives for an agent
- **THEN** the button fades in (opacity 0 -> 1).
