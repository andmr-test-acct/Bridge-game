# Sandbox handoff

**26 December 2026 · S5 TESTS · `codex/s5-tests` · ready for Claude re-review**

| Revision | SHA |
|---|---|
| Starting origin/main | `706284f85c62141e62a39fd37e5cdcd7cf4fe68f` |
| Approved [S5 criteria](../acceptance/S5-monster.md) on claude/modest-babbage-mbzc29 | `d864d71360b0dedd0e36a104a243c8f8e58a6ee5` |
| Unchanged criteria alone | `c309cdcc9561b4af157dca6fce6e0848fcde23b2` |
| Loadable stubs only | `317e755cb166321ae83695cafdbda38995e40445` |
| S4 build on origin/claude/s3-build-a | `23e522bf7ffc96253246223d0ec3fb3deb8ac51b` |
| Reviewed branch tip | `383af262bc5a93ba2fa54b1a76709b8de139fafe` |
| Review fixes tested before this handoff | `3c4f1bd3458f3d12d126cfc74bbeb9a136985cc6` |
| Original test run | `addb21965e3f9cf94435a48eba1931882b805c9e` |

The final commit updates this handoff only. No PR or implementation. S5 is planned in h, with S4 alone in g. The [tests](../../tests/acceptance/s05/) leave earlier acceptance tests untouched. The only source additions are the three unreferenced stubs for the new modules. The run tests use S4's existing class and a structural type for the proposed members.

## Review 1 follow-up · 26 December 2026

The user approved both points in Claude’s review. The revised criteria were copied unchanged in their own commit. The separate phase 1 limit is gone from the S5 script and both staged patches. Neither underlying size spec checked a phase total, so no size-test revision is needed. The S4 patch had the same obsolete addition as S3. The fixture and all determinism assertions are unchanged.

| Targeted rerun | Run | Passed | Failed | Skipped |
|---|---:|---:|---:|---:|
| `npx playwright test tests/acceptance/s05/size.spec.ts --project acceptance` | 1 | 0 | 1 | 0 |
| `npm run acceptance:logic -- tests/acceptance/s03/{plan,cause,messages,replay}.test.ts` on starting main with the updated s3.patch | 99 | 95 | 4 | 0 |
| `npm run lint` | — | exit 0 | — | — |
| `npm run typecheck` | — | exit 0 | — | — |

