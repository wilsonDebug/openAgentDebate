# Change: Auto Carousel Mode Implementation

## Why
The user requested to remove the "Skip" button and implement an automatic carousel mode for the debate flow. This involves auto-advancing speakers every 3 seconds while ensuring audio synchronization and robust error handling.

## What Changes
- **Debate Logic**:
  - Implement a timer-based auto-advance mechanism in `DebatePage.jsx` (or backend if needed, but UI timer is requested).
  - IMPORTANT: The user mentioned "3 seconds auto switch" AND "sync text with audio". These are conflicting if audio is longer than 3s. 
    - *Interpretation*: The "3 seconds" likely refers to the *wait time* after audio finishes or if audio fails, OR a strict carousel if no audio.
    - *Clarification from prompt*: "Strictly sync text with audio order" AND "Auto switch every 3s". 
    - *Refined Strategy*: If audio is playing, wait for it to finish. Once finished (or if failed), wait 3s (or use 3s as a minimum/gap) then switch. If "3s auto switch" implies a fixed slideshow *regardless* of audio length, it would cut off speech. Given "Ensure text sync with audio", I will assume **Audio Completion -> 3s Delay -> Next**. If audio fails, **Immediate -> 3s Delay -> Next**.
    - *Wait*, looking at the prompt again: "Every 3 seconds auto switch to next agent". This sounds like a fixed interval. But "Strictly sync with audio". I will prioritize Audio Completion as the trigger for the switch, with a timeout fallback or a 3s gap *between* turns.
    - *Actually*, the user might mean "Poll/Check every 3s" or "If idle, switch". 
    - *Safe Bet*: The current system already likely has "Next Turn" logic. I will automate the "Next" trigger.
- **UI Changes**:
  - Remove the "Skip" (⏭️) button from the Audio Control Panel.
  - Ensure the "Pause" button remains (implied by "Remove Skip button" only).
- **Error Handling**:
  - If audio load fails, auto-advance after the standard interval.

## Impact
- **Affected Specs**: `ui/audio-control`
- **Affected Code**: `frontend/src/pages/DebatePage.jsx`
