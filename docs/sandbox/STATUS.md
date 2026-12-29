# Sandbox handoff · S15 build · ready for coordinator review

29 December 2026 · `codex/sb-s15-build` · No PR. Approved tests/start `98d1f975479579d7cbcea5f2992518a59b794d96`; main `91ec069d947105428231ef5e6e5d10f06043d3cf` (S14 merged, #174) is already an ancestor. The coordinator's build prompt and review were read from `claude/modest-babbage-mbzc29` at `bfc49aba924b28d8e9f9b33b681fc3373e19fcd6`.
- Tested local implementation `dd2f3531db902c26301332938575b7e20dddd547`; approved unit assertion and built flags at `657c245ebc0cd0d8a74bc0f8afa234ef9f94fb5d`. GitHub code commit `7d3962516a96dd755d92a82143585f697fca81bd`, verified identical tree `a1ba4014faa96d701897e18b758ee5678f368a77`. The final branch SHA is the handoff commit containing this record. Direct Git fetch failed with SSL certificate verification; the connector verified the remote heads and publishes the exact trees.
- S15 remains in-progress with AC-S15-01 to 08 built. AC-S15-09 is manual, still for the user's play-test.

## Changes and choices

- All five ready-made bridges open from the shelf and pictured rows. The four new designs equal the approved fixtures and use the S14 sites; the starter's definition and opening door remain unchanged. High rocks has no ready-made bridge.
- A temporary edit is held with the bridge ID, not shared across ready-made bridges. Visiting your own save holds the edits; switching to a different ready-made bridge asks Stay, Leave or Save a copy. Names, vehicle choice, ground and saved design come from the bridge being saved. The starter keeps its original held-vehicle behavior (car) and exact leave-question words; the new bridges retain their picked vehicle with held structural edits. Changing only the vehicle still does not trigger the leave question.
- The four new bridges use the approved notation and existing sites without a new runtime level check. Moved the starter definition to `src/sandbox/starter-bridge.ts` and re-exported it from `starter.ts` to break the import cycle. Four JSON import attributes in `sites.ts` fix browser-spec loading; Vite warns about inconsistent import attributes with the unchanged campaign imports, but builds/tests succeed. No shared toolbar/style, physics, level data, save-format, or campaign progress changes.
- Shared source files: `src/game.ts` only adds optional `ready` to Place and opens by ID; `src/learning/destroy-words.ts` adds the named leave sentence. Sandbox source: `starter.ts`, `starter-bridge.ts`, `sites.ts`, `destroy-room.ts`, `destroy.ts`, `copy-form.ts`, `remixes.ts`.

## Approved test changes

- Applied `tests/s15-updates/earlier-tests.patch` unchanged: `tests/acceptance/s04/routes.spec.ts` (five shelf choices); `tests/acceptance/s06/rows.spec.ts` (five rows, empty wording); `tests/acceptance/s06/pictures.spec.ts` (five IDs and drawing counts).
- **One additional change, approved by the user 2026-12-29:** `tests/unit/sandbox/destroy-room.test.ts:37` now expects `ready: 'starter'` in the exact bridge object; dated note marks approval. The first coverage run was 918 passed, 1 failed for this assertion. The rerun is green. No other unit/integration, acceptance, fixture or criteria changes.
- Milestones: added only S15 built IDs 01–08, retaining status in-progress.

## Checks

| Check | Passed | Failed | Skipped |
|---|---:|---:|---:|
| Lint | pass | 0 | 0 |
| Gated typecheck | pass | 0 | 0 |
| Trace | 8/8 S15 automated | 0 | 1 manual |
| Unit/integration coverage | 919 | 0 | 0 |
| S15 logic / browser | 42 / 19 | 0 | 0 |
| S4 logic / browser | 40 / 76 | 0 | 0 |
| S6 logic / browser | 26 / 117 | 0 | 0 |
| S2 browser | 27 | 0 | 0 |
| S7 logic / browser | 40 / 61 | 0 | 0 |
| S12 logic / browser | 13 / 30 | 0 | 0 |
| S14 logic / browser | 55 / 27 | 0 | 0 |
| S8 logic / browser | 34 / 10 | 0 / 4 | 0 |
| S9 logic / browser | 142 / 44 | 0 | 0 |
| S11 logic / browser | 12 / 20 | 0 | 0 |
| S13 logic / browser | 31 / 19 | 0 | 0 |
| S8 four failing browser cases on unchanged main | 0 | 4 | 0 |

Coverage: **80.15% lines** (80% minimum), 138 files. S15's 61 tests passed; full requested acceptance selection 885 passed, 4 failed, 0 skipped (435 logic, 450 passing browser/build tests). CI-mode `--only S15`, `--only S4,S6`, `--only S2,S7,S12`, and `--only S14` exit 0; `--only S8,S9,S11,S13` exit 1 solely for S8. Regression groups were run on a frozen commit.

**S8 baseline fault:** All four AC-S8-04 picker layout cases (1024×768 and 1180×820 touch, 1280×720 and 1366×768 laptop) fail at `tests/acceptance/s08/picker.spec.ts:124`, in free Build at the car choice. Expected no clipped elements; received `level-title: "Ravine" sticks out`, also `hud: "$0" sticks out` on both touch sizes. Retested those same four in detached unchanged main `91ec069d947105428231ef5e6e5d10f06043d3cf`: 0 passed, 4 failed with identical output, same Chromium and font. Not introduced by S15; no test or toolbar change. Coordinator should check on CI and own any fix.

Environment: Chromium 158 from @sparticuz/chromium installed outside the repo and used with the pinned test font; no browser skip. The tsx CLI's local IPC pipe is blocked, so only the ignored node_modules launcher used `node --import tsx` instead; no dependency/script changes. A reused PID in the frozen runner's ignored state was cleared after its successful exit. Real iPad/laptop play-test pending.

## Size

`sh tests/acceptance/s15/compare-size.sh` (Node v24.24.0) passed on committed implementation `dd2f3531db902c26301332938575b7e20dddd547`. Base 565,388 bytes; head **568,005 bytes**; +2,617 of 2,900 (283 bytes spare); 580,000 overall limit, 11,995 bytes spare. Only test and handoff changes followed. The single-file size spec passed in S15.

## Next

Coordinator reviews final SHA, reruns on CI (including the S8 baseline issue), and the user plays the five bridges (AC-S15-09). No PR opened, no main changes.

# Sandbox handoff · S15 tests · ready for coordinator review

29 December 2026 · `codex/sb-s15-tests` · No PR. Approved S15 criteria at `6d6a8a0f56294488952b0be66567b572907d59b8`. Started from `91ec069d947105428231ef5e6e5d10f06043d3cf` (S14 merged, #174). The tests commit on GitHub is `63ac03ddab740547e1d0f2eb94bf6f4c3833b617`. The branch tip adds only this handoff.

The local test commit was `5538edcb71053eadeb07df4c67713d5d247a4018`. Git push lacked credentials, so the GitHub connector published the same tree, verified by fetch and diff (`890f06792edaa07e9b2a9af1e9145c6f5fe3e501`).

## Scope and decisions

- Tests for AC-S15-01 through 08, the four designs transcribed from the approved notation, and only a manual checklist for 09. No game changes or stubs. Typed access to the future exports and second choose argument lets each test reach an assertion.
- S15 is in progress with no built list. It joins S4 and S6 in CI group g. The workflow test retains every other group check.
- For the build, apply `tests/s15-updates/earlier-tests.patch` as described in its README. It passes git apply --check. S4 shelf lists and S6 rows and picture counts change. The picture log uses each ready-made ID. S7 leaves the question wording to play-test. No S7, S12 or S14 patch needed.
- The new row buttons use sandbox-ready-humps, -low, -legs and -towers. The existing bridge object exposes ready, including starter. No new hook method. Use the first five S14 sites only. High rocks has no ready-made bridge.

## Checks before implementation

| Direct suite | Run | Passed | Failed | Skipped |
|---|---:|---:|---:|---:|
| S15 logic | 42 | 0 | 42 | 0 |
| S15 Chromium and build | 19 | 1 | 18 | 0 |
| S6, S7, S12, S14 logic on the base | 134 | 134 | 0 | 0 |
| S6, S7, S12, S14 Chromium on the base | 235 | 235 | 0 | 0 |
| CI workflow unit tests | 9 | 9 | 0 | 0 |

- Logic failures are assertions. One expects the ordered READY list, 32 expect its four entries (eight cases each), and nine room cases receive the starter without the requested ready ID or name.
- Browser failures are assertions. One shelf list lacks the four names, four storage cases lack the towers button, five sizes still have the old no-saves sentence, four disaster cases and three copy cases lack their row buttons, and the survivor case lacks Two towers on the shelf.
- AC-S15-08 passed. In a throwaway copy the same spec rejected a padded build with “580,001 bytes” against 580,000. The comparison script measured 565,388 bytes on both base and tests, growth 0 of 2,900. Run it again on the build.
- In an isolated test copy, feeding the written fixtures directly to the real S14 sites and DisasterRun verified all four prices, site and campaign import checks, 150 seconds of traffic, 352 Strong cases and 352 with loads raised 10%, and all 24 first-call falls. A heavy truck broke pieces on every bridge. Two towers held against the Extreme monster aimed at 8 m with traffic on. These probes are separate from the red suite.
- Lint, project typecheck, trace (8/8 automated plus one manual) and git diff --check passed. The unrestricted tsc diagnostic also checked pending suites and reported unrelated existing errors outside S15. The project typecheck excludes pending suites.
- Reproduce with `npm run acceptance:logic -- tests/acceptance/s15/` and `BRIDGE_FAST_FAIL=1 npx playwright test tests/acceptance/s15/ --project acceptance`. The final browser repeat reused the identical builds. Chromium came from @sparticuz/chromium outside the repository. The tsx CLI pipe was blocked, so trace and typecheck used node --import tsx. The earlier browser run used an isolated git archive of the base.

## Next

Coordinator reviews the branch tip, then the user approves. No open criteria questions. The separate build session applies the patch and runs the finished suites. Manual play-test pending.

# Sandbox handoff · S12 build · ready for coordinator browser review

27 December 2026 · `codex/sb-s12-build` · No PR. Start: `94c657578507a462b46d463cd9ffac690da69fb1` (PR #161 merged; S12 criteria and tests approved). Latest main fetched and merged before handoff; already up to date.

- Approved S12 criteria (reviewed at `4422eaa`, agreed 27 December) and tests (review fixes at `51b5478`) are unchanged, except the four earlier tests changed by the supplied `tests/s12-updates/earlier-tests.patch`, applied cleanly with `git apply --3way`. No new or weakened acceptance tests.
- Tested local code: `e74788ff5ecc026e4489500d9462727debd58fe4`. GitHub code commit: `19bd0a37ee7dc952e4bd47f1c5e12a2042e982c5` (identical tree `cb25e95ed555533cebf5028ecfa6690e8efcfbcd`; connector used because CLI push cannot authenticate). Final branch SHA is the handoff commit containing this record.
- S12 is in-progress; AC-S12-01 to 08 are marked built as requested. AC-S12-09 is manual and not yet played. Browser verification is outstanding, not signed off.

## Changes

- Only the free Build editor shows Save a copy beside the cost. It stays focusable when unavailable, explains an empty bridge or blocked storage, and leaves the toolbar DOM in other places and modes.
- Both places share the native copy dialogue. Free Build suggests the lowest unused Free build copy number, warns for another site's name, and stays in Build after saving the original design and current vehicle. Cancel, Escape and retries retain the working bridge. The starter still changes place after success and still offers Try again on index failure.
- The store tells the caller when a record was written before its list write failed. Free Build then offers OK instead of a second create. No save-format, physics, levels or campaign progress changes.

## Shared files (main-lane review)

- `src/ui/toolbar.ts`: mount/remove free copy control, and show cost alone for free Build.
- `src/ui/styles.css`: split the free budget space with fixed cost/button widths; keep the campaign and named toolbar sizing rules.
- `src/game.ts`: include the free copy dialogue in the existing modal-open guard. No other shared source files changed.
- Sandbox files: `src/sandbox/store.ts`, `src/sandbox/save-index.ts`, `src/ui/sandbox/copy-form.ts`, `src/ui/sandbox/free-copy.ts`, `src/ui/sandbox/destroy.ts`. The held patch changes M20 toolbar-fit/places, M23 toolbar-places and S1 ui-build only.

## Checks on the tested code

| Check | Passed | Failed | Skipped / notes |
|---|---:|---:|---|
| Lint | pass | 0 | |
| Typecheck | pass | 0 | Normal milestone gating; pending acceptance folders excluded |
| Unit and integration | 905 | 0 | 0 |
| Coverage | 905 | 0 | 81.02% lines (floor 80%) |
| Trace | pass | 0 | S12 8/8 automated criteria covered; one manual |
| S12 logic | 13 | 0 | 0 |
| S1, S4, S6, S7 logic | 314 / 40 / 26 / 40 | 0 | 0 selected skips |
| S8 logic | 34 | 0 | 0 selected skips |
| M20, M23 logic | 75 / 476 | 0 | 0 selected skips |
| M13 logic | 58 | 0 | 0 selected skips |
| S12 size spec | 1 | 0 | 0 |
| S12 browser | 0 | 1 launch failure | 28 not run; no browser assertions executed |
| S1/S4/S6/S7, S8, M20/M23, M13 browser | 0 | 0 | all not run (no working Chromium) |
| S12 manual | 0 | 0 | laptop and real iPad/new player checks outstanding |

The CI-mode acceptance runner used `--runners vitest` for each requested group after confirming Chromium was missing. The targeted S12 browser launch fails with executable missing at `chromium_headless_shell-1243`; system Chromium is missing too and Playwright install was denied with HTTP 403. The coordinator must run the browser suites and check the five toolbar sizes. Initial tsx CLI runs failed with IPC EPERM (901/905 unit tests, 4 launcher-related failures); locally replacing only the ignored node_modules launcher with `node --import tsx` restored the regular npm commands and all subsequent checks passed. No dependency or script changes committed.

## Size (AC-S12-08)

`sh tests/acceptance/s12/compare-size.sh`, Node v24.24.0, measured both builds with the same tools:
- Main/base `94c65757`: **539,895 bytes**.
- Final code `e74788ff`: **542,251 bytes**, **+2,356** (limit +3,000; 644 spare).
- Overall limit 550,000 (7,749 spare). Size spec also passed.

## Test cost and next steps

- Local checks: roughly 4 minutes of test execution, including repeated checks. About 20 seconds lost to the first IPC-related unit failure; browser installation was blocked promptly. CI time: none, no PR.
- Slowest new tests: the browser suite is unmeasured; all S12 logic tests ran in under a second. Lesson: use the loader without IPC on this environment and verify browser availability before the browser tiers.
- Coordinator: review these exact files, run all requested browser groups, and inspect the cost/Save button at the five sizes, focus on unavailable buttons, repeated Enter, the recovery dialogue and the starter's leave flow. User: AC-S12-09 laptop and iPad play-test, including an on-screen keyboard. No visual or browser sign-off claimed.

---

# Sandbox handoff · S9 PR B · rock-fall screen and drawing

**Follow-up · 27 December 2026 · solid meteor at impact.** On `codex/s9b-build` from `4f4bdc4a1d2dda3a75026b6c6709a130495043cd`, `src/render/rocks.ts` now draws the meteor's fill and outline at full opacity above the strike flash for as long as the existing pose shows it; `strikeLook` returns meteor opacity 1. Flash, its timing, body visibility limits, falling rocks and physics are unchanged. No tests or criteria changed. The 32-case local canvas-call probe passed; lint, typecheck, trace, unit/integration (905/905), coverage (905/905, 81.40% lines) and S9 logic acceptance (139/139) passed. Full `CI=true npm run -s test:acceptance -- --only S9` exited 1: all 43 browser cases failed at launch because the Chromium headless-shell executable is missing; no browser assertions ran. `npm run build:single` measured **540,063 bytes** (was 540,121; −58 bytes), on Node v24.24.0. Main was still `ac7e63a95c5fc0f5defd4dca363c02b21e99e232`; no merge needed. Browser/visual confirmation remains for the coordinator. No PR.

27 December 2026 · `codex/s9b-build` · Implementation pushed for the sandbox coordinator and main lane to review. No PR. S9 remains in progress, with AC-S9-01 to 12 built as instructed; AC-S9-13 (size) and AC-S9-14 (play-test) are not marked built.

- Starting main (approved tests, PR #156): `ac7e63a95c5fc0f5defd4dca363c02b21e99e232`.
- Tested local code commit: `9c4a83899535fc3c54b47f0643f6f31174c8782f`.
- Identical pushed code tree: `bd920bd6c10ee9e3086a97fd9254b155142fa98f` (tree `1de0b4d956da014b9aca8339335fad3cd13de242`).
- Final [branch head](https://github.com/andmr-test-acct/Bridge-game/commits/codex/s9b-build) adds this report only; its full SHA is given in the user handoff. Main was fetched and checked before the last push.

## Changes

- `src/ui/sandbox/disaster-run.ts`, `destroy-room.ts`: Rock fall uses the shared spot, 5.5 s visit, call guard, Reset, stronger-card call and the existing endings and replay. Rock fall's recorded command supplies the correct strength for each replay frame. The engine, seeds, masses, levels, calibrations and fingerprints are untouched.
- `src/ui/sandbox/destroy.ts`, `destroy.css`: chooser's third button, wider chooser (460 px), S11 row and Aim/Random, accessible words and names, right card face, and tap-to-aim for either aimed disaster. Existing celebration path is reused; no changes to confetti files.
- `src/learning/destroy-words.ts`: the rock scene and slider names, and the short button's accessible name.
- `src/render/rocks.ts`: shared drawing and hook pose from the recorded bodies, drawn radius corrected to match the physics bottom; warning path and shadow over the piece, meteor trail, translucent strike flash and lingering meteor, brown rock icons and meteor result icon. No speed lines, flash debris or rock shine. Reduce Motion keeps the bodies, ring and shadow without the path, trail or flash.
- Shared files: `src/render/design-renderer.ts` calls the new renderer in front of the bridge/vehicle and below the existing outline/ring; `src/ui/toolbar.ts` shows **Drop it!** and its accessible name in Edit; `src/testing/test-hook.ts` exposes the pose on the frame on show. No app, common camera, input module, other screen or game changes.
- The only approved acceptance-test edit is the supplied `git apply --3way tests/s9-updates/s5.patch` (Tab order). No criteria, S9 tests or fixtures edited. The S9 milestone list marks 07–12, not 13.

## Size: decision needed

Node v24.24.0; `sh tests/acceptance/s09/compare-size.sh 93e89a52b7e020475bff5f008f4ed685db0d4314 2d2c281e157fc40860b15fd245ade320a41fcb2a ac7e63a95c5fc0f5defd4dca363c02b21e99e232`, fresh archives and npm ci for each SHA. PR A's head is the merged PR A code (including the live-words correction).

| Slice | Base | Head | Growth |
| --- | ---: | ---: | ---: |
| PR A | 529,480 | 532,453 | +2,973 |
| PR B | 535,763 | 540,121 | +4,358 |
| S9 combined | | | **+7,331** |

Over the 6,500 share by **831 bytes**, but the final single file is 9,879 bytes below the overall 550,000 limit. The script exited 1 at the slice cap. No agreed feature cut or other slice squeezed; the user decides the size. No need to raise the overall cap.

## Checks

The TSX CLI could not bind its IPC socket (EPERM). A temporary, ignored `node_modules/.bin/tsx` shim invokes `node --import tsx`; the TypeScript, trace, unit and coverage scripts then pass. Before that workaround, four calibration CLI unit tests and one M14 CLI acceptance test failed due to the socket, not a game assertion; they pass on rerun. No tests or tracked files changed for the workaround.

| Check | Passed | Failed | Skipped / not run |
| --- | ---: | ---: | --- |
| lint | 1 | 0 | 0 |
| typecheck | 1 | 0 | standard gate excludes not-done acceptance files |
| npm test | 905 | 0 | 0 |
| test:coverage, 81.39% lines | 905 | 0 | 0 |
| trace | 1 | 0 | all in-progress and done criteria covered; AC-S9-13 unbuilt by design |
| AC-S9-13 compare-size.sh | 0 | 1 | 0; +831 bytes over share |
| S9 logic | 139 | 0 | 0 |
| S4, S5, S11 logic | 149 | 0 | 0 (40, 97, 12) |
| S1, S2, S8 logic | 348 | 0 | S2 has no logic tests; logic-only group exits 1 for no tests in S2 (314, 0, 34) |
| M7, M14, M19 logic | 422 | 0 | 0 (28, 181, 213) |
| M20, M23 logic | 551 | 0 | 0 (75, 476) |
| M2 logic (extra check for the room tap handler) | 27 | 0 | 0; 12 browser cases unrun |

Browser regression commands cannot run in this environment. A single Playwright S9 chooser smoke test was attempted and failed at launch: `Executable doesn't exist at /home/agent/.cache/ms-playwright/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell`. System Chromium's launcher also fails because `/usr/lib/chromium/chromium` is absent. None of the browser assertions ran and no browser tests were weakened. Selected browser cases listed by Playwright: S9 43 (one launch failure, 42 unrun), S4/S5/S11 138 (76/42/20), S1/S2/S8 135 (94/27/14), M7/M14/M19 226 (37/103/86), M20/M23 488 (199/289). Coordinator to run these in CI mode.

No built-game JPGs could be captured without a browser. For the play-test, review the brown Strong and Severe rocks on landing and resting, meteor in flight and visible through its strike flash, meteor card, centre and both bank aims, long bridge, and chooser/dock at 1024 × 768. Check the 2 m approach remains in view at the five required sizes, the shadow/path and the ring on the road as built, replay/stills, Edit's button fit, keyboard, VoiceOver and physical iPad. The warning shadow projects to the highest unbroken piece at the target on the displayed frame. The drawn meteor lingers after a stopped impact; visual judgement is still needed. The chooser width is 460 px; no framing change was made.

Direct Git push lacked credentials (`could not read Username for 'https://github.com': No such device or address`). The GitHub connector uploaded the exact tested tree, verified against local Git; no PR or changes to main.

---

# Sandbox handoff · Rumble A and Rift B2

27 December 2026 · `codex/monster-redraw-build` · Ready for Claude to review. No PR opened.

- Starting main and latest merge check `e4af85ef11bad99b6da0d92ff7d6c9a3742216da` (already up to date).
- Approved S5 patch alone `ee1e6030fae3c78aee2a3c147780a6e699b89c6d`.
- Final tested game `870907c5a507a2f20e5ef07419e0164851ff575c`. The [branch head](https://github.com/andmr-test-acct/Bridge-game/commits/codex/monster-redraw-build) adds only this report and pictures. Its full SHA is in the user handoff.

Only `src/render/monster.ts` changed in the game. Rumble has no brow. Rift has the heavy tail and smaller knee. The chooser and cards use the same heads. Both monsters travel 11.5 m vertically, keeping the original timings, colours, layers, mirroring, hit, replay and Reduce Motion behaviour. No tests changed.

## Built game pictures

| View | Rumble A | Rift B2 |
| --- | --- | --- |
| Railway truss, raised | [Strong](../design/sandbox-disasters/monster/redraw/build/rumble-railway.jpg) | [Extreme](../design/sandbox-disasters/monster/redraw/build/rift-railway.jpg) |
| Starter, left bank | [1 m](../design/sandbox-disasters/monster/redraw/build/rumble-left.jpg) | [1 m](../design/sandbox-disasters/monster/redraw/build/rift-left.jpg) |
| Starter, right bank | [11 m](../design/sandbox-disasters/monster/redraw/build/rumble-right.jpg) | [11 m](../design/sandbox-disasters/monster/redraw/build/rift-right.jpg) |
| During the visit | [Rising](../design/sandbox-disasters/monster/redraw/build/rumble-rising.jpg) | [Sinking](../design/sandbox-disasters/monster/redraw/build/rift-sinking.jpg) |
| End card | [Held](../design/sandbox-disasters/monster/redraw/build/rumble-card.jpg) | [Fell](../design/sandbox-disasters/monster/redraw/build/rift-card.jpg) |

[Chooser](../design/sandbox-disasters/monster/redraw/build/chooser.jpg) and all ten views above were captured in Chromium at 1024 × 768 with touch emulation. No physical iPad check.

At both outer aims the fists meet the road at the ring. Rumble’s legs and Rift’s tail clear the banks, but Rift’s leg on the striking side overlaps the bank slightly. On Railway truss the steelwork hides much of both bodies, leaving the faces and raised fists visible. A diagonal crosses Rumble’s face briefly during the rise.

## Checks

`npm run build:single` passed twice on Node 24.24.0. Main was 532,453 bytes and the redraw is 533,893 bytes, **up 1,440**, with 16,107 spare under 550,000.

| Check | Passed | Failed | Skipped |
| --- | ---: | ---: | --- |
| lint | 1 | 0 | 0 |
| typecheck | 1 | 0 | Runner excludes unfinished acceptance suites |
| npm test | 903 | 0 | 0 |
| test:coverage (81.61% lines) | 903 | 0 | 0 |
| trace (13/13 automated S5 criteria covered) | 1 | 0 | 0 |
| CI acceptance S5 logic | 97 | 0 | 0 |
| CI acceptance S5 Chromium | 42 | 0 | 0 |
| CI acceptance S11 | 0 | 0 | Whole suite still planned on main |

Both Vitest runs used two workers. The environment blocked the tsx CLI socket, so a temporary shell ran those scripts with `node --import tsx`. Playwright used a local headless Chromium binary. GitHub received the same tested trees through the connector because direct Git push lacked credentials.

---

# Sandbox handoff · S9 PR A · rock-fall engine

27 December 2026 · `codex/s9a-build`. Engine, strength rule, diagnosis words and replay data built; no screen or drawing. AC-S9-01 to 06 are on the built list; S9 stays in progress, CI group j. No PR opened. The coordinator and main lane review the engine; the overall size limit blocks merging until the user decides. Browser checks are still owed.

## Revisions

| Revision | Full SHA (GitHub) |
| --- | --- |
| Starting main, PR #151 (approved S9 tests) | `e8bb3c18270a31e52c202bc36845ea80547fdea0` |
| Engine and words, including seed-counter unit test | `25c9b29743cab5f34d27cfa2bf5a5086cd05fe78` |
| Record fingerprints once and gate AC-S9-01 to 06 (tested head) | `3110418164c550a8fc44e90f442fb9fa4ac79687` |
| Interim report during calibration | `7507baf656245fb18b3a7ac289004a72e8d9da05` |

The note in `tests/fixtures/determinism/hashes-rocks.json` names the engine commit above and today's date. Its five runs were recorded once; the file has not been regenerated. The final branch head contains only report changes on top of the tested head; its full SHA is in the user handoff. Direct Git push failed (`could not read Username for 'https://github.com': No such device or address`); the connected GitHub API created identical trees and fast-forwarded only this branch. The engine and gate trees were then fetched and compared byte for byte with the tested local trees.

## Scope and changes

- `src/core/event-plan.ts`: accepts rock plans with finite aim, keeps quake and monster parsing unchanged, and extends EventMoment (the type already used by ReplayFrame) with optional rock data.
- `src/physics/events/rock.ts`: adapted the trial, without removal mode or Blast. The agreed constants, deterministic slants, fall timing, spring, rebound, drag and shattering stay as in the trial. The masses remain mutable for the guard fixtures.
- `src/physics/events/engine.ts`: queues rock calls at the frame boundary; swaps the current disaster, retains bodies for inspection after the visit, records copies of each body's replay data during the visit. Earlier quakes and rock falls advance the seed; monster visits do not.
- `src/physics/dynamic/simulation.ts`: inside the existing events guard, supplies the highest unbroken non-upright member under the body and distributes the contact force to its ends. No contact with vehicles, scenery or ordinary simulation path.
- `src/learning/diagnosis/context.ts`, `src/learning/diagnosis/shared.ts`: rock-fall or meteor context and explanation, with the agreed vehicle clause. Quake and monster words unchanged.
- `src/learning/destroy-words.ts`: Rock fall name, Drop the rocks!, More rocks, Drop it!, Look out above and event wording. Ready does not reveal the meteor.
- `tests/unit/sandbox/rock-seed.test.ts`: guard for monster visits not advancing the shared seed counter; no approved tests or criteria changed.
- `tests/milestones.json`: S9 in progress, AC-S9-01 to 06 only. `tests/fixtures/determinism/hashes-rocks.json`: new fingerprint file.

No typecheck-forced files outside scope. ReplayFrame's existing EventMoment type and frame capture already carry the new fields, so no replay file had to change. No UI, renderer, level, vehicle or calibration file was edited. All four earlier fingerprint files are unchanged, and the user-approved masses and seeds are untouched.

## Strength and size

The 20 strength tests pass: F1–F7, including all 2 kg references (Marsh included), both margin guards and Railway truss at Extreme. A separate F8 probe with the approved fixture (Heavy river, seed 1, traffic off) gave 57 contact pushes, 2 broken pieces and a connected road. No tuning or fixture changes.

`sh tests/acceptance/s09/compare-size.sh` on Node v24.24.0: main 529,480 bytes, PR A 532,408 bytes, growth **+2,928** of the 6,500 combined allowance (3,572 remaining for PR B). The overall cap of 531,000 is exceeded by **1,408** bytes. The script exited 1 at the overall cap, as expected; both builds and the growth check succeeded. No agreed feature cut and no other code squeezed. The user must decide on the cap before merging.

## Checks

The first plan run on main failed all five assertions as expected. The first implementation run passed all physics, replay and strength cases; two words assertions exposed an extra word, which was fixed, and the not-yet-recorded fingerprint assertion failed as expected. The final green run uses the exact tested content above.

| Command | Run | Passed | Failed | Skipped / notes |
| --- | ---: | ---: | ---: | --- |
| `npm run acceptance:logic -- tests/acceptance/s09/` | 120 | 120 | 0 | 0 |
| `npm test` | 902 | 902 | 0 | 0 |
| `npm run test:coverage` | 902 | 902 | 0 | 0; 81.52% lines, floor 80% |
| `npm run lint` | 1 | 1 | 0 | 0 |
| `npm run typecheck` | 1 | 1 | 0 | Standard gating excludes not-done acceptance files |
| `npm run trace` | 1 | 1 | 0 | All in-progress and done criteria covered |
| `npm run lessons` | 1 | 1 | 0 | 0, exit 0 |
| `npm run test:determinism` | 10 attempts | 0 | 10 launch errors | Chromium and WebKit executables missing, no browser assertions ran |
| `CI=true npm run -s test:acceptance -- --only M5,M7,M9 --runners vitest` | 169 | 169 | 0 | 116 selected browser tests not run |
| `CI=true npm run -s test:acceptance -- --only M13,M14,M23 --runners vitest` | 715 | 715 | 0 | 471 selected browser tests not run |
| `CI=true npm run -s test:acceptance -- --only S3,S5 --runners vitest` | 217 | 217 | 0 | 48 selected browser tests not run |
| `npm run test:frozen -- calibrate-check` | 1 | 1 | 0 | Exit 0, 17m 01s; 27 result lines, no drift (frozen tested head) |
| `sh tests/acceptance/s09/compare-size.sh` | 2 checks | 1 | 1 | Overall cap only |

Test cost: about 25 minutes locally including the 17-minute calibration. About one minute was spent on the initial red/word-fix run; browser launch errors were immediate. No CI run or PR. The slowest new logic file was strength (about 27–30 seconds). Lesson: run the exact strength fixtures before recording fingerprints; check browser installation before browser re-tests.

The earlier-milestone browser counts were obtained with Playwright's list command, using the same built-criterion filter. The coordinator should run the three full CI-mode commands and browser determinism in Chromium and WebKit. The main lane should review the contact seam, replay ownership and diagnosis before any merge. PR B still owns the screen, drawing, run control, warning and play-test.


---

# Sandbox handoff · S7a build · automated checks passed

---

# Sandbox handoff · S8 build · ready for main-lane review

27 December 2026 · `codex/s8-build` · S8's automated checks pass. The main lane reviews before opening/merging a PR; no PR was opened here. AC-S8-07 (your laptop and real iPad play-test) remains outstanding.

## Revisions

| Revision | Full SHA (GitHub) |
| --- | --- |
| Starting main, including PR #147 | `516352ce7defffc65aac3ce965bb3c1acaf29ef9` |
| Approved earlier-test patch and criteria | `07fc5ca26b9fa2712fa4767bd662d6e72b8609e4` |
| Build monster truck and widen picker | `6e1b321f88aefe2893d403d3ebd8c24db1745a9d` |
| Share the scale screenshots | `088610385627af99546ddc3b0dc6e5291b9e79a9` |
| Initial blocker report | `5e6f56b0bb37d2cbad8d1ffb28306722e2139d6f` |
| Approved shared framing, Compare and hook types | `b8bdf86254b030690a80efb28807ea564d6052a3` |
| Add the Compare method to the hook target type | `618c0f2e98c02af9e4181f442a849a198f7a6bd4` |
| Agreed train/convoy framing exceptions and dated AC-S8-04 note | `d6b18ed6ff7942b138174a2541c0d00e206f8f43` |
| Latest main (PR #148, S7a tests) | `ebe7913fe2564d6a77a3e84722217f79e6cfe30d` |
| Merge main, not rebase (both parents retained) | `df2e8a4441997a521d99a9c57ac8bbb170d8308c` |
| Gate AC-S8-01 to 06 (final tested commit, parent of this report) | `55615ce5847a82098198ced4e506e838dde350eb` |

The corresponding local gate commit was `85f364194c10a250f5063754097330e5dce72f07` (tree `9fd8e7f4d91f520c961cc5276ec26cebac5840d0`). Git push could not read a username; the GitHub connector recreated the commits with byte-identical trees and the merge's second parent. The report commit changes only this file; the final branch SHA is given in the handoff to the user. Main was re-fetched before publishing and was still at PR #148. S7 is kept planned, in group h; S8 is in-progress with AC-S8-01 to 06 built, in group i. No other status was changed.

## Shared-code changes (agreed by the user)

- `src/app.ts`: use the chosen vehicle's level to frame the scene outside Destroy it. The train keeps the old level view; a two-truck convoy frames its first truck, like one truck (the second may start off screen). The picker re-frames only while the view is automatic; Test and replay leave the view in place. Destroy it still uses the chosen vehicle's level, and campaign framing is unchanged. The dated amendment is in AC-S8-04, In view.
- `src/render/compare-view.ts`, `src/ui/compare-view.ts`, `src/testing/test-hook.ts`: record the vehicles that are actually drawn in the player pane, in pane-local CSS pixels; the hook returns these while Compare is open. Closing Compare returns the usual main-canvas records, not stale Compare records.
- `tests/support/hook-m14b.ts`: types only, adding monster-truck and bolt with the agreed dated note; the hook target declares its new method. No new changes to approved test assertions; the earlier patch was applied as supplied.
- Scratch browser probes at 1024 × 768 passed: the full monster truck is visible at Test frame zero and the camera does not change; the picker preserves a manual view; Compare reports only the player vehicle and clears Compare records on Close. After the framing amendment, a scratch probe also verified that the train keeps the car/default-level camera and the convoy camera equals the single-truck camera, and repeated the Test-start check. The approved S8 replay test verifies frame zero, intermediate frames and the fallen truck. Temporary probes were removed; no approved assertions changed.

## Size and screenshots

`sh tests/acceptance/s08/compare-size.sh` (Node v24.24.0, final gate): merge base `ebe7913fe2564d6a77a3e84722217f79e6cfe30d` = 523,731 bytes; build = 525,230 bytes; growth **+1,499** of 1,500 bytes (**1 byte spare**). Overall limit 531,000, 5,770 spare. The same size was measured before and after merging PR #148. No design features were cut and no unrelated code squeezed.

- [s8-smallest-scale.png](s8-smallest-scale.png): widest saved remix, 1024 × 768, DPR 2, 18 px/m (canyon sunset).
- [s8-smallest-scale-meadow.png](s8-smallest-scale-meadow.png): same scale and viewport against green hills and grass. Both images were published in the earlier slice.

## Final checks on the merged base

All commands exited zero. Acceptance regressions run with CI=true and the default two Playwright workers, using frozen copies of the gate commit with the fake clock. S8's direct logic/browser runs were on the merged code just before the gate-only commit. S4, S6 and M18 run their built criteria; M23 runs the 15 selected IDs. Run counts are selected automated tests, not unbuilt/manual criteria. For the individual non-test commands, one run counts as one check.

| Command | Run | Passed | Failed | Skipped |
| --- | ---: | ---: | ---: | ---: |
| npm run acceptance:logic -- tests/acceptance/s08/ | 34 | 34 | 0 | 0 |
| npx playwright test tests/acceptance/s08/ --project acceptance | 14 | 14 | 0 | 0 |
| CI=true npm run -s test:acceptance -- --ids AC-M23-77,AC-M23-78,AC-M23-79,AC-M23-80,AC-M23-81,AC-M23-82,AC-M23-83,AC-M23-84,AC-M23-85,AC-M23-86,AC-M23-87,AC-M23-88,AC-M23-89,AC-M23-90,AC-M23-91 | 114 | 114 | 0 | 0 |
| CI=true npm run -s test:acceptance -- --only M5,M14,M18 | 690 | 690 | 0 | 0 |
| CI=true npm run -s test:acceptance -- --only S1,S2 | 435 | 435 | 0 | 0 |
| CI=true npm run -s test:acceptance -- --only S4 | 116 | 116 | 0 | 0 |
| CI=true npm run -s test:acceptance -- --only S6 | 143 | 143 | 0 | 0 |
| CI=true npm run -s test:acceptance -- --only M2 | 39 | 39 | 0 | 0 |
| CI=true npm run -s test:acceptance -- --only M13 | 137 | 137 | 0 | 0 |
| CI=true npm run -s test:acceptance -- --only M9 | 155 | 155 | 0 | 0 |
| **Selected acceptance total** | **1,877** | **1,877** | **0** | **0** |
| npm run lint | 1 | 1 | 0 | 0 |
| npm run typecheck | 1 | 1 | 0 | 0 |
| npm test | 901 | 901 | 0 | 0 |
| npm run test:coverage | 901 | 901 | 0 | 0 |
| npm run trace | 1 | 1 | 0 | 0 |
| npm run lessons | 1 | 1 | 0 | 0 |
| sh tests/acceptance/s08/compare-size.sh | 1 | 1 | 0 | 0 |

Coverage: **82.02% lines**, above 80%. S8's campaign hashes, determinism fingerprints and reference wins pass. M2/M13/S1/S4 framing, M9/M14 vehicle and Compare checks, all six picker choices, the campaign and sandbox train checks, and the toolbar fit checks all pass. No full CI run has been triggered by this task; the main lane reviews before merge.

Test cost: the original complete regression run was green after correcting the hook target's TypeScript declaration and applying the train/convoy amendment (the earlier run's type error is superseded). The regression sequence took about 32 minutes; the complete repeat after merging PR #148 took about 35 minutes, plus the direct S8 suites, size and repository checks. The original and merged-base unit suites both passed all 901 tests; original coverage 82.08%, final 82.02%. The slowest sets were M18 world-pack logic and M23 card framing. The browser used the previous session's wide-font override and local tsx IPC workaround; no tracked environment changes. Lessons: recheck the shared hook target declaration with its interface and test the selected framing before running the broad suite. The size margin is only one byte, so remeasure if main moves again.

## Coordinator review

Review the framing exceptions, Compare's actual records and their closure behaviour, and the chosen truck at both smallest-scale screenshots. Keep the design and the 1,500-byte limit; do not merge until the main lane has reviewed and you agree. AC-S8-07 is still the human play-test. No changes to main or any other branch.

---

# Historical handoff · S8 first build (superseded by the completion report above)

27 December 2026 · branch `codex/s8-build` · published for the sandbox coordinator to review. No PR. The approved [S8 criteria](../acceptance/S8-monster-truck.md) and tests from PR #147 are the inputs. The [tests-phase handoff](https://github.com/andmr-test-acct/Bridge-game/blob/516352ce7defffc65aac3ce965bb3c1acaf29ef9/docs/sandbox/STATUS.md) remains available on main.

## Revisions

| Revision | Full SHA (GitHub) |
| --- | --- |
| Starting main, including PR #147 | `516352ce7defffc65aac3ce965bb3c1acaf29ef9` |
| Apply approved earlier-test patch and dated criterion notes, alone | `07fc5ca26b9fa2712fa4767bd662d6e72b8609e4` |
| Build monster truck and widen its picker | `6e1b321f88aefe2893d403d3ebd8c24db1745a9d` |
| Share DPR 2 scale checks (tested tree, report's parent) | `088610385627af99546ddc3b0dc6e5291b9e79a9` |

Local commits `f0ff98728704fb34c3286a028c1b676dcf3de28d`, `04d8af111bbb50133a6731f11bcc93fc4432ab29` and `99b7f970811e8b3c981199e562e050af63c5e5de` were published through the GitHub connector because git push could not read a username. Each GitHub tree SHA matches its local counterpart. The final parent tree is `8e03d25939f6560b4ffcbb67d27d4b30c86193fd`; fetched and verified. The last commit changes only this report. Main was still at the starting SHA on the last fetch.

## Built so far

- New sandbox-only Monster truck (8.2 t), 8200 kg, two axles 3.5 m apart, equal shares. Existing fleet and the road ID list unchanged. No level, physics, save format or campaign changes.
- Crusher–Rampage hybrid in Canvas: a mint open pickup, pale outlined bolt, sloped window, cream trim, two angled shocks and crossed links, two equal tyres with broad tread marks and plain hubs. Drawing dimensions 5.5 × 3.65 m, 1 m front overhang and 1 m wheel radius. Shared ink, existing draw order.
- Only the vehicle picker gains fixed widths of 172 px (touch/narrow window) and 190 px (laptop). The full label fits at all four approved screen sizes with the wide test font.
- Applied the supplied patch unchanged, removed its folder, and added the three approved dated notes to M5/M18. Updated the vehicle unit expectations. No other approved test or fixture edits.
- S8 stays planned in `tests/milestones.json`: the prompt says to set it in-progress when done, and AC-S8-04/05 do not yet pass. CI group i is unchanged. No other milestone status changed.

## Screenshots and size

- [s8-smallest-scale.png](s8-smallest-scale.png): saved remix of the widest site, 1024 × 768 at DPR 2, camera explicitly set to 18 px/m. Compressed PNG, 210,396 bytes. The widest site's mood is canyon sunset, not green hills.
- [s8-smallest-scale-meadow.png](s8-smallest-scale-meadow.png): separate saved remix with the meadow mood at the same viewport, DPR and zoom to check mint against the green hills and grass. Compressed PNG, 171,759 bytes. Both use ordinary road-only designs, not campaign solutions.
- Node v24.24.0, `sh tests/acceptance/s08/compare-size.sh`: base 523,731 bytes; build 524,892; growth **+1,161** of 1,500, 339 spare. Overall limit 531,000, 6,108 spare. Size check measured the code commit; subsequent commits add docs only.

## Checks (same code at `6e1b321f88aefe2893d403d3ebd8c24db1745a9d`)

| Command | Run | Passed | Failed | Skipped |
| --- | ---: | ---: | ---: | ---: |
| npm run acceptance:logic -- tests/acceptance/s08/ | 34 | 34 | 0 | 0 |
| npx playwright test tests/acceptance/s08/ --project acceptance (wide font, final run) | 14 | 12 | 2 | 0 |
| Picker fit recheck alone (wide font) | 4 | 4 | 0 | 0 |
| sh tests/acceptance/s08/compare-size.sh | 1 | 1 | 0 | 0 |
| npm run lint | 1 | 1 | 0 | 0 |
| npm run typecheck | 1 | 0 | 1 | 0 |
| npm test | 901 | 901 | 0 | 0 |
| npm run test:coverage | 901 | 901 | 0 | 0 |
| npm run trace | 1 | 1 | 0 | 0 |
| npm run lessons (command exit) | 1 | 1 | 0 | 0 |
| CI=true npm run -s test:acceptance -- --ids AC-M23-77 through AC-M23-91, individually listed | 0 | 0 | 0 | not run |
| CI=true npm run -s test:acceptance -- --only M5,M14,M18 | 0 | 0 | 0 | not run |
| CI=true npm run -s test:acceptance -- --only S1,S2 | 0 | 0 | 0 | not run |
| CI=true npm run -s test:acceptance -- --only S4 | 0 | 0 | 0 | not run |
| CI=true npm run -s test:acceptance -- --only S6 | 0 | 0 | 0 | not run |

Coverage: **82.1% lines** (passes 80%). Every S8 logic test passes, including both campaign fingerprint files and all reference wins, all scenario and complete level hashes, both fixtures' repeated results, existing vehicle data and colour rules. The unit determinism test passes too. The full browser determinism and broader regression runs are deferred until the shared-code fixes are agreed. No M2 run yet (no input or camera changes in this build). AC-S8-07 is the user's laptop and real iPad play-test.

Runtime notes: first browser run 8/14, with four title/HUD text bounds failures at the old environment font configuration; after restoring the previous session's fontconfig override to pin the wide font, all four fit tests pass, and the complete suite is 12/14. Chromium 153.0.8010.0 from the earlier session's @sparticuz/chromium cache. First unit run 897/901 (four calibration CLI tests failed because the tsx launcher could not bind its IPC socket, EPERM); a local node_modules launcher using node --import tsx resolved all four. The first coverage run was stopped to apply that workaround, then rerun successfully. No tracked setup edits. Typecheck first hit the same launcher error; with the workaround the two real TypeScript errors below remain. Trace and lessons exited zero. Single-command checks count exit statuses; no skipped test cases in the completed test suites.

## Stop: the coordinator must agree three shared-code changes

1. **AC-S8-04 replay framing.** `drawing.spec.ts:80`, `support.ts:15`: expected x >= -0.5, received -55.166666666666714 on replay (1024 × 768). Live framing, fallen truck and the Destroy it starter traffic test pass where exercised. `src/app.ts:153` frames `game.vehicleLevel` only in Destroy it, otherwise the base `game.level`, despite the sandbox choice being different. The likely fix is to frame the selected vehicle on sandbox Test/replay, retaining campaign framing and using the correct vehicle at replay start. Check `src/render/scene-of-interest.ts` if needed. Do not shrink or offset the truck to make the test pass. Requires main-lane approval to touch framing/app code; add M2 to regression checks.
2. **AC-S8-05 Compare report.** `drawing.spec.ts:131` receives undefined for a compare drawing. `src/render/compare-view.ts:79` already draws the chosen vehicle with `vehiclesFromWheels`; `src/ui/compare-view.ts:285` passes the selected level. But `src/testing/test-hook.ts:291` returns the last main-canvas vehicles only from `src/render/design-renderer.ts`. Recommend sharing the actual player-pane vehicle draw records, in pane-local coordinates, through the hook when Compare is open; avoid a test-only fabricated record. This needs shared renderer/UI or hook changes.
3. **Typecheck.** Two TS2345 errors in `tests/acceptance/m14/vehicles-drawn.test.ts:105,140`: the source DrawnVehicle type cannot be assigned to the old test-hook contract. `tests/support/hook-m14b.ts` has a hard-coded VehicleType without monster-truck and a pattern union without bolt. Recommend extending those two unions only; this is a shared approved test contract, not the vehicle unit test authorised in the prompt.

No fix outside the authorised paths has been made. No test assertions were weakened. Next: get the main lane's agreement, fix the three blockers, check S8 again, re-run the mandated regressions and measure against the then-current merge base. Only add AC-S8-01 to 06 to the built list once they pass. The coordinator opens the PR; full CI is required for the core table. Keep the size limit; if the additional shared changes exceed it, ask rather than cut the design.

Test cost: two S8 browser runs (30.0s and 19.9s), plus 9.3s fit recheck, 7.85s S8 logic, repository checks plus coverage. Lost time was browser font setup and the tsx IPC failure; no CI started. Slowest new logic case was the campaign fingerprint check (~3s); the first restricted-run coverage test took ~97s. Lesson: check the renderer's shared hook type and replay camera against the new vehicle choice before running broad regressions.

---

# Sandbox handoff · S7a tests · approved

27 December 2026 · `codex/s7a-build` · ready for the coordinator's review and the user's play-test. No PR. S7 is in-progress; AC-S7-01 to 07 are built, and AC-S7-08 remains manual. S7 stays in acceptance group h.

## Revisions

Main was fetched with the coordinator's branch, and was still the original base; no merge was needed. The coordinator's approved patch was applied alone, unchanged. The user later authorised a source fix for the S4 read-only regression, with no test assertion change.

| Revision | SHA (GitHub) |
| --- | --- |
| Starting main | `ebe7913fe2564d6a77a3e84722217f79e6cfe30d` |
| Approved earlier-test patch | `f52584eb42f6fa2dfbb8c52faad79a2928df7201` |
| Original build | `8dedd1568a738afb9936f0310472a5ce76007b04` |
| Original blocked report | `5d8204d9cdd95d75ee807a2fd0ca1e1c5391024c` |
| Approved six saved-design test fixes | `505ba1b1f81120a1b75446017a9f23043fc24665` |
| Approved 5,000 byte allowance | `0c1e23ea126906aead3cbafd9aa301f69b2444fc` |
| Single optimisation pass | `cabe29915984ae9c48f6aa72492aaf3b5eaa6f51` |
| Unused import removed after approved patch | `56ec06695ec9988c8a7a8622416b17e835b898b8` |
| Mark passing AC-S7-01 to 07 built | `21782ae3e21d963797d89a4ba3b2935b5b728b16` |
| Read-only reason fix; final code SHA | `9f4e8046f04e6de1d177ae373704234e5fb4553b` |

The direct git push failed with `fatal: could not read Username for 'https://github.com': No such device or address`. The GitHub connector published the commits on the requested branch; every published tree was verified equal to its local tree. The final code's local SHA is `9d029352c51c821d9d20652be77ea12fae847ab1`, with the same tree as the final code SHA above. The report is a separate final commit.

## Size (AC-S7-07)

Node v24.24.0, fresh archives and npm ci, both measured against the starting main. The user approved 5,000 bytes on 2026-12-27; the criteria carry the dated note and both size-script numbers were revised.

| Build | Single file | Growth over main |
| --- | ---: | ---: |
| Main | 523,731 | 0 |
| Original S7a (a605e745, identical tree to 8dedd156) | 528,153 | 4,422 |
| Optimised (local c31272b9430b2d69fe375abc012d1ecd19469b65, identical tree to cabe2991) | 527,966 | 4,235 |
| Final (local 9d029352c51c821d9d20652be77ea12fae847ab1, identical tree to 9f4e8046) | 527,981 | 4,250 |

The optimisation saved 187 bytes: one copy-storage lookup and fallback, reuse of the existing button helper and labels, removal of redundant CSS selectors. No features, words or behaviours were cut. The read-only fix added 15 bytes (net saving 172). The final growth is 750 bytes within the new slice limit and 3,019 bytes within the overall 531,000 limit. Repeat after an S8 merge if main moves.

## Checks

Results below are the completed runs. All required acceptance groups passed; no input or camera files changed, so M2 was not required. Chromium 153 from @sparticuz/chromium ran the actual Playwright tests with the repository font configuration and fake clock. An untracked local tsx launcher used node --import tsx because the normal launcher cannot open its IPC socket in this environment; no tracked tooling files changed.

| Command | Run | Passed | Failed | Skipped |
| --- | ---: | ---: | ---: | ---: |
| npm run acceptance:logic -- tests/acceptance/s07/ (final) | 40 | 40 | 0 | 0 |
| npx playwright test tests/acceptance/s07/ --project acceptance (optimised) | 61 | 61 | 0 | 0 |
| BRIDGE_SKIP_BUILD=1 npx playwright test tests/acceptance/s07/ --project acceptance (final, using the final S4 build) | 61 | 61 | 0 | 0 |
| CI=true npm run -s test:acceptance -- --only S1,S2 | 434 | 434 | 0 | 0 |
| CI=true npm run -s test:acceptance -- --only S4 (before fix) | 116 | 115 | 1 | 0 |
| CI=true npm run -s test:acceptance -- --only S4 (final) | 156 | 156 | 0 | 0 |
| CI=true npm run -s test:acceptance -- --only S5 (final) | 139 | 139 | 0 | 0 |
| CI=true npm run -s test:acceptance -- --only S6 (final) | 143 | 143 | 0 | 0 |
| CI=true npm run -s test:acceptance -- --only M21,M22 (final) | 285 | 285 | 0 | 0 |
| npm run lint (final) | 1 | 1 | 0 | 0 |
| npm run typecheck (final) | 1 | 1 | 0 | 0 |
| npm test (initial concurrent run) | 901 | 899 | 2 | 0 |
| npm test -- --maxWorkers=2 (retry) | 901 | 901 | 0 | 0 |
| npm run test:coverage | 901 | 901 | 0 | 0 |
| npm run trace | 1 | 1 | 0 | 0 |
| npm run lessons | 1 | 1 | 0 | 0 |
| sh tests/acceptance/s07/compare-size.sh (final) | 1 | 1 | 0 | 0 |

Counts exclude the manual checklist. S1: 313 logic, 94 browser; S2: 27 browser. S4 final: 40 distinct logic and 76 browser; the direct runner also picked up 40 duplicate logic tests from the older frozen worktree, all passed (156 executions, 116 distinct). S5: 97 logic, 42 browser. S6: 26 logic, 117 browser. M21: 156 logic, 28 browser; M22: 87 logic, 14 browser. S1/S2, the unit and coverage runs and trace/lessons ran on the optimised tree before the 15-byte UI fix; S4, S5, S6, M21/M22, S7, typecheck, lint and size rechecked the final code. Regression groups other than the direct final S4 run used the repository's frozen runner in CI mode.

The initial lint failed because the approved patch left an unused import; removed only that import in its own commit, no changed assertions. Lint then passed, including the final run. The two first unit failures were probe subprocesses timing out at three seconds while browser checks ran; the two-worker full retry passed. Coverage ran all 901 tests, **81.8% lines** (sandbox 91.54%). Trace reports S7 7/7 automated criteria and one manual. Lessons returned exit 0 and printed one failed verdict; no lesson, level or physics files changed, and no solutions are repeated here.

**Read-only regression:** the original S4 test reproduced the coordinator's exact failure; a hidden copy-reason span on a saved bridge preceded its visible storage message. The fix sets a reason only when the starter's copy control is present. The unchanged S4 assertion passed on the final run, as did S7's read-only and unavailable-storage focus/description cases. No other source files were needed for the fix.

## Main lane review and play-test

The two authorised game.ts changes are adoptSave (changes place, name, picked vehicle, clears held starter and messages, emits change without navigation) and back (asks Destroy it first before navigating to Menu). navigate remains unguarded. No changes to shared files other than the authorised edited field in the test hook, nor to campaign, toolbar, physics, camera or input. The coordinator should review those two game.ts changes, the partial index-write case, and focus/status when saving in Edit. The automated checks do not replace the real iPad, Safari/Claude app and VoiceOver play-test (AC-S7-08). Do not mark it done without the user's approval.

---
