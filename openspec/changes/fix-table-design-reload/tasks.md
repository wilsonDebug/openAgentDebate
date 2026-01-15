# Implementation Tasks

## 1. Component Updates
- [ ] 1.1 Update `TableDesignPanel` signature to accept `dynamicControl` prop.
- [ ] 1.2 Implement debouncing logic for `handleChange` (using `setTimeout` or `lodash.debounce`).
- [ ] 1.3 Add `useEffect` to listen to `dynamicControl.canvasRefresh` and force a re-emit of the preview config.
- [ ] 1.4 Ensure `handleChange` uses `requestAnimationFrame` for smooth updates.

## 2. Integration
- [ ] 2.1 Update `DebatePage.jsx` to pass `dynamicControl` prop (optional, or just ensure it handles the updates correctly).

## 3. Verification
- [ ] 3.1 Verify rapid clicking does not crash or lag the UI (debounce check).
- [ ] 3.2 Verify re-opening the panel immediately shows the correct state and preview.
- [ ] 3.3 Verify "Extreme Test" button still works under new logic.
