# Sandbox handoff

**26 December 2026 · S6 BUILD · `codex/s6-build` · stopped at the size gate, not ready to merge**

The approved [S6 criteria](../acceptance/S6-landing.md) and tests are unchanged. The build started from the latest main, with S4 and the toolbar merged. No PR. S6 remains planned, in CI group g with S4: AC-S6-07 has not passed, so no IDs have been added to the built list.

| Revision | SHA |
|---|---|
| Starting origin/main | `42b57b534c3b052db84ee9f09a2e914785b4db25` |
| Approved earlier-test patch applied alone, folder deleted | `440a5143b4fadece9201806cfb578d712c8143d4` |
| Implementation, tested and measured | `af6a11918c5e649845600473bebf7e415449624c` |

The normal Git push was refused (no shell GitHub write credentials). The GitHub connector recreated the two commits with identical Git trees, verified against the local commits, so the remote commit SHAs differ:

| Published revision | SHA |
|---|---|
| Earlier-test patch | `484b79c2d961ed5628c26c3b704b1618a0fdb75b` |
| Implementation (tree `f0217b83fe5d676690106a6aa8da9244ae9d0ec5`, identical to the measured commit) | `334a68e5ed5dfba335028ba7a263a7346f8b0d73` |

This report is the next commit after the published implementation. Its published SHA is given in the session handoff.

## Size — stop

`sh tests/acceptance/s06/compare-size.sh`, using Node v24.24.0 and npm ci for both commits:

| | Bytes |
|---|---:|
| Base | 507,408 |
| Head | 512,426 |
| Growth | **5,018** |
| S6 limit | 3,000 |
| Over S6 limit | **2,018** |
| Overall limit | 531,000 |

The script exits 1. No feature was cut and no size tightening was attempted after measurement. The overall size cap passes, but S6's own cap fails. Await the user's decision before continuing.

## Checks

| Command | Run | Passed | Failed | Skipped |
|---|---:|---:|---:|---:|
| `npm run acceptance:logic -- tests/acceptance/s06/` | 26 | 26 | 0 | 0 |
| `npx playwright test tests/acceptance/s06/speed.spec.ts --project acceptance` (early performance check) | 2 | 2 | 0 | 0 |
| `npx playwright test tests/acceptance/s06/ --project acceptance` (before height fix) | 117 | 116 | 1 | 0 |
| `npx playwright test tests/acceptance/s06/carry-on.spec.ts tests/acceptance/s06/access.spec.ts --project acceptance` (after height fix) | 42 | 42 | 0 | 0 |
| `sh tests/acceptance/s06/compare-size.sh` | 1 | 0 | 1 | 0 |
| `npm run lint` (before height fix) | 1 | 1 | 0 | 0 |
| `npm run typecheck` | 1 | 0 | 1 | 0 |
| `node --import tsx tools/typecheck.ts` (same typecheck script, before height fix) | 1 | 1 | 0 | 0 |
| `npm test -- --run tests/integration/sandbox/remixes.test.ts` (before height fix) | 1 | 1 | 0 | 0 |
| `CI=true npm run -s test:acceptance -- --only S1,S2` | 0 | 0 | 0 | Not run |
| S4 CI-mode re-test | 0 | 0 | 0 | Not run |
| S3 (separate) | 0 | 0 | 0 | Not run |
| M20,M21,M22 CI-mode re-test | 0 | 0 | 0 | Not run |
| `npm test` (full unit and integration) | 0 | 0 | 0 | Not run |
| `npm run trace` | 0 | 0 | 0 | Not run |
| `npm run lessons` | 0 | 0 | 0 | Not run |
| AC-S6-08 Manual | 0 | 0 | 0 | Not run |

The original browser run's only failure was AC-S6-04: the top bar changed height by 7.59375 CSS px when Carry on appeared. The fix sets a 66 px minimum height; the failing test and all 41 other Carry on/access tests passed after it. The entire browser suite was not re-run after that CSS change. The early 100-save tests and the full browser run's speed tests passed their prescribed 1.5 s, 60 ms median and 150 ms median thresholds, but individual measured times were not captured. The AC-S6-07 browser check for the overall cap passed; the separate growth script did not.

The npm typecheck wrapper's failure was environmental: `Error: listen EPERM: operation not permitted /tmp/tsx-1000/20.pipe`. Running the underlying script through Node's tsx import passed (with the normal gating exclusions). Further checks were stopped at the size gate.

## Implementation and points for Claude

- Two doors, static drawn bridge schematics (one damaged), the list and starter, Carry on in either mode across reload, and focus on return. Row drawing is separate, one queued picture per frame and no new storage reads for the pictures. A callback on SandboxStore.load exposes decoded designs to the landing; entries keep their existing shape. Picture cache keys include the design, not the save name. Carry on copies its row's drawing.
- Carry on uses only the sandbox key, checks the 500,000-character storage cap and removes the key when the named save is deleted. It records Destroy it even while its Edit is in Build. The approved zero-writes browser check passed.
- Protected shared files untouched: game.ts, app.ts, level-pictures.ts, toolbar.ts, design-renderer.ts and styles.css. Expected change only to testing/test-hook.ts for getSandboxPictures. No campaign code, campaign assets or level content changed.
- The existing build-owned integration test gets a canvas/animation frame fake and a progress stub. No approved tests altered beyond the first commit's exact patch.
- The door illustrations are schematic, not the full-detail mock-up artwork. Review their visual clarity, and check on real iPad/Safari/VoiceOver during AC-S6-08 after the size issue is resolved.
- The overall size cap has room; the per-slice size limit is the blocker. Decide whether to revise the cap or authorise a further implementation pass. No merge, no milestone status change and no PR before that decision.
