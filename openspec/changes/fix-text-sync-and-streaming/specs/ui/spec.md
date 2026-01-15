## ADDED Requirements

### Requirement: Text-Audio Sync
The system SHALL display text content progressively in synchronization with the audio playback.
#### Scenario: Text Streaming
- **WHEN** the TTS engine reads a word or sentence boundary
- **THEN** the displayed text SHALL update to include the spoken content.

### Requirement: Loading State Management
The system SHALL correctly manage the "Loading audio..." state.
#### Scenario: Playback Start
- **WHEN** audio playback starts (`onStart`)
- **THEN** the "Loading audio..." indicator SHALL be removed.

#### Scenario: Playback Error
- **WHEN** audio playback fails to start (`onError`)
- **THEN** the "Loading audio..." indicator SHALL be removed
- **AND** the full text SHALL be displayed immediately.
