# Change: Fix Turn Rotation Reliability

## Why
Users are experiencing issues where the debate flow stalls after the judge speaks. The system needs a robust turn rotation mechanism, fault detection, and automatic recovery to ensure a smooth debate experience.

## What Changes
- **Turn Rotation Logic**:
  - Implement precise turn switching triggered by frontend `turn_completed` signal.
  - Add explicit handling for Judge role in frontend completion checks.
- **Fault Detection (Watchdog)**:
  - Implement a backend `TurnWatchdog` to monitor `speaking_complete_waiting` state.
  - If no transition occurs within a threshold (e.g., 30s), trigger auto-recovery (force next turn).
- **Frontend Reliability**:
  - Add retry mechanism for `turn_completed` signal if acknowledgement is not received.
  - Ensure all roles (including Judge) correctly trigger `onEnd` events.
- **Logging**:
  - Add detailed state logs for turn transitions and watchdog events.

## Impact
- **Affected Specs**: `debate-flow`
- **Affected Code**: `server/index.js`, `frontend/src/pages/DebatePage.jsx`
