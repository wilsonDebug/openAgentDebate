# Change: Restore Table Shape Button

## Why
The user requested to re-add (or uncomment) the "Table Shape" (📏) button in the toolbar. This button allows users to open the Table Design Panel to configure the debate layout. It was previously hidden but is now required again.

## What Changes
- **UI Restoration**:
  - Uncomment the button code in `DebatePage.jsx`.
  - Ensure it has the correct styling, icon (📏), and functionality (`onClick` handler).
- **Verification**:
  - Verify clicking the button opens the Table Design Panel.
  - Verify layout consistency with adjacent buttons.

## Impact
- **Affected Specs**: `ui/toolbar`
- **Affected Code**: `frontend/src/pages/DebatePage.jsx`
