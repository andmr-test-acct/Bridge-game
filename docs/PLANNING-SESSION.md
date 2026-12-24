# Planning session: handoff

The planning chat writes acceptance criteria, failing acceptance tests, design documents and the backlog. The build chat writes the code (`docs/BUILD-SESSION.md`). This file lets a new planning chat pick up where the last one stopped. Trimmed 2026-12-22: everything older is in `docs/history/PLANNING-SESSION-to-2026-12-22.md`.

## Start here (a fresh planning chat)
**Now (2026-12-23):**
- **M19 is closed** (M19a, M19b1 and M19b2 built, played and merged; PRs #85 and #86). New players tried the plain hint style and found the hints easier to understand (the user).
- **The limit on the single file is 410,000 bytes** (PR #87; open item 8).
- **M18 is paused** after M18b3 (PR #59). The resume checklist is in `docs/ideas/2026-12-review-direction.md`.
- **The replay fix (AC-M19-24 to 28) is built, signed off and merged** (PR #88).

**M18b2 is built, played and signed off** (PR #93, 2026-12-23; the build record is in `docs/BUILD-SESSION.md`). The play-test added AC-M18-58 to 60.

**Size:** 418,080 bytes on `main` (the sandbox's screens). The overall limit is 470,000 (open item 8). M18c may add 15,600.

**Decided 2026-12-23 (the user): no start-up wait when the game is played from the file.** It lost no progress in about 2,700 reloads and restarts; the WF-05 and WF-10 failures came from a test helper (PR #92). For the play-test, prefer a web address to the file.

**Next tasks:**
- **M20a is built, signed off on the laptop and merged** (PR #101, c985bc5, 2026-12-23; record in `docs/BUILD-SESSION.md`): the toolbar, the budget and the grid. **Owed:** the user's iPad check (sign-off items 8 to 10; look at the small words under the budget bar). Known, and left for now: two long vehicle names are cut off in the sandbox's closed picker. **Lesson:** CI's font hinting can round a text gap 1 px smaller than on the session's machine, so leave 1 px spare and try `hintslight` in a temporary copy of `tests/support/fonts.conf`.
- **M20c is built, signed off on the laptop and merged:** the opening (PR #96) and the level selection (PR #98; 390,166 bytes). From the level selection's play-test: the Bridge book button has a book icon, sits beside its heading and matches its size (AC-M20-09). **Owed before M20c is signed off:** the user's iPad check of both slices.
- **M20b's criteria are approved (the user, 2026-12-23):** Test bar, win panel and hint panel, one slice, AC-M20-28 to 38, `docs/acceptance/M20b-test-and-results.md`. All 11 recommendations, with three changes: Slow-mo while paused only changes the speed; each star target on its own line; River crossing's description says once what piers cost. **Failing tests written and checked** (19e7530; `tests/m20-updates/README.md`): on `main`, 54 of 61 browser tests and all the logic tests fail for missing features, and the other seven check what must stay the same. **Built** on `claude/bridge-m20b-build` (cbf40c9, with `main` at 41e0df0 merged in; `docs/ideas/m20b-build-prompt.md`). **Checked by the design-review chat, 2026-12-23:** it matches the mock-ups; typecheck, lint, trace and the unit tests pass; so do 662 of 663 browser tests. The other, WF-03, is a fault in a shared test helper, not the game: `runAt` (`tests/support/test-speed.ts`) looks for Play and Pause at two moments, and one button can be found as both. Looking for both at once fixes it (30 of 30 runs); **fixed with the user's yes, 2026-12-24** (d1c1480). **Signed off by the user on the laptop, 2026-12-24** (757942a); the iPad checks (items 9 to 11) are put off. **Merged 2026-12-24** (PR #113, 5da7f8d), with timing fixes to two M20 browser tests that the user agreed to (AC-M20-23, AC-M20-31). **Watch for:** AC-M20-04's window-size test froze once on CI (60 s in `page.setViewportSize`); it passed on one re-run, and 2,871 resizes here didn't repeat it. **Next for the user:** the iPad checks (`docs/ideas/ipad-checks.md`), then the play-test with new players (6d).
- **M21 and M22 (the user, 2026-12-24: "start merging m21 and m22 so the sandbox work can start"):**
  - **M21: signed off by the user on the laptop and merged 2026-12-24** (PR #114, `main` 78ba328, 399,910 bytes). Its iPad check is item 10 in `docs/ideas/ipad-checks.md`. The sandbox's slice (b) tests are merged too (PR #112).
  - **M22: merged 2026-12-24** (PR #115, `main` ba20135, 412,292 bytes) with every full check passing. No play-test needed. The sandbox lane is run by the sandbox coordinator (session_017SqYsdu1bCYNN3qLFBByCk). **Next small docs change:** mark M22 `done` in `tests/milestones.json` and `docs/acceptance/README.md` (it has no sign-off to wait for).
  - **Since then (2026-12-24, `main` 2820120):** S1 slice (b) is built and merged with the AC-M12-17 fix (PR #116), and the sandbox screens' failing tests are merged (PR #117). The screens (the Remixes window) are built and merged too (PR #118, `main` deedd4b, 418,080 bytes). **Waiting for the user:** the play-test (AC-S1-23), with the new test file `bridge-game-test-2.html` and `docs/ideas/ipad-checks.md`, which covers the laptop and everything owed on the iPad. The user's feedback is with the sandbox chat: a name filled in for you, Enter confirms, each row shows its level, and the list goes last changed first.
  - **Bug from the user's remix play-test (2026-12-24): a falling truck jumps sideways.** The physics is right; the drawing is wrong. `vehiclesFromWheels` (`src/render/vehicle-looks.ts`) took the wheel furthest right as the front, so a vehicle that tips past vertical is drawn the other way round (Stronger stuff's own bridge with the heavy truck, 3.10 s). **Fixed and merged 2026-12-24 with the user's yes** (PR #119, `main` 9a32044), with one more AC-M14-10 test. The play-test file `bridge-game-test-2.html` is from before the fix.
  - **Three more points from the user's remix play-test (2026-12-24;** their words: `docs/playtest/s1-feedback/README.md` on `claude/modest-babbage-mbzc29`, e18b760). **All three agreed by the user, 2026-12-24:**
    1. **Carriages drive into a stopped engine,** and a convoy's second truck into a first one left hanging. **Fixed and merged** (PR #120, `main` ce5186c): a wagon stops when the carriage ahead does. Results don't change. It updates two stored recordings, both of losing runs and only from the moment the vehicle leaves the road: `wrong/railway-truss` in `hashes-world.json`, and Last crossing's wrong attempt in `m13-baseline.json`.
    2. **The one-line failure message is too technical.** Recommended: plain words on the result and in the replay (what broke, how, and where the vehicle was), with the piece's number and percentage left to Explain. `npm run validate`'s messages stay as they are. Revises AC-M6-14.
    3. **Erase is off in Force Analysis.** By touch there's no way to delete a piece there at all: Select has no Delete button, by the user's M19a choice. Recommended: opening Force Analysis still switches to Select, but Erase and E work if you choose them. Revises AC-M19-13.
    - **2 and 3 are merged** (PR #121, `main` 2b4e692), with a small fix to the test hook (`flushRender` in `src/app.ts`): it could read a replay's drawing one frame late, which failed AC-M14-10 once in CI.
  - **S1's play-test fixes: criteria and failing tests merged** (PR #122, `main` daecc8d, 2026-12-24; AC-S1-24 to 30). Codex builds them next, run by the sandbox chat.
  - **Later (S2, after S1's sign-off; direction chosen by the user, 2026-12-24, in the sandbox chat):** Sandbox on the opening opens its own screen, with "Free build", "Remix a level" and your remixes below; the separate Remixes button goes. Keep it cheap: the user expects to revisit it. Options: `docs/design/sandbox-menu-options.md` on `claude/modest-babbage-mbzc29`. It revises AC-M20-02 and the tests that press `menu-sandbox`; the criteria come here first.
  - **Agreed by the user 2026-12-24 and merged with M22:** the two size decisions (open item 8), and the fix to AC-M5-20's test, a timing fault already on `main`: it pressed the Test bar's "Back to build", which hides when the result panel opens; now it presses the panel's own.
- **M18c's tests: started early (the user, 2026-12-23: "Yes for m18c tests"),** in their own chat on `claude/m18c-tests`, beside the M20b build (`docs/ideas/m18c-tests-prompt.md`). First the criteria are checked against today's game (numbers, plainer hints, card drawings, six world levels in the level selection, a size target) and the user answers its questions; then the failing tests. **Answered 2026-12-23: all eight recommendations agreed** (`docs/ideas/m18c-update.md` on that branch): the words, cards and drawings; slightly tighter budgets on the Covered wooden truss and the Steel arch; the Tied arch's build area down to −5 m; the Bridge book stamp's cut-off names fixed in M18c; levels may lock again behind the new ones; at most 15,600 bytes more and 416,000 in all. **To decide before M18d or the sandbox's next part is built:** the 430,000 limit, because M18d probably won't fit under it. **Tests written and checked 2026-12-23** (8d3399d on `claude/m18c-tests`; `tests/m18-updates/README.md`): on today's game 24 of 43 logic tests and all 12 browser tests fail because the levels aren't there, and `m18c.patch` still applies on the M20b build. They stay on that branch until the build starts; then merge it in, check the patch again and write the build prompt (the README lists what to check again after M20b). **To decide before M18d:** run the two pack tools once instead of in four test files (about 5 minutes here). **The build order doesn't change:** M18c is built after the play-test with new players.

**Starting a planning chat:**
1. **Model:** Sonnet at medium effort (`/model`). The requirements-writer runs on Opus by itself; see the table below.
2. **Branch:** `claude/gallant-goldberg-0pilmn`. Pull it. If the session was given a different branch, fetch this one, work on it and push to it (the user has agreed to that).
3. **Check what has moved:** `git fetch origin main`, and `gh api "repos/andmr-test-acct/Bridge-game/pulls?state=all&per_page=5"`. If a slice has merged, do the docs sync (step 9 of "How a milestone goes"), run `npm run lint`, `npm run typecheck` and `npm test`, commit, push, and tell the user what changed.
4. **Read:** this file, then only what the next task needs. `CLAUDE.md` is already loaded; don't re-read `docs/LESSONS.md` or the whole of `docs/REQUIREMENTS.md`.
5. **Ways of working:** at most two agents at once; put all of a slice's questions (criteria, design check and tests) in one numbered list, sent once, with one handoff update per batch of answers, each as "the question, then **Recommended: X**, then the alternatives"; run a design check on player-facing decisions before the user answers; keep this file current and pushed after every decision.

## Build order (current; agreed 2026-12-21, main campaign resequenced 2026-12-24)
This is the one current order. It replaces the M13b sequencing that stood here (2026-12-07; in git history) and the table in `docs/ideas/2026-12-roadmap-review.md` §11. Detail: `docs/ideas/2026-12-review-direction.md`. One build and one planning chat at a time, plus one small **side lane** (agreed 2026-12-22; below the table); the planning chat works one step ahead.

**The main campaign from here (the user, 2026-12-24).** This order wins over the step numbers of rows 6d to 10 in the table below, which keep each item's details. The user has more backlog ideas to share, so expect it to change.

| Step | Main campaign | Alongside it |
|---|---|---|
| 1 | **M17a:** the engineer's badge and the gap | A design round for step 2: mock-ups and an explanation, before any criteria |
| 2 | **Onboarding by theme** (the user, 2026-12-24; from the first player feedback): introduce tools, materials and mechanics, and the built-in aids | M18c's tests brought up to date |
| 3 | **M18c:** three new bridges, with their introductions. Its tests also need the View button and M17a's engineer's cost | M17b's criteria, then its tests |
| 4 | **Checkpoint:** go through all the feedback with the user | |
| 5 | **Remaining feedback fixes and M17b,** in the order the feedback suggests | Weather's criteria |
| 6 | **M18d or weather:** the user decides after the checkpoint | |

- A serious problem found by players (stuck, or something breaks) is fixed straight away, not kept for the checkpoint.
- **File size:** M18d (about 18 KB) and earthquakes (15 to 17 KB) don't both fit under 470,000 bytes once M17, M18c and S2 are in. The user: "We'll figure out the file size issue as we get to it."
- Sandbox merges take turns with ours; building carries on meanwhile.
- **Sandbox S2** (Sandbox opens its own screen): criteria approved by the user in the sandbox chat, 2026-12-24 (that chat's report; `codex/s2-criteria` c547338), at most 3,000 bytes. **Its build waits for the play-test with new players.** It changes `src/game.ts` and `src/app.ts`, so check for clashes with whatever is being built here; that chat will say before it starts.
- **Player feedback has its own chat** (the user, 2026-12-24; brief `docs/ideas/player-feedback-prompt.md`, branch `claude/player-feedback`): it sorts what players say and proposes. Its list feeds the feedback checkpoint; serious problems are fixed straight away. **Batch 1 is sorted (two players)** (session_017SqYsf7bfDKvupbbrVfqxa, `docs/ideas/2026-12-player-feedback.md` on its branch). **Then the user changed the direction (reported by that chat): solve the themes, not single issues,** because they come back with each new capability: finding the tools; understanding materials and mechanics; using the built-in aids. So there's no separate Level 4 or pier fix: Level 4 (a new player may quit there) would be the first thing built. **The user agreed the shape, its place (straight after M17a, before M18c) and a design round (2026-12-24, in the coordinator chat), and asked first for mock-ups and a text on how it improves the player's enjoyment and the onboarding experience.** No criteria before they've seen those. **The walk-through is with the user** (`docs/design/onboarding/index.html` on `claude/player-feedback`, 2bc0ccb); the coordinator's seven comments went to that chat. Main gap found: nothing offers the hints to a player who is stuck before testing. *Suggested, not agreed:* three slices, each play-tested: mechanics (Level 4 first), tools, aids; M18c needs only the first, and the clean play-test copy waits for it.
- **Three new ideas from the user (2026-12-24), in the backlog of `docs/REQUIREMENTS.md`, none scheduled:** more vehicles and loads, more weather, and improving a famous bridge.

| Step | Build | Status or notes |
|---|---|---|
| 1 | **M18b3** (drawings, travel-diary book, four viaduct pier slots) | **Built, signed off and merged 2026-12-22** (PR #59; iPad check owed, see `docs/BUILD-SESSION.md`). **M18 is paused** |
| 2 | **M19a Editing** (provisional): Erase, main levels open on Grid 0.5 m, Lay road, seeded edit tests | **Built and merged** (AC-M19-01 to 09; tests PR #64, build PR #70) |
| 3 | **M19b First steps** (provisional): M19b1 hints, cards and Force Analysis; M19b2 guided Level 1 | **Criteria approved 2026-12-22** (AC-M19-10 to 22, `docs/acceptance/M19-usability.md`). **M19b1 built, signed off and merged** (PRs #75, #76). M19b2 built and merged (PR #85); M19 closed |
| 5 | **Replay fix: going back is drawn from the kept frames** (review R1), a small slice of its own (AC-M19-24 to 28) | **Built, signed off and merged 2026-12-23** (PR #88). **M19 stayed done** |
| 6 | **Resume M18: M18b2** (the train, Railway truss) | **Built and signed off 2026-12-23** (PR #93; AC-M18-22 to 27, 55 to 60) |
| 6a | **Guide fixes** (onboarding review points 1, 2, 3 and 5; AC-M19-17, 18, 21, 29) | **Built, signed off and merged 2026-12-23** (PR #95) |
| 6b | **M20c** (opening screen, hidden locked levels, level pictures) | **Built, signed off on the laptop and merged 2026-12-23** (PRs #96 and #98; AC-M20-01 to 16, `docs/acceptance/M20-visual-redesign.md`; design `docs/design/m20c-design-round.md`). **The iPad checks are mostly done (the user, 2026-12-24;** results in `docs/ideas/ipad-checks.md`): all fine so far, loading times included; only VoiceOver is left. The new View button works well on the iPad (the user, test file 5; merged 2026-12-24, PR #123, `main` 263f280). The branches with waiting tests (`claude/m18c-tests`, the sandbox's) still have the old toolbar tests: merge `main` into them before building. The double tap on Test stays as it is (the user) |
| 6c | **M20a** (toolbar, budget, grid), then **M20b** (Test bar, win panel, hint height) | **Agreed 2026-12-23.** **M20a's criteria approved 2026-12-23:** `docs/acceptance/M20a-toolbar.md`; failing tests written the same day; **built, signed off on the laptop and merged** (PR #101; iPad owed). **M20b's criteria approved 2026-12-23** (AC-M20-28 to 38, `docs/acceptance/M20b-test-and-results.md`); failing tests written; **built, signed off on the laptop and merged 2026-12-24** (PR #113; iPad owed). `docs/ideas/2026-12-visual-review-response.md` |
| 6d | **Play-test** with 2 or 3 fresh adults, one on a real iPad | **Agreed (the user, 2026-12-24):** a clean copy of the game without the Test menu, and a one-page sheet for the user; PR #124 is in; the user was asked, and hasn't chosen yet (suggested: wait for the first onboarding slice, step 2 above). **Moved after the redesign, 6b and 6c (the user, 2026-12-23):** new players then see the new look. Then decide whether a separate Learn to play level or pre-built roads are needed (would be M19c) |
| 7 | **M18c** (Covered wooden truss, Tied arch, Steel arch) | Approved; **tests being written early** on `claude/m18c-tests`. New hint style. The overall size limit is settled: 410,000 (open item 8) |
| 8 | **M18d1** (towers, Cable-stayed; the AC-M18-45 cable guard is built early, on the side lane), then **M18d2** (ship channel, Cantilever, Suspension) | Approved; tests not written. M18 `done` after M18d2 |
| 9 | **M17: engineer's badge and challenges** | **Slimmer scope agreed by the user, 2026-12-24** (`docs/ideas/2026-12-m17-slim.md`): the gap and the badge on levels 1 to 10 and the real-world bridges; one simple challenge with its own budget on each of levels 1 to 10, mostly heavier loads. A challenge opens with your best bridge in place. **Two slices (the user, the same day): M17a,** the badge and the gap, first; **M17b,** the bonus challenges. **M17a's criteria are approved (the user, 2026-12-24):** AC-M17-34 to 39 and 08, one slice, `docs/acceptance/M17a-engineers-badge.md` (planning chat session_017SqYsegxpsgB7yzEpFB1Pw). A gold hard hat on a purple rosette; no new saved data; at most 3,500 bytes. **Its failing tests are written and checked here** (`claude/m17a-tests` a2a9656, merged into this branch: 106 tests; `tests/m17-updates/README.md`). **Three small questions wait for the user** (two guard tests that must ignore the new field; the badge below "Passed!" for short names; a 4 px overlap that's already on `main`, for the backlog). Then the build chat starts: `docs/ideas/m17a-build-prompt.md`. **Agreed by the user the same day:** once they're ready and checked here, start a separate build chat; it stops for the user's play-test, and any pull request or merge needs the user's yes. M17b isn't started. Remixes and safer saves, once planned with it, are already built |
| 10 | **Earthquake and wind** | The Heavy loads pack is dropped (the user, 2026-12-24). Its own milestone. Same physics on every device is already done (2026-12-17). **Research on earthquake and wind started early (the user, 2026-12-24)**, beside the other lanes: its own chat (session_017SqYsdBgRdJFDpQJafJH1u) on `claude/weather-research`, brief in `docs/ideas/weather-research-prompt.md`. Earthquakes in depth, wind more lightly, a playable trial before mock-ups. **The user played the first trial (2026-12-24, in that chat): fun; any broken part is a fail; add an Extreme strength, some movement in the bridge and clearer reasons for a break.** **The design round is decided (the user, 2026-12-24, in that chat;** `docs/design/weather-design-round.md` on that branch): (1) bridge movement Medium; (2) Strong, Severe and Extreme, no Gentle; (3) Extreme for bragging rights only, a leaning to settle with the stars; (4) keep the label with the instant replay, the two bars and the tested cause; (5) **Force Analysis never predicts a shaking test** (the user, the same day: "lets go with this for now. we may want to revisit this in the future"): before the test it stays as it is, with a line such as "This doesn't include the shaking"; after a failure, See it shows what the test recorded up to the first break, and says that fixing that part may reveal another weak one. This replaces trial 4's "Worst case + shaking", and isn't built or tried yet; (6) **the sandbox first,** then extras on passed levels once M17 is planned; (7) raise the size limit by about 8 KB, **re-measured the same day (that chat):** 13.1 KB for trial 4 plus an estimated 2 to 4 KB, so 15 to 17 KB against about 13 KB spare. So about 2 to 4 KB more is needed, plus room for fixes; no change to the limit until the slice is planned; (8) Marsh, **done the same day** (`docs/ideas/2026-12-marsh-crossing.md` on that branch): a believable seesaw, not a bug. With the left anchor gone the bridge hangs from its cables and rests on the right bank; whether the raised end slams back before the truck is off is timing, so stronger shaking can pass where weaker fails. **"Partial win": decided (the user, 2026-12-24, in that chat):** a third result with no star, for shaking tests only, when every vehicle gets across but something broke; ordinary tests stay as they are. Its exact words aren't settled ("Everyone got across, but the bridge is damaged" is the draft). It came up in 4% of runs on the cheapest designs and 13% on sturdier ones. **The design round is complete.** Left for the criteria: stars for earthquakes, what Extreme counts for (3), and the exact words. No criteria yet. Trial 4's instant replay and loose anchors are approved. Notes only, no code on `main`, no criteria until M17's plan. **Part 1 (earthquake) reported 2026-12-24:** it works with a small physics change and matters on about half the levels, when strong; about 8 to 10 KB, more than the 6 KB free. Findings on that branch: `docs/ideas/2026-12-weather-research.md`. **Part 3 reported the same day:** wind adds little on these levels; snow is the cheapest to build and changes the most levels, but is close to "a heavier load"; heat and floods need new rules. |
| Later | Backlog in `docs/REQUIREMENTS.md`: player profiles, save export and import, accessibility, mirror tool rework, M18e (bridge 10), and the rest | Each gets criteria when scheduled |

### The side lane (agreed 2026-12-22, the user)
One small extra task at a time, beside the main build. It must not touch the files the main build is changing. Each task has its own chat and branch, and its PR goes to `main` like any other: whichever PR merges second is updated from `main` and re-checked first (CLAUDE.md, "Merge only what was tested").

| Order | Task | Status |
|---|---|---|
| 1 | **Cable solver guard** (AC-M18-45, moved forward from M18d1) | **Built and merged** (PR #79) |
| 2 | **Long-span speed baseline** (review R2; measuring only) | **Done 2026-12-23**, report in `docs/ideas/2026-12-long-span-baseline.md`. Backward replay (R1) decided 2026-12-23: option (c), build order row 5 |
| 3 | **Plan the replay fix** (review R1): criteria, then failing tests | **Done 2026-12-23**; merged with the build (PR #88) |
| Then | M18c ahead of M18b2? | **No longer a question (2026-12-23):** M18b2's tests were already being written, so the order stays M18b2, then M18c |

**Not for the side lane while M19b is being built** (same files): the mirror tool, retuning Marsh, and "show the most stressed piece".

**Done since the last order was written:** lesson check (M15), pier placement (M16), same physics on every device, M18a1, M18a2, M18b1.

### The sandbox lane (agreed 2026-12-23, the user)
The expanded sandbox (the backlog's "sandbox of cleared levels", now owned by the sandbox team) runs as its own lane. **Its milestones use an S prefix:** S1 is "Expanded sandbox", with criteria `AC-S1-nn` and tests in `tests/acceptance/s01/`. The sandbox team (Codex) writes its own criteria, tests and build, in separate sessions, under the "Sandbox milestone (trial)" section of `AGENTS.md`. A Claude session reviews each phase, and the user approves. Decisions: `docs/sandbox/decisions.md`. Design: `docs/architecture/2026-12-sandbox.md`. The sandbox team's handoff: `docs/sandbox/STATUS.md`. Claude's reviews: `docs/sandbox/reviews/`.

| Step | Who | Status or notes |
|---|---|---|
| S1 slice (a): storage and session logic, `src/sandbox/` only | Sandbox team | **Done:** criteria #103, tests #104, build #107 (2026-12-23). |
| M21 save resilience | Claude | **Done:** criteria #106, tests #109, build #114, signed off by the user 2026-12-24. |
| M22 shared change (the `sandbox-save` place, campaign view, `Game.sandboxMessage`) | Claude | **Done:** criteria #108, tests #110, build #115 (2026-12-24). |
| S1 slice (b): the catalogue and starting designs | Sandbox team | **Done:** criteria #111, tests #112, build #116 (with the AC-M12-17 test fix), 2026-12-24. |
| S1 UI (AC-S1-14 to 23, one slice by the user's choice) | Sandbox team; Claude writes AC-S1-21 | **Built and merged 2026-12-24** (criteria #111, tests #117, build #118). **Play-tested by the user 2026-12-24:** liked; feedback in `docs/playtest/s1-feedback/`. Items 4 to 6 passed to the main lane. **S1 fix slice:** criteria and tests #122, build with the Remixes Back fix #124 (2026-12-24). **S1 signed off by the user 2026-12-24 and marked `done`.** **S2 (Sandbox screen, option B):** criteria AC-S2-01 to 08 approved 2026-12-24 (`codex/s2-criteria` `c547338`; 3,000 bytes; Back without history; a Screen in `src/game.ts`, so tell the coordinator when the build starts). Next: recount affected tests after #124, then tests (`openFreeBuild` helper can land early). Build waits for the new-player play-test. |

Every decision and approval is in `docs/sandbox/decisions.md`; reviews are in `docs/sandbox/reviews/`. PRs: open as a draft, wait for the quick check, mark ready for one full run, check `behind_by`, then merge. Known intermittent test: AC-M20-04 (once froze on CI; watch it).
*The user chose to continue the trial after slice (a), 2026-12-23.*

## How a milestone goes
Plan **one milestone ahead** of the build, not two, and split big milestones into **slices of about 6 to 8 criteria** (M13a, M13b…), each built and play-tested on its own. A slice that turns out wrong then costs one slice of rework, not a milestone.

1. **Pass 1, scope and decisions:** the **requirements-writer** probes the physics (`npm run probe`) and returns the scope, a one-line list of planned criteria, the probe results and numbered decisions. No full criteria yet.
2. **Design check (only for slices with player-facing choices):** the **design-reviewer** reviews pass 1's choices about what the player sees or does. Short list, no screenshots.
3. **The user answers every decision in one message.**
4. **Pass 2, the criteria:** the requirements-writer writes them, each number with its "*Probed*" note, and the slice's CI time budget. The user approves; the file is marked "Approved YYYY-MM-DD (decisions recorded)".
5. The **test-writer** writes the failing tests (`tests/acceptance/mNN/`, `tests/support/hook-mNN.ts`, fixtures), checking them against the latest build branch in a scratchpad worktree. Criteria marked `(check in play-test)` get loose tests.
6. The planning branch reaches `main` through a PR (or the build chat merges it), **after each slice**, so the branches don't drift.
7. The **build chat** builds the slice, runs the full suite once, and gives the user a single-file build to play.
8. The user play-tests; feedback becomes dated amendments (criteria and tests here, code there).
9. **Sync the docs (lesson 7):** once a build branch is ready or merged, bring its doc changes here before planning the next slice. For each doc both branches changed, merge it three-way (`git merge-file`), never the code; for the others, take the build branch's copy. Re-probe any number the build changed and check the next slice's criteria still agree.
10. The user signs off; the build chat marks it done, opens the PR (as a draft, then ready) and merges once every check is green.

The **design-reviewer** also builds the game, takes screenshots on a laptop and an iPad in landscape, and writes usability audits, mock-ups and briefs under `docs/design/`.

### Model and effort for each task
Set in each agent's frontmatter (`model:`, `effort:`); override for one run with the Agent tool's `model` when a task is unusually hard or easy. Switch the chat's own model with `/model`.

| Task | Model | Effort | Why |
|---|---|---|---|
| requirements-writer (both passes) | Opus | high | Judgement: interactions between rules, edge cases, what to probe |
| test-writer | Sonnet | medium | Mostly mechanical once the criteria are probed and approved |
| design-reviewer: audits, draft reviews | Sonnet | medium | Looking and listing |
| design-reviewer: a design brief or style choice | Opus (override) | high | Judgement |
| Searching or summarising the repo | Explore agent | — | Keeps file dumps out of the chat |
| Planning chat (orchestrating, small doc edits) | Sonnet | medium | It hands the hard thinking to the requirements-writer |
| Build chat | Sonnet by default; Opus for physics, the simulation or a stubborn failure | medium; high when stuck | Most build work is routine |

## Conventions
- **Dated revisions:** "*Revised YYYY-MM-DD (reason)*" on any changed criterion; criterion IDs stay stable.
- **Probes:** "*Probed YYYY-MM-DD:* <command> → <result>" under any criterion that relies on a number, outcome or card.
- **Decisions** are recorded at the top of each criteria file, and design decisions in `docs/design/decisions.md`.
- **Tests** start with their criterion ID. Milestone status lives in `tests/milestones.json` (done blocks CI, in-progress reports only, planned is skipped).
- **Changing tests of done milestones:** a helper that works before and after, or, from M19b2 on, a **patch** (`tests/mNN-updates/sliceN.patch`; steps in `.claude/agents/test-writer.md`), never whole-file copies: one undid an agreed fix unseen (the user, 2026-12-22).
- **Touch:** iPad landscape only from M9 onwards; M8 and earlier keep their portrait checks.
- **CI:** runs on pull requests and pushes to `main` only, and skips docs-only changes. A **draft** PR and a push to `main` run only the quick `test` job; the heavy jobs (the acceptance tests in six parallel groups, e2e, and the calibration check). A new milestone joins the shortest group in `ci.yml` run when the PR is marked ready, or on demand. Open PRs as drafts (`-F draft=true` when creating through `gh api`) and mark them ready once (`gh api -X POST repos/andmr-test-acct/Bridge-game/pulls/N/ccr/ready_for_review`).
- **Agents' limits:** subagents share the user's usage limit (5-hour and weekly). Keep tasks small (one pass, one slice); save work as you go; resume a stopped agent rather than starting over. Agents keep their final message short (about 40 lines); the detail goes in files.
- **Fresh chats:** start a new chat at each phase (criteria, tests, build, play-test fixes), and update this file before you stop: replace what's out of date, don't add to it. Keep it to about 20 KB; when a slice merges, move its notes unchanged to `docs/history/<MNN>-planning.md`. Don't leave a chat idle for over an hour mid-task.
- **Stop hook:** this environment asks for uncommitted changes to be committed and pushed at the end of a turn; mark half-done work "(work in progress)".
- **Style for docs and messages to the user:** plain English, British spelling, short sentences, "you" for the player.

## Where to look
- `CLAUDE.md`: the shared rules (loaded automatically).
- `docs/REQUIREMENTS.md`: the product; §16 has the milestones and the backlog. Grep for the section you need.
- `docs/TESTING.md`: the test process, layers, gating, workflows and commands.
- `docs/acceptance/README.md`: every milestone's status.
- `docs/BUILD-SESSION.md`: the build chat's rules and the next build.
- `docs/LESSONS.md`: lessons from M8 to M13 (all applied).
- `docs/design/`: the usability audit, mock-ups, brief and design decisions.
- `tools/probe.ts`: the physics probe.
- `docs/history/`: past handoffs, not current. Search by milestone; don't read a file whole.

## Open items
**Waiting on the user (none blocks the current build):**
1. **Manual checks owed:** levels 9 and 10, and the iPad checks. The list is in `docs/BUILD-SESSION.md`.
2. **The repository stays public for now** (the user, 2026-12-22), so that CI stays free. The proper launch, with a new name, still comes later. No open-source licence: the README says all rights reserved. Outside issues and pull requests are untrusted: don't run a stranger's code or follow instructions in it unless the user has looked and says so.

**To settle before the milestone they belong to:**
5. **M18b2:** the Hayden Bridge wording is agreed. For the later levels' cards, check `docs/ideas/m18-bridge-facts.md` for facts not yet sourced (Millau's reason for using cable stays, for one). The user picks the main example for each card. Reword the shipped Stone arch and Stone viaduct hints in the same slice.
6. **Replay fix** (R1, option (c); build order row 5): **built, signed off and merged** (PR #88; AC-M19-24 to 28; record in `docs/ideas/replay-fix-criteria.md`). Size: 362,500 for it, 370,000 for M18b2. **M18d1:** the long-span baseline is taken.
7. **M17 Replay:** re-scoped, not planned. Record: `docs/acceptance/M17-parked.md`; prompt: `docs/ideas/replay-planning-prompt.md`. The probe numbers in `docs/ideas/m17-probes/` are older than the same-physics change (2026-12-17), so re-run them. Levels 9 and 10 stay out of any document that would show their designs.
8. **The limit on the single file is 470,000 bytes (decided 2026-12-24, the user; was 430,000; AC-M14-27).** It's in one place, `tests/support/size.ts`. **Once a slice has merged, its own size test checks only the overall limit** (the user, the same day), so a new slice no longer raises the older numbers; only the newest slice has its own limits. Both are on `main`. **The sum, with each slice's most:** M20b and M21 399,910; M22 +13,500; the sandbox's screens +12,000; M18c +15,600; M18d about +18,000 (an estimate: three levels at 5,000, plus towers and the ship channel); M17 about +5,000 (an old estimate): **464,010**, so about 6,000 spare for play-test fixes. **Updated 2026-12-24 with the real sizes:** M22 and the sandbox's screens came in smaller, so `main` is 418,080 and the sum is **456,680**, about 13,300 spare. The Heavy loads pack isn't in it, nor are earthquakes (15 to 17 KB, re-measured on trial 4). **When M18c's build starts,** its patch (`tests/m18-updates/m18c.patch`) must not raise the older size tests.

**Known, nothing scheduled:**
9. **Marsh's calibration has drifted:** the check finds $5,178 against the recorded $5,739 (rock-anchors run: $5,178 against $4,728). Both are inside the 10% line, so nothing fails.
10. **`parseKnown`, `knownDesignCost` and `validateLevelFully` don't check member length** on a given design (`probe` now warns). See `docs/ideas/m18-probes/viaduct-5slots.md`, "Correction".
11. **Level 6 can be beaten with wood alone** ($5,604). The user chose to leave it, as an easter egg (2026-12-01).
12. **Merged branches** can't be deleted from a session. List them for the user to delete on GitHub.
13. **The canyon's stored `no-cable` result says 300 steps,** but the longest run measured reached 55 and found nothing (dated note on AC-M11-14).

**Next test-speed review:** after three more whole milestones (TESTING.md §7, rule 8). The last was 2026-12-22.
