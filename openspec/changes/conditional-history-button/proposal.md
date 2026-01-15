# Change: Conditional History Button Display

## Why
Currently, the "📜 历史" (History) button is always visible for every agent, even if they haven't spoken yet. This clutters the UI and provides a poor user experience when clicking it yields an empty list. The user requested to hide this button when no history exists.

## What Changes
- **Logic Update**:
  - In `MemberPanel.jsx`, check if `messages` contains any entries for the specific `agent.name` before rendering the button.
  - Implement a check: `const hasHistory = messages.some(msg => msg.name === agent.name)`.
- **UI/Animation**:
  - Use CSS transition for `opacity` and `height` (or `display` toggle with simple fade) to smooth the appearance/disappearance.
  - Ensure layout stability (prevent jumping) where possible, or accept standard flow reflow.

## Impact
- **Affected Specs**: `ui/member-panel`
- **Affected Code**: `frontend/src/components/MemberPanel.jsx`
