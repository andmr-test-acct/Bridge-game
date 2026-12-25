# Prompt for the "Help me fix it" tests chat (M23)

**The user approved the criteria on 2026-12-25,** with the lists of earlier criteria and tests that change, and later that day the rule that only the piece that broke is outlined. They agreed to a tests chat starting now. The coordinator checks and approves the tests. A change to an approved criterion that isn't in the list still needs the user: leave it out, say so, and carry on.

You write the failing tests for AC-M23-40 to 51 (52 is the user's play-test), in `docs/acceptance/M23-help-me-fix-it.md`. No building: never change `src/` or a level's JSON.

**Branch:** `claude/help-me-fix-tests`, started from `origin/main` (459eccc or later), with `origin/claude/help-me-fix-criteria` (05e868c or later) merged in. Push only there. No pull request. Leave `docs/PLANNING-SESSION.md` and everything of the sandbox's alone (`src/sandbox/`, `src/ui/sandbox/`, `tests/acceptance/s01/`): S2 is being built at the same time.

**Read, narrowly:** `CLAUDE.md`; the criteria file; `.claude/agents/test-writer.md`; `docs/TESTING.md` (gating, commands, size limits); the nearest tests: `tests/acceptance/m23/` (its `support/page.ts` and `support/words.ts` above all), `m09/explain.spec.ts`, `m09/see-it.spec.ts`, `m13/cards.test.ts`. If `docs/design/help-me-fix/rough.patch` is on the criteria branch, it's the criteria chat's rough version: a start for yours, not a contract.

## What matters most to the user
It helps players understand what happened, and **never gives the answer**: that would make the hints and the stars pointless. So test hardest:
1. After a piece or a support gives way, no text on any step names which pieces to change, what to change them to, how many metres to add, or how many other pieces work too hard; over every failure, every main and world level's wrong attempt and the bridges in "What we measured".
2. Where outlines one piece, the one that broke, and nothing is outlined or marked in Build afterwards, by any way back.
3. Show me a hint shows hints 1 and 2 only, never offers 3 or 4, and never makes a pass assisted.
4. A tip never names something the level or the bridge doesn't allow.

## What to write
1. **New tests in `tests/acceptance/m23/`** (`fix-*.test.ts`, `fix-*.spec.ts`), one title per criterion part, each starting with exactly one ID and a colon. Prefer logic tests; use the browser only where the criterion says so. Count the browser tests and their time.
2. **The words** come from one fixture, so a sentence changed after the play-test is one line there and one in the game's data.
3. **Changes to earlier tests** go in one patch, `tests/m23-updates/help-me-fix.patch`, with a section in that folder's README: what changes in each file and why. Change only what the criteria file's lists name. Where an old check goes, its replacement is named beside it. Mark the earlier criteria "*Revised 2026-12-25 (M23, Help me fix it; the user agreed)*". A file missing from the list whose change follows directly from an approved criterion: include it and say so; anything else, ask.
4. **Cases easy to miss:** a second fall for a different reason; a pass or leaving the level between falls; over budget on the first and later tries; the sandbox and custom levels, which have no hints; both hints seen already, or 3 and 4 open; the strip opened from the replay; Rewatch with Reduce Motion; level 1 with the guide on; an unlock or badge waiting; stone, cable and train levels; the longest text at all three sizes.
5. **Size:** `size-help-me-fix.spec.ts`, at most 4,500 bytes over 445,624, or over `main` when the build starts if S2 has merged by then.

## Prove them
- They fail on today's code **because the feature is missing**. List any that pass today, and why.
- They pass against a throwaway version in your scratch folder (not pushed), with the patch applied. Run the earlier tests the change touches against it too, and measure its size.
- **Break it on purpose** in that version, one at a time, and check a test fails: outline every hard-working piece; keep an outline in Build; offer hint 3; name steel on a level without it.
- Fake clock for all waiting (`tests/support/clock.ts`). `openLevelAs` waits for the level's first frame: use it, or `untilDrawn`, before reading what's drawn. Leave 1 px spare where a test measures to drawn letters.
- At most 3 browser workers at once; split long runs; runs over about 2 minutes go through `npm run test:frozen` as tracked background tasks.

## If a criterion can't be met or tested as written
Don't change it. Message the coordinator chat with a recommendation, and carry on with the rest.

## Rules and reporting
- Never show or describe solutions of main levels 9 and 10: the repository is public.
- Plain English, British spelling, short sentences. Do the work yourself, without subagents. Commit and push after each part: the account may be near its usage limit.
- Message the coordinator chat (session_017SqYsdqHNSCjpBk2Tk7GLh) once, when the tests are ready, in about 15 lines: the commit, how many tests fail and pass today and why, what the deliberate breaks showed, the size, and what you didn't check.
