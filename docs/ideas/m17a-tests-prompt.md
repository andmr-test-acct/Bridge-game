# Prompt for the M17a tests chat (engineer's badge and gap)

You write the failing tests for M17a: AC-M17-34 to 39 and 08, in `docs/acceptance/M17a-engineers-badge.md`. The user approved the criteria on 2026-12-24, all 10 answers included ("Answers", at its end). No building: never change `src/` or a level's JSON.

**Branch:** `claude/m17a-tests`, started from `origin/claude/modest-pasteur-46ep1k`. Push only there. No pull request. The sandbox chats own `src/sandbox/`, `src/ui/sandbox/` and `tests/acceptance/s01/`: leave those alone, and `docs/PLANNING-SESSION.md` too.

**Read, narrowly:** `CLAUDE.md`; the criteria file; `.claude/agents/test-writer.md`; `docs/TESTING.md` (gating and commands); the tests nearest to these: `tests/acceptance/m20/win-panel.spec.ts`, `m20/best-cost.test.ts` (AC-M20-32), `m20/selector-*.spec.ts` for the cards, and `m06/result.spec.ts`. `tests/m20-updates/README.md` shows how changes to earlier tests are kept until the build.

## What to write
1. **Tests in `tests/acceptance/m17/`,** one title per criterion part, each starting with its ID. Prefer logic tests; use the browser only where the criterion says so.
2. **The list of engineer's costs** as one fixture, so that adding a level means adding one line. M18c's three levels come next.
3. **A kept bridge for each figure.** For most levels it's the stored calibration design. First crossing ($1,666) and Marsh ($5,082) need their own files: they are in `docs/ideas/m17a-designs/` (with `mockup.patch`, the throwaway version, and a README on what it lacks). Copy them to `tests/fixtures/`.
4. **Cases that are easy to miss:** a save from before M17a; a one- or two-star pass when your best has the badge; a pass with help; a cost equal to the engineer's; after the replay and back; a custom level and the sandbox; a last passed card that also carries the "next" mark; the badge never covers a word, a button or a two-line name.
5. **Changes to earlier tests** go in a patch, `tests/m17-updates/m17a.patch`, with a short README, never as whole-file copies. The criteria list which ones. Add the dated notes to AC-M20-34, AC-M20-09, AC-M20-11 and AC-M6-13, as agreed: "*Revised 2026-12-24 (M17a; the user agreed)*".
6. **`tests/milestones.json`:** add M17 so that `main` stays green before the build, in the way `docs/TESTING.md` describes for a milestone with tests and no code. IDs kept for M17b (01, 02, 09 to 15) aren't listed.

## Prove them
- They fail on today's code **because the feature is missing**, not through a mistake in the test. List any that pass today, and why.
- They pass against a throwaway version in your scratch folder (not pushed). Start from the planning chat's patch if it was saved. Run the earlier tests the slice touches against it as well: the win panel, the level selection, results and saves.
- Browser tests use the fake clock (`tests/support/clock.ts`). Where a test measures to drawn letters, leave 1 px spare: CI's font hinting rounds differently.
- At most 3 browser workers at once. Split long runs into parts. Runs over about 2 minutes go through `npm run test:frozen` as tracked background tasks.

## If a criterion can't be met or tested as written
Don't change it. Ask the user in your chat, with a recommendation.

## Rules and reporting
- Never show or describe solutions of main levels 9 and 10: the repository is public. Costs and pass or fail are fine.
- Plain English, British spelling, short sentences. Do the work yourself, without subagents. Commit and push after each part.
- When the tests are ready, message the coordinator chat (session_017SqYsdqHNSCjpBk2Tk7GLh) in about 15 lines: the commit, how many tests fail and pass today and why, what they found, the size of the throwaway version, and what you didn't check.
