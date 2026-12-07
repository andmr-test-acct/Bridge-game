# M13b test timing: addendum for the test-speed chat

Written by the M13b build chat, 2026-12-07, after the build, the user's sign-off, the PR going ready and CI's first run on it (which failed; see section 8). It adds to `docs/test-timing-m13b.md` (branch `claude/bridge-m13b-build`, commit `6ff07f7`), which I haven't edited since, so the two documents are meant to be read together. Where this addendum and that report disagree, this addendum is newer.

The aim is to help you make testing efficient overall, so this is organised by cause of lost time, not by bug. Hypotheses are labelled as such. Nothing here has been tried.

All times are UTC on 2026-12-07 unless stated. M13b took from 04:27 (branch created) to at least 10:13 (not yet merged when this was written): about 5 h 46 min elapsed so far.

## 1. Ledger of every test run during M13b

Start and end are the log file's creation and last-write times, so each is accurate to a few seconds. Durations are wall clock.

| # | Run | Start | End | Min | What it covered | How it ended | Value |
|---|---|---|---|---|---|---|---|
| 1 | `acc1` full acceptance | 04:41:53 | 05:01:28 | 19.6 | M2 to M9 (it had reached M9) | I killed it (exit 143) | Stale: started before the latest fixes. Gave 3 early failures, then superseded |
| 2 | `acc2` full acceptance | 05:02:38 | 05:32:03 | 29.4 | M2 to M13 | Completed, exit 1 | Useful. 7 failures. First failure seen about 27.5 min in (see 2.1) |
| 3 | `all` full `test:all` | 05:35:39 | 05:50:39 | 15.0 | Lint, typecheck, coverage, trace, M2 to M8 (partial) | **Died** mid-M8, no exit line | Lost. Not noticed for 58 min |
| 4 | `all2` full `test:all` | 06:48:22 | 07:06:45 | 18.4 | Same, reached M9 | I killed it | Stale and contaminated: I rebuilt `dist-test` while it ran |
| 5 | `all3` full `test:all` | 07:10:00 | 07:24:22 | 14.4 | Same, M2 to M8 (partial) | **Died** mid-M8, no exit line | Half useful: it gave a valid M2 to M7 pass. Not noticed for 41 min |
| 6 | `rest` acceptance M8 to M13 | 08:05:47 | 08:25:50 | 20.0 | M8 to M13 | Completed, exit 1 (expected failures) | Useful |
| 7 | `e2e` | 08:25:50 | 08:30:12 | 4.4 | All 13 e2e tests | Exit 1, 4 failures | Useful: found failures no earlier run had covered |
| 8 | `e2e2` | 08:54:07 | 08:58:07 | 4.0 | All 14 e2e tests | Exit 0 | Final pass |
| 9 | `sub` trace and M10, M12, M13 | 08:59:24 | 09:03:16 | 3.9 | Subset re-run | Exit 0 | Final pass |
| 10 | CI run 1 on PR #15 (5 jobs) | 09:16:11 | 09:31:00 | 14.8 wall (47.4 job-min) | Everything | 2 of 5 jobs red | Useful: the only run on the CI font. See section 8 |
| 11 | `dj` full acceptance, **local, CI-like font** | 09:39:40 | 10:09:33 | 29.9 | M2 to M13 | 1 failure (AC-M9-17) | Useful: reproduced CI's failures and showed what was left |
| 12 | `dj-e2e`, same font | 10:09:33 | 10:13:31 | 4.0 | All 14 e2e tests | Pass (exit 0) | Useful |
| 13 | `pin` subset under the pinned font (acceptance m04, m07/touch, m08, m09, m12 and the whole m13 folder, then e2e) | 10:19 | 10:35 (died) | about 16 | 195 tests reached | **Died** in a restart. 182 passed; the failures were later-slice M13 specs that I should have run through the gate | Partly useful |
| 14 | Gated M13 (built criteria) and 3 e2e specs, pinned font | 10:43 | 10:45 | 2.6 | 41 logic, 29 browser, 4 e2e | All pass | Final local check |
| 15 | CI run 2 on PR #15 (head `eecde16`, pinned font) | 10:46:40 | 11:00:33 | 13.9 wall | 5 jobs | **All green** | Final |
| – | About 12 targeted Playwright runs (`--grep` or one spec) | scattered | | about 12 in all | 1 to 28 tests each, 0.1 to 3.0 min | Mixed | Mostly useful, and cheap |

