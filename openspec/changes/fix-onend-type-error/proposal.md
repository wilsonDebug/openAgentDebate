# Change: Fix onEnd Type Error in TTS

## Why
The user reported `TypeError: onEnd is not a function` in `useTextToSpeech.js`. This occurs when the `onEnd` callback passed to the `speak` function is undefined or not a function, but the code attempts to execute it (likely in a timeout or error handler).

## What Changes
- **Guard Clauses**:
  - Add checks `if (typeof onEnd === 'function')` before calling `onEnd` in all places (success, error, timeout handlers).
  - Ensure `onEnd` is optional and safe to omit.

## Impact
- **Affected Specs**: `ui/tts`
- **Affected Code**: `frontend/src/hooks/useTextToSpeech.js`
