# Change: Show All Debate Agents

## Why
The user reported that not all debate agents are showing in the Member Panel. Currently, if the backend sends a status update for only a subset of agents (e.g., only active ones), the UI hides the others (Proponent 2/3, Opponent 2/3). The user wants all standard debaters to be visible at all times.

## What Changes
- **Agent List Logic**:
  - In `MemberPanel.jsx`, modify `allAgentIds` calculation.
  - Instead of switching between `agentsStatus` keys OR defaults, ALWAYS use a union of `FIXED_AGENTS` and `agentsStatus` keys.
  - Fixed Agents: `proponent1`, `proponent2`, `proponent3`, `opponent1`, `opponent2`, `opponent3`, `judge`, `observer`.

## Impact
- **Affected Specs**: `ui/member-panel`
- **Affected Code**: `frontend/src/components/MemberPanel.jsx`
