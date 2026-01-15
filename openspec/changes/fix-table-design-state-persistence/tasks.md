# Implementation Tasks

## 1. State Synchronization & Logging
- [ ] 1.1 In `TableDesignPanel.jsx`, add a `useEffect` that listens to `initialConfig` and updates `tempShape` / `tempNumPeople`.
- [ ] 1.2 Add detailed console logs:
  - `[TableDesign] Props received: initialConfig = ...`
  - `[TableDesign] State synced to props: shape = ..., num = ...`
  - `[TableDesign] Confirm clicked: committing shape = ...`

## 2. Refine Event Handlers
- [ ] 2.1 Ensure `handleChange` updates local state immediately AND triggers the preview update (already done, but verify robustness).
- [ ] 2.2 Ensure `handleConfirm` passes the *current* `tempShape` and `tempNumPeople` back to the parent.

## 3. Parent Component Check
- [ ] 3.1 Verify `DebatePage.jsx` correctly stores `finalConfig` and passes it back as `initialConfig` when re-opening.

## 4. Verification
- [ ] 4.1 Manual Test: Select Theater -> Confirm -> Re-open. Verify UI shows Theater active.
- [ ] 4.2 Manual Test: After re-open, change to Oval. Verify Preview updates.
