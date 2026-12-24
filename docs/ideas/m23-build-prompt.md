# Prompt for the M23 build chat (Learn as you play, slices 1 and 2)

The user, 2026-12-24, in the coordinator chat: "I want to do a bigger coding session here since I want to step away. So I'm wondering if we can build a couple of slices of this together right after M17a is done and I can test it later". Asked to approve both slices with the recommended answers and their changes to approved rules, and to let the coordinator approve the tests, they answered: "yes to both, go ahead while I'm away".

---

You are a build chat. Task: build M23 slice 1 (AC-M23-01 to 10), then slice 2 (AC-M23-12 to 18), and nothing else. AC-M23-11 and 19 are the user's play-test.

**0. Branch.** Start `claude/bridge-m23-build` from `origin/claude/m23-tests` at **e43eb6f** (slice 1's tests, checked and approved by the coordinator for the user), with `origin/main` merged in (M17a is there: 68d2c25, 422,671 bytes). Check that `git diff origin/main -- src` is empty and that `slice1.patch` in `tests/m23-updates/` passes `git apply --check`. If not, tell the coordinator.

**Three things about that commit (the coordinator, 2026-12-24):**
- **Size.** Its AC-M23-10 and `size-slice1.spec.ts` still say 8,000. The user raised it to 9,500; the tests chat is changing both on its branch. Merge that commit when it comes; until then judge against 9,500.
- **Don't apply `slice1-tag-words.patch`.** AC-M14-06 and AC-M16-10 quote "Pier $3,400", and they aren't on the user's lists. Build "Buy" as AC-M23-07 says, let those two criteria's tests fail, and list them as waiting for the user. The coordinator tells you if the user agrees.
- **Slice 2's tests aren't approved yet.** Finish slice 1, then wait for the coordinator to give you slice 2's commit and size limit.

**Read, narrowly:** `docs/BUILD-SESSION.md`; `docs/acceptance/M23-learn-as-you-play.md` (your specification); `tests/m23-updates/README.md`; the headers of the new tests; the pictures `docs/design/mockups/m23-*.webp`. A throwaway version, if there is one in `docs/ideas/m23-trial/`, is a start, not the answer.

**Order.** Slice 1 whole, checked, committed and pushed as its own commit, before any of slice 2. Slice 2 must be easy to leave out if it has a problem.

**Known traps:**
- **Introductions and words are data** (`src/learning/intros.ts`, no DOM). No level name or material name in the code that shows them. The user will change wording after the play-test: one place.
- **`bridge-game.seen` is written when a card is closed, never when it's shown.** `bridge-game.progress` keeps its format. Storage may refuse.
- **One thing at a time** (AC-M23-17): one small queue, not a condition in each part. Slice 1 needs its shape already.
- The cards never touch hints, "assisted", cost, stars or unlocking. The demo never touches the player's bridge, undo history, tool or Mirror setting.
- Level 4 on a laptop: the view makes room, as for the Level 1 guide. Use that code; don't write a second one.
- The win panel is nearly full since M17a. The unlock card goes at the top centre and adds nothing to the panel.
- The level files' notes change, so the pull request also runs the Determinism and Calibration workflows. No design, cost or star line may move.
- "Buy" on a price tag only in Build; "Pier" during a test, beside the result and in the replay. Taps don't change (AC-M16-11).
- CI's font hinting can round a gap 1 px smaller: leave 1 px spare, and run the fit tests once with `hintslight` in a temporary copy of `tests/support/fonts.conf` (don't commit it).
- Leave the sandbox alone (`src/sandbox/`, `src/ui/sandbox/`), and the toolbar's look: it has its own round later.

**Size:** slice 1 at most 9,500 bytes more (the user raised it from 8,000 on 2026-12-24), slice 2 at most 7,500 unless the coordinator passes on another figure from the user, and 470,000 in all. Measure `main` first. If it won't fit, trim; don't raise a target. M17a has merged by then, so `tests/acceptance/m17/size-m17a.spec.ts` changes to check only the overall limit (`expectWithinSizeLimit`), as docs/TESTING.md says.

**Check, locally.** Run parts that don't depend on each other side by side, with at most 3 browser workers in all:
- `npm test`, `npm run typecheck`, `npm run lint`, `npm run trace`, `npm run test:coverage`, `npm run validate-levels`.
- `npm run test:acceptance -- --ids` with the slice's criteria, after each slice.
- After each slice, the earlier milestones it touches, and `npm run test:e2e`, through `npm run test:frozen` as tracked background tasks. Nearly every browser test opens a level the cards or the demo appear on, so after slice 2 run all milestones once, in parts.
- **Look at it yourself** at 1366 x 768, 1280 x 720 and 1024 x 768 (touch): every card, both unlocks (one with three stars and the badge), the discovery, buying a pier, each support's card, the demo whole and skipped, Help on levels 1, 3 and 8 and with the side panel folded, the hint offer, Reduce Motion, and an old save. Play levels 1 to 5 in order from a new save, as a new player would.

**The user is away.** If a test or criterion looks wrong, or something needs a change to an approved rule that isn't on the two lists, don't change it: message the coordinator with a recommendation, leave that part out and carry on. Keep a list of every choice you made for the user, with what it would take to change it.

**Finish each slice:** update `docs/BUILD-SESSION.md`, M23's row in `docs/acceptance/README.md` and the criteria's status line; push; message the coordinator chat (session_017SqYsdqHNSCjpBk2Tk7GLh) with the commit, the size, what you ran, what you didn't, and the list of choices. Go straight on to slice 2 if the coordinator has given you its commit; don't wait for the check of slice 1. The coordinator checks the build and makes the play-test file.

**Rules:** no changes to physics, stars, unlocking or the save format. Never show or describe solutions to main levels 9 and 10; the repository is public. Push only to your own branch, and never merge. No pull request: the user hasn't agreed to one for M23. Plain English, British spelling, short sentences. Do the work yourself, without subagents. The account may be close to its weekly usage limit: commit and push often.
