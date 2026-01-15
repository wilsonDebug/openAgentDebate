## Why
The current debate system displays the full text immediately, while the audio plays separately. This creates a disconnect between what the user reads and hears. Additionally, the debate flow is timer-based, which doesn't account for variable speech durations, leading to overlaps or awkward silences.

## What Changes
- **Streaming Text Display**: Text will appear word-by-word, synchronized with the audio playback.
- **Event-Driven Flow Control**: The next turn will only trigger after the current speaker has finished both speaking and displaying text.
- **Audio Acceleration**: Default speech rate set to 200% with pitch preservation (via Web Speech API native capabilities).
- **Synchronization**: Using `onboundary` events from the Web Speech API to drive text rendering.

## Impact
- **User Experience**: Highly improved immersion and readability.
- **Architecture**: Shift from timer-based to event-based turn management (Frontend drives Backend).
- **Performance**: Minimal impact; efficient DOM updates required for streaming text.
