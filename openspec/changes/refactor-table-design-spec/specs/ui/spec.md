## ADDED Requirements

### Requirement: Dynamic Shape Options
The system SHALL render shape selection buttons dynamically from a configuration array.

### Requirement: Render Safety
The system SHALL use `requestAnimationFrame` for preview updates to ensure frame alignment.

### Requirement: Error Feedback
The system SHALL display a visible error message if the preview generation fails.
#### Scenario: Calculation Error
- **WHEN** an invalid input causes a calculation error
- **THEN** an error message is displayed in the panel
- **AND** the preview is NOT updated.

### Requirement: Hidden Entry
The "Table Size Calculator" button SHALL be hidden from the main toolbar.
