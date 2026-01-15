# Change: Fix Text Streaming and Sync

## Why
The user reported that text is stuck at "Loading audio..." or not displaying in sync with audio. This is because the `useTextToSpeech` hook's `speak` function signature does not match what `DebatePage` provides, and it lacks support for `onStart` and `onBoundary` events which are required for the text streaming effect.

## What Changes
- **Hook Signature Update**: Change `speak(text, onEnd, onError, config)` to `speak(text, role, options)`.
- **Event Support**: Implement `onStart` and `onBoundary` in the `speak` function.
- **DebatePage Update**: Add `onError` handler to `speak` call to ensure UI state resets if TTS fails.

## Impact
- **Affected Specs**: `ui/tts`
- **Affected Code**: 
  - `frontend/src/hooks/useTextToSpeech.js`
  - `frontend/src/pages/DebatePage.jsx`
