# Sandbox handoff

**2026-12-26 · S4 TESTS · `codex/s4-tests` · awaiting Claude review**

| Revision | SHA |
|---|---|
| Starting origin/main | `0e7ff73edd756c94a364e618c76b32531997c332` |
| Criteria approved 2026-12-26 | `c218ac1a634b47c3e6504fe9999e85e840be0891` |
| Unchanged criteria alone | `b75dd051dbbb8bac382596cc006ab3daa9fb6b70` |
| S3 PR A used for probes | `8fa0f5516b8e0fbee138ffeb0d8ab09e7da47ed4` |
| Force Analysis API read | `8d874406a428f052cd50eee56039c780cda0a5f9` |
| Tested revision, before this handoff | `947d47339b66a96cbf77d8e6a669ee1e0614b793` |

S4 is planned in acceptance group G alone. The workflow unit test checks seven groups and S4 isolation. The separate stub commit loads the starter and run tests. No game behaviour was built. Only the authorised S1 and S2 acceptance checks changed. The two M23 revisions are covered in S4.

## Probe record

I used a throwaway Vitest file in a detached S3 PR A worktree. Each case started at frame zero with seed 1 and a fresh simulation. I used S3's `eventRun` helper with repeating traffic and the level's car, or `vehicles: []` with traffic off. The normal probe CLI has no earthquake input. I kept the four designs in [s04](../../tests/acceptance/s04/).

| Fixture | Search and result |
|---|---|
| damaged.json | Move one Stone arch joint vertically in 0.25 m steps, excluding overlength pieces. Raising J12 by 0.25 m broke M26 at 1.9633 s in Severe, frame 118. Exactly one break. The car finished on frames 331 and 704. At Extreme without traffic M26 broke on frame 215. |
| instant.json | Remove individual braces from Stone arch. Removing M9 made road M3 buckle at time zero, recorded on step 1. |
| support.json | Remove a piece at a time from Soft ground. Without M7, A1 came loose at 5.4226 s at Extreme without traffic. |
| support-instant.json | Try pairs on Soft ground. Without M3 and M11, A3 came loose at time zero at Extreme without traffic. |

The starter at Severe broke M5 on frame 215. At Strong it peaked at 0.9373405 on M5 at frame 217. The timeout case puts First crossing's goal at 1,000 m. At frame 2,160 the front wheel was at 107 m with no breaks. This isolates the 30-second wait. The disconnected-bank case uses an empty save with traffic off. Check the no-break variant of the cut card in review, particularly Watch again when there is no first break.

## Dependencies and next steps

- S3 PRs A and B supply the event engine and recorded frames. The build replaces the two S4 stubs and supplies the hook in the approved criteria. The S4 browser tests reuse S3's drawing hook and M14's structure and vehicle queries.
- AC-S4-08's three last-view cases, four piece/support cases and two Stone arch layout cases require Force Analysis. AC-S1-21's new journey also needs the view controls. AC-S4-05's stripes and the toolbar checks depend on the main lane. The moment tests use `getForces()`, `forces-hard`, `forces-pull` and `forces-all`. The saved preference key is allowed only for an explicit view change.
- Run the tests again as each dependency lands. The missing entry prevents reaching most browser checks today. The red run does not establish that later interactions work. The manual [AC-S4-11 checklist](../../tests/acceptance/s04/manual.md) remains pending for laptop, iPad Safari and Claude app.
- Measure again on the build branch. The size script checks the merge-base delta and current shared limit. Phase-wide spend across S3–S7 needs the other slices' figures, excluding the monster and unrelated main-lane changes.
- Next comes Claude's review of this branch and user approval. No PR or S4 build has been started.

## Verification

All rows below refer to the tested revision above. I used Node 24.24.0 and the Playwright fake clock, with BRIDGE_FAST_FAIL=1. Most cases use DPR 1. The two requested iPad layouts also run at DPR 2. Browser runs reused the same production, single-file and test builds from 50abed0. Only the workflow unit test changed between that revision and the tested revision. The runner used npm-packaged Chromium because the normal download was unavailable. A WebKit install removed the local Chromium link during a preliminary run. I restored it and reran the full folder. The preliminary launch failures are excluded.

