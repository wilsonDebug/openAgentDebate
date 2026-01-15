# Change: Fix TTS Cutoff and Increase Delay

## Why
The user reported that agents stop reading before finishing and jump to the next turn immediately. This is likely due to:
1.  Chrome's 15-second TTS timeout bug (pausing long utterances).
2.  Insufficient delay between turns (currently 3s).

The user requested:
1.  Ensure full text is read.
2.  Wait 5 seconds *after* reading finishes before switching.

## What Changes
- **TTS Stability**:
  - Implement a "keep-alive" interval in `useTextToSpeech` that calls `window.speechSynthesis.resume()` every 10 seconds while speaking.
  - This prevents the browser from garbage collecting or pausing the active utterance.
- **Delay Update**:
  - Increase the auto-advance timeout from 3000ms to 5000ms.
- **Cancel Safety**:
  - Ensure `cancel()` sets a flag so that manually cancelled speech doesn't trigger the "next turn" logic (though in the auto-flow, `speak` calls `cancel`, so we must be careful not to break the chain. Actually, `speak` calls `cancel` to clear *prior* speech. The *current* speech's `onend` is what we care about).

## Impact
- **Affected Specs**: `ui/tts`
- **Affected Code**: `frontend/src/hooks/useTextToSpeech.js`
