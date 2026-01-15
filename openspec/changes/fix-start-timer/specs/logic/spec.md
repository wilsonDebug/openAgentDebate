## ADDED Requirements

### Requirement: Immediate Start Feedback
The system SHALL provide immediate visual feedback upon starting the debate timer.
#### Scenario: Start Action
- **WHEN** the "Start Debate" command is issued
- **THEN** the system SHALL immediately indicate that the process has begun (e.g., "Judge is preparing...").
- **AND** the delay between command and first audio SHALL NOT appear as a system hang.

### Requirement: Timer Synchronization
The internal timer SHALL start counting exactly when the "Start" command is confirmed, not waiting for the first audio generation.
