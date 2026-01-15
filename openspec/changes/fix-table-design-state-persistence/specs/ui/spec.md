## ADDED Requirements

### Requirement: State Persistence on Re-open
The system SHALL restore the previously confirmed configuration when the panel is re-opened.
#### Scenario: Re-opening Panel
- **GIVEN** the user previously confirmed "Theater" mode with 20 people
- **WHEN** the user re-opens the Table Design Panel
- **THEN** the "Theater" button is active
- **AND** the number input shows "20".

### Requirement: State Synchronization
The component SHALL synchronize its internal state with new props whenever they change.
#### Scenario: Prop Update
- **WHEN** the parent component updates `initialConfig`
- **THEN** the internal `tempShape` and `tempNumPeople` states update to match.
