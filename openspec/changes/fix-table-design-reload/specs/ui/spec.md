## ADDED Requirements

### Requirement: Interaction Stability
The system SHALL prevent rapid-fire events from causing inconsistent state.
#### Scenario: Rapid Clicking
- **WHEN** the user clicks shape buttons multiple times within 300ms
- **THEN** only the final selection triggers a heavy preview update (debounced).

### Requirement: External Lifecycle Control
The system SHALL support external triggers for refreshing its internal state/preview.
#### Scenario: Dynamic Control Prop
- **WHEN** the `dynamicControl.canvasRefresh` prop changes
- **THEN** the component SHALL force a re-calculation and emission of its current configuration.

### Requirement: Render Safety
The system SHALL use `requestAnimationFrame` for visual updates to prevent layout thrashing.