Totals:
- Local test compute in the larger runs: **129 min** for runs 1 to 9, plus about 34 min for runs 11 and 12 (163 min), and about 17 min of targeted runs. CI used a further 47 job-minutes. Of 346 min elapsed, about 180 min (52%) had local tests running.
- Runs that were killed, died or went stale: runs 1, 3, 4 and 5, which is **67.4 min of the 129** (52%), though run 5's M2 to M7 half (about 10.5 min) was reused.
- Before CI, the runs that gave a valid answer were 6, 8 and 9 (27.9 min) plus run 5's M2 to M7 half (10.5 min), so about 38 min. A single clean full run costs about 37 min. All of that was wasted as a prediction of CI: run 10 failed on things none of these showed (section 8).
- Dead time: after runs 3 and 5 died, nothing ran for 58 and 41 min. About **100 min** of the 297 had no test running and no one working on the answer.

## 2. Where time was lost, by cause

### 2.1 Failures were found late, in a fixed order

`tools/run-acceptance.ts` runs milestones in numeric order (M2, M3, …, M13), and each milestone's logic tests run before its browser tests. M2 to M11 took **27.5 min** before M12 started. The failures I was fixing were nearly all in M12 and M13 (layout and framing tests) or in tests that depend on panel positions (M6, M7, M8, M9). In `acc2` (a 29.4 min run) the first failure I could act on in M12 arrived at about minute 27.5. In `acc1`, going by the per-milestone times in section 3, the M6 failure would have shown at about minute 3 to 5, the M7 ones at about 5 to 10, and AC-M8-22 at about 11 to 12 (my estimates, not timestamps), in a run I then had to stop.

Observation: the tests most likely to fail after a change are the ones near the code that changed, and the order ignores that. A run that targets "tests in the areas this change could affect, then everything else" would give the same failures within about 5 min. I can't say how to define "affected" for CSS and layout changes, since they cross milestones.

### 2.2 One cross-cutting change breaks tests spread over many milestones

The layout rewrite broke tests in M6, M7, M8, M9, M12 and M13 because they assert positions, sizes and overlaps of panels. The failures, with the run that found each:

| Test | Found in | Cause |
|---|---|---|
| AC-M6-13 (every way out of the panel) | `acc1` | Taps at the screen's bottom-left hit the new left rail |
| AC-M7-13 ×6 (iPad landscape and portrait controls, scrubber, two-finger pan, touch-only replay) | `acc1` | The replay controls no longer fitted the bottom band |
| AC-M8-22 | `acc1` | Same tap-outside cause as AC-M6-13 |
| AC-M12-13 landscape and portrait | `acc2` | Toolbar box overlapped the cost display (my floated layout) |
| AC-M13-21 | `acc2` | Triple-click selected the result title's neighbouring span |
| AC-M8-20 portrait | `all2` (new, after a fix) | My fix for AC-M12-13 made the toolbar taller in portrait |
| AC-M9-13 (Explain slot) | `all2` | Probably the mid-run rebuild; it passed on the next run, but I did not confirm the cause |

The pattern: one fix could break a different milestone's test, and each such loop needed a full run to discover it (run 2, run 4 and run 6 each found a new one). Most of these are measurable by one small DOM-geometry check per screen state.

### 2.3 Tests and support code that disagreed with the new design, found only in full runs

These needed the planning chat's agreement, and each cost at least one round trip and a re-run:

| Item | How found | Class |
|---|---|---|
| AC-M13-01 band test never passed a viewport size to `failFixture`, so the page reset to 1024 × 700 | `acc2` | Test fault, undetectable until the feature existed |
| AC-M13-03 toolbar test needs a label from a later slice | `acc2` | Cross-slice dependency in the test plan |
| WF-03, WF-06, WF-10 e2e tests read the whole `result-title` | e2e run 7 | An update list (`tests/m13-updates/`) that missed three files. A grep for `result-title` across `tests/` would have found them |
| WF-05 single-file and WF-10 failed for a second reason: `initialView` in `tests/support/ui-only.ts` predicts the camera and was stale | e2e run 7 | Shared support code that duplicates app logic (the framing rule) |
| AC-M12-13 portrait and AC-M8-20 portrait contradict each other | Run 4 | Two approved tests in conflict; the top-bar height cap makes both impossible |

