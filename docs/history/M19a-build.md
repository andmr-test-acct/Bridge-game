# M19a build records (Editing)

Moved unchanged from `docs/BUILD-SESSION.md` when M19a merged (PR #70, 2026-12-22). Nothing here is current.

## Current build: M19a slice 3, random edit sequences (same branch, 2026-12-22)
- **AC-M19-07 passes on the code as it stood:** 7 tests in under 1 s, no bug found, no change in `src/`. `built` = AC-M19-01 to 08.
- **Checks:** lint, typecheck, trace clean; `npm test` 708 pass; `--ids` AC-M19-01 to 08 pass (71 logic, 28 browser tests). Single file unchanged at 348,338 bytes. The whole acceptance suite and e2e weren't re-run (no code change since slice 2).
- **Test cost note:** local test minutes about 3; lost under 1 (an install stopped partway and was redone); CI wall time: none yet; slowest new tests: AC-M19-07, about 0.5 s for all seven; lesson: none new.

## Current build: M19a slice 2, Erase and the Lay road button (same branch, 2026-12-22)
- **Built:** `Tool` gains `'erase'`; `Builder.eraseAt`, `eraseJointAt`, `hold`, `eraseIds`, `layRoad`, `ERASE_HOLD_MS` (`src/ui/builder.ts`); `tool-erase` and `lay-road` share a 150 px slot and Delete is gone (`toolbar.ts`); E key; `eraser` icon; faded pieces with a dashed outline, the hold's ring and the eraser cursor (`structure.ts`, `structure-draw.ts`, `design-renderer.ts`, `.erasing` in `styles.css`); hook `getErase()`. A tap on a pier top does nothing (it's an anchor). Delete and Backspace still act on a selection kept while Erase is on.
- **To fit the size:** CSS declarations that a later rule with the same selector overrode in full, and two unused classes (`.sep`, `.top-left`), are removed. Nothing on screen changes (the toolbar boxes match `main` within 0.5 px).
- **Tests:** slice 2 copies swapped in; `level-note.test.ts`, and two tests of the removed `canDeleteSelection`, updated. `npm test` 708 pass; lint, typecheck, trace clean; the whole acceptance suite passes except the known AC-M18-01 guard (AC-M14-33's two logic tests passed once revised); e2e 15 pass. `built` = AC-M19-01 to 06 and 08.
- **Manual checks (AC-M19-09), laptop and iPad:** lay the road, build a truss, fix a mistake with Erase, win; leave Erase with Esc, E or the button; pan and zoom without erasing; hold a joint by mouse and by finger; tap short pieces without zooming; sell a River crossing pier with Erase and undo it.
- **Test cost note:** local test minutes about 30 (whole acceptance 25, e2e 1.5, slice and unit runs about 3); lost about 1 (a slice run also collected slice 1's frozen copy); CI wall time: none yet; slowest new tests: the toolbar state checks (9 s iPad, 5 s laptop); lesson: remove `.test-cache/frozen/` worktrees after a frozen run, before running tests from the checkout.

## Current build: M19a slice 1, opening grid and Lay road (branch `claude/bridge-m19a-build`, from `main` e93cc55, 2026-12-22)
- **Built:** `openingGrid()` in `src/ui/builder.ts` (0.25 m for a 0.25 m level, else 0.5 m; `newVisit` puts it back); `Editor.canLayRoad` and `Editor.layRoad()` in `src/core/editor.ts` (A1 to A2, since the sandbox has no `road` field). No button yet: that's slice 2. README's Grid line says what levels open on.
- **Tests:** slice 1 copies swapped in; the three tests named in `tests/m19-updates/README.md` updated (the guide-snap one now sets the 1 m grid, because 0.5 m puts the grid point on the guide joint). `npm test` 708 pass; lint, typecheck, trace clean; AC-M19-04 and 05 pass; `--only M2,M3,M8,M9,M12,M13,M14,M16,M18` passes except the known AC-M18-01 guard; e2e 15 pass. M19 is `in-progress`, `built` = AC-M19-04, 05.
- **Size:** 346,220 bytes (`main`: 345,663).
- **Test cost note:** local test minutes about 20 (earlier milestones 16, e2e 1.3, unit and slice about 2); lost: none; CI wall time: none yet; slowest new tests: the four opening-grid browser tests (1 to 1.5 s each); lesson: when a default changes, check that an updated expected value can still tell the two behaviours apart.
