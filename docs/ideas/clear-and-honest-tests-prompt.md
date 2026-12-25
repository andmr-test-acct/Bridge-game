# Prompt for the "Clear and honest" tests chat (M23)

**The user approved the criteria on 2026-12-25,** with the lists of earlier criteria and tests that change. The coordinator checks the tests. A change to an approved criterion that isn't in the list still needs the user: leave it out, say so, and carry on.

You write the failing tests for AC-M23-53 to 61 and 63 (62 is the user's play-test), in `docs/acceptance/M23-clear-and-honest.md`. **No building:** never change `src/` or a level's JSON. The build waits for the user's go-ahead.

**Branch:** `claude/clear-and-honest-tests`, started from `origin/main` (9209742 or later), with `origin/claude/modest-pasteur-46ep1k` merged in for the criteria. Push only there. No pull request. Leave `docs/PLANNING-SESSION.md` and everything of the sandbox's alone (`src/sandbox/`, `src/ui/sandbox/`, `tests/acceptance/s01/`, `s02/`).

**Read, narrowly:** `CLAUDE.md`; the criteria file; `.claude/agents/test-writer.md`; `docs/TESTING.md` (gating, commands, size limits); the nearest tests: `tests/acceptance/m23/` (its `support/` above all), `m20/win-panel.spec.ts`, `m17/win-panel-fit.spec.ts`, `m12/placing.spec.ts`.

## What matters most to the user
Players find the answer for themselves. So test hardest:
1. Each press shows one new hint; hints 3 and 4 are never shown, named or counted from Help me fix it; going back, reopening or leaving never spends another.
2. The reach circle depends only on the start and the material, never on the bridge or the level's answer, and no text suggests a spot.
3. The bar, the result, the replay and all four steps agree, for every kind of failure and every level's wrong attempt. None says "fell" of a vehicle that's hanging, or that a piece broke when none did.
4. Moving the pointer changes no design, cost, undo step or save.

## What to write
1. **New tests in `tests/acceptance/m23/`** (`clear-*.test.ts`, `clear-*.spec.ts`), each title starting with exactly one ID and a colon. Prefer logic tests; use the browser only where the criterion says so. Count the browser tests and their time.
2. **The words** come from one fixture.
3. **Changes to earlier tests** go in one patch, `tests/m23-updates/clear-and-honest.patch`, with a section in that folder's README: what changes in each file and why. Change only what the criteria file's lists name. A file missing from the list whose change follows directly from an approved criterion: include it and say so. The earlier criteria are already marked as revised: don't edit them.
4. **Cases easy to miss:** several vehicles, where the second falls; a slack cable; stuck and out of time; level 1's guide open during each fix; a start label near every edge; Mirror when the other half can't go there; changing material with the circle up; a long press on touch; the sandbox (no budget, no hints); a best from an earlier version; a pass with help; the badge with no unlock after it; Help's sheet the same size on all four tabs.
5. **The result panel's tallest state** (the longest engineer's gap, a pass that opens the collection, 4 hints used) hasn't been measured with the new lines. Measure it, at all three sizes.
6. **Size:** at most 4,500 bytes over `main` when the build starts. `m23/size-help-me-fix.spec.ts` (AC-M23-51) goes to the overall limit only.

## Prove them
- They fail on today's code **because the feature is missing**. List any that pass today, and why.
- They pass against a throwaway version in your scratch folder (not pushed), with the patch applied. Run the earlier tests the change touches against it too, `m23/fixes-cards.spec.ts` included, and measure its size.
- **Break it on purpose** in that version, one at a time, and check a test fails: show both hints; count a reopened hint; aim the circle at a joint of the answer; use "fell" for a hanging vehicle; keep the ★★★ line at three stars.
- Fake clock for all waiting (`tests/support/clock.ts`). `openLevelAs` waits for the level's first frame. Leave 1 px spare where a test measures to drawn letters.
- At most 3 browser workers at once; split long runs; runs over about 2 minutes go through `npm run test:frozen` as tracked background tasks.

## If a criterion can't be met or tested as written
Don't change it. Message the coordinator chat with a recommendation, and carry on with the rest.

## Rules and reporting
- Never show or describe solutions of main levels 9 and 10: the repository is public.
- Plain English, British spelling, short sentences. Do the work yourself, without subagents. Commit and push after each part: the account may be near its usage limit.
- Message the coordinator chat (session_017SqYsdqHNSCjpBk2Tk7GLh) once, when the tests are ready, in about 15 lines: the commit, how many tests fail and pass today and why, what the deliberate breaks showed, the size, the tallest panel, and what you didn't check.
