## ADDED Requirements

### Requirement: Callback Safety
The system SHALL verify that `onEnd` and `onError` callbacks are functions before invoking them.
#### Scenario: Missing Callback
- **WHEN** `speak` is called without an `onEnd` callback
- **AND** the speech finishes
- **THEN** the system SHALL NOT throw a TypeError.