Observation: one of the five (the two e2e tests that failed on the camera) is caused by a test helper copying app logic (camera framing). The new `ui-only-view.spec.ts` check turns that into a 0.5 s guard. The same idea could apply to other copies of app logic in `tests/support/`; I did not search for others.

### 2.4 Runs lost to infrastructure, with no signal

- **Two runs died with no error** (runs 3 and 5), both in M8's `assisted.spec.ts`, 15.0 and 14.4 min after start. There was no `EXIT` line and no error text. The process was simply gone. The environment's kernel string had changed between my checks, which suggests a container restart. I couldn't confirm it (no `dmesg`). `setsid nohup` detaching did not prevent the second death. The same spec passed in the later run.
- **I did not notice either death for 58 and 41 min**, because I judged "still running" from an unchanged log, and a monitor that watches the log for text cannot report the absence of a process.
- **Contamination:** `dist-test` is a single shared output directory, and `tests/support/global-setup.ts` rebuilds it at the start of every Playwright invocation. I also rebuilt it by hand while run 4 was going. Any rebuild during a run changes what later tests in that run exercise. Run 4's results can't be trusted for that reason.
- **No timestamps in the logs.** The list reporter prints test durations but not wall-clock times, and `run-acceptance.ts` doesn't print a start or end for a milestone or for a stage. I had to rebuild the timeline from file creation and modification times. Lint, typecheck and trace times are not printed at all, so I measured them separately (5.9 s, 6.2 s, 0.2 s).

**Confirmed for a third run, so the likely cause is a container restart.** A later run (`pin`, a subset of 195 tests under the pinned font) stopped writing at 10:35:29 with no exit line. At 10:42:03 `uptime` said the machine had been up **3 minutes** and no test process existed. Everything started in the container dies on a restart, even a process started with `setsid nohup`. Restarts happened at about 05:50, 07:24 and 10:36, roughly every 1.5 to 3 hours. Files on disk survive. A run longer than about 90 minutes, or one that has to survive a restart, can't be relied on here. A runner that records which stages finished could resume instead of starting again.

## 3. How the time inside a run is spread

Data: 311 passing acceptance browser tests from the final valid runs (M2 to M7 from `all3`, M8 to M13 from `rest`). Their times add up to 1,519 s; Playwright reports 1,601 s for the same runs (the 82 s difference is the failing tests, about 11 of them, plus gaps).

| Measure | Value |
|---|---|
| Median browser test | 0.93 s |
| Mean browser test | 4.9 s |
| Tests under 1 s | 162 tests, 86 s total (6% of time) |
| 1 to 5 s | 39 tests, 104 s (7%) |
| 5 to 15 s | 85 tests, 715 s (47%) |
| 15 s and over | 25 tests, 614 s (40%) |
| Slowest 1 test | 114 s (8%): AC-M11-10 |
| Slowest 10 tests | 368 s (24%) |
| Slowest 30 tests | 683 s (45%) |
| Slowest 60 tests | 975 s (64%) |

110 tests (35% of the count) take 87% of the browser time. Per milestone, share of browser time: M7 22%, M8 21%, M9 25%, M6 9%, M13 9%, M11 7%, M12 2%, M5 3%, M2 to M4 1% each, M10 0%.

Slowest spec files, by total browser time:

| File | Time | Tests |
|---|---|---|
| `m09/see-it.spec.ts` | 143 s | 17 |
| `m09/explain.spec.ts` | 140 s | 12 |
| `m07/opening.spec.ts` | 125 s | 12 |
| `m08/assisted.spec.ts` | 120 s | 8 |
| `m11/campaign.spec.ts` | 114 s | 1 |
| `m08/around-test.spec.ts` | 110 s | 6 |
| `m07/controls.spec.ts` | 91 s | 10 |
| `m07/frames.spec.ts` | 84 s | 9 |
| `m06/result.spec.ts` | 68 s | 6 |
| `m13/layout.spec.ts` | 64 s | 24 |

