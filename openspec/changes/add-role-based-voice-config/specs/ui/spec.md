## ADDED Requirements

### Requirement: Role-Based Voice Customization
The system SHALL allow users to configure distinct voice parameters for Judge, Proponent, and Opponent roles.
#### Scenario: Customizing Judge Voice
- **WHEN** the user opens the Voice Config Panel and selects "Judge"
- **THEN** they can adjust Pitch, Rate, and Voice, and hear a preview.

### Requirement: Voice Presets
The system SHALL provide default presets for each role.
#### Scenario: Reset to Defaults
- **WHEN** the user clicks "Restore Defaults"
- **THEN** Judge becomes Low Pitch/Slow; Proponent becomes High Pitch/Fast; Opponent becomes Medium Pitch/Medium Speed.

### Requirement: Configuration Persistence
The system SHALL save voice configurations to local storage.
#### Scenario: Page Reload
- **WHEN** the user refreshes the page
- **THEN** their custom voice settings are retained.

### Requirement: Import/Export
The system SHALL support exporting voice configs to JSON and importing them.
