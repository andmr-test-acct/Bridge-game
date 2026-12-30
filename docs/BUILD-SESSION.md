# Build sessions: how the work is split

## Next build (2026-12-30): M32, a line about forces on the result, and "What does this mean?" (B-098), on `claude/bridge-m32-build`
- **What:** AC-M32-01 to 09 ([M32-result-lines.md](acceptance/M32-result-lines.md)). The criteria win over the older mock-up (`docs/design/help-and-forces/rough-result-lines.patch` on `claude/bold-archimedes-f3ne9j`).
- **Start:** `git apply --3way tests/m32-updates/slice1.patch` (see its README for the tests that guard limits). The contract is in the headers of `tests/acceptance/m32/lines.test.ts` and `support/page.ts`.
- **Also:** M32 to CI group i in `.github/workflows/ci.yml` (and `tests/unit/tools/ci-workflow.test.ts`, dated); `tests/milestones.json` M32 to `in-progress` with what's built.
- **Size:** at most 4,000 bytes over `main` (639,563). A trial build was 3,503.
- **Traps the tests' author found:**
  - The guide card's test id is `guide-panel`, not the mock-up's `guide-card`.
  - The result link's touch area must grow upward: downward it covers Level select on the iPad.
  - Force Analysis: each link's own box is 44 px by touch without growing the strip, outside the `forces-title`/`forces-text` container. Help me fix it's link is outside the `aria-live` words.
  - With Help open over a result, Esc closes Help only (`screens.ts`'s handler would close the result). `setHelp` refuses during a result today.
  - All the forces has no link; none in Create, Discover or Survive.
- **Start from** `claude/modest-pasteur-46ep1k`. No PR and no merge: the user plays it first.

## M18d2 review fixes (2026-12-29), on `claude/bridge-m18d2-build`, no PR
- Outlined Forth and Golden Gate card drawings, the two approved wording fixes, both new levels' S8 digests.
- Faster drawing for AC-M18-43 (no design copy per frame, crossings searched only in new frames, fewer canvas calls). `drawMember` expects no line dash and restores only alpha and line cap. The local 8 ms mean is not reliably met: figures are in the report to the campaign coordinator.

## M18d1 (2026-12-29): given towers and Cable-stayed, on `codex/m18d1-build`
- Tower footprint shared by the editor, schema, search and remix; concrete columns in cached scenery. No physics or game.ts change. Approved compatibility patch applied.
- Provisional price probe: both 300-step reference starts (seeds 1 and 2) found $18,447; seed 1 stored. Budget $25,650; two stars $22,510; three $19,360; engineer $18,447. This gives the reference three stars, and the $25,637 comparison one star under the new budget. Both need the user's decision; the comparisons remain outside known designs. No no-cable calibration.
- Millau card, SVG and Why? hint lines in the level are **proposals pending user approval**. Review the [stylized picture](design/millau-proposal.svg) and the card and hints in the [level file](../src/levels/world/cable-stayed.json). Sources: [operator key figures](https://www.leviaducdemillau.com/sites/viaducdemillau/accueil-viaduc-de-millau/le-viaduc/les-chiffres-cles.html), [operator construction](https://www.leviaducdemillau.com/sites/viaducdemillau/accueil-viaduc-de-millau/le-viaduc/les-etapes-de-construction.html), [Eiffage](https://www.eiffagemetal.com/what-we-do/structures/viaduc-millau), [ICE](https://www.ice.org.uk/what-is-civil-engineering/infrastructure-projects/millau-viaduct), [Normandy](https://www.bouygues-construction.com/en/sectors/mobility/bridges-and-viaducts/normandy-bridge), [Rion–Antirion](https://www.gefyra.gr/en/bridge/Meleth-Kataskeuh/).
- New S8 digests and M23 result rows recorded; Steel arch reference and engineer only change their result metadata (Next level now available); all prior costs, stars, outcomes, seconds and saves stay unchanged.
- Complete build SHA before regression: 27685b7fdb8271e013d5be92ec09044f38dd6415. No PR or main changes.
- Checks: single file 577,768 bytes (2,232 under 580,000); lint and typecheck pass; 922/922 unit and integration, 80.36% lines; 332/332 focused logic (includes 30/30 M18d1), plus 45/45 M17 engineer cost and M18c progression. World validation and lessons pass, and calibration recheck reproduces $18,447. 12 browser tests (4 new, 8 Coming soon) blocked at launch: Chromium executable not installed. No full acceptance regression or manual play-test.
- Await the user’s approval of the provisional figures, including the changed star outcomes, the Millau card/picture and both Why? lines; browser/manual checks still needed.


## M27 slice B, the new opening: built on `claude/bridge-m27-build` (2026-12-29); no PR; the user sees it first
- **What:** AC-M27-07 to 12. The signs are in `src/ui/opening.ts`, the lock in `signsOpen` (`start-state.ts`), the front bridge's move in `opening-scene.ts`. Create's screen is `remixes.ts` (the door pictures and chooser dialog are gone); `DestroyRoom.home` says where Back goes.
- **Screens:** `docs/design/opening-screen/built/` (laptop, iPad; new, returning, Create).
- **With `main` a1d9e1ff (S15) merged in:** +1,036 bytes (571,679 on 570,643; limit 3,000). The signs' words are cream with a dark outline (the user).
- **Failing, waiting for a decision:** AC-M14-31 (every button white; the signs are wood) and AC-S15-05 (five ready rows fit below what is now the six places). S16's `heavier.spec.ts` still presses `sandbox-destroy`; change it when S16 is built.
- **Left:** those two, the user's look, then their play-test (AC-M27-13). Then rename Destroy to Survive on the board and in CLAUDE.md.

## S14, more places to build: built on `claude/bridge-s14-build` (2026-12-29), with the changes after the play-test; no PR; the sandbox coordinator reviews it
- **What:** AC-S14-01 to 08, 10 and 11: six sites (`src/sandbox/sites.ts`), Ravine, High rocks, and the chooser's own pictures (`src/ui/sandbox/site-chooser.ts`).
- **Size:** about +4,500 on `main`'s 547,498 (limit 5,000).
- **Open, for the coordinator (stale test values):** `s14/saved.test.ts` line 62 expects five bridges; `s04/run.test.ts` line 34 and `s07/store.test.ts` line 23 (its `levelHash`) still expect the starter's level to be named "Sandbox".
- **Keep in mind:** `sites.ts` reads the level files, not the packs (test builds replace packs), and `starter.ts` must import no level file (browser specs import it).
- **Left:** the user's play-test (AC-S14-09). Don't start S15 here.

## S11, Destroy it's buttons: built on `claude/s11-build` (2026-12-27), on `main` 93e89a5; not pushed, no PR
- **What:** AC-S11-01 to 06. `destroy.ts`, `destroy.css` and `destroy-words.ts` only: no shared file. The row and strip reuse the toolbar's `.seg`, `.sep` and `.switch` from `styles.css`. `tests/s11-updates/earlier-tests.patch` is applied.
- **Size:** 530,899 bytes, +1,419 on 529,480 (Node 22.24.0), so 101 under the 531,000 limit.
- **Choices made:** Reset is greyed exactly while the run is waiting (`run.phase === 'ready'`); the slider has a small white halo, not a backing (Chromium paints none behind a native slider); the bridge's ▾ is CSS content with empty alternative text, so its accessible name is unchanged.
- **Checks (2026-12-27, d9a3d0c):** S1 to S8 in CI mode, the S11 tests (20), 901 unit and integration, coverage 81.63% lines, lint, typecheck, trace and lessons all pass. **Not run here:** WebKit, a real iPad, a screen reader.
- **Left:** the user's play-test (AC-S11-07), so S11 stays `in-progress`.

## S5 PR B, the monster in Destroy it: built on `claude/s5-build-a` (2026-12-26), on `main` f0fa01d8; no PR; the sandbox coordinator opens it
- **What:** AC-S5-04, 05 and 08 to 13. `src/sandbox/monster-spot.ts`; the spot, the visit and the ring's rules in `disaster-run.ts`; `destroy-room.ts` carries the disaster and spot through Edit; the dock, chooser, Aim, tap and card face in `destroy.ts`; `src/render/monster.ts` (both looks, pose, ring, face).
- **Shared files, for the main lane to read:** `toolbar.ts` ("Call it!" only when `game.destroy` is set), `design-renderer.ts` (three hooks, each only when `game.destroy` is set), `test-hook.ts` (`getDestroyState`), `screens.ts` and `app.ts` (the camera passed in). No `game.ts`, `builder.ts`, `input.ts`, `hud.ts` or `styles.css`.
- **Size** (`compare-size.sh 42b57b53 336cf4ec f0fa01d8`, head c74f4766): 518,746, +10,362 on `main`'s 508,384; with PR A's +976, 11,338 of **11,500** (162 spare). The user raised it from 8,500 on 2026-12-26, with no cuts.
- **The user agreed (2026-12-26):** the raise; one test's frame, 331 to 330 (the car finishes at 331, after the monster has gone); and, after the main lane's review, that Edit's "Call it!" always takes a call (AC-S5-05 revised: a visit only moves on while the live view shows, so the button stayed not ready for good).
- **Choices made:** below 1100 px the dock's button reads "Call it!"; "Next still" no longer waits 0.8 s (only Skip and cards do); the closest call is the last disaster's, and only quake after quake adds up; with Aim turned off during a visit that then cuts the road, the ring shows where it hit.
- **Seen, not changed (S4's):** at 1024 wide on Heavy river, Edit's "Back to Destroy it" is partly under the rail's "Hide" button.
- **Left:** the user's play-test (AC-S5-14), so S5 stays `in-progress`. Don't start S6: the user paused it in this lane.
- **After the review (2026-12-26):** `nextSpot` gives up on a road with one spot; integration tests for the drawing and the screen (CI's coverage had fallen to 79.62%; it's 82.22%). **Run `npm run test:coverage` before calling a slice final:** browser tests don't count towards it. With the Edit fix: S4, S5, M23-77 to 91, coverage, lint and typecheck pass; 518,689 bytes (11,281 of 11,500).
- **Checks (2026-12-26):** M7, M14, M19, M20, M23 (77 to 91 included), S1 and S2 on 8dfb537; S3 and determinism in Chromium on 12f765e7; S4 (40 logic, 76 browser), S5 (97 logic, 42 browser), 887 unit and integration, lint, typecheck and trace on c74f4766. Lessons: as `main` (no physics or level changed). **Not run here:** WebKit (not installed), the end-to-end tests, a real iPad, Safari, a screen reader.
- **A stale frozen copy in `.test-cache/frozen/` is picked up by later logic runs** (as S3's old copy): remove it with `git worktree remove` if a run fails only on paths under `.test-cache/`.

## S5 PR A, the monster's engine and words: built on `claude/s5-build-a` (2026-12-26); PR #144
- **What:** AC-S5-01, 02, 03, 06 and 07. `src/physics/events/monster.ts` (the thumps), `aim` and `MonsterLook` in `event-plan.ts`, visits beside shakes in `engine.ts`, the push inside `if (this.events)` in `simulation.ts`, the monster's words in `context.ts` and `shared.ts` of `src/learning/diagnosis/`. `tests/s5-updates/s3.patch` is applied. No toolbar or S4 file changed.
- **PR B is above.**
- **Size:** 474,217 bytes: +978 on 473,239 at 706284f8 (8,500 for PR A and B, so **7,522 left**). For PR B: `compare-size.sh <A base> <A head>`.
- **`main` merged in** at 42b57b5 (S4 and the S6 tests). Growth over it is +976, so 7,524 left. Until the main lane's fix, run S3 and S4 separately: S3's old copy in `.test-cache` is picked up by later logic runs.
- **`hashes-monster.json` is recorded, once:** the build's 40 checkpoints equal the design probe's, so only its note changed.
- **Choices made:** a visit ends exactly 330 frames after its call (a 1e-9 s tolerance; without it, rounding gave 2 to 3% of start frames one more); a visit uses up none of the quake's seeds.
- **`tests/milestones.json`:** S5 is `in-progress`, with PR A's five criteria on its built list.
- **Checks (at f3e96800):** S5 PR A 74 (73 logic, 1 browser), S1 406, S2 26, S3 126 with its patch, M13 and M14 all pass; 861 unit and integration; `test:determinism` in Chromium; lint, typecheck, trace; the lessons table is the same as `main`'s. The calibration check passes on every pack, but two no-design runs were cut off by the time limit (the canyon's no-cable, 11 of 300 steps; Heavy river's no-pier-no-steel, 243 of 300).
- **Not run here:** WebKit (not installed). CI's Determinism workflow checks it, with the new `tests/determinism/determinism-monster.spec.ts` (the coordinator agreed).

## S4, Destroy it: built on `claude/s3-build-a`, on `main` 207a7db, with the new toolbar and cards (2026-12-26); the coordinator opens the PR
- **Read:** `docs/acceptance/S4-destroy-it.md`, and the coordinator's prompt (`docs/sandbox/S4-build-prompt.md` on `claude/modest-babbage-mbzc29`).
- **Built:** all of it. `disaster-run.ts` is the run and its endings; `destroy-room.ts` says which view shows and hands the run to the drawing as `game.test` and `game.replay`; `destroy.ts` and `destroy.css` are the screen; the words are in `destroy-words.ts`. In Edit, `startTest()` shakes instead, and the toolbar's Test reads "Shake it!" without its icon, so it keeps its size.
- **For S6:** `game.place` is the bridge on show while `game.screen` is `'destroy'`, and `game.navigate('destroy', place)` opens one. `game.destroy` is the room.
- **Size:** +20,450 over `main`'s 486,958; the limit is 20,500 (AC-S4-10, revised 2026-12-26). `sh tests/acceptance/s04/compare-size.sh`. A tightening pass comes after the play-test.
- **Left:** the user's play-test (AC-S4-11), so S4 is `in-progress` with AC-S4-01 to 10 built.
- **Checked on the code of 23e522b (2026-12-26):** M4, M7, M14, M18, M20, M22, M23, S1 to S3, end-to-end, determinism in Chromium, calibrate-check and lessons all pass (S1's AC-S1-30 with its later test fix).

## S3 PR B, replay and drawing: built on `claude/s3-build-a` (2026-12-26), on `main` with PR A in it; the sandbox coordinator opens the PR
- **What:** AC-S3-08 and 09. Each frame of a run with events records the ground (`EventMoment`, `frame.ts`); `event-history.ts` keeps the last 20 s and the first break; `ground-shift.ts` gives the moved camera that the banks, bridge and vehicles are drawn through. `app.ts` changes by two lines, in their own commit.
- **The ground is drawn moving 4 times its real distance** (`DRAWN_TIMES` in `quake.ts`), close to the trial's look; the physics isn't affected.
- **For S4:** use `EventHistory` for the long session. The replay player finds frames by their place in the list, so it must first handle a list whose oldest frames have gone.
- **S3 is `done`** in `tests/milestones.json`: every criterion is built, and none is manual.
- **Size:** 473,239 bytes: +3,426 on 469,813 at 4b3a412, before PR A (6,500 for both).
- **Not run here:** WebKit (CI's Determinism workflow), a real iPad, Safari.

## S3 PR A, the simulation seam: built on `claude/s3-build-a` (2026-12-25); no PR; the sandbox coordinator reviews it next
- **What:** AC-S3-01 to 07. `src/core/event-plan.ts` (the plan), `src/physics/events/` (`quake.ts` the shake, `engine.ts` presses and causes), the `if (this.events)` blocks in `simulation.ts`, the event words in `src/learning/diagnosis/` (`Context.during`, `eventWhy`), the sandbox block in `eslint.config.js`. PR B (AC-S3-08 and 09) waits for Force Analysis.
- **Size:** 461,006 bytes: +1,650 on 459,356 at 13d5842 (6,500 for PR A and B together).
- **The shake** is the trial's (0.4, 0.8 and 1.2 g; 6 s; 0.6 s to build up). The Severe sweep cuts the road at 479 of 480 press frames; the miss is frame 194.
- **Choices made:** the first shake of a run always has the plan's seed, and each later one the next seed; a press during a shake takes over from it (the trial added them up); repeating traffic sets off 42 frames after the last vehicle has crossed.
- **Review 1's fixes (2026-12-26; the user agreed A and B):** `EventCause.before` is there only when no shake has started ("before the earthquake began"); in event runs a break with an empty bridge says "with no vehicle on the bridge".
- **Fix C (2026-12-26; the user agreed):** before any shake has started, the card keeps the ordinary why and physics.
- **Next:** PR A waits for the size raise; AC-M23-60 is the main lane's to retire. PR B starts after Force Analysis merges.
- **Re-recording `hashes-events.json`:** write `fingerprintAll(eventCases())` from `tests/acceptance/s03/`, in Node.
- **Checks:** see the coordinator's report. **Not run here:** WebKit (not installed); CI's Determinism workflow runs it.

## M23 "Clear and honest": built on `claude/bridge-clear-and-honest` (2026-12-25); no PR; the user plays it next (AC-M23-62)
- **What:** AC-M23-53 to 61 and 63, in five commits from the rough patch (story, hints, placing, Help, result). New: `src/ui/piece-label.ts` (where the label goes). The label's words are `Game.pieceLabel`, the circle `Builder.reach`, the star goal `goalText` in `stars.ts`. In `toolbar.ts` only the bar's outcome and the label's wiring changed; no button moved.
- **Size:** 459,289 bytes: +4,351 on `main`'s 454,938 (limit 4,500, so **149 spare**).
- **After the play-test (the user agreed):** over budget, the label by the pointer is amber; red is only for a piece that can't be placed (AC-M23-56, revised). Re-run then: the placing tests, typecheck, lint; not the rest.
- **Checks:** 821 browser tests (all of M3, 6, 8, 9, 12, 13, 17, 18, 19, 20 and 23) and 20 end-to-end pass; acceptance logic: M23 351, the other ten milestones 949; 845 unit and integration (coverage **80.24%**; CI needs 80); typecheck, lint, trace, `validate-levels`. The changed screens looked at in the three sizes.
- **No approved test changed** beyond `clear-and-honest.patch`. `clear-results.json` and `clear-panels.json` weren't re-recorded, as `main` hasn't moved.
- **Seen, not changed:** on the iPad, a three-star pass that is a new best but still has a gap to the engineer wraps the result's buttons to three rows. It stays within the panel's height limit.
- **Not checked:** a real iPad, Safari, a screen reader, the Determinism and Calibration workflows (no physics or level numbers changed).
- **Test cost:** about 35 minutes of local runs; one broad browser run of 21 minutes; nothing lost to flaky tests; CI not run (no PR); lesson: only one frozen run can go at a time, so put browser files into one.

## "Help me fix it": built on `claude/bridge-help-me-fix` (2026-12-25), on the new Help; no PR; the user plays both first (AC-M23-52, 39)
- **What:** AC-M23-40 to 51. Words in `src/learning/fix-words.ts`, what each step says and marks in `fix.ts` (no DOM), the strip in `src/ui/fix-panel.ts`, the card in Build in `intro-panel.ts`, the outline in `design-renderer.ts`, Rewatch in `result-scene.ts`, and the view's move clear of the strip in `app.ts`. Explain's panel, its card titles and fixes are gone; the hint offer comes after three falls.
- **Size:** with `main` 6946b42 (S2) merged in, measured from 450,468 (`main` with Help); the limit is 4,500 more.
- **Ready to merge:** the user played it with Help and is happy (the coordinator, 2026-12-25); the coordinator opens the PR.
- **Seen, not changed:** at 1024×768 (and over budget at 1366×768) the result panel's "Level select" wraps to a second row, as "Help me fix it" is wider than "Explain".
- **Not checked:** a real iPad, Safari, a screen reader, the patch with the sandbox's S2 (`main` not merged).

## M23's new Help: built on `claude/bridge-help` (2026-12-25); no PR yet; the user plays it next (AC-M23-39)
- **What:** AC-M23-33 to 38. Tests first (29ff89a), then the build. Help's button is in the toolbar (`toolbar.ts`); the sheet and its four tabs are `src/ui/help-panel.ts`; the words are `BUILD_TIPS`, `MATERIAL_TIPS`, `DEMOS` and `WORDS.first` in `intros.ts`; "Your first bridge" is `firstAt()` in `demo.ts`. `Game.playDemo(kind)` and `Game.demoKind`.
- **Size:** 447,501 bytes: +1,877 on 445,624 (limit 3,000).
- **Checks (2026-12-25):** 840 unit and integration tests (coverage 80.57%; CI needs 80); typecheck, lint, trace; M13, M14 and M19 in full; M20 and M23 in full but for three failures (M20-19 in the sandbox at two sizes, revised; an empty demo title for one frame, fixed), whose criteria then passed. Looked at on levels 1 and 6 at the three sizes. **Not run:** the other milestones, the end-to-end tests, a real iPad, Safari, a screen reader.
- **Choice made for the user:** "What the buttons do" has no row for Help itself (the approved table is unchanged, and AC-M23-15's test leaves Help out).
- **Kept out of:** what a fall shows, and the result's Explain button ("Help me fix it" is changing those).

## M23's play-test fixes: built on `claude/bridge-m23-build` (2026-12-25), in PR #127 (a draft); the user plays them next (AC-M23-32)
- **What:** AC-M23-20 to 31, at the end of [M23-learn-as-you-play.md](acceptance/M23-learn-as-you-play.md). Tests first (658552d), then the build. New: `src/render/celebration.ts` (what falls, no DOM) and `src/ui/celebration.ts` (its canvas). `Game.badgeCard`, `closeBadge()` and `introRings`; the badge joins the one queue, `Game.news`. `failureLine` in `src/scoring/banner.ts` names the piece from where it is. The demo keeps to one part at a time in `demo-panel.ts`.
- **Size:** 445,624 bytes: +4,983 on 440,641 (limit 5,000, so **17 spare**). `size-slice2.spec.ts` checks only the overall limit now.
- **Settled 2026-12-25:** on a world level the real bridge's card waits until the badge's is closed (AC-M18-17; the user agreed). A wood or steel piece lying along the road is "A piece beside the road", and Play again is hidden with Reduce Motion (the coordinator).
- **`main` merged in** at 360f5c5 (tests and docs only).
- **Choices made for the user, and what changes them:**
  1. "Nearly flat" and "upright" mean within 1 in 3. `NEARLY` in `banner.ts`.
  2. "Above" and "below the road" are measured from your own road, where it rises.
  3. The badge on the card is 118 px (the mock-up's was 150): bigger, the card covered a piece on The canyon on a laptop.
  4. With the gap from the engineer's cost, the result's left column is a little wider (44%, not 39.5%), so the line takes two lines, not three.
  5. Test pressed while level 2's demo is up doesn't use up the card, which you haven't seen yet.
  6. Undoing the first cable on level 6 brings the rings back.
  7. A piece started never sells a pier you've bought: a press on that pier's column says "Outside the build area", as before.
  8. The guide's outline on Next level waits with its last card, until the badge's card is closed.
- **Known, not changed:** on level 1, a triangle top of your own at 1.5 m beside one of the guide's at 1 m is 2.06 m away, too far for wood. The guide then says to drag them closer, as it already did for tops too far apart.
- **Checks (2026-12-25):** browser: every milestone but M10 and M11 (level calibration), and all the end-to-end files, on the finished build. Five tests failed only on the old words after a fall (M7, M14's replay bar at three sizes, WF-07); they're revised and pass. After the last changes and the merge of `main`: every logic, unit and integration test (3,115), and the browser tests of M23, M6, M7's frames and end-to-end. 839 unit and integration (coverage 80.57%; CI needs 80); typecheck, lint, trace. The changed screens looked at in three sizes, and with Reduce Motion. **Not run:** the other browser tests again after that merge (it changed only how tests open the sandbox), the Determinism and Calibration workflows (no physics or level changed), a real iPad, Safari, a screen reader.
- **Left:** the play-test (AC-M23-32), and those of slices 1 and 2.

## M23 slice 1 (unlocks and introductions): built on `claude/bridge-m23-build` (2026-12-24); play-test owed
- **What:** AC-M23-01 to 10. New: `src/learning/intros.ts` (every card and word, as data), `src/ui/intro-panel.ts` (what shows), `src/ui/dom.ts` (`el` and `button`, which ten files had their own copy of). `Game.news` is the one queue (AC-M23-17): slice 2 adds the demo, the offer and Help to it. `Progress.hasSeen` and `see` keep `bridge-game.seen`. `app.ts`'s `frameNow` moves the view down for a card. M17a's size test checks only the overall limit.
- **Size:** 430,195 bytes: +7,524 on `main`'s 422,671 at 68d2c25 (limit 9,500). Sharing `dom.ts` saved about 2,400 of it. For slice 2, `BEFORE_SLICE_2` is 430,195.
- **Applied:** `slice1.patch` and `slice1-tag-words.patch` (the user agreed to the second on 2026-12-24, passed on by the coordinator).
- **Choices made for the user, and what changes them:**
  1. Tapping a support while the level's card is up closes the card for good (as AC-M23-17 says for slice 2). `wire()` in `game.ts`.
  2. No support's card in the sandbox or in Force Analysis. `supportWords` and `news` in `game.ts`.
  3. The support's card sits on the side away from the gap when there's room. `place()` in `intro-panel.ts`.
  4. The unlock card takes presses and does nothing with them, so a tap on it doesn't leave the result. Beside it, a tap is still Back to build.
  5. The pictures have no words or prices in them (the mock-up's steel picture had). `INTROS`.
  6. River crossing's ring is round the first tag, P2 ($2,150). `rings` in `INTROS`.
  7. With the keyboard, closing a card puts the focus on "What's new here?", and asking for it puts the focus on the card's button.
  8. If you've moved the view yourself, a card you ask for doesn't move it.
  9. The storage notice doesn't make the discovery wait: it can stay up for good, and they don't overlap. `discover()` in `game.ts`.
- **M23's own tests, timing fixed** (2026-12-24, the coordinator approved it for the user): `delay()` in `s1-unlock.spec.ts` waits until the page has noted when the card showed (it got "NaN ms" about 1 run in 8), and AC-M23-07 in `s1-build.spec.ts` waits for the level's first frame (it failed once in about 30).
- **Checks:** M23: 64 logic and 20 browser tests, the browser ones also with CI's `hintslight` (only the "NaN" flaw above failed, before its fix); 832 unit and integration (coverage 81.54%); typecheck, lint, trace; `validate-levels`; every card, both unlocks, the discovery, a bought pier and the supports' cards looked at in three sizes; levels 1 to 5 played in order from a new save on the laptop size. The earlier milestones on slice 1 alone (ab7023b: M2, M5 to M22, S1) passed, but for the two "Pier" tests that the tag-word patch has since fixed. **Not run:** the Determinism and Calibration workflows (they run on a pull request), a real iPad, Safari, a screen reader.
- **Left:** the play-test (AC-M23-11).

## M23 slice 2 (finding the tools): built on the same branch, its own commits after 603f145 (2026-12-24); play-test owed
- **What:** AC-M23-12 to 18. New: `src/learning/demo.ts` (what the demo shows at each moment, by an editor of its own), `src/ui/demo-panel.ts`, `src/ui/help-panel.ts` (a native dialog). The words, "What the buttons do" and "What you've learned" are in `src/learning/intros.ts`. `Game.news` has Help, the demo and the offer in its queue; `tick`, `touch` and `offerHint` decide when a hint is offered (the numbers are in `OFFER`).
- **Size:** 440,641 bytes: +10,446 on slice 1's 430,195 (limit 11,000; 554 spare). `size-slice1.spec.ts` now checks only the overall limit (the coordinator approved that for the user).
- **Waiting:** only the play-tests (AC-M23-11 and 19). `slice2.patch` is applied: AC-M20-25 lets a text name "Hint" (the user agreed, 2026-12-25). The coordinator opens the pull request; the user agreed to one, without merging.
- **For later:** the user said that the Help button isn't how they want it to work, but to go ahead for now. The coordinator is asking what they'd like.
- **To leave slice 2 out:** revert its commits; slice 1 stands alone at 603f145.
- **Choices made for the user, and what changes them:**
  1. The lines under "What you've learned" (`LEARNED` in `intros.ts`; the user approved them as they are, 2026-12-25): Triangles: "Keep the road from folding". Mirror: "Builds both sides at once". Steel: "Stronger and dearer than wood". Building below: "Prop the road from lower supports". Piers: "Supports you can buy". Cable: "Pulls, but never pushes". Stone: "Strong when it's squeezed".
  2. For Mirror, Undo and Redo the demo draws the button in its picture with the finger on it, as well as outlining the real one. `draw()` in `demo-panel.ts`.
  3. The demo's scenery is washed out, as in the compare view, so the bridge stands out.
  4. The hint offer makes room as a card does: on level 4 on a laptop the view moves down a little, once. `cover` in `layout-dom.ts`.
  5. Level 2's card moves the view down too, by a few pixels, at 1280 x 720. AC-M23-04 measured only level 4.
  6. Time in Force Analysis counts towards the three minutes, and the offer then waits until it closes. `tick()` in `game.ts`.
  7. A bridge that holds but is over budget counts as a failed test. `losses` in `finishTest()`.
  8. After the demo from Help you're back on the level, not in Help.
  9. Opening Help keeps a half-placed piece and the selection as they were.
- **Checks:** M23's 84 logic and 40 browser tests, the browser ones with CI's `hintslight`; the demo, Help on levels 1, 3, 8 and with everything learned, Help folded, and the offer on level 4, looked at in three sizes. All milestones once on 576d189 (32 min): everything passed but AC-M20-25, which passes since `slice2.patch`. 20 end-to-end; 839 unit and integration (coverage 80.91%; CI needs 80); typecheck, lint, trace; `validate-levels` on all 13 levels. **Not run:** the Determinism and Calibration workflows, a real iPad, Safari, a screen reader.
- **Test cost note (both slices):** local test minutes about 85; lost: about 2 (rings replaced instead of moved); CI wall time: no PR yet; slowest new tests: under 10 s; lesson: move elements when the view moves, don't rebuild them.
- **Left:** the play-test (AC-M23-19).

## Start here (2026-12-23): M20b (the Test bar, the win panel and the hint panel) is signed off on the laptop; its PR is opened when the user asks
- **M20b** (AC-M20-28 to 36 and 38; AC-M20-37 is the user's): branch `claude/bridge-m20b-build`, from `claude/modest-pasteur-46ep1k`. No PR until the user asks (then a draft; push first, let that run start, then mark ready and check the full jobs run; the river descriptions also run Determinism and Calibration).
  - **New:** `src/scoring/best.ts` (`bestText`); `Game.bestLine` and `Game.nextLevelName`; `TestSession.toggleSlow()`. The Test bar is in `.top-bar`, and the title and Fit view move into it (`toolbar.ts`).
  - **Decisions made while building:** (1) A second press is dropped only when it follows a Test or Back to build press with nothing in between. (2) The clock takes Levels' measured width, because a font can make that button wider than its box. (3) The Test bar's buttons go only when a result panel is showing: without the game loop's screens (hook-loaded levels) there is none. (4) The win panel's left column is as wide as its text, at most 39.5%: with fixed columns an iPad loss pushed Level select off the screen.
  - **Size:** 397,416 bytes (+2,345 on `main`'s 395,071; limit 398,671, so **1,255 spare**).
  - **Checks (2026-12-23, code at HEAD):** after merging `main` (41e0df0): typecheck, lint, trace; 783 unit and integration tests (coverage 81.1% of lines; CI needs 80); end-to-end (20); acceptance for M2, M5, M6, M7, M12, M13, M14, M16, M18, M19 and M20 all pass. Before the merge, M13, M14 and M20 (381 browser tests) also passed with CI's `hintslight`. No physics change. **Not run:** a real iPad, Safari, a screen reader, M3, M4 and M8 to M11.
  - **Design-review check (2026-12-23):** passed (matches the mock-ups; the four decisions accepted).
  - **Fixed 2026-12-24 (the user agreed):** WF-03 was flaky because `runAt` (`tests/support/test-speed.ts`) looked for `sim-play` and `sim-pause` in two steps. It now looks once. Here: 2 of 60 failed before, 120 of 120 pass after (8 workers); the other 41 tests that import it pass.
  - **Test cost note:** local test minutes about 90; lost: about 40 (the first two full fit runs found what the slice's own tests hadn't: an M5 case with no result panel and an M14 iPad loss); CI wall time: no PR yet; slowest new tests: under 15 s. Lesson: run the earlier milestones once before tidying, not after.
  - **Signed off by the user on the laptop 2026-12-24** ("I did the play test and it looks good on laptop. will defer ipad test for later"). Items 9 to 11 of "Manual sign-off" in [M20b-test-and-results.md](acceptance/M20b-test-and-results.md) are owed, on a real iPad. M20 stays `in-progress` until the iPad checks are done.
- **M20a** is signed off on the laptop and merged (`docs/history/M20a-build.md`; iPad items 8 to 10 owed).
- **M18b2** is signed off and merged (PR #93). Build record in [M18-real-bridges.md](acceptance/M18-real-bridges.md).
- **Done:** **M17a** (PR #126; `docs/history/M17a-build.md`, play-test owed). **M22** (`docs/history/M22-build.md`). **M21** (PR #114; `docs/history/M21-build.md`, iPad check owed). **M20c2** (PR #98; `docs/history/M20c2-build.md`, iPad check owed). **M20c1** (PR #96; `docs/history/M20c1-build.md`, iPad check owed). **M19** and its replay fix (PRs #70, #75, #85, #88, and the guide fixes, #95; records in `docs/history/`), signed off 2026-12-23. Feedback from other players is kept outside M19, in another thread. M18a1, M18a2, M18b1 and M18b3 are built; M18 stays `in-progress`.
- **Next:**
  1. **M20b's PR**, when asked: the order is in `docs/PLANNING-SESSION.md`.
  2. **M18c** (AC-M18-28 to 32), new hint style from the start. Its tests are not yet written. It needs a new size target, settled when they're planned.
  3. Before **M18d1:** R2 (the long-span baseline) is dealt with (R1, the replay fix, is done). Then M18d1 (AC-M18-33 to 37, 45) and M18d2 (AC-M18-38 to 44).
  - Full checklist: "M18 resume checklist" in `docs/ideas/2026-12-review-direction.md`. No criterion ID changes.
- **Web page:** not published until GitHub Pages is switched on (Settings → Pages → Source: GitHub Actions).
- **Manual checks still owed (none blocks a build):** see "Manual checks still owed" below.

The project runs in two kinds of Claude Code session.

| Session | Does | Doesn't |
|---|---|---|
| **Requirements and tests** (the planning chat) | Writes and revises acceptance criteria (`docs/acceptance/`), REQUIREMENTS, TESTING, the backlog, and each milestone's failing acceptance tests (`tests/acceptance/mNN/`, `tests/support/hook-mNN.ts`, fixtures), usually with the `requirements-writer` and `test-writer` subagents | Change `src/` |
| **Build** (one chat per milestone, or one long-running build chat) | Builds the milestone in `src/`, with unit, integration and E2E tests, until its acceptance tests pass; prepares the manual checks; marks the milestone done and opens its PR when you sign off | Change approved criteria or acceptance tests on its own |

## Rules for a build session
1. **Start from the latest `main`.** Criteria and tests reach `main` through the planning chat's PRs. If the milestone's criteria or tests aren't on `main` yet, stop and say so.
2. **Read first:** `docs/TESTING.md` (process, gating, conventions), your slice's section of the milestone's criteria file in `docs/acceptance/` (and its Conventions; not the whole file when it's long), its tests in `tests/acceptance/mNN/` and its hook contract `tests/support/hook-mNN.ts`, and the code it builds on.
3. **Process** (TESTING.md §2):
   - Set the milestone to `in-progress` in `tests/milestones.json`.
   - Build test-first: unit tests, then integration, then the milestone's E2E workflow (TESTING.md §5).
   - Merge `tests/support/hook-mNN.ts` into the test hook (`src/testing/test-hook.ts`, and `tests/support/hook.ts` where it helps).
   - **Before starting a slice,** grep `tests/` for the `data-testid` values, hook methods, helpers and test IDs the slice will change, and list the files that read them: those are the earlier tests it may break.
   - **Before saying it's ready:** `npm run lint`, `npm run typecheck`, `npm run test:coverage` (CI fails under 80% of lines, which `npm test` doesn't show), `npm run trace`, the slice's criteria (`npm run test:acceptance -- --ids …`) and the earlier milestones it touches (`--only`), chosen by the scope check in TESTING.md §7. Not a full local `test:all`: CI's ready run is the full regression. Long runs go through `npm run test:frozen` as a tracked background task, never `nohup`; check `npm run test:status` before reporting on one (TESTING.md §7).
   - **Leave midway and come back:** if the slice has anything that runs, waits or is greyed out for a time, leave the screen midway (Edit, the menu), return, and check nothing is stuck.
   - Summarise the results, with the five-line **test cost note** (TESTING.md §7, rule 7), and list the manual checks: what to look out for, concretely.
   - Give the user a single-file build to try: `npm run build:single`, then send `dist-single/bridge-game.html`.
   - Only when the user signs off: mark the milestone `done` (status line and manual checklist in its criteria file, the row in `docs/acceptance/README.md`, `tests/milestones.json`), then open a PR to `main` when asked.
   - **Earlier tests a slice changes** come as a patch from M19b2 on: `git apply --3way tests/mNN-updates/sliceN.patch`. If it stops at a clash, keep both changes by hand and tell the user. M19b1's are still whole-file copies: before swapping each one in, check the original hasn't changed since the copy was made.
   - **A criterion on the `built` list blocks CI** if it fails (AC-M2-12, 2026-12-22), so add an ID only when its tests pass.
4. **Criteria and acceptance tests are approved inputs.** If one looks wrong, contradictory or untestable while building, stop and tell the user, with a proposed change. Change it only with their agreement, and mark it in the criteria file as *Revised YYYY-MM-DD* with the reason. Bugs found in play-testing become new dated criteria (for example AC-M5-28 and 29) with tests first.
   - **Keep the docs in step with the code (lesson 7).** Whenever the build changes something a criterion states (a level's geometry, soil strength, span or budget, a target number, a message, an interface), update the criteria file **in the same commit**, with a dated note: "*Revised YYYY-MM-DD (build: reason; probe: <command> → <result>)*". Interfaces go in the criteria's **Conventions** block, not only in a test file's header. A change to a planning fixture or an approved number still needs the user's agreement first (rule 4). Before saying the build is ready, list every doc you changed in your summary, so the planning chat can sync them.
5. **Don't edit later milestones' criteria or tests** (they belong to the planning chat). Note conflicts for the user instead.
6. **Git:** commit messages end with the session's attribution lines; push to the session's own branch; open PRs only when the user asks. CI runs only on pull requests and pushes to `main` (not on pushes to work branches, and not for docs-only changes), so run the tests locally while working and check CI on the PR. Open the PR as a **draft** (`-F draft=true`): a draft runs only the quick job, and its heavy jobs show as skipped, which isn't green. When the tiered checks pass locally, mark it ready (`gh api -X POST repos/andmr-test-acct/Bridge-game/pulls/N/ccr/ready_for_review`); that runs the full CI once. To fix a failure, convert it back to a draft (`.../ccr/convert_to_draft`), push, then mark it ready again. A merge to `main` runs only the quick job.
7. **Model:** Sonnet at medium effort by default; switch to Opus (`/model`) for the physics, the simulation or a failure that resists two attempts, and back afterwards.
8. **Check a number before arguing with it:** `npm run probe -- <level-id>` (`--design`, `--wrong`, `--heavier`, `--margin`, `--json`) shows what the physics really does with a level and a design. Quote its output when you propose a change to a criterion.
9. **Keep this file short** (about 15 KB). It holds the current slice, the rules and what's owed. When a slice merges, move its section unchanged to `docs/history/<MNN>-build.md` and leave one line under "Done".

## Project facts a new session needs
- Repository: <https://github.com/andmr-test-acct/Bridge-game>. The default branch is `main`. Live build: GitHub Pages (`.github/workflows/deploy.yml`).
- Stack: TypeScript, Vite, Vitest (projects `unit`, `integration`, `acceptance`), Playwright (projects `acceptance`, `e2e`), ESLint. No UI framework: plain DOM over one canvas.
- Plan and requirements: `docs/REQUIREMENTS.md` (§16 has the milestones in build order and the backlog). Status of every milestone: `docs/acceptance/README.md`.
- Determinism matters: the simulation runs in fixed 1/60 s frames and must give identical results every time (tests rebuild a run and compare it with the replay's frames).
- Touch rules from M12 apply to every new control: at least 44 × 44 px and nothing cut off. Up to M8 that's checked in iPad portrait and landscape; from M9 onwards in landscape only (1024 × 768), and portrait may need panning but mustn't break (decided 2026-11-22).
- The user signs off manually; the iPad checks are deferred until a tablet is available (backlog row in REQUIREMENTS §16).

## Lessons that still apply
From past builds; the full list is `docs/LESSONS.md`.
- **Remove finished frozen worktrees** (`git worktree remove --force .test-cache/frozen/<commit>`) before running Vitest in the main checkout, or it also runs that copy's tests. Run one `test:frozen` at a time, and don't pipe it into `head`.
- **Run a slice's tests by criterion ID** (`--ids`), not by folder: a folder also runs later slices' tests, which fail by design.
- **Browser tests pin a wide font** (`tests/support/fonts.conf`). Check that a layout fits in that font, not your own.
- **Finish every push before marking a PR ready:** a later push cancels the full CI run.

## Manual checks still owed
None of these blocks a build. The user does them, the iPad ones when they have a tablet.
- **M20a on the iPad** (sign-off items 8 to 10 in [M20a-toolbar.md](acceptance/M20a-toolbar.md)).
- **M20b on the iPad** (sign-off items 9 to 11 in [M20b-test-and-results.md](acceptance/M20b-test-and-results.md)).
- **M20c on the iPad** (sign-off items 9 to 14 in M20's criteria): needed before M20c is signed off and before the new-player play-test.
- **Levels 9 and 10** (M11), played by the user; the same for M14's look at Last crossing (level 10).
- **iPad, by milestone:** M6, M7, M8 and M12 (both orientations); M9 (landscape); M14a, M14c and M14e (toolbar rows, nothing cut off, hint 4 with Why open, touch sizes, joints not crowding, touch selection); M18b3 (the bridge book's tabs against Safari's toolbar).
- **M13 on the iPad (1024 × 768, touch):** (1) every toolbar button can be tapped, especially Force Analysis, Hint, the test speed and Test; (2) the HUD reads well in its narrower wrapped form, including "Over budget"; (3) the two colour-mode buttons, Fit view and the rail's tab are easy to hit; (4) chained placement by tap, and a second finger mid-chain stops it with no extra member.

## M29, the Golden Gate and Akashi (2026-12-30), on `claude/bridge-m29-build`; no PR; the campaign coordinator reviews it
- **Built:** AC-M29-01 to 11 (card B-090). Part A is the Akashi card; part B is the fourth Discover bridge. Both test patches in `tests/m29-updates/` are applied.
- **Code:** `src/render/backdrop.ts` now lists each drawing's area and origin in `places`, and each city's sky and waterline in `cities`. The card's picture is `src/discover/golden-gate-card.svg`.
- **Play-test fix (2026-12-30):** falling things vanished at 4.4 m below the road; while testing or replaying they now reach the drawn water at 5.6 m (`src/render/scenery.ts`; not in Build, where M28's AC-M28-11 samples just below the anchor plates). Sea Link (M28) had the same gap: fixed too, as the user asked.
- **Owed:** AC-M29-12, the user's play-test (laptop and iPad).
