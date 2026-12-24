# Review 1: S1 play-test fix criteria

**Reviewed:** `codex/sb-fix-criteria` at `0510a97fdec7f84d0dcb816486685549a5798f2e` (base `main` `9a32044`): AC-S1-24 to 29 and dated notes. **Reviewer:** a Claude session, 2026-12-24. **Verdict:** no must-fix items.

- The four agreed fixes are covered: prefilled name (24), Enter confirms (25), the level on each row (26, 27), most recently changed first (28), and size (29).
- Checked against the code: the store already sets `updatedAt` on every edit and rename (`src/sandbox/store.ts`, `update`), and only there, so "opening doesn't move a row" holds. The index already holds `updatedAt` and `sourceLevelId`, so AC-S1-26 needs no format change.
- No approved test changes, which I agree with: the twin and delete tests keep their visible IDs, since identical rows still show them.
- The edge cases are thorough without being excessive: collisions, gaps in numbering, long names, auto-repeat on Enter, partial writes.

**Open:** if the user agrees, add "Make a remix" above the saved remixes (found by the design reviewer: today it moves further down with each save). It's one more small criterion in this slice; S2's design would otherwise fix it.
