# Prompt for the Force Analysis tests chat (M23)

**The user approved the criteria on 2026-12-25,** with the list of earlier criteria that change. The coordinator checks the tests. A change to an approved criterion that isn't in the list still needs the user: leave it out, say so, and carry on.

You write the failing tests for AC-M23-64 to 75 (76 is the user's play-test), in `docs/acceptance/M23-force-analysis.md`. **No building:** never change `src/` or a level's JSON. The build comes after "Clear and honest" and waits for the user's go-ahead.

**Branch:** `claude/force-analysis-tests`, started from `origin/main` (9209742 or later), with `origin/claude/modest-pasteur-46ep1k` merged in for the criteria. Push only there. No pull request. Leave `docs/PLANNING-SESSION.md` alone, and everything of the sandbox's (`src/sandbox/`, `src/ui/sandbox/`, `tests/acceptance/s01/`, `s02/`): if a change needs one of its tests, say so in your report.

**The toolbar isn't yours.** The user turned down both redesigns and is working on it themselves. Test nothing new about it and propose nothing. Pictures 08 to 13 in the design folder are out.

**Another chat is writing the "Clear and honest" tests** on `claude/clear-and-honest-tests` (AC-M23-53 to 63), and its build comes before yours. It touches the result panel, Help me fix it's words and placing pieces. Read its tests and its patch if they're there; never push to its branch. Your patch has to apply after `tests/m23-updates/clear-and-honest.patch`: check that once it exists, or say you couldn't.

**Read, narrowly:** `CLAUDE.md`; the criteria file; `docs/design/force-analysis/options.md` (the choices at the end) and pictures 16 and 17; `.claude/agents/test-writer.md`; `docs/TESTING.md`; `src/ui/analysis-panel.ts`, `analysis-view.ts`, `fix-panel.ts`, `src/replay/frame.ts`, and `openForces()` in `src/game.ts`; the nearest tests: `tests/acceptance/m23/` and its `support/`, `m13/analysis.spec.ts`, `m19/analysis-*.spec.ts`, `m04/`.

## What matters most to the user
1. **It never gives the answer.** The first two views never count, list, name or step through pieces near their limit, or say what to change. Opened from the toolbar, nothing is picked. After a change it stays on your piece, and never moves to another by itself. Over every level's wrong attempt, main and world.
2. **Engineers lose nothing.** Under All the forces, every number, row, label and highlight of today is there, the same to the last digit shown.
3. **The tag tells the truth.** "From your test" shows the moment just before the first break, never the worst case (107 of 264 pieces differ) or the frame after the break (33 differ). *Corrected 2026-12-25: a worked-out version of the same moment is nearly identical, 1 piece in 264.* Any change turns it into "Estimate" at once.
4. **Stripes mean one thing:** over 90%, in every place AC-M23-66 names, and on no other piece.

## Two slices
Twelve criteria are too many for one build. Name the files so that each slice can be built and tested by itself, and say in the README which earlier tests go with which:
- **A, `forces-stripes-*`:** AC-M23-66, everywhere in today's game. It needs nothing else.
- **B, `forces-*`:** the strip and its views, AC-M23-64, 65, 67 to 74.
- Size (AC-M23-75) is one limit for both together.

If another split works better, use it and say why.

## What to write
1. **New tests in `tests/acceptance/m23/`,** each title starting with exactly one ID and a colon. Prefer logic tests; use the browser only where the criterion says so. Count the browser tests and their time.
2. **The words** come from one fixture. Where a criterion's words don't fit a case, don't invent any: ask.
3. **Changes to earlier tests** go in patches in `tests/m23-updates/` (one per slice), with a section in that folder's README: what changes in each file and why. 58 test files open Force Analysis or read it. **Most should need only All the forces open,** through the remembered view, set in one shared helper: their checks stay as they are. Never loosen a check to make it pass. A file whose change follows directly from an approved criterion but isn't in the list: include it and say so. The earlier criteria are already marked as revised: don't edit them.
4. **Cases easy to miss:** cable, slack too; stone; a support that gave way, not a piece; the second vehicle; stuck, out of time and over budget (nothing broke); exactly 60, 90 and 100%; a loose piece picked; a picked piece erased, split, or brought back by Undo; a bridge that starts to move while a piece is picked, and is mended; Back to build and then Open Force Analysis; a saved view that can't be read; the compare view; the replay going backwards; Reduce Motion; the longest texts in the wide font at all three sizes; the sandbox and a custom level; Level 1's guide with the strip open.
5. **What the test has to record:** whether a piece was pulled or squeezed isn't kept today. Test what the player sees, and leave the way to keep it to the build. The simulation's results stay bit for bit the same.
6. **Size:** at most 5,000 bytes over `main` when the build starts. The game's own limit stays 470,000.

## Prove them
- They fail on today's code **because the feature is missing**. List any that pass today, and why.
- They pass against a throwaway version in your scratch folder (not pushed), with the patches applied. Run the earlier tests the change touches against it too, and **measure its size**: 5,000 was a guess. If an honest version doesn't fit, say by how much and what costs most; don't cut a feature to fit.
- **Break it on purpose** in that version, one at a time, and check a test fails: stripes from 85%; no dashes on cable; "From your test" kept after a change; its colours from the worst case, or from the frame after the break; a piece picked when it opens from the toolbar; a jump to the hardest piece after a change; "It's being squeezed" for the broken piece; a count in a title; one row missing from the free body diagram.
- Fake clock for all waiting (`tests/support/clock.ts`). `openLevelAs` waits for the level's first frame. Leave 1 px spare where a test measures to drawn letters.
- At most 3 browser workers at once; split long runs; runs over about 2 minutes go through `npm run test:frozen` as tracked background tasks.

## If a criterion can't be met or tested as written
Don't change it. Message the coordinator chat with a recommendation, and carry on with the rest.

## Rules and reporting
- Never show or describe solutions of main levels 9 and 10: the repository is public.
- Plain English, British spelling, short sentences. Do the work yourself, without subagents. Commit and push after each part: the account may be near its usage limit.
- Message the coordinator chat (session_017SqYsdqHNSCjpBk2Tk7GLh) once, when the tests are ready, in about 15 lines: the commit, how many tests fail and pass today and why, what the deliberate breaks showed, the size, how many earlier tests changed beyond the one-line set-up, and what you didn't check.
