# Fix Report: Scene Component ReferenceError

## 1. Issue Analysis
**Error**: `ReferenceError: activeSpeakerId is not defined`
**Location**: `frontend/src/components/Scene.jsx`
**Cause**: The `activeSpeakerId` variable was used in the component body (to determine which avatar to highlight) but was missing from the component's destructured props in the function signature. This likely happened due to a partial application of code changes where the body was updated but the signature update failed or was missed.

## 2. Fix Implementation
Updated the function signature of `Scene` component to accept `activeSpeakerId` as a prop.

**Before:**
```javascript
export default function Scene({ agentsStatus, guests = [], ... }) {
```

**After:**
```javascript
export default function Scene({ agentsStatus, activeSpeakerId, guests = [], ... }) {
```

## 3. Verification Plan

### 3.1 Static Verification
- Check `frontend/src/components/Scene.jsx` content to ensure `activeSpeakerId` is in the props.

### 3.2 Runtime Verification
1. Start the application (`.\start.bat` or `npm run dev` in frontend).
2. Open the browser.
3. Observe the console. The `ReferenceError` should be gone.
4. Start a debate.
5. Verify that when an agent speaks (TTS audio plays), their 3D avatar highlights (pulses/glows).

## 4. Prevention
- **Atomic Commits**: Ensure related changes (prop usage and prop definition) are applied and verified together.
- **Linting**: Use ESLint with `react/prop-types` or TypeScript to catch undefined variables at build time.
- **Visual Regression Testing**: Automated screenshot comparison for critical UI states.
