# Change: Fix Table Design State Persistence

## Why
Users reported that after selecting a specific table shape (e.g., Theater), confirming, and then re-opening the panel, the state might not be correctly synchronized or interactive. This suggests issues with state persistence, prop synchronization, or event handling lifecycles.

## What Changes
- **State Logic**:
  - Implement strict prop-to-state synchronization in `TableDesignPanel` using `useEffect` on `initialConfig`.
  - Ensure `tempShape` and `tempNumPeople` are always reset to the passed `initialConfig` when the panel opens.
- **Logging**:
  - Add comprehensive logs for state transitions, prop updates, and confirm actions as requested.
- **Verification**:
  - Verify the flow: Open -> Select Theater -> Confirm -> Re-open -> (Should show Theater) -> Change to Round -> (Should update Preview).

## Impact
- **Affected Specs**: `ui/table-design`
- **Affected Code**: `frontend/src/components/TableDesignPanel.jsx`
