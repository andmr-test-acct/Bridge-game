# S2 build: Claude's review 1

`codex/s2-build` at `2f04bcf`, merged with `main` `459eccc` (after M23). Reviewed 2026-12-25.

## Verdict
No must-fix items.

- Shared files: about 25 lines across `src/app.ts`, `src/game.ts`, `src/ui/opening.ts`, `src/ui/screens.ts` and the test hook, kept small as agreed with the coordinator. The screen is in `src/ui/sandbox/`. Nothing in the result panel, Explain or Replay.
- Step 2 of the approved tests brought in unchanged, apart from the approved revisions: the AC-S2-08 baseline, the AC-S1-22 clipping (controls and text), and M23's size tests under the merged-slice rule.
- Claude added its AC-S1-21 campaign-check change (open "Remix a level" in `create()`); it passes.
- Size: 448,591 bytes, +2,967 over 445,624 (limit +3,000; 470,000 overall).

## Checks here (CI mode)
Lint, types and trace pass; unit and integration 839/839. Browser and logic: M2, M6, M7, M8, M9, M13, M17, M18, M19, M20, M21, M22, M23, S1 and S2 all pass. The failures Codex saw were timing on its machine, several also on unchanged `main` there.

## Still owed
AC-S2-07: the user's manual check on a laptop, a real iPad browser and inside the Claude app (`tests/acceptance/s02/manual.md`). S2 stays `in-progress` until then.