The size assertion stopped at `fixture check: a build with "The monster thumped the road"` before measuring bytes. The four S3 failures match the [recorded assertion messages](#revised-s3-logic) for the aimed plan, latest cause, diagnosis and replay fields. The wider results below are from the original run.

## What comes next

Claude reviews the pushed SHA. Wait for test approval. Apply the [staged revisions](../../tests/s5-updates/README.md) in the respective builds. Refresh the S4 patch if that branch changes before merge. The specified S4 branch has a later 20,500-byte S4 allowance. Its size script is untouched.

- PR A covers AC-S5-01, 02, 03, 06 and 07 in engine, strength, words and the first determinism spec. PR B covers 04, 05 and 08–12, including the second determinism spec. Set `S5_WEBKIT=1` to exercise that spec file in WebKit. The acceptance project here ran Chromium only.
- AC-S5-02 uses provisional probe checkpoints. The S5 build replaces the values in `tests/fixtures/determinism/hashes-monster.json` once from the real implementation with a dated note. Node, Chromium and WebKit must match the same file.
- AC-S5-13 measures each PR over its own merge base. Run `sh tests/acceptance/s05/compare-size.sh` on A, then supply A's recorded base and head on B. The combined growth limit is 8,500 bytes and the overall limit is 531,000 bytes.
- AC-S5-14 is a [checklist](../../tests/acceptance/s05/manual.md) only. The visual layer order, body placement and scale require play. Browser checks use DPR 1 as requested, including touch. Below 1,100 px the short label is conditional on the implementation using the approved fallback. The full label is valid if it fits.

## Probe evidence

In a detached copy of starting main I adapted the design's older `src/s3-monster.patch` to S3's current ground and moment interface. I used its road contact and waveform, with Extreme raised to 48 kN as approved. The original probe ran with repeating traffic at frame zero for 25 seconds. The 7 m Severe starter reproduced M2 at 1.69 s, road cut at 1.70 s, 15 broken by 5.5 s, last break at 3.79 s. I used S3’s fingerprint helper on the four approved plan cases, without traffic repetition as in S3, to record only the new hashes. All 23 strength checks passed against the disposable probe, including the 6.6 and 18 kN margins. The two fixed-deck bearing checks and the all-miss control also passed there.

For the damaged fixture I swept reference bridges, first at seed 1 then at integer aims, with the car and S4’s actual joining, stopping and crossing checks. I supplied a probe thump instead of a shake to that disposable run. An intact deck alone was misleading when soil supports came loose. **Stone viaduct, Severe aimed at 3 m**, broke M34 on frame 104. One of 72 pieces broke, zero supports came loose, and the car finished on frame 571 with the road open. The reference and fixed inputs are in `fixtures.ts`. No probe changes were copied into the game.

## Original verification at addb2196

Node 24.24.0. The Playwright CDN returned 403 and the system Chromium launcher lacked its executable. The local Playwright cache used the Chromium 158.0.8127.0 headless binary from @sparticuz/chromium. The environment denied the tsx CLI's IPC socket, so its local npm executable launched the same scripts via `node --import tsx`. Neither workaround changes tracked files or dependencies. The GitHub connector wrote the commits because the shell remote allowed fetch but had no push credentials. Git fetched the published branch back and the trees matched.

Counts below exclude skipped tests from the run column. Dashes denote commands without individual test cases.

| Command and tree | Run | Passed | Failed | Skipped |
|---|---:|---:|---:|---:|
| `npm run acceptance:logic -- tests/acceptance/s05/` on tested S5 | 97 | 5 | 92 | 0 |
| `npx playwright test tests/acceptance/s05/ --project acceptance` on tested S5 | 42 | 0 | 42 | 0 |
| Same browser tests copied onto S4 with `BRIDGE_FAST_FAIL=1 BRIDGE_SKIP_BUILD=1` | 42 | 0 | 42 | 0 |
| `npm run acceptance:logic -- tests/acceptance/s03/` on starting main plus s3.patch | 120 | 116 | 4 | 0 |
| `npx playwright test tests/acceptance/s03/ --project acceptance` on that copy, default base already draws disasters | 5 | 5 | 0 | 1 |
| Same S3 patched browser run with earlier comparison base and existing builds | 6 | 6 | 0 | 0 |
| `npm run acceptance:logic -- tests/acceptance/s04/` on S4 plus s4.patch | 40 | 38 | 2 | 0 |
| `npx playwright test tests/acceptance/s04/ --project acceptance` on that copy | 76 | 69 | 7 | 0 |
| Unpatched S4 Edit control run, `-g 'Edit after collapse\|Edit via Shake\|widest Edit'` with fast waits | 5 | 0 | 5 | 0 |
| `CI=true npm run -s test:acceptance -- --only S1,S2,S3` on tested S5 | 554 | 554 | 0 | 0 |
| `npm test` | 861 | 861 | 0 | 0 |
| `npm run lint` | — | exit 0 | — | — |
| `npm run typecheck` | — | exit 0 | — | — |
| `npm run trace` | — | 13/13 automated, 1 manual | — | — |
| `sh tests/acceptance/s05/compare-size.sh` on tested S5 | 1 | 1 | 0 | 0 |

The CI-mode count is S1 313 logic and 93 browser, S2 26 browser, S3 116 logic and 6 browser. I exported `S3_BASE_SHA=f13825adbabdad537cc94718e914361a71895ae9` for the ordinary drawing comparison so it ran. Both test-only size builds were 473,239 bytes, zero growth. Actual A and B growth remains to be measured. Repository typecheck excludes planned milestones. A separate TypeScript run including src, tests/acceptance/s05 and tests/support/hook.ts passed on the tested SHA. An unfiltered development check also included unfinished milestones and reported errors outside S5.

S5's five passing controls cover invalid monster input, unchanged earlier hashes, all three shares missing and both existing replay formats. The failures below are assertions. Initial JSON loader and absent-method issues were fixed before these counts. No collection errors counted.

## Browser assertion messages

| Tests | Assertion and observed value |
|---|---|
| S5 on main, all 39 cases in access.spec and room.spec | `Sandbox offers Destroy it (sandbox-destroy)` expected true, received false |
| Same cases on S4, except the chooser names check (38) | `Disaster button is visible` expected true, received false |
| S5 on S4, chooser names check | `expect(locator).toHaveAccessibleName(expected) failed` expected “Disaster: Earthquake”, element(s) not found |
| Both S5 runs, AC-S5-02 Chromium | `expect(received).toEqual(expected) // deep equality` all 40 checkpoints differ from the stored Monster runs |
| Both S5 runs, AC-S5-05 Chromium | `the monster cut the starter` expected the ending to be in [cut, fell], received undefined |
| Both S5 runs, AC-S5-13 | `fixture check: a build with "The monster thumped the road"` expected true, received false |
| S4 patch, AC-S4-05 dock | `expect(locator).toHaveText(expected) failed` expected eight buttons starting with Earthquake, received seven starting with Strong |
| S4 patch, AC-S4-09 tab order | `expect(locator).toBeFocused() failed` destroy-disaster element(s) not found |
| S4 with and without patch, AC-S4-08 Edit after collapse | `expect(locator).toBeHidden() failed` hud-budget expected hidden, received visible |
| S4 with and without patch, AC-S4-08 Edit via Shake it! | `expect(locator).toHaveAccessibleName(expected) failed` expected Shake it!, received Test |
| S4 with and without patch, AC-S4-08 widest Edit at 1024, 1280 and 1366 | `expect(locator).toHaveText(expected) failed` expected /Shake it!/, received Test at each width |

The last five Edit failures reproduce on the untouched S4 SHA. Its toolbar work is pending. The S4 patch introduces only two browser failures and two logic failures. No main-lane test was edited.

## Reproducing the red checks

For each patch start with a clean detached worktree at the SHA in the revisions table. Run `git apply` with the absolute path to that patch. Run the two acceptance commands in that copy. For the S3 browser rerun use the comparison base above and `BRIDGE_SKIP_BUILD=1` after the first browser run. For the S4 baseline run only the five affected cases in `tests/acceptance/s04/edit.spec.ts` on a second clean copy without the patch. For the supplementary S5 browser run copy the S5 folder and hash file into that clean S4 tree after its builds. The S5 browser test names in both environments are identical. The only change between the first S4 patch run and its final logic rerun was a test-only type assertion for the Heavy river reference. The browser files did not change.

The expected failures are useful at different stages. S5 room assertions on main establish the missing entry. Running them with S4 present establishes the missing chooser. Neither demonstrates the eventual dock measurements, animation timing or gestures. Those need the PR B implementation. The two separate checks with live browser bundles cover engine checkpoints and the end-to-end run sequence.

## Monster logic

Vitest messages retain the runner’s abbreviations. Identical messages share a row.

| Failing check | Assertion message |
|---|---|
| AC-S5-01: strong monster and quake plans round trip without adding keys<br>AC-S5-01: severe monster and quake plans round trip without adding keys<br>AC-S5-01: extreme monster and quake plans round trip without adding keys | `expected { ok: false, …(1) } to strictly equal { Object (ok, plan) }` |
| AC-S5-01: even an undefined aim key is invalid on a quake | `expected true to be false // Object.is equality` |
| AC-S5-01: deterministic event maths uses core trig and no host clock or DOM | `expected '\nimport type { EventStrength } from …' to contain 'core/trig'` |
| AC-S5-02: visit duration, starts and strengths are fixed | `expected +0 to be 5.5 // Object.is equality` |
| AC-S5-02: three strong half sines share 6 kN equally across one metre<br>AC-S5-02: three severe half sines share 20 kN equally across one metre<br>AC-S5-02: three extreme half sines share 48 kN equally across one metre | `expected [] to deeply equal [ 6.5, 7, 7.5 ]` |
| AC-S5-02: no force between or outside thumps and no ground motion | `expected { ax: -0.823981833979145, …(1) } to deeply equal { ax: +0, ay: +0 }` |
| AC-S5-02: a queued thump starts on the next frame and replaces a quake for 330 frames | `expected { kind: 'quake', …(2) } to deeply equal { kind: 'monster', acting: true, …(1) }` |
| AC-S5-02: a second visit supersedes the first, then a quake cancels all pushes<br>AC-S5-03: starter strong × 1, traffic true, every half metre holds<br>AC-S5-03: starter strong × 1, traffic false, every half metre holds<br>AC-S5-03: starter strong × 1.1, traffic true, every half metre holds<br>AC-S5-03: starter severe × 0.9, traffic true, every half metre cuts<br>AC-S5-03: starter severe × 1, traffic true, every half metre cuts<br>AC-S5-03: starter severe × 1, traffic false, every half metre cuts<br>AC-S5-03: starter extreme × 1, traffic true, every half metre cuts<br>AC-S5-03: starter extreme × 1, traffic false, every half metre cuts<br>AC-S5-03: Strong spares first-crossing with its own vehicles at seeds 1 to 3<br>AC-S5-03: Strong spares wider-gap with its own vehicles at seeds 1 to 3<br>AC-S5-03: Strong spares stronger-stuff with its own vehicles at seeds 1 to 3<br>AC-S5-03: Strong spares soft-ground with its own vehicles at seeds 1 to 3<br>AC-S5-03: Strong spares river-crossing with its own vehicles at seeds 1 to 3<br>AC-S5-03: Strong spares cable-stays with its own vehicles at seeds 1 to 3<br>AC-S5-03: Strong spares marsh with its own vehicles at seeds 1 to 3<br>AC-S5-03: Strong spares heavy-river with its own vehicles at seeds 1 to 3<br>AC-S5-03: Strong spares the-canyon with its own vehicles at seeds 1 to 3<br>AC-S5-03: Strong spares last-crossing with its own vehicles at seeds 1 to 3<br>AC-S5-03: Strong spares stone-arch with its own vehicles at seeds 1 to 3<br>AC-S5-03: Strong spares stone-viaduct with its own vehicles at seeds 1 to 3<br>AC-S5-03: Strong spares railway-truss with its own vehicles at seeds 1 to 3<br>AC-S5-03: Heavy river at 11.5 m survives Extreme, traffic true<br>AC-S5-03: Heavy river at 11.5 m survives Extreme, traffic false | `expected { …(7) } to have property "push"` |
| AC-S5-02: paw reactions, highest segment only, split 3:1 | `expected [ +0, +0, +0, +0 ] to deeply equal [ NumberCloseTo 0 (6 digits), …(3) ]` |
| AC-S5-02: paw reactions, one share misses without redistribution | `expected [ +0, +0, +0, +0 ] to deeply equal [ NumberCloseTo 4.5 (6 digits), …(3) ]` |
| AC-S5-02: a paw without road pressure never collides with the car | `expected [ …(2) ] to deeply equal [ …(2) ]` |
| AC-S5-02: Node matches four fixed monster checkpoint sequences | `expected { 'starter/strong': { …(2) }, …(3) } to deeply equal { 'starter/strong': { …(2) }, …(3) }` |
| AC-S5-07: strong records the correct visit and still ground only while visible<br>AC-S5-07: severe records the correct visit and still ground only while visible<br>AC-S5-07: extreme records the correct visit and still ground only while visible | `expected { offset: { …(2) }, …(2) } to match object { offset: { x: +0, y: +0 }, …(1) }` |
| AC-S5-07: first break keeps its cause and visit beyond the rolling history | `expected 3.5833333333333335 to be close to 1.7, received difference is 1.8833333333333335, but expected 0.05` |
| AC-S5-01: every road push is guarded by the presence of events | `at least one push, all inside if (this.events): expected [] to include true` |
| AC-S5-06: during the monster's visit, car on road true, exact explanation and vehicle clause<br>AC-S5-06: during the monster's visit, car on road false, exact explanation and vehicle clause<br>AC-S5-06: after the monster left, car on road true, exact explanation and vehicle clause<br>AC-S5-06: after the monster left, car on road false, exact explanation and vehicle clause<br>AC-S5-06: before the monster came, car on road true, exact explanation and vehicle clause<br>AC-S5-06: before the monster came, car on road false, exact explanation and vehicle clause | `expected 'Wood member M7 failed in buckling at …' to be 'Wood member M7 failed in buckling at …' // Object.is equality` |
| AC-S5-06: long-wood-strut uses only event rules, no building advice or estimate<br>AC-S5-06: shallow-truss uses only event rules, no building advice or estimate<br>AC-S5-06: square-unbraced uses only event rules, no building advice or estimate<br>AC-S5-06: soil-heavy uses only event rules, no building advice or estimate<br>AC-S5-06: cable-compression uses only event rules, no building advice or estimate<br>AC-S5-06: long-deck-span uses only event rules, no building advice or estimate<br>AC-S5-06: deck-gap uses only event rules, no building advice or estimate<br>AC-S5-06: deck-short uses only event rules, no building advice or estimate<br>AC-S5-06: tilt uses only event rules, no building advice or estimate<br>AC-S5-06: steep-road uses only event rules, no building advice or estimate<br>AC-S5-06: step-road uses only event rules, no building advice or estimate<br>AC-S5-06: wood-tie uses only event rules, no building advice or estimate<br>AC-S5-06: self-weight-buckle uses only event rules, no building advice or estimate<br>AC-S5-06: timeout uses only event rules, no building advice or estimate<br>AC-S5-06: convoy-pullout uses only event rules, no building advice or estimate | `expected 'The earthquake shook the ground under…' to match /^The monster thumped the road/` |
| AC-S5-06: deck-gap before the visit preserves the vehicle sentence | `expected 'The road isn\'t continuous: there\'s …' to contain 'before the monster came'` |
| AC-S5-06: steep-road before the visit preserves the vehicle sentence | `expected 'The car got stuck before the earthqua…' to contain 'before the monster came'` |
| AC-S5-06: timeout before the visit preserves the vehicle sentence | `expected 'Time ran out after 2 s, before the ea…' to contain 'before the monster came'` |
| AC-S5-04: a thousand seeds repeat on the inward half metres of the middle 60 percent | `expected 0 to be greater than or equal to 2.5` |
| AC-S5-04: fixed starter seeds and First crossing seed 1 | `expected [ Array(10) ] to deeply equal [ Array(10) ]` |
| AC-S5-04: nextSpot skips the duplicate half metre at seed 9 | `expected { seed: +0, at: +0 } to deeply equal { seed: 10, at: 6 }` |
| AC-S5-04: surprise at 7, hold, then another surprise hits 8<br>AC-S5-04: Put it back after a hold reveals 7 and cancels the move<br>AC-S5-04: cut keeps the ring, New spot advances it without calling<br>AC-S5-04: aim clamps and rounds, survives restore and hides only while Earthquake is chosen<br>AC-S5-05: from frame 0 through 329 neither kind can interrupt a visit or change its fist<br>AC-S5-05: frame 59 is guarded, frame 60 replaces a quake, visits consume no quake seeds<br>AC-S5-05: starter shows all three thumps after an early cut and ends at departure<br>AC-S5-05: First crossing shows all three thumps after an early cut and ends at departure<br>AC-S5-05: Wider gap shows all three thumps after an early cut and ends at departure<br>AC-S5-05: Heavy river earns held-extreme, traffic true, closest uses acting frames<br>AC-S5-05: Heavy river earns held-extreme, traffic false, closest uses acting frames<br>AC-S5-05: Stone viaduct stays open after losing M34 and switching keeps the damage | `Destroy it opens with Earthquake: expected undefined to be 'quake' // Object.is equality` |
| AC-S5-09: the white-edged ink ring is distinct from selection, Where and stress | `expected { colour: '', edge: '' } to deeply equal { colour: '#1e1b2e', edge: '#ffffff' }` |
| AC-S5-10: rise over 1.1 seconds, stay up through 4.7, sink by 5.5 | `expected 0 to be greater than 0` |
| AC-S5-10: fist contacts for 0.3 s at 1.6 and is raised by +0.75<br>AC-S5-10: fist contacts for 0.3 s at 2.6 and is raised by +0.75<br>AC-S5-10: fist contacts for 0.3 s at 3.6 and is raised by +0.75 | `expected +0 to be close to 1, received difference is 1, but expected 0.005` |
| AC-S5-10: Reduce Motion suppresses rise and sink but keeps every fist movement | `expected { x: +0, up: +0, lift: +0, facing: '' } to deeply equal { x: +0, up: 1, lift: +0, facing: '' }` |
| AC-S5-10: the fist reaches either bank and the body faces it | `expected { x: +0, up: +0, lift: +0, facing: '' } to match object { x: +0, facing: 'left' }` |
| AC-S5-10: Rumble and Rift use exactly the handoff palette including ink and eye white | `expected Set{} to deeply equal Set{ '#724D80', '#D6A9E8', …(5) }` |
| AC-S5-10: fills clear all physics swatches and 101 samples per ramp by ΔE2000 18 | `expected [] to include '#724D80'` |

## Revised S3 logic

Vitest messages retain the runner’s abbreviations. Identical messages share a row.

| Failing check | Assertion message |
|---|---|
| AC-S3-06: diagnosis names the disaster that caused the break | `expected 'Wood member M7 failed in buckling at …' to contain 'during the monster\'s visit'` |
| AC-S3-05: a thump replaces the planned quake for 5.5 seconds | `expected { kind: 'quake', …(2) } to deeply equal { kind: 'monster', …(2) }` |
| AC-S3-08: only a visit adds monster replay data | `expected { offset: { …(2) }, …(2) } to match object { monster: { aim: 7, look: 'rumble' } }` |
| AC-S3-02: Monster needs aim and Earthquake forbids it | `expected { ok: false, …(1) } to deeply equal { Object (ok, plan) }` |

## Revised S4 logic

Vitest messages retain the runner’s abbreviations. Identical messages share a row.

| Failing check | Assertion message |
|---|---|
| AC-S4-03: both calls share the guard and a visit blocks restarts | `expected undefined to be true // Object.is equality` |
| AC-S4-04: Extreme monster rewards a survivor without traffic | `expected DisasterRun{ design: { …(4) }, …(21) } to have property "choose"` |
