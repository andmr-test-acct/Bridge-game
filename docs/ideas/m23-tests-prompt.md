# Prompt for the M23 tests chat (Learn as you play, slices 1 and 2)

**The user approved both slices on 2026-12-24, in the coordinator chat.** Asked: "Do you approve onboarding parts 1 and 2 with the recommended answers and their changes to approved rules, and may I approve the tests for you so the build can go ahead while you're away?" They answered: "yes to both, go ahead while I'm away". So the wording is version A, every recommended answer stands, and the coordinator checks and approves the tests. A change to an approved criterion that isn't on the two lists still needs the user: leave it out, say so, and carry on.

You write the failing tests for AC-M23-01 to 19 (the two `[Manual]` ones, 11 and 19, need none), in `docs/acceptance/M23-learn-as-you-play.md`. No building: never change `src/` or a level's JSON.

**Branch:** `claude/m23-tests`, started from `origin/claude/bridge-m17a-build`, because M23 is built on top of M17a, with `origin/claude/player-feedback` merged in for the criteria. Push only there. No pull request. Leave `src/sandbox/`, `src/ui/sandbox/`, `tests/acceptance/s01/` and `docs/PLANNING-SESSION.md` alone.

**Read, narrowly:** `CLAUDE.md`; the criteria file; `.claude/agents/test-writer.md`; `docs/TESTING.md` (gating and commands); the nearest tests: `tests/acceptance/m17/`, `m20/win-panel.spec.ts`, `m20/pier-words.test.ts`, `m20/grid-note.spec.ts`, `m19/guide-once.spec.ts`, `m16/tags-bed.spec.ts`, `m16/price-rule.test.ts`. The feedback chat's throwaway versions, if saved on its branch, show one way to build it.

## What to write
1. **Slice 1 first, whole and proven, then slice 2.** Two folders or clear file names, two patches and two entries in the build list, so slice 1 can be built and merged alone.
2. **Tests in `tests/acceptance/m23/`,** one title per criterion part, each starting with its ID. Prefer logic tests; use the browser only where the criterion says so. Keep the browser tests few: count them and their time.
3. **The words** come from one fixture, so that changing a sentence after the play-test changes one line there and one in the game's data.
4. **The shared start helper** marks the cards, the demo and the hint offer as seen, except in M23's own tests. Existing tests keep their meaning. Watch level 4 on a laptop, where a card moves the view.
5. **Changes to earlier tests** go in patches, `tests/m23-updates/slice1.patch` and `slice2.patch`, with a short README, never as whole-file copies. Change only what the two lists of changed criteria name. Add dated notes to those criteria: "*Revised 2026-12-24 (M23; the user agreed)*".
6. **Cases that are easy to miss:** a save from before M23; storage that refuses; a pass with help, over budget or on a level already passed; the unlock together with three stars and the engineer's badge; the replay and back; the demo played from Help in the middle of a level with Mirror on; the hint offer's three minutes while the page is hidden; Reduce Motion; the sandbox; the Stone arch's grid message beside its card.
7. **`tests/milestones.json`:** add M23 in the way `docs/TESTING.md` describes for a milestone with tests and no code.

## Prove them
- They fail on today's code **because the feature is missing**. List any that pass today, and why.
- They pass against a throwaway version in your scratch folder (not pushed). Run the earlier tests each slice touches against it as well.
- **Measure the size of both slices together** in that version. The limits are 8,000 and 7,500 bytes; the two were only ever measured apart.
- Fake clock for all waiting (`tests/support/clock.ts`). Leave 1 px spare where a test measures to drawn letters. At most 3 browser workers at once; split long runs; runs over about 2 minutes go through `npm run test:frozen` as tracked background tasks.

## If a criterion can't be met or tested as written
Don't change it. Message the coordinator chat with a recommendation, and carry on with the rest.

## Rules and reporting
- Never show or describe solutions of main levels 9 and 10: the repository is public.
- Plain English, British spelling, short sentences. Do the work yourself, without subagents. Commit and push after each part.
- Message the coordinator chat (session_017SqYsdqHNSCjpBk2Tk7GLh) when slice 1's tests are ready and again for slice 2, in about 15 lines each: the commit, how many tests fail and pass today and why, what they found, the size, and what you didn't check.
