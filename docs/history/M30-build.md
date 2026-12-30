## M30, the new Help in the levels (B-098): built on `claude/bridge-m30-build` (2026-12-30); no PR; the user plays it first
- **What:** AC-M30-01 to 09. Words and pictures in `src/learning/intros.ts`, the sheet in `src/ui/help-panel.ts`.
- **Checks:** M30 tests, the patched earlier tests, the other Help, card and Force Analysis tests, unit tests, lint and typecheck pass. No full regression.
- **Also changed:** `ci.yml` runs M30 in group i; two unit tests follow (that group's list, the key's order). `tests/milestones.json`: M30 `in-progress`, 01 to 09 built.
- **Size:** 638,703 bytes, 3,009 more than 635,694 (`main` hadn't moved).
- **Left:** the user's play-test (AC-M30-10), then the campaign coordinator's review; M30 becomes `done` with the merge.
