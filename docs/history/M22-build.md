# M22 (sandbox integration): build record

Moved unchanged from `docs/BUILD-SESSION.md` once it had merged.

## M22 (sandbox integration): built on `claude/bridge-m22-build`, from M21's branch (2026-12-24)
- **What:** `Game` has the `sandbox-save` place, `inSandbox`, `destinationOf` (one typed destination for saving), `sandboxStore`, `sandboxMessage` and `campaignView`; `sandbox/campaign-view.ts` (type) and `storage/campaign-view.ts`; `open()` returns the name; `designFits` moved from `game.ts` to `core/level.ts`; lint and 90% coverage for `src/sandbox/`; hook `openSandboxSave`.
- **Size:** 412,292 bytes: +12,382 on M21's 399,910 (limit +13,500, 414,000 in all). Measured again on `main` 78ba328 once M21 had merged: the same.
- **Checks (2026-12-24):** M22 logic and browser pass; M2, M5 to M9, M12 to M14, S1 pass; M18 to M21 pass (size specs re-run after the limit changes); 816 unit and integration (coverage 81.2%, `src/sandbox/` 98%); e2e 20; typecheck, lint, trace. **Not run:** M3, M4, M10, M11, M15, M16, a real iPad, Safari.
- **Size tests (the user agreed 2026-12-24):** the overall limit is 470,000 bytes, in `tests/support/size.ts`. Once a slice has merged, its size test checks only that (`docs/TESTING.md` §6), so a new slice no longer raises the older numbers. Applied to M18 to M21; M22 keeps its own until the next slice.
- **AC-M5-20 (the user agreed 2026-12-24):** its test pressed the Test bar's "Back to build", which hides when the result panel opens; it now presses the panel's own.
- **Fixed by M21 and merged in (ab296ef):** its integration test imported the packs, which AC-M18-01's guard forbids.
- **Judgement calls:** going back to the save already open keeps a failed write's message; `askTour` does nothing in the sandbox (the guide's flag is the campaign's); a long one-word name may break inside the word.
- **Left:** the design-review chat checks it, then opens and merges the PR. No play-test: nothing in the game opens a save.
- **Test cost note:** local test minutes about 30; lost: about 1 (a wrong argument to the frozen run); CI wall time: no PR yet; slowest new tests: under 1 s; lesson: run M18's guard after adding an integration test.
