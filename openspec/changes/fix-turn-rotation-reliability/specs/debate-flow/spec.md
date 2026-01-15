## ADDED Requirements

### Requirement: Turn Rotation Watchdog
The system SHALL monitor the duration of the `speaking_complete_waiting` state.
#### Scenario: Client Disconnect/Failure
- **WHEN** the system waits for client confirmation for more than 30 seconds
- **THEN** the system SHALL automatically log a warning and force a transition to the next turn.

### Requirement: Robust Completion Signal
The system SHALL accept turn completion signals from all active debate roles, including Judge.
#### Scenario: Judge Completion
- **WHEN** the Judge finishes speaking
- **THEN** the system SHALL trigger the start of the next debate round (e.g., Proponent 1).

## MODIFIED Requirements

### Requirement: Turn Switching Latency
**Old**: No specific requirement.
**New**: The system SHALL process the `turn_completed` signal and initiate the next turn within 500ms.