| Command | Run | Passed | Failed | Skipped |
|---|---:|---:|---:|---:|
| `npm run acceptance:logic -- tests/acceptance/s04/` | 38 | 9 | 29 | 0 |
| `npx playwright test tests/acceptance/s04/ --project acceptance` | 76 | 1 | 75 | 0 |
| `S4_WEBKIT=1 npx playwright test tests/acceptance/s04/sequence.spec.ts --project acceptance` | 1 | 0 | 1 | 0 |
| `npx playwright test tests/acceptance/s01/ui-campaign.spec.ts tests/acceptance/s02/ --grep 'AC-S1-21\|AC-S2-0[1456]' --project acceptance` | 20 | 9 | 11 | 0 |
| `npm test` | 845 | 845 | 0 | 0 |

- `npm run lint` passed.
- `npm run typecheck` passed. The gate excludes planned S3 and S4. The host refused the tsx CLI's IPC socket, so an external npm script shell invoked the same tools with `node --import tsx` for typecheck and trace.
- `npm run trace` passed. S4 has 10/10 automated criteria and one manual. Unbuilt M18 and M23 warnings remain.
- The WebKit AC-S4-03 sequence assertion was `the browser advanced past the second press`, expected greater than 100, received 0.
- The nine logic passes cover the six existing rain kinds and three ordinary replay cases. In a disposable copy, reducing the particle count by one and adding a replay key made all nine fail. The one Chromium pass checks ordinary replay controls. Replacing the forward-step control ID in a disposable build made it fail too.
- Of the 75 Chromium failures, 73 reached the absent Sandbox choice, one the zero-frame stub and one the missing single-file text. All eleven revised S1/S2 failures were on the missing choice. No import, collection or launch failure is counted here.
- `sh tests/acceptance/s04/compare-size.sh` passed with fresh installs in both archives. Starting main and the tested revision each built to 459,356 bytes, a change of 0 against the 13,000-byte allowance. The current overall limit is 470,000. The shared check will follow the planned increase to 531,000.
- The final local sequence took about five minutes. Chromium took 2.2 minutes to reach the red assertions. There is no timing for the fully built journeys yet. GitHub Actions were not requested.

<details>
<summary>Failure messages by case, with duplicate stack traces omitted</summary>

## Vitest failures

