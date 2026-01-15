# Implementation Tasks

## 1. Update useTextToSpeech.js
- [ ] 1.1 Increase `setTimeout` delay to **5000ms** in `onEnd` and `onError` handlers.
- [ ] 1.2 Add `useEffect` or interval logic to call `synth.resume()` every ~10s if `isSpeaking` is true.
  - Suggestion: `setInterval(() => { if (synth.speaking && synth.paused) synth.resume(); }, 10000);` or just unconditional `resume()` to keep it alive.
- [ ] 1.3 Verify `cancel` logic doesn't break new speech starts.

## 2. Verification
- [ ] 2.1 Verify speech doesn't cut off for long texts.
- [ ] 2.2 Verify a distinct 5-second pause occurs after the voice stops before the next agent appears.
