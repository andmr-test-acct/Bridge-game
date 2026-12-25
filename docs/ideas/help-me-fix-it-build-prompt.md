# Brief: build "Help me fix it" on top of the new Help (M23, AC-M23-40 to 51)

**Read:** `docs/BUILD-SESSION.md`; `docs/acceptance/M23-help-me-fix-it.md`; the "Help me fix it" part of `tests/m23-updates/README.md`; the pictures in `docs/design/help-me-fix/` (their outlines are out of date: the criteria win).

**The point (the user):** it leads the player to understand what happened. **It never gives the answer.** Only the piece that broke is outlined, nothing is marked in Build, and hints 3 and 4 are never shown or offered.

**Branch:** `claude/bridge-help-me-fix`, from `claude/bridge-help` (4960924, which isn't on `main` yet). Merge `claude/help-me-fix-tests` in, then `claude/modest-pasteur-46ep1k` for the docs. Push only your branch. Don't open a PR or merge into `main`: the user plays Help and this together first.

1. **Put the tests in place,** in their own commit: `git apply --3way tests/m23-updates/help-me-fix.patch`. Two files clash with Help, and nothing else did when the coordinator tried it:
   - `tests/acceptance/m23/size-fixes.spec.ts`: keep Help's version. It already checks only the overall limit.
   - `docs/acceptance/M23-learn-as-you-play.md`: keep both sides.

   One new test needs a word for Help: in `fix-game.test.ts`, `game.playDemo()` is now `game.playDemo('faster')`.

   Check that the new tests fail because the feature is missing. They're approved: change one only if it can't be right, and say so in your report.
2. **Size:** at most 4,500 bytes, measured from Help: 447,501, so at most 452,001. Set `BEFORE` in `size-help-me-fix.spec.ts` to 447,501, with a dated note there and at AC-M23-51. Help was 1,877 of its 3,000 bytes when it was finished (4960924), so `size-help.spec.ts` now checks only the overall limit: say so in both places, with AC-M23-38.
3. **Build it.** `docs/design/help-me-fix/rough.patch` (4b5bcd2 on `claude/help-me-fix-criteria`) is a rough version made before Help. Use it for ideas, not as finished code: it still outlines pieces in Build, which is gone. Take out what Explain no longer needs (its panel, titles and fixes). The README's "For the build" lists three traps: the typecheck of old copies, the Test bar's own Back to build, and Force Analysis's yellow mark. Its "Choices the criteria leave open" are fine as written there, with two settled by the coordinator (2026-12-25): **3.** the last resort's Why title ("The test did not pass" today) becomes "The traffic has to get across". **4.** Over budget, "Try cheaper materials, or fewer pieces." whenever any piece could be of something cheaper that the level has; "Try fewer pieces." only when none could. Add a logic test for each. The throwaway version that proved the tests was +3,715 bytes; the 4,500 is a limit, not a target.
4. **Look at it** at 1366×768, 1280×720 and 1024×768 touch: level 1 with the guide on; level 3 in wood, falling twice, through all four steps and Show me a hint; level 5; a bridge that holds but costs too much; a stone level. Check Help still opens and plays both demos.
5. **Run** unit and integration tests with coverage (CI needs 80%; it's at 80.57%), typecheck, lint, trace, M23, every milestone the patch touches (M6, 7, 8, 9, 13, 14, 17, 18, 19, 20), and the end-to-end tests. Split long runs into parts side by side, about 3 browser workers in all; a long one goes through `npm run test:frozen`.

**The sandbox's S2 (PR #129)** may merge to `main` while you build. Don't merge `main` in unless the coordinator says so.

**Ask the coordinator** if an approved rule clashes and isn't covered here. Add AC-M23-40 to 51 to the built list in `tests/milestones.json`. Keep `docs/BUILD-SESSION.md` current; commit and push often. Send **one** message when all is done: the commit, the size, what you ran, tests you changed, and anything not checked. Never show or describe solutions to main levels 9 and 10; the repo is public.