| Case | Assertion message |
|---|---|
| AC-S4-07: paper rain contains only paper in the confetti palette | `rain accepts the paper kind: expected [Function] to not throw an error but 'TypeError: Cannot read properties of undefined (reading ’colour’)' was thrown` |
| AC-S4-05: the decided traffic warning lives with the DOM-free Destroy it words | `destroy-words.ts exists: expected false to be true` |
| AC-S4-03: Starter bridge is the approved 24-piece car design on the 12 m site | `expected null to match object { id: 'starter', …(5) }` |
| AC-S4-03: stepping while ready leaves the initial car and frame untouched | `expected [] to deeply equal [ { index: +0, time: +0, …(5) } ]` |
| AC-S4-03: switching traffic removes and restores the waiting vehicle | `expected undefined to deeply equal []` |
| AC-S4-03: traffic cannot change while shaking | `expected 'ready' to be 'shaking'` |
| AC-S4-03: traffic cannot change while settling | `expected 'ready' to be 'settling'` |
| AC-S4-03: traffic cannot change while ended | `expected 'ready' to be 'ended'` |
| AC-S4-03: strong starts at zero with seed 1 and matches S3 frame by frame | `one step advances one frame: expected +0 to be 1` |
| AC-S4-03: severe starts at zero with seed 1 and matches S3 frame by frame | `one step advances one frame: expected +0 to be 1` |
| AC-S4-03: extreme starts at zero with seed 1 and matches S3 frame by frame | `one step advances one frame: expected +0 to be 1` |
| AC-S4-03: frame 59 is ignored, frame 60 starts another six seconds with seed 2 | `expected +0 to be 1` |
| AC-S4-03: Shake again retains earlier damage and first break | `expected undefined to be 'M26'` |
| AC-S4-03: Put it back retains edits and strength, clears the run and repeats seed 1 | `ended within 2,200 frames: expected 'ready' to be 'ended'` |
| AC-S4-03: repeating a fixed two-press sequence reproduces all frames and the ending | `ended within 2,200 frames: expected 'ready' to be 'ended'` |
| AC-S4-04: starter at severe ends fell near frame 460 and stays stopped | `ended within 2,200 frames: expected 'ready' to be 'ended'` |
| AC-S4-04: starter at strong ends held near frame 704 and stays stopped | `ended within 2,200 frames: expected 'ready' to be 'ended'` |
| AC-S4-04: empty starter road at extreme ends held near frame 420 and stays stopped | `ended within 2,200 frames: expected 'ready' to be 'ended'` |
| AC-S4-04: First crossing at strong ends held near frame 542 and stays stopped | `ended within 2,200 frames: expected 'ready' to be 'ended'` |
| AC-S4-04: First crossing at severe ends held near frame 542 and stays stopped | `ended within 2,200 frames: expected 'ready' to be 'ended'` |
| AC-S4-04: First crossing at extreme ends held-extreme near frame 542 and stays stopped | `ended within 2,200 frames: expected 'ready' to be 'ended'` |
| AC-S4-04: damaged arch at severe ends damaged near frame 704 and stays stopped | `ended within 2,200 frames: expected 'ready' to be 'ended'` |
| AC-S4-04: empty damaged arch at extreme ends damaged near frame 420 and stays stopped | `ended within 2,200 frames: expected 'ready' to be 'ended'` |
| AC-S4-04: disconnected banks at strong ends cut near frame 90 and stays stopped | `ended within 2,200 frames: expected 'ready' to be 'ended'` |
| AC-S4-04: closest call on Strong is the intact road M5 at 94 percent during shaking | `ended within 2,200 frames: expected 'ready' to be 'ended'` |
| AC-S4-04: the weight failure on the first step is a quake break, with no earlier loaded frame | `expected null to match object { frame: 1, piece: 'M3' }` |
| AC-S4-04: an intact road with no finishing vehicle times out 30 seconds after shaking | `expected 'ready' to be 'settling'` |
| AC-S4-04: the last strength controls the reward when the second press lowers Extreme | `ended within 2,200 frames: expected 'ready' to be 'ended'` |
| AC-S4-04: a loose soil support counts separately and a cut never runs past five more seconds | `ended within 2,200 frames: expected 'ready' to be 'ended'` |

## Chromium failures

