# Prompt for the M22 build chat (sandbox integration)

The user, 2026-12-24: "Can you also start merging m21 and m22 so the sandbox work can start?" M22 has agreed criteria and tests, but wasn't built yet.

---

You are a build chat. Task: build M22, sandbox integration (AC-M22-01 to 09), in one slice, and nothing else. There is no play-test: nothing in the game opens a sandbox save yet.

**0. Branch.** Start `claude/bridge-m22-build` from `origin/claude/bridge-m21-build` (0849c9f or later): it's `main` with M20b, plus M21's build. M21 (pull request #114) is waiting for its full checks and the user's play-test, so it may still change. When it merges, merge `main` into your branch and check again. Never push to M21's branch.

**Read, narrowly:** `docs/BUILD-SESSION.md`; `docs/acceptance/M22-sandbox-integration.md` (all of it: it's your specification); the headers of `tests/acceptance/m22/` and its `support/`; `docs/architecture/2026-12-sandbox.md` §3 to §5, §10, §12 and §13; `src/sandbox/`; and in `src/game.ts` the places the criteria name. Their line numbers are from before M20b and M21, so search for the code instead.

**Build, saving as you go:**
1. `src/sandbox/`: the `CampaignView` type, and the save's name in what `open()` returns. Lint and coverage rules for the folder (AC-M22-07).
2. `src/storage/campaign-view.ts` (AC-M22-04). Use M21's check for a design that fits its level; don't write a second one.
3. The `sandbox-save` place, `inSandbox(place)`, one typed destination for saving, `Game.sandboxStore` and `Game.sandboxMessage` (AC-M22-01, 02, 03, 05).
4. The sandbox's rules and look for a save (AC-M22-06, 09), and the test hook `openSandboxSave`.

**Known traps:**
- There are six campaign writes, not five: the grid message's key, `bridge-game.grid`, is the sixth. The guide's flag is written in two places.
- M21's start-up check writes and removes `bridge-game.probe`. A guard on storage must allow it.
- Opening a place restores its design, and that counts as an edit. Opening a sandbox save must write nothing.
- M20b added `Game.bestLine` and `Game.nextLevelName`. Neither may say anything in a sandbox save (AC-M22-06).
- The toolbar finds Stone from the level's pack, and `sandbox:s1` is in no pack.
- M20b's title moves between the toolbar and the Test bar. A long save name must fit in both.
- CI's font hinting can round a gap 1 px smaller than here. Leave 1 px spare.
- After a change to saving, run M20's logic tests first: they check that reading writes nothing.

**Size** (AC-M22-08): at most 13,500 bytes more than `main` before M22, and 414,000 in all. With M21, the file measures 399,910: put that in `MAIN_BEFORE_M22`, and measure `main` again when M21 has merged. A trial version added 12,388. The user agreed on 2026-12-23 (Q5) that the earlier slices' totals go up to 414,000. **The growth limits of M20c1, M20c2, M20a, M20b and M21 aren't covered by that:** the design-review chat is asking the user. Leave those tests alone until you hear, and say which fail. If M22 itself doesn't fit, stop and tell the user.

**Check, locally:**
- `npm test`, `npm run typecheck`, `npm run lint`, `npm run trace` and `npm run test:coverage` (80% overall, 90% in `src/sandbox/`).
- `npm run test:acceptance -- --only M22` first. Then the re-tests the criteria list, and the end-to-end tests, through `npm run test:frozen` as tracked background tasks. Use about three browser workers in total.
- Add the M22 criteria to `built` in `tests/milestones.json` as their tests pass.
- Known on CI, not yours: AC-M8-04 (`tests/acceptance/m08/confirm.spec.ts`, about 3 in 60), AC-M12-17 (a timing fault; the user is being asked), and AC-M20-04's window-size test, which froze once.

If a test or criterion looks wrong, stop and say so: don't change an approved one.

**Finish:** update `docs/BUILD-SESSION.md`, M22's row in `docs/acceptance/README.md` and the criteria's status line. Push. Then message the design-review chat (it started you): the commit, the size, what you ran and what you didn't. It checks the build, then opens the pull request and merges it: the user has asked for that.

**Rules:** no changes to physics, scoring, unlocking or any save format. No button or list that opens a save: that's the sandbox team's work. Never show or describe solutions to main levels 9 and 10; the repository is public. Push only to your own branch. Don't open a pull request, and never merge. Plain English, British spelling, short sentences.
