# Change: System Initialization and Cleanup

## Why
The user requires a strict initialization process on every system restart (page load/app start).
This includes stopping all audio, clearing displayed text, resetting queues, pointers, and timers to initial values.
The current `localStorage` persistence and server history sync might conflict with this "fresh start" requirement if not managed.

## What Changes
- **Frontend (`DebatePage.jsx`)**:
  - Implement `initializeClientState()` function.
  - Call this function on component mount (`useEffect`).
  - Logic:
    - Stop TTS (`cancel()`).
    - Clear `messages` state (initially).
    - Clear `localStorage` for `debateState`.
    - Reset refs (`speechStartTimeRef`, `lastReadTimestampRef`).
    - Show a toast/notification: "System Initialized".
  - **Server Sync**:
    - If the user wants a *complete* reset, we might need to ask the server to clear history too, OR just ignore history on first load.
    - Given the requirement "Clear currently displayed text", we will prioritize a clean UI on load.

## Impact
- **Affected Specs**: `logic/initialization`
- **Affected Code**: `frontend/src/pages/DebatePage.jsx`