| Case | Assertion message |
|---|---|
| AC-S4-09: native controls follow visual order both ways, Space and shortcuts leave the run alone, Enter starts it | `Sandbox offers Destroy it (sandbox-destroy) — expected true, received false` |
| AC-S4-09: the canvas is named and live announcements do not repeat on subsequent frames | `Sandbox offers Destroy it (sandbox-destroy) — expected true, received false` |
| AC-S4-09: 1024 × 768 DPR 1 fits starter, supports, vehicle and controls at rest and during the quake | `Sandbox offers Destroy it (sandbox-destroy) — expected true, received false` |
| AC-S4-09: 1024 × 768 DPR 1 fits Wider gap, supports, vehicle and controls at rest and during the quake | `Sandbox offers Destroy it (sandbox-destroy) — expected true, received false` |
| AC-S4-09: 1024 × 768 DPR 2 fits starter, supports, vehicle and controls at rest and during the quake | `Sandbox offers Destroy it (sandbox-destroy) — expected true, received false` |
| AC-S4-09: 1024 × 768 DPR 2 fits Wider gap, supports, vehicle and controls at rest and during the quake | `Sandbox offers Destroy it (sandbox-destroy) — expected true, received false` |
| AC-S4-09: 1180 × 820 DPR 2 fits starter, supports, vehicle and controls at rest and during the quake | `Sandbox offers Destroy it (sandbox-destroy) — expected true, received false` |
| AC-S4-09: 1180 × 820 DPR 2 fits Wider gap, supports, vehicle and controls at rest and during the quake | `Sandbox offers Destroy it (sandbox-destroy) — expected true, received false` |
| AC-S4-09: 1280 × 800 DPR 1 fits starter, supports, vehicle and controls at rest and during the quake | `Sandbox offers Destroy it (sandbox-destroy) — expected true, received false` |
| AC-S4-09: 1280 × 800 DPR 1 fits Wider gap, supports, vehicle and controls at rest and during the quake | `Sandbox offers Destroy it (sandbox-destroy) — expected true, received false` |
| AC-S4-09: 1366 × 768 DPR 1 fits starter, supports, vehicle and controls at rest and during the quake | `Sandbox offers Destroy it (sandbox-destroy) — expected true, received false` |
| AC-S4-09: 1366 × 768 DPR 1 fits Wider gap, supports, vehicle and controls at rest and during the quake | `Sandbox offers Destroy it (sandbox-destroy) — expected true, received false` |
| AC-S4-09: 1280 × 720 DPR 1 fits starter, supports, vehicle and controls at rest and during the quake | `Sandbox offers Destroy it (sandbox-destroy) — expected true, received false` |
| AC-S4-09: 1280 × 720 DPR 1 fits Wider gap, supports, vehicle and controls at rest and during the quake | `Sandbox offers Destroy it (sandbox-destroy) — expected true, received false` |
| AC-S4-09: touch targets on shelf, Skip, end card and Why are at least 44 px | `Sandbox offers Destroy it (sandbox-destroy) — expected true, received false` |
| AC-S4-09: portrait rotation still allows Shake it and Put it back | `Sandbox offers Destroy it (sandbox-destroy) — expected true, received false` |
| AC-S4-07: starter severe traffic true shows only the fell card with its actions and result | `Sandbox offers Destroy it (sandbox-destroy) — expected true, received false` |
| AC-S4-07: cut strong traffic false shows only the cut card with its actions and result | `Sandbox offers Destroy it (sandbox-destroy) — expected true, received false` |
| AC-S4-07: damaged severe traffic true shows only the damaged card with its actions and result | `Sandbox offers Destroy it (sandbox-destroy) — expected true, received false` |
| AC-S4-07: damaged extreme traffic false shows only the damaged card with its actions and result | `Sandbox offers Destroy it (sandbox-destroy) — expected true, received false` |
| AC-S4-07: starter strong traffic true shows only the held card with its actions and result | `Sandbox offers Destroy it (sandbox-destroy) — expected true, received false` |
| AC-S4-07: crossing severe traffic true shows only the held card with its actions and result | `Sandbox offers Destroy it (sandbox-destroy) — expected true, received false` |
| AC-S4-07: starter extreme traffic false shows only the held card with its actions and result | `Sandbox offers Destroy it (sandbox-destroy) — expected true, received false` |
| AC-S4-07: crossing extreme traffic true shows only the held-extreme card with its actions and result | `Sandbox offers Destroy it (sandbox-destroy) — expected true, received false` |
| AC-S4-07: Try severe ignores the first half second then continues from strong | `Sandbox offers Destroy it (sandbox-destroy) — expected true, received false` |
| AC-S4-07: Try extreme ignores the first half second then continues from severe | `Sandbox offers Destroy it (sandbox-destroy) — expected true, received false` |
| AC-S4-07: Extreme paper falls once behind the card for about 2.5 seconds | `Sandbox offers Destroy it (sandbox-destroy) — expected true, received false` |
| AC-S4-07: Change bridge works through falling paper and opens the shelf | `Sandbox offers Destroy it (sandbox-destroy) — expected true, received false` |
| AC-S4-07: Reduce Motion keeps the held stamp still and prevents Extreme rain | `Sandbox offers Destroy it (sandbox-destroy) — expected true, received false` |
| AC-S4-07: the main Extreme action changes from the saved survivor to the ready starter | `Sandbox offers Destroy it (sandbox-destroy) — expected true, received false` |
| AC-S4-08: Edit after collapse opens the whole unscored bridge and Menu exits | `Sandbox offers Destroy it (sandbox-destroy) — expected true, received false` |
| AC-S4-08: Edit via Escape keeps changes and only Shake it starts a fresh quake | `Sandbox offers Destroy it (sandbox-destroy) — expected true, received false` |
| AC-S4-08: Edit via done-edit keeps changes and only Shake it starts a fresh quake | `Sandbox offers Destroy it (sandbox-destroy) — expected true, received false` |
| AC-S4-08: Edit via back keeps changes and only Shake it starts a fresh quake | `Sandbox offers Destroy it (sandbox-destroy) — expected true, received false` |
| AC-S4-08: Edit via Shake it! keeps changes and only Shake it starts a fresh quake | `Sandbox offers Destroy it (sandbox-destroy) — expected true, received false` |
| AC-S4-08: Why replaces the result with one event explanation and Back restores the card | `Sandbox offers Destroy it (sandbox-destroy) — expected true, received false` |
| AC-S4-08: See it from hard picks M5 at the disaster moment without changing the saved view | `Sandbox offers Destroy it (sandbox-destroy) — expected true, received false` |
| AC-S4-08: See it from pull picks M5 at the disaster moment without changing the saved view | `Sandbox offers Destroy it (sandbox-destroy) — expected true, received false` |
| AC-S4-08: See it from all picks M5 at the disaster moment without changing the saved view | `Sandbox offers Destroy it (sandbox-destroy) — expected true, received false` |
| AC-S4-08: first-instant estimate for a support | `Sandbox offers Destroy it (sandbox-destroy) — expected true, received false` |
| AC-S4-08: first-instant estimate for a piece | `Sandbox offers Destroy it (sandbox-destroy) — expected true, received false` |
| AC-S4-08: no-traffic moment for a support | `Sandbox offers Destroy it (sandbox-destroy) — expected true, received false` |
| AC-S4-08: no-traffic moment for a piece | `Sandbox offers Destroy it (sandbox-destroy) — expected true, received false` |
| AC-S4-08: iPad 1024 x 768 widest Edit keeps Test geometry and only Shake it is purple | `Sandbox offers Destroy it (sandbox-destroy) — expected true, received false` |
| AC-S4-08: iPad 1024 x 768 stone Estimate fits all three views without increasing strip height | `Sandbox offers Destroy it (sandbox-destroy) — expected true, received false` |
| AC-S4-08: laptop 1280 x 720 widest Edit keeps Test geometry and only Shake it is purple | `Sandbox offers Destroy it (sandbox-destroy) — expected true, received false` |
| AC-S4-08: laptop 1280 x 720 stone Estimate fits all three views without increasing strip height | `Sandbox offers Destroy it (sandbox-destroy) — expected true, received false` |
| AC-S4-08: laptop 1366 x 768 widest Edit keeps Test geometry and only Shake it is purple | `Sandbox offers Destroy it (sandbox-destroy) — expected true, received false` |
| AC-S4-01: third choice explains the shake and opens a waiting temporary starter | `expect(locator).toContainText(expected) failed on sandbox-destroy (element missing)` |
| AC-S4-01: Back closes one layer and returns focus to Destroy it | `Sandbox offers Destroy it (sandbox-destroy) — expected true, received false` |
| AC-S4-01: Escape closes one layer and returns focus to Destroy it | `Sandbox offers Destroy it (sandbox-destroy) — expected true, received false` |
| AC-S4-01: browser Back closes one layer and returns focus to Destroy it | `Sandbox offers Destroy it (sandbox-destroy) — expected true, received false` |
| AC-S4-01: Back without history closes one layer and returns focus to Destroy it | `Sandbox offers Destroy it (sandbox-destroy) — expected true, received false` |
| AC-S4-01: ten open, shake and leave cycles dispose the run and Menu exits directly | `Sandbox offers Destroy it (sandbox-destroy) — expected true, received false` |
| AC-S4-02: the empty shelf omits campaign and free build and explains how to add bridges | `Sandbox offers Destroy it (sandbox-destroy) — expected true, received false` |
| AC-S4-02: newest first, unreadable and newer omitted with counts, Cancel and Escape preserve selection | `Sandbox offers Destroy it (sandbox-destroy) — expected true, received false` |
| AC-S4-02: a saved vehicle and deliberate edits persist, shaking never saves damage | `Sandbox offers Destroy it (sandbox-destroy) — expected true, received false` |
| AC-S4-02: refused save keeps the readable record and explains the problem | `Sandbox offers Destroy it (sandbox-destroy) — expected true, received false` |
| AC-S4-02: read-only save keeps the readable record and explains the problem | `Sandbox offers Destroy it (sandbox-destroy) — expected true, received false` |
| AC-S4-02: starter edits survive Put it back but disappear on leave | `Sandbox offers Destroy it (sandbox-destroy) — expected true, received false` |
| AC-S4-02: starter edits survive Put it back but disappear on reload | `Sandbox offers Destroy it (sandbox-destroy) — expected true, received false` |
| AC-S4-02: no budget, rewards, guidance or unlocks appear while choosing, shaking or reviewing | `Sandbox offers Destroy it (sandbox-destroy) — expected true, received false` |
| AC-S4-03: chromium and Node agree on every frame and ending after a second press | `the browser advanced past the second press — expected > 100, received 0` |
| AC-S4-05: one chosen strength, one purple Shake it and the current and next strengths | `Sandbox offers Destroy it (sandbox-destroy) — expected true, received false` |
| AC-S4-05: traffic off keeps the decided warning and removes the car | `Sandbox offers Destroy it (sandbox-destroy) — expected true, received false` |
| AC-S4-05: the first break immediately gets the campaign sentence and persistent Where outline | `Sandbox offers Destroy it (sandbox-destroy) — expected true, received false` |
| AC-S4-05: Strong stripes M5 above 90 percent and waits for another crossing without flag confetti | `Sandbox offers Destroy it (sandbox-destroy) — expected true, received false` |
| AC-S4-06: click on scene never skips and top-right Skip waits 0.8 seconds | `Sandbox offers Destroy it (sandbox-destroy) — expected true, received false` |
| AC-S4-06: tap on scene never skips and top-right Skip waits 0.8 seconds | `Sandbox offers Destroy it (sandbox-destroy) — expected true, received false` |
| AC-S4-06: Watch again repeats the slow recorded collapse without advancing the live run | `Sandbox offers Destroy it (sandbox-destroy) — expected true, received false` |
| AC-S4-06: held replay marks the closest call and returns to the card | `Sandbox offers Destroy it (sandbox-destroy) — expected true, received false` |
| AC-S4-06: reduced motion gives three stills, recorded offset at the break, steady camera and Skip | `Sandbox offers Destroy it (sandbox-destroy) — expected true, received false` |
| AC-S4-06: severe replay spans recorded frames 167 to 335 | `Sandbox offers Destroy it (sandbox-destroy) — expected true, received false` |
| AC-S4-06: strong replay spans recorded frames 169 to 265 | `Sandbox offers Destroy it (sandbox-destroy) — expected true, received false` |
| AC-S4-10: the single file includes Destroy it within the overall limit | `fixture check: a build with "A quake does much less to an empty road." — expected true, received false` |

