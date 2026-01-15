# Implementation Tasks

## 1. Implement Initialization Logic
- [ ] 1.1 In `DebatePage.jsx`, define `initializeClientState`.
  - `window.speechSynthesis.cancel()`.
  - `setMessages([])`.
  - `setDebateStatus('idle')`.
  - `localStorage.removeItem('debateState')`.
  - `speechStartTimeRef.current = null`.
  - `lastReadTimestampRef.current = null`.
- [ ] 1.2 Call `initializeClientState` in the mount `useEffect`.
- [ ] 1.3 Add a visual indicator (Toast): "System Initialized - Ready".

## 2. Refine State Loading
- [ ] 2.1 Disable or Modify `loadDebateState` usage.
  - If we want a fresh start, `loadDebateState` should be skipped or only used if explicitly requested (not on default load).
  - Comment out `loadDebateState` call in `useEffect`.

## 3. Verification
- [ ] 3.1 Reload page.
- [ ] 3.2 Verify page starts clean (no old messages, no audio).
- [ ] 3.3 Verify "System Initialized" message appears.
