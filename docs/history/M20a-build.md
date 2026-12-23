# M20a (the toolbar, the budget and the grid): build record

Moved unchanged from `docs/BUILD-SESSION.md`.

## Start here (2026-12-23): M20a (the toolbar) is signed off on the laptop; its PR is opened when the user asks
- **M20a** (AC-M20-17 to 26; AC-M20-27 is the user's): branch `claude/bridge-m20a-build`, from `claude/modest-pasteur-46ep1k` (`main` at bd59c8d plus the criteria and tests). No PR until the user asks (then a draft; push first, let that run start, then mark ready and check the full jobs run). New: `src/ui/grid-menu.ts`; `Builder.setGrid`, `Game.gridNote`, `Progress.seeGrid` (its own key, `bridge-game.grid`); `hudModel` adds `left`, `over`, `used`.
  - **Size:** 395,071 bytes (+4,905 on `main`'s 390,166; limit 396,166, so **1,095 spare**).
  - **Known limit:** in the sandbox, long vehicle names ("Heavy truck (7.2 t)", "Two trucks (convoy)") are clipped in the closed picker, which has Hint's width. The open list shows them in full.
  - **Checks (2026-12-23):** typecheck, lint, trace; 765 unit and integration tests (coverage 80.92% of lines); acceptance for M2, M3, M5, M6, M8, M12, M13, M14, M18, M19 and M20 at 423e22a: three widest-case fit tests failed ("Speed: Slow-mo" 2 px too wide on narrow screens) and AC-M19-27 timed out on the busy machine (passed alone, 51.8 s of 60 s). After the fix, M20a's tests (70) and the toolbar files of M12, M13, M14 and M19 (52) pass; end-to-end (19). No physics change. **Not run:** a real iPad, Safari, a screen reader.
  - **Test cost note:** local test minutes about 45; lost: about 3 (a CSS tweak after the last fit run; found by the frozen run); CI wall time: no PR yet; slowest new tests: under 30 s. Lesson: re-run the fit tests after any toolbar CSS change, however small; `white-space: nowrap` is what lets them see a squeezed label.
  - **Play-test:** the files are made in the session, not committed. "Manual sign-off" in M20a's criteria; items 8 to 10 need a real iPad.
  - **Signed off by the user on the laptop 2026-12-23** ("pass play test on laptop … I'll test ipad later"). Items 8 to 10 are owed.