## Revised S1 and S2 failures

| Case | Assertion message |
|---|---|
| AC-S1-21: Destroy it leaves campaign bytes alone and writes bridge-game.forces only on a view change | `expect(locator).toBeVisible() failed on sandbox-destroy (element missing)` |
| AC-S2-06: Enter opens the named screen, Tab and Shift+Tab visit the native actions in order | `expect(locator).toBeFocused() failed on sandbox-destroy (element missing)` |
| AC-S2-06: laptop 1366 x 768 fits three rows and scrolls independently to row 100 and the last level | `expect(locator).toBeInViewport() failed on sandbox-destroy (element missing)` |
| AC-S2-06: laptop 1280 x 720 fits three rows and scrolls independently to row 100 and the last level | `expect(locator).toBeInViewport() failed on sandbox-destroy (element missing)` |
| AC-S2-06: iPad 1024 x 768 fits three rows and scrolls independently to row 100 and the last level | `expect(locator).toBeInViewport() failed on sandbox-destroy (element missing)` |
| AC-S2-06: iPad 1180 x 820 fits three rows and scrolls independently to row 100 and the last level | `expect(locator).toBeInViewport() failed on sandbox-destroy (element missing)` |
| AC-S2-05: Destroy it returns to its invoker without history | `expect(locator).toBeVisible() failed on sandbox-destroy (element missing)` |
| AC-S2-01: fresh has one Sandbox destination on entry, return and reload | `expect(locator).toHaveAccessibleName(expected) failed on sandbox-destroy (element missing)` |
| AC-S2-01: main4 has one Sandbox destination on entry, return and reload | `expect(locator).toHaveAccessibleName(expected) failed on sandbox-destroy (element missing)` |
| AC-S2-01: all31Helped2 has one Sandbox destination on entry, return and reload | `expect(locator).toHaveAccessibleName(expected) failed on sandbox-destroy (element missing)` |
| AC-S2-04: identify twins, open in two taps and manage the chosen ID to the empty state | `expect(locator).toBeVisible() failed on sandbox-destroy (element missing)` |

</details>
