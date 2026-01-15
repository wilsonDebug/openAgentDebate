# Change: Fix Start Timer Logic

## Why
The user reported that the timer/debate process is not starting immediately after the "Start Debate" action or when the "Timer Start" announcement is made.
Currently, the `handleStart` function in `DebatePage.jsx` emits `start_debate` to the server, and the server initializes agents and starts the flow.
However, there might be a disconnect between:
1.  The "System: Timer Start" message (if any).
2.  The actual execution of the first turn.
3.  The frontend's perception of when to start playing audio.

If the user sees "Timer Start" but nothing happens, it means:
- The server sent the message but didn't trigger the first turn.
- OR the frontend received the message but is waiting for something else (like audio loading) that is stuck.
- OR the `nextTurn` logic on the server has a delay or condition not met.

Based on previous changes, we added a `WATCHDOG_TIMEOUT` of 4 minutes. If the system is waiting for a "start" signal that never completes, it might be stuck.

## What Changes
- **Server Side (`server/index.js`)**:
  - Verify `socket.on('start_debate')` calls `nextTurn()` immediately.
  - Check if `initializeAgents` is async and blocking.
- **Frontend Side (`frontend/src/pages/DebatePage.jsx`)**:
  - Ensure that when `debate_status` changes to `running`, the UI reflects it immediately.
  - Check if the initial system message (if any) is blocking the queue.

## Impact
- **Affected Specs**: `logic/flow-control`
- **Affected Code**: 
  - `server/index.js`
  - `frontend/src/pages/DebatePage.jsx`
