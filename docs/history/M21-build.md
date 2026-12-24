# M21 (save resilience): build record

Moved unchanged from `docs/BUILD-SESSION.md` once it had merged.

## M21 (save resilience): signed off on the laptop and merged 2026-12-24 (PR #114)
- **What:** `Progress` (readable design, best and record checks; a newer save is left alone; copy before dropping; failed writes retried), `isReadableDesign`/`isDesign` in `core/design.ts`, `game.ts` (opening writes nothing; a saved bridge that doesn't fit opens empty), `ui/storage-notice.ts`; `layout-dom.ts` places the notice under the toolbar and moves what's at the top of the scene below it.
- **Size:** 399,910 bytes with `main` 5da7f8d (M20b, 397,416) merged in: +2,494. **90 bytes are left under 400,000.** The limits the user agreed (AC-M21-08, AC-M20-15, 26 and 36) are applied and dated.
- **Storage keys:** besides the progress, its `.corrupt` copy and the guide's and grid's own keys, the start-up check writes and removes `bridge-game.probe`. A later storage guard must allow it.
- **Status:** `in-progress` with all eight criteria on the `built` list; it becomes `done` when the user signs off.
- **Judgement calls:** a piece on a pier slot that isn't bought counts as not fitting (it can't be drawn); with Force Analysis open the notice sits under its bar.
- **Checks (2026-12-24, 554fef4, with M20b):** M21 156 logic and 29 browser; size specs (43 browser tests with M21's); 807 unit and integration (coverage 81.14%); e2e 20; typecheck, lint, trace; M6, M8, M11, M14, M19 and M20 all pass. **Not run:** M12 and M13 since the merge, a real iPad, Safari, a screen reader.
- **Test cost note:** local test minutes about 30; lost: about 10 (the start-up probe broke AC-M20-01, found late by the frozen run); CI wall time: no PR yet; slowest new tests: under 2 s; lesson: after a storage change, run M20's logic tests first (they check that reading writes nothing).
- **Left:** sign-off (lines to paste are in the build chat's report); iPad check owed.
