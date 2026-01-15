# Change: Fix TTS Interrupted Error

## Why
The user provided logs showing `TTS Error` and `[TTS] Error speaking for role: ...`.
This typically happens when `speechSynthesis.cancel()` is called while an utterance is speaking, triggering the `onerror` event with error code `interrupted` or `canceled`.
Since our `speak` function calls `cancel()` at the beginning to clear previous speech, this error is expected behavior but treated as a failure, causing error logs and potentially triggering fallback logic unnecessarily.

## What Changes
- **Error Handling**:
  - In `useTextToSpeech.js`, inside `utterance.onerror`:
    - Check if `e.error === 'interrupted'` or `e.error === 'canceled'`.
    - If so, ignore it (do not call `onError` callback, do not log as error).
    - Or, treat it as a "soft" stop.
- **Log Noise Reduction**:
  - Only log actual errors (network, synthesis-failed, etc.).

## Impact
- **Affected Specs**: `ui/tts`
- **Affected Code**: `frontend/src/hooks/useTextToSpeech.js`
