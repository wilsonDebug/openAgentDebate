# Implementation Tasks

## 1. TableDesignPanel Refactor
- [ ] 1.1 Define `SHAPE_OPTIONS` array: `[{ id: 'round', label: 'Round' }, ...]`.
- [ ] 1.2 Implement `renderShapeButtons` to map over options.
- [ ] 1.3 Add `error` state variable.
- [ ] 1.4 Update `handleChange`:
  - Clear error state on start.
  - Use `requestAnimationFrame` inside the `setTimeout` callback.
  - Catch errors and set `error` state.
- [ ] 1.5 Add error message display in UI.

## 2. Hide Entry Button
- [ ] 2.1 In `DebatePage.jsx`, hide the `📏` button (set `display: none` or comment out).

## 3. Verification
- [ ] 3.1 Verify panel works correctly (shapes update preview).
- [ ] 3.2 Verify button is hidden from toolbar.
