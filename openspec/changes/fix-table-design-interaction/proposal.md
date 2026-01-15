# Change: Fix Table Design Interaction

## Why
Users reported interaction issues with the table shape selection buttons. Specifically, ensuring that selections are robust, state is preserved correctly, and the component behaves predictably across multiple opens/closes.

## What Changes
- **State Management**:
  - Remove `isInitialized` ref logic if it interferes with re-opening the panel.
  - Ensure `tempShape` and `tempNumPeople` are correctly initialized from props or defaults every time the panel opens.
  - Ensure `onPreviewChange` is called reliably on changes.
- **Event Handling**:
  - Verify `onClick` handlers for shape buttons are robust.
  - Add error boundaries or safe guards around `onPreviewChange` calls.
- **Testing**:
  - Add unit tests for interaction flows.

## Impact
- **Affected Specs**: `ui/table-design`
- **Affected Code**: `frontend/src/components/TableDesignPanel.jsx`
