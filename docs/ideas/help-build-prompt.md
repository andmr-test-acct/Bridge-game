# Brief: build the new Help (M23, AC-M23-33 to 39)

**Read:** `docs/BUILD-SESSION.md`; the last part of `docs/acceptance/M23-learn-as-you-play.md` ("Help, after the play-test"); `docs/ideas/2026-12-help.md`; the pictures in `docs/design/help/`.

**Branch:** `claude/bridge-help`, from `main` (459eccc), then merge `claude/modest-pasteur-46ep1k` in for the docs. Push only that branch. Don't open a PR or merge.

1. **Tests first, in their own commit.** Write failing tests for AC-M23-33 to 38 in `tests/acceptance/m23/`, and revise only the earlier tests these criteria force, with a "Revised 2026-12-25 (Help; the user agreed)" note. Expect `s2-help.spec.ts`, `s2-finding.test.ts`, the M23 support files, `tests/unit/learning/demo.test.ts`, the toolbar lists in M20 (`toolbar-places.spec.ts`, `support/toolbar-labels.ts`) and the M23 size tests. Add the notes to the criteria they belong to. Check that the new tests fail because the feature is missing. Test titles: exactly one ID, then a colon.
2. **Then build it.** `docs/design/help/mock-up.patch` is a rough look-only version that applies to 459eccc. Use it for the look and the words, not as finished code: remove the old place in `layout-dom.ts` and its styles, use proper names, and don't keep state you don't need (`was`, `demoKind` resetting).
3. **Look at it** at 1366×768, 1280×720 and 1024×768 touch, against the pictures, on level 1 with the guide on and on level 6.
4. **Run** unit tests, typecheck, lint, M23, and the toolbar criteria in M13, M14, M19 and M20 (`--only`). A long run goes through `npm run test:frozen`, in parts side by side, about 3 browser workers in all.

**Stay out of:** what a fall shows and the result's Explain button. "Help me fix it" (`claude/help-me-fix-tests`) is changing those.

**Ask the coordinator** if an approved rule clashes and isn't covered. The user may have more play-test points; the coordinator will pass them on. Keep `docs/BUILD-SESSION.md` current, commit and push often, and send **one** message when all is done: the commit, the size, what you ran, what changed in earlier tests, and anything not checked. Never show or describe solutions to main levels 9 and 10; the repo is public.
