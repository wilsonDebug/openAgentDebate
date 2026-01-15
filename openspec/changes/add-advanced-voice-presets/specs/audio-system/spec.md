## ADDED Requirements

### Requirement: Advanced Voice Presets
The system SHALL provide predefined voice modes for quick configuration.
#### Scenario: Selecting Uncle Mode
- **WHEN** the user selects "Middle-aged Uncle" from the Voice Mode dropdown
- **THEN** the Pitch is set to ~0.7, Rate to ~0.9, and a Male voice is automatically selected if available.

### Requirement: Gender-Based Voice Selection
The system SHALL attempt to select a voice matching the preset's gender.
#### Scenario: Female Preset
- **WHEN** a "Young Girl" preset is applied
- **THEN** the system prioritizes voices with "Female", "Woman", or known female names (e.g., "Xiaoxiao") in their metadata.