**Hypothesis (not verified):** many tests in the 15 s group take almost the same time. AC-M8-08 runs five times at 15.4 to 15.8 s, AC-M8-22 at 15.4 s twice, AC-M8-23 at 15.4 s, AC-M7-06 at 15.4 s. `runTest` in `tests/support/loop.ts` clicks Test and then waits up to 30 s for the result panel, which suggests each one waits for a real-time simulated crossing. Across the specs, `runTest`, `passWithReference` or `failFixture` appear **133 times in 29 spec files**. If a crossing takes about 15 s of real time at normal speed, a faster way to reach the result (the test hook already carries a `speed` value) could cut a large share of the 715 s and 614 s groups. I haven't checked whether the hook can set it, or whether the tests depend on real-time playback.

## 4. Fixed costs and structure

| Item | Value | Notes |
|---|---|---|
| Machine | 4 CPUs, 16 GB, Node 22.23.5, Playwright 1.63.0 | |
| Playwright workers | **1** (`workers: 1`) | On 4 CPUs. The suite doesn't parallelise at all. CI splits acceptance into three jobs (see section 5) |
| Trace | Already `off` in `playwright.config.ts` | So tracing is not a cost |
| Global setup per Playwright call | 3 builds of about 1 s each (`build`, `build:test`, `build:single`) | Runs once per invocation. The runner makes one invocation per milestone folder (up to 12) and e2e makes one |
| Cost of a run with one 0.3 s test | 4.7 s wall | So about 4.4 s of fixed cost per invocation |
| Static server | Starts once per spec file, in `beforeAll` (`useTestBuild`) | 49 spec files in the browser suites |
| Per-test cost | A new page per test; browser launch once per worker | |
| Vitest, one small file, whole command | 0.9 s wall | |
| `npm run build` / `build:test` / `build:single` | 0.9 s / 1.0 s / 1.0 s | Measured once |
| Lint / typecheck / trace | 5.9 s / 6.2 s / 0.2 s | Measured once |
| Coverage run (74 files, 588 tests) | 48 s | Of which `restricted.test.ts` 46.6 s and `optimiser.test.ts` 26.9 s (they overlap, because Vitest runs files in parallel) |

Repeated work within a full `test:all`:
- **AC-M2-10** runs `npm run test`, `lint` and `typecheck` again inside acceptance (19.8 s, 5.5 s, 5.3 s). The unit tests already run in `test:coverage`.
- **All three builds** are repeated 13 times, roughly 40 to 60 s in all. `BRIDGE_SKIP_BUILD=1` exists but isn't used by the runner.
- **M10's logic tests** take 115 s (the optimiser). That is the biggest logic cost, and it has no browser tests.
- **The e2e suite** runs the full campaign twice: AC-M11-10 (114 s, acceptance) and WF-11 (about 114 s, e2e). Both pass every level with hint 4's solution.

The `built` gate (added in M13a) means a milestone that's in progress runs only its built criteria, selected by test title. It worked as intended for M13: the gate selected 41 logic and 29 browser tests there.

## 5. CI for PR #15, first run

See section 8, which replaces this one with the final numbers.

## 6. What I did not measure

