# Change: Refactor Table Design Panel per Spec

## Why
User requested a strict implementation of the Table Design Panel logic, including dynamic button loading, specific event handling with `requestAnimationFrame`, error handling UI, and robust state management.

## What Changes
- **Dynamic Rendering**: Replace hardcoded buttons with a `SHAPE_OPTIONS` array mapping.
- **Rendering Logic**:
  - Wrap preview updates in `requestAnimationFrame` (inside debounce).
  - Add explicit `setError` state and UI message for drawing failures.
- **Cleanup**:
  - Hide the "Table Size Calculator" (📏) button in `DebatePage.jsx` after implementation (as requested).

## Impact
- **Affected Specs**: `ui/table-design`
- **Affected Code**: 
  - `frontend/src/components/TableDesignPanel.jsx`
  - `frontend/src/pages/DebatePage.jsx`
