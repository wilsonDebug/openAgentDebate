## ADDED Requirements

### Requirement: Shape Selection Robustness
The system SHALL ensure that clicking any shape button updates the internal state and triggers the preview callback.
#### Scenario: Switching Shapes
- **WHEN** the user clicks "Rectangular" then "Round"
- **THEN** the UI updates the active button class immediately
- **AND** the `onPreviewChange` callback is fired with the new shape.

### Requirement: State Initialization
The system SHALL initialize the panel with valid default values or provided props upon mounting.
#### Scenario: Re-opening Panel
- **WHEN** the user closes and re-opens the panel
- **THEN** the panel is interactive immediately (no "stuck" state).
