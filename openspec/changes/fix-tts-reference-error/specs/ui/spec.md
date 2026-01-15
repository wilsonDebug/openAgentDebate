## ADDED Requirements

### Requirement: Code Stability
The system hooks SHALL NOT throw initialization errors due to variable hoisting or ordering issues.
#### Scenario: Hook Initialization
- **WHEN** the `useTextToSpeech` hook is initialized
- **THEN** it completes without throwing `ReferenceError`.

### Requirement: Function Availability
Internal helper functions (like `cancel`) SHALL be defined before they are referenced by other functions (like `speak`).
