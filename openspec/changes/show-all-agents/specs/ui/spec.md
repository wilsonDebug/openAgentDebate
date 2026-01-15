## ADDED Requirements

### Requirement: Full Agent Visibility
The system SHALL display the complete list of standard debate agents regardless of their current activity status.
#### Scenario: Agent List
- **GIVEN** the Member Panel is open
- **THEN** the list includes Proponent 1, Proponent 2, Proponent 3, Opponent 1, Opponent 2, Opponent 3, Judge, and Observer.

### Requirement: Dynamic Status Merge
The system SHALL update the status of these agents based on backend events without removing them from the list.