- Memory use during the two died runs (the likely cause was a container restart, but I can't rule out a memory limit).
- How much of each test's time is page load, simulation, or waiting on `expect` timeouts. The list reporter gives one number per test.
- Whether any two tests depend on each other's state. I assumed none, since each gets a new page.
- CPU use per run, or whether a second worker would be faster or flaky.
- Whether the 15 s group really is real-time simulation (section 3).

## 7. Candidate levers, ranked by my guess at the payoff (all untried)

1. **Reach a result faster in tests** (section 3 hypothesis). It could cut up to about 1,000 s of 1,600 s of browser time if most of the 15 s group is real-time playback.
2. **Run changed-area tests first, and stop at the first failure.** Section 2.1 shows failures arrived 27 min in. Section 2.2 shows each fix needed a new full run.
3. **Make a run observable and unfragile:** timestamps for every stage, an exit line written even on a kill, a lock or per-run build directory so a rebuild can't change a running suite, and a check of the process (not just the log) by whatever is watching it.
4. **More than one Playwright worker.** Browser time is 1,600 s on one worker on a 4-CPU machine; I don't know how many tests share state.
5. **Remove the repeats in section 4:** the three builds per invocation, AC-M2-10 re-running the unit suite, and the campaign run twice.
6. **Guard test-support code that copies app logic** (as `ui-only-view.spec.ts` now does for the camera), and grep for the identifiers a change affects (for example `result-title`) before starting.

## 8. CI for PR #15: the first run failed on things local runs did not show

Head `167b0ec`, PR marked ready at 09:16. Job start and finish times come from the GitHub checks API and the job logs.

| Job | Started | Finished | Duration | Result |
|---|---|---|---|---|
| `test` | 09:16:11 | 09:21:08 | 5.0 min | success |
| `e2e` | 09:16:12 | 09:21:37 | 5.4 min | success |
| `acceptance-m10-m12` | 09:16:11 | 09:24:27 | 8.3 min | success |
| `acceptance-m02-m07` | 09:16:11 | 09:30:07 | 13.9 min | **failure** |
| `acceptance-m08-m09` | 09:16:11 | 09:31:00 | 14.8 min | **failure** |

Wall clock for the PR: 14.8 min. Job-minutes: 47.4.

**CI per-job overhead** (from the `acceptance-m02-m07` log): checkout and Node setup about 8 s, `npm ci` 40 s, `npx playwright install --with-deps chromium` 28 s: **about 78 s before the first test**, paid by each of the five jobs (about 6.5 job-min of the 47.4). The acceptance runner then needs 12.6 min in that job.

**CI is about as fast as the local machine** on browser tests. Milestone durations from the CI logs against the local ones:

| Milestone | CI | Local |
|---|---|---|
| M2 | 92 s | 48 s (logic 38 s plus browser 11 s) |
| M5 | 57 s | 54 s |
| M6 | 150 s | 145 s |
| M7 | 366 s | 363 s |
| M8 | 346 s | 339 s |
| M9 | 468 s | 403 s (CI's includes about 60 s of failing-test timeouts) |

**Job balance.** Acceptance is split by milestone into three jobs. After the setup overhead their test time is about 12.6 min, 13.5 min and 6.9 min. Splitting evenly would give about 11 min each, saving about 2.7 min of wall clock; four jobs would give about 8 min. This is a partition guess, not tried. M7, M8 and M9 hold 67% of the browser time.

**Draft behaviour.** A draft PR runs only the `test` job; the four heavy jobs report `skipped`. The `check_suite.completed` event for a draft says "no check suite is still running or failed" even though nothing heavy ran, so it must not be read as green CI.

### What failed, and why local runs did not show it

Twelve tests failed in two jobs, all on layout geometry:

| Test | Failure |
|---|---|
| AC-M7-13 ×6 (iPad landscape and portrait: controls, scrubber, two-finger pan, touch-only replay) | The result panel's Replay button ended at 816.6 px against a 768.5 px limit |
| AC-M8-20 ×2 (iPad landscape and portrait: result panel buttons) | 776.3 px against 768.5 px |
| AC-M4-24 | A hover on a free-body-diagram row timed out at 60 s |
| AC-M9-21 landscape | Explain, See it and Close sizes |
| AC-M9-17 | The compare view |

**Cause: font.** The app's CSS asks for `system-ui`. On the local machine that resolves to Inter (narrow). On the CI runner it resolves to a wider font. I reproduced CI's numbers exactly (816.5625 px, to four decimals) by pointing fontconfig at DejaVu Sans, so CI is almost certainly using it. With the wider font, text wraps more and panels run out of height.

How long it took to find: CI finished at 09:31; the exact local reproduction was at about 09:37 (6 min, once I tried a font override). Then a full local run with the CI-like font (run 11, 30 min) was needed to find what else was affected, because the CI log shows only the first failure per test.

**Five root causes across the 12 tests,** only one of which was "the panel is too tall":
1. The result panel was capped at 560 px wide, so with a wider font its text wrapped and its buttons fell below the band (AC-M7-13, AC-M8-20).
2. The layout step set band panels to `height: auto` to measure them on every refresh. That reset each panel's scroll position, so a row you had scrolled to jumped away (AC-M4-24). Rows were also replaced on every update, which detached the row under the pointer. This was a real bug that only showed when content needed scrolling, which the wider font caused.
3. A rounding error of about 5e-16 in the camera after opening and closing the compare view, because the free rectangle changed only under the wider font (AC-M9-17). The test needs exact equality.
4. AC-M9-21 failed in CI and passed after cause 1 was fixed (so it was probably the same panel width).
5. The 8 px overflow in AC-M8-20 was cause 1 again.

**Results of the local re-runs with the CI-like font** (font override `FONTCONFIG_FILE`, DejaVu Sans):

| Run | Result |
|---|---|
| `dj` acceptance, M2 to M13 (29.9 min) | All pass except AC-M9-17, which I fixed after (`2df0534`) |
| `dj-e2e` (4.0 min) | All 14 pass |

Timing is not affected by the font: M7 was 354 s against 348 s, M8 336 s against 336 s, M9 396 s against 396 s. M10's logic fell from 115 s to 75 s, because PR #14 rewrote AC-M10-16. M13's browser time was 126 s against 150 s, because fewer tests failed.

**Cost of the font mismatch in M13b:** one ready-to-draft-to-ready cycle on the PR, one failed CI round (15 min wall, 47 job-min), about 60 min of my time reproducing and re-running locally, and all of M13b's layout tuning, which was done against a font CI does not use.

### CI run 2, after the fixes and the font pin

Head `eecde16`, started 10:46:40 and finished 11:00:33 (13.9 min wall), **all five jobs green**:

| Job | Finished | Duration |
|---|---|---|
| `test` | 10:50:38 | about 4.0 min |
| `e2e` | 10:52:07 | about 5.5 min |
| `acceptance-m10-m12` | 10:54:48 | about 8.2 min |
| `acceptance-m02-m07` | 10:59:08 | about 12.5 min |
| `acceptance-m08-m09` | 11:00:33 | about 13.9 min |

Compared with run 1 the job durations are about the same (the previous 13.9 and 14.8 min for the two acceptance jobs that failed). So fixing the failures did not change the wall time, and the longest job (M8 and M9) is still the critical path. With the font pinned, local and CI now agree.

**Cost of the CI findings to M13b:** run 1 to run 2 took 1 h 30 min (09:16 to 10:46), of which CI itself was about 15 min and the rest was diagnosis, a 30-minute local re-run with the matching font, fixes, and a restart that killed a verification run.

## 9. Structural findings for the test-speed chat (new in this addendum)

- **Local and CI do not render the same page.** Any test that measures geometry (all of M7, M8, M9, M12, M13's layout specs) can pass locally and fail in CI, or the reverse. The planning chat has agreed to pin the browser font (DejaVu Sans) through a font-config file referenced from `playwright.config.ts`, in PR #15. Check that CI does use DejaVu Sans, and look for other environment differences (Chromium version, screen scale, system time zone).
- **A failed CI job shows only part of the picture.** To find all its failures I needed a 30-minute local run. A CI job that kept going and printed every failure, with the list of failing test IDs in the job summary, would shorten this.
- **No per-test timestamps, no per-stage timings in local logs; CI logs have timestamps.** I could time CI's phases from the log and could not time local runs the same way.
- **A test that passes depends on exact equality of floating-point camera values (AC-M9-17).** It fails or passes depending on whether a panel changes the free rectangle. Consider a tolerance, or keep the exact-restore logic in the app (I added it).
- **The runner's order and the gate are unchanged,** so none of this would have been found sooner by a different order. A font-parity run is a different kind of check.

## 10. Updated candidate levers (replaces the list in section 7)

1. Pin the font in the test environment, and confirm local and CI match (section 9). Done in PR #15.
2. Reach a result faster in tests (section 3 hypothesis).
3. Run changed-area tests first and stop at the first failure; make a CI job report every failing test ID.
4. Make a run observable and unfragile: timestamps for every stage, an exit line on any kill, a lock or per-run build directory, and a process check by whatever is watching.
5. Rebalance the three acceptance jobs; consider four.
6. More than one Playwright worker.
7. Remove the repeats in section 4.
8. Guard test-support code that copies app logic, and grep for affected identifiers before a slice starts.
