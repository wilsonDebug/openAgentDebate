## ADDED Requirements
### Requirement: Draggable Audio Control Panel
The Audio Control Panel SHALL be draggable by the user.

#### Scenario: Dragging on mobile
- **WHEN** user touches and moves the panel
- **THEN** the panel moves smoothly following the finger
- **AND** stays within screen boundaries

#### Scenario: Low-end device performance
- **WHEN** dragging occurs
- **THEN** no significant frame drops (use efficient CSS transforms)

## MODIFIED Requirements
### Requirement: Real-time Debate Speech
The system MUST reliably read out debate content as it arrives.

#### Scenario: Connection instability
- **WHEN** network fluctuates
- **THEN** system attempts to reconnect and resume speech queue
