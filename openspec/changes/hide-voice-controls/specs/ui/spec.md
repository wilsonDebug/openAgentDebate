## ADDED Requirements

### Requirement: Hide Voice Controls
The system SHALL NOT display user interface elements for configuring voice settings or playback rate.
#### Scenario: Toolbar Check
- **WHEN** the user views the main toolbar
- **THEN** the "Voice Settings" (🔊) button is NOT visible.

#### Scenario: Audio Panel Check
- **WHEN** the user views the audio control panel
- **THEN** the "Rate" slider and "Voice Config" buttons are NOT visible.

### Requirement: Remove Placeholder Text
The system SHALL NOT display the "Waiting for speaker..." placeholder text.
#### Scenario: Idle State
- **WHEN** no agent is speaking
- **THEN** the speaker display area is either hidden or empty, without the "Waiting..." text.
