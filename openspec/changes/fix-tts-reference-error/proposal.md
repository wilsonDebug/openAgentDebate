# Change: Fix TTS Reference Error

## Why
The user reported a `ReferenceError: Cannot access 'cancel' before initialization` in `useTextToSpeech.js`. This is caused by `cancel` being used in `speak`'s dependency array and body *before* `cancel` itself is defined (due to `const` hoisting rules in block scope or simply definition order in the hook).

## What Changes
- **Refactoring**:
  - Move the `cancel` function definition *above* the `speak` function definition.
  - Or, use function hoisting (declare as `function cancel() {}`) but inside hooks, standard practice is to reorder `const` definitions.
- **Verification**:
  - Ensure `speak` can call `cancel` without error.
  - Ensure `useTextToSpeech` hook initializes correctly.

## Impact
- **Affected Specs**: `ui/tts`
- **Affected Code**: `frontend/src/hooks/useTextToSpeech.js`
