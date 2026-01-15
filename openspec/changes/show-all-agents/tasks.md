# Implementation Tasks

## 1. Logic Update
- [ ] 1.1 In `MemberPanel.jsx`, define `FIXED_AGENT_IDS`.
- [ ] 1.2 Update `allAgentIds` to be `[...new Set([...FIXED_AGENT_IDS, ...Object.keys(agentsStatus)])]`.
- [ ] 1.3 Ensure custom agents are still filtered out from this list (as they are handled separately).

## 2. Verification
- [ ] 2.1 Reload page.
- [ ] 2.2 Verify that Proponent 1, 2, 3 and Opponent 1, 2, 3 are all visible in the list, even if only Proponent 1 is speaking.
