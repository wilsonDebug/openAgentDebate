## ADDED Requirements

### Requirement: Streaming Text Synchronization
The system SHALL display debate content word-by-word, synchronized with the audio playback.
#### Scenario: Normal Playback
- **WHEN** the agent starts speaking
- **THEN** the text should appear progressively, matching the audio speed (approx. 200% normal rate).

### Requirement: Event-Driven Turn Switching
The system SHALL NOT switch to the next debater until the current debater has finished speaking AND the full text is displayed.
#### Scenario: Turn Completion
- **WHEN** the audio finishes playing
- **THEN** the system sends a `turn_completed` signal to the backend to initiate the next turn.

### Requirement: Audio Acceleration
The system SHALL play audio at 200% speed by default while preserving pitch.
#### Scenario: Speed Check
- **WHEN** audio plays
- **THEN** it is twice as fast as normal but pitch remains natural.

### Requirement: Manual Flow Control
The system SHALL provide a manual control to skip the current turn or force synchronization.
#### Scenario: Stuck State
- **WHEN** the audio hangs or fails to complete
- **THEN** the user can click a "Skip" button to force the turn completion.

### Requirement: Network Resilience
The system SHALL handle audio loading delays without desynchronizing text.
#### Scenario: Slow Network
- **WHEN** audio takes time to load
- **THEN** text display pauses until audio starts (triggered by `onstart` or `onboundary`).
