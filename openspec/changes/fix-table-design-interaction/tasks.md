# Implementation Tasks

## 1. Code Fixes
- [ ] 1.1 Remove `isInitialized` ref and rely on `useEffect` dependency arrays or simple state initialization.
- [ ] 1.2 Update `TableDesignPanel` to accept `initialShape` and `initialNumPeople` props (if not already) or ensure internal state resets correctly on mount.
- [ ] 1.3 Add error handling (try-catch) around `onPreviewChange` call in `handleChange`.
- [ ] 1.4 Add logging for shape changes to debug interactions.

## 2. Verification
- [ ] 2.1 Verify clicking "Rectangular" updates the state and preview.
- [ ] 2.2 Verify clicking "Round" updates the state and preview.
- [ ] 2.3 Verify closing and reopening the panel preserves (or resets, as desired) the state.
- [ ] 2.4 Verify "Confirm" button commits the change.
