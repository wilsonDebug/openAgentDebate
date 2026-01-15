## ADDED Requirements

### Requirement: Streaming Text Synchronization
The system MUST display debate text word-by-word, synchronized with the corresponding audio playback.

#### Scenario: Normal Playback
- **WHEN** an agent starts speaking
- **THEN** the text displayed in the message bubble MUST appear incrementally, matching the audio progress.

### Requirement: Event-Driven Turn Switching
The system MUST wait for the current turn's audio and text display to complete before advancing to the next turn.

#### Scenario: Turn Completion
- **WHEN** an agent's speech finishes AND the text is fully displayed
- **THEN** the client sends a `turn_completed` signal to the server
- **AND** the server triggers the next turn.

### Requirement: Audio Acceleration
The system MUST play audio at 200% speed by default.

#### Scenario: Speed Setting
- **WHEN** speech synthesis is triggered
- **THEN** the `rate` parameter MUST be set to `2.0`.
