# S15 build review 1

Reviewed `codex/sb-s15-build` at `c29944f75c59250dfa586354a82b42d9d5e0c0c6`, 2026-12-29. Merged with `main` (`76ef17f4`, M27 slice A) on `claude/friendly-gates-f1wa0x`; the one conflict was `tests/milestones.json`.

**Result: ready for the user's play-test.** Head `b107c4b0`, single file 570,281 bytes (+2,744 of 2,900 over `main`; 9,719 left of 580,000).

## Checked
- Source changes read. Tests unchanged beyond the approved patch, the S15 built list and one unit assertion (`ready: 'starter'`, approved by the user).
- Lint, typecheck, trace; 922 unit tests, 80.17% lines, before the two fixes below (unit tests passed again after the first).
- Browser, on the merge: M26, M27, S1 to S9 and S11 to S14 all pass. S15: three layout cases failed (below); S15, S6 and S2 pass after the fix.
- Screens at 1024 × 768: the list, the shelf and the four bridges.
- The four AC-S8-04 failures Codex reported don't happen here: they're from its browser's fonts.

## Fixed in review (coordinator)
1. **AC-S15-05 failed** at 1024 × 768, 1280 × 720 and 1366 × 768 in the test font: the longer titles wrapped, so one bridge fewer showed. A ready-made row's title now stays on one line (`remixes.css`). The list needs 315 px, as probed for the criteria.
2. The `with { type: 'json' }` added in `sites.ts` caused four build warnings; the same four imports in `src/levels/index.ts` and `world/index.ts` now match. **Campaign files**: tell the campaign coordinator with the PR.

## Look at in the play-test
- Destroy it on River and Wide river shows the unbought pier places and prices, as a saved River bridge already did.
