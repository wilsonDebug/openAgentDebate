# Change: Fix Table Design Reload Interaction

## Why
Users reported issues with the `TableDesignPanel` buttons becoming unresponsive or the preview not updating correctly upon secondary load (e.g., re-opening the panel). This change addresses lifecycle management, event handling robustness, and introduces explicit OpenSpec control props for better state synchronization.

## What Changes
- **Props Interface**: Add `dynamicControl` prop to `TableDesignPanel` for external control over refresh/reset.
- **State Management**:
  - Implement `useEffect` to watch `dynamicControl` changes.
  - Add debouncing to shape selection buttons.
- **Rendering Logic**:
  - Ensure clean re-renders of the preview (though currently handled by parent `Scene`, we will ensure the callback is robust).
  - Use `requestAnimationFrame` for state updates if high-frequency.
- **Testing**:
  - Add logic to support stress testing and lifecycle verification.

## Impact
- **Affected Specs**: `ui/table-design`
- **Affected Code**: `frontend/src/components/TableDesignPanel.jsx`
