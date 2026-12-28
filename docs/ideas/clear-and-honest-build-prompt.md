# Brief: build "Clear and honest" (M23, AC-M23-53 to 61 and 63)

**Read:** `docs/BUILD-SESSION.md` (the top section only); `docs/acceptance/M23-clear-and-honest.md`; "Clear and honest" in `tests/m23-updates/README.md`, above all "For the build" (its traps cost the tests chat time) and "Choices the criteria leave open" (fine as written there). Pictures: `docs/design/clear-and-honest/`; where a picture and a criterion differ, the criterion wins.

**The point (the user):** the game says one true thing at a time, and players find the answer for themselves. The reach circle, the messages and Help never suggest a spot. One press shows one hint. Hints 3 and 4 are never shown, named or offered.

**Go-ahead:** the user agreed to this build on 2026-12-25, once the tests were checked. The coordinator checked and approved them the same day. **A pull request and a merge need the user's own yes, later:** don't open or merge one.

**Branch:** `claude/bridge-clear-and-honest`, from `origin/main` (9209742). Merge `origin/claude/clear-and-honest-tests` in, then `origin/claude/modest-pasteur-46ep1k` for the docs. Push only your branch.

**Not yours:** the toolbar (the user is working on it themselves: change and propose nothing), Force Analysis (its own slice comes next; `claude/force-analysis-tests`), physics, costs, stars, and the sandbox's own files.

1. **Put the tests in place,** in their own commit: `git apply --3way tests/m23-updates/clear-and-honest.patch`. Check that the new tests fail because the feature is missing. They're approved: change one only if it can't be right, and say so in your report.
2. **Start from the rough version** if it's there: `docs/design/clear-and-honest/rough.patch`, on the tests branch. It passed all the tests at +4,217 bytes. It's a starting point, not finished code: read each part, tidy it to the project's style, and commit it in parts (story, hints, placing, Help, result).
3. **Size:** at most 4,500 bytes over `main` when you start. Measure `main` again and set `BEFORE` in `size-clear.spec.ts` if it isn't 454,938. The whole game stays under 470,000.
4. **Look at it** at 1366×768, 1280×720 and 1024×768 touch:
   - level 1's road on its own, with the guide open: the bar, the result, the replay and all four steps of Help me fix it tell one story;
   - level 3, three falls, pressing Show me a hint each time;
   - level 4, a piece that's too long: by click, by drag, by touch;
   - Mirror near the budget, and past it;
   - one, two and three stars on one level, then a dearer pass; a pass with help; a fall;
   - Help's four tabs, before and after level 3 opens; the badge's card with an unlock after it, and with none.
5. **Run:** unit and integration tests with coverage (CI needs 80%; it's close), typecheck, lint, trace, `validate-levels`, all of M23, every milestone the patch touches (M6, 13, 17, 18, 19, 20) and the ones that share this code (M3, 8, 9, 12), and the end-to-end tests. Split long runs into parts side by side, about 3 browser workers in all. Anything over about 2 minutes goes through `npm run test:frozen`, as a tracked background task.
6. **Finish:** add AC-M23-53 to 61 and 63 to the built list in `tests/milestones.json`. Put a short section at the top of `docs/BUILD-SESSION.md`.

**Ask the coordinator** if an approved rule clashes and isn't covered here, with a recommendation. An approved criterion changes only with the user's agreement.

Do the work yourself, without subagents. Commit and push often: the account may be near its usage limit. Send the coordinator (session_017SqYsdqHNSCjpBk2Tk7GLh) **one** message when all is done, about 15 lines: the commit, the size, what you ran with its results, any test you changed, any choice you made for the user, and what you didn't check. Never show or describe solutions of main levels 9 and 10: the repo is public.
