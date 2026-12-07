# Test timing during M13b

Recorded by the build chat while building M13b (Layout, AC-M13-01 to 05). Nothing about how the tests were run was changed for this report. Times are UTC. M13b started at 04:27 and the last full run ended at 08:30. All numbers come from logs I kept, except where marked "measured once".

## 1. Machine

| Item | Value |
|---|---|
| CPUs (`nproc`) | 4 |
| Memory | 16 GB (about 15.5 GB free when idle) |
| Node | v22.23.5 |
| Playwright | 1.63.0 |
| Playwright workers | 1 (`workers: 1` in `playwright.config.ts`), so browser tests run one at a time on 4 CPUs |
| Playwright timeouts | 60 s per test, 10 s per `expect` (20 s and 2 s in FAST mode) |

## 2. Timeline of M13b

| Start | End | What | Trigger | Outcome |
|---|---|---|---|---|
| 04:27 | 04:28 | Merge check, PR #13 merge, BUILD-SESSION update, branch created | User's go-ahead | Merged at 20:27 the day before; the branch commit is 04:27 |
| 04:28 | 04:42 | First build pass: layout module, framing, top bar, left rail, result panel | Start of M13b | WIP commit and push at 04:42 |
| 04:42 | 05:01 | Fixes, then `npm run test:acceptance` (`acc1.log`) | Fixes done | **Stale**: started before the latest fixes. I killed it at 05:01 (exit 143) |
| 05:02 | 05:32 | `npm run test:acceptance` (`acc2.log`) | Commit 05:02 | Finished, exit 1: 7 failures (2 × AC-M12-13, 4 × AC-M13 layout, 1 × AC-M13-21) |
| 05:2x | 05:35 | Targeted browser runs and two small fixes (M12 layout, M13 layout and cards, M6) | Failures from 05:32 | 05:31 and 05:34 commits; targeted runs took about 1.8 min, 2.9 min and 3.0 min |
| 05:35 | 05:50 | `npm run test:all` (`all.log`) | Fixes done | **Died** in M8 (see section 6) |
| 05:50 | 06:48 | Nothing running | I did not notice the death | About an hour lost |
| 06:48 | about 07:06 | `npm run test:all` (`all2.log`) | Restart | **Stale**: I killed it myself (a code fix for AC-M8-20 and a rebuild of `dist-test` meant its results were mixed) |
| 06:55 | 07:09 | Investigated AC-M8-20 and AC-M12-13 portrait; fixed; targeted run (28 tests, 3.0 min) | New failures in all2 | Commit 07:09 |
| 07:10:01 | 07:24:22 | `npm run test:all` (`all3.log`) | Commit 07:09 | **Died** in M8 again. Lint, typecheck, coverage, trace and M2 to M7 passed first |
| 07:24 | 08:05 | Nothing running | I did not notice the death | About 40 minutes lost |
| 08:05:47 | 08:25:50 | `run-acceptance --only M8,M9,M10,M11,M12,M13` (`rest.log`) | Restart of what remained | Finished, exit 1 (expected failures, section 3) |
| 08:25:50 | 08:30:12 | `npm run test:e2e` (`e2e.log`) | Chained after the line above | Finished, exit 1: 4 failures |
| 08:30 | 08:35 | Build and quick-stage timing (section 5) | This report | Measured once |

The "final full run" in section 3 is `all3.log` (lint to M7) joined with `rest.log` and `e2e.log` (M8 to the end). That is the same commit, `694d37c`, but it is two runs, because the full run died.

Of the roughly 4 hours, about 100 minutes were dead time after two runs died, and about 50 more were spent on runs that went stale and were discarded.

## 3. The final full run

Stages (same commit throughout):

| Stage | Time | Source |
|---|---|---|
| Lint | 5.9 s | measured once (not printed in the log) |
| Typecheck | 6.2 s | measured once |
| Coverage (unit and integration, 74 files, 588 tests) | 48.1 s | `all3.log` |
| Trace | 0.2 s | measured once |
| Acceptance M2 to M7 | about 10.5 min (logic 58 s, browser 574 s, plus per-milestone setup) | `all3.log` |
| Acceptance M8 to M13 | 20.0 min (08:05:47 to 08:25:50) | `rest.log` |
| End-to-end (13 tests) | 4.4 min (08:25:50 to 08:30:12) | `e2e.log` |
| **Total, lint to e2e** | **about 37 min** of test time | |

Results: acceptance M2 to M11 passed. M12 failed on AC-M12-13 in portrait only. M13 (in progress) failed on the four layout tests described in the hand-over. Four e2e tests failed (WF-03, WF-05 single file, WF-06, WF-10); see section 7.

Acceptance, per milestone, logic (Vitest) and browser (Playwright):

| Milestone | Logic files | Logic tests | Logic time | Browser tests passed | Browser time |
|---|---|---|---|---|---|
| M2 | 4 | 25 | 37.8 s | 12 | 11 s |
| M3 | 4 | 24 | 0.3 s | 21 | 10 s |
| M4 | 5 | 39 | 2.6 s | 17 | 8 s |
| M5 | 8 | 47 | 1.9 s | 17 | 52 s |
| M6 | 3 | 35 | 1.1 s | 18 | 144 s |
| M7 | 2 | 28 | 14.5 s | 37 | 348 s |
| M8 | 8 | 115 | 2.8 s | 67 | 336 s |
| M9 | 4 | 94 | 6.5 s | 72 | 396 s |
| M10 | 7 | 76 | 115.0 s | 0 | 0 s |
| M11 | 4 | 77 | 41.0 s | 2 | 120 s |
| M12 | 1 | 6 | 0.4 s | 19 | 25 s |
| M13 | 1 | 41 | 3.1 s | 29 | 150 s |

Notes: M10 has no browser tests, and its logic time of 115 s is the optimiser's runs. M11 has two browser tests, and one of them is 114 s. "Browser time" is the total Playwright prints for the run, and it includes the time of failed tests.

## 4. Per-test durations

30 slowest browser tests that passed (acceptance runs M2 to M13, 311 tests; the e2e tests are not in this list):

| # | Time | Milestone | Criterion | Spec |
|---|---|---|---|---|
| 1 | 114.0 s | M11 | AC-M11-10 | campaign.spec.ts |
| 2 | 39.5 s | M7 | AC-M7-07 | opening.spec.ts |
| 3 | 39.1 s | M8 | AC-M8-22 | around-test.spec.ts |
| 4 | 31.8 s | M8 | AC-M8-16 | assisted.spec.ts |
| 5 | 30.3 s | M6 | AC-M6-13 | result.spec.ts |
| 6 | 24.4 s | M9 | AC-M9-13 | explain.spec.ts |
| 7 | 23.2 s | M8 | AC-M8-22 | around-test.spec.ts |
| 8 | 22.5 s | M9 | AC-M9-14 | see-it.spec.ts |
| 9 | 21.6 s | M9 | AC-M9-24 | pier-select.spec.ts |
| 10 | 21.2 s | M9 | AC-M9-14 | see-it.spec.ts |
| 11 | 19.5 s | M9 | AC-M9-13 | explain.spec.ts |
| 12 | 18.4 s | M7 | AC-M7-05 | controls.spec.ts |
| 13 | 17.8 s | M9 | AC-M9-13 | explain.spec.ts |
| 14 | 17.3 s | M8 | AC-M8-16 | assisted.spec.ts |
| 15 | 17.2 s | M13 | AC-M13-04 | results.spec.ts |
| 16 | 16.2 s | M7 | AC-M7-07 | opening.spec.ts |
| 17 | 15.8 s | M8 | AC-M8-08 | assisted.spec.ts |
| 18 | 15.7 s | M6 | AC-M6-06 | flow.spec.ts |
| 19 | 15.6 s | M8 | AC-M8-08 | assisted.spec.ts |
| 20 | 15.6 s | M8 | AC-M8-13 | guide.spec.ts |
| 21 | 15.5 s | M8 | AC-M8-08 | assisted.spec.ts |
| 22 | 15.5 s | M8 | AC-M8-08 | assisted.spec.ts |
| 23 | 15.4 s | M7 | AC-M7-06 | frames.spec.ts |
| 24 | 15.4 s | M8 | AC-M8-22 | around-test.spec.ts |
| 25 | 15.4 s | M8 | AC-M8-23 | around-test.spec.ts |
| 26 | 14.3 s | M7 | AC-M7-12 | frames.spec.ts |
| 27 | 14.2 s | M9 | AC-M9-13 | explain.spec.ts |
| 28 | 13.9 s | M13 | AC-M13-01 | layout.spec.ts |
| 29 | 13.8 s | M7 | AC-M7-10 | frames.spec.ts |
| 30 | 13.1 s | M13 | AC-M13-01 | layout.spec.ts |
Most of the slowest tests are the "every way back to Build" ones (AC-M7-07, AC-M8-22, AC-M6-13, AC-M9-13). Each visits many routes in one test. AC-M8-08 appears five times because it runs once per star case. Other repeats are the same criterion split into several tests.

15 slowest logic tests. Vitest prints a time per test only for the slow ones, so this list comes from those lines plus the file totals in the coverage run:

| # | Time | Where | Test |
|---|---|---|---|
| 1 | 50.0 s | M10 | AC-M10-16: with --pier without, River crossing’s result buys no pier |
| 2 | 43.4 s | unit and integration (coverage run) | a run is the optimiser with those options: the pier fixed as not bought is respected |
| 3 | 19.8 s | M2 | AC-M2-10: npm run test exits 0 |
| 4 | 14.7 s | M10 | AC-M10-13: --json gives the same results as JSON |
| 5 | 14.6 s | M11 | AC-M11-18: validate-levels on the ten levels takes under 60 s, and each level under 1 |
| 6 | 13.9 s | M10 | AC-M10-13: on the bundled levels: one block per level, one line per check, and the su |
| 7 | 9.4 s | M10 | AC-M10-09: fx-easy, --steps 300: a checked design at least 10% cheaper than its refer |
| 8 | 7.9 s | unit and integration (coverage run) | finds a cheaper checked design than a reference with redundant members, and is reprod |
| 9 | 6.6 s | M11 | AC-M11-14: each stored design keeps to its run’s restriction, passes with the margin, |
| 10 | 5.7 s | unit and integration (coverage run) | starts from the mesh when asked, still running every step |
| 11 | 5.5 s | M2 | AC-M2-10: npm run lint exits 0 |
| 12 | 5.4 s | unit and integration (coverage run) | a level whose reference cannot fit the restrictions falls back to the mesh |
| 13 | 5.3 s | M2 | AC-M2-10: npm run typecheck exits 0 |
| 14 | 3.6 s | M7 | AC-M7-14: last-crossing: seeking to the last frame takes under 0.5 s, and the median  |
| 15 | 3.6 s | unit and integration (coverage run) | the starter levels pass, and River crossing reports with and without its pier |
The slowest unit file is `tests/unit/validation/restricted.test.ts` at 46.6 s, then `optimiser.test.ts` at 26.9 s and `validate.test.ts` at 8.9 s. AC-M2-10 runs `npm run test`, `lint` and `typecheck` again inside the acceptance suite (19.8 s, 5.5 s, 5.3 s), so the unit tests run twice in a full run.

Browser time against wall clock: the 311 passing acceptance browser tests add up to 1,519 s. Playwright's own totals for the same runs add up to 1,601 s. The 82 s (5%) gap is the failing tests (about 11 of them, each 5 to 20 s) plus gaps between tests. With one worker there is no overlap, so the sum of test times is nearly the run time. The real overhead is per invocation (section 5), not per test.

Wall clock for M8 to M13 (`rest.log`) was 1,203 s. Logic tests took 169 s and browser tests 1,027 s. That leaves about 7 s for everything else.

## 5. Fixed costs (measured once, with nothing else running)

| Step | Time | How often |
|---|---|---|
| `npm run build` | 0.9 s | Once per Playwright invocation (see below) |
| `npm run build:test` | 1.0 s | Once per Playwright invocation |
| `npm run build:single` | 1.0 s | Once per Playwright invocation |
| Static server start | well under 1 s | Once per spec file (`useTestBuild` starts one in `beforeAll`) |
| Browser launch | about 1.4 s | Once per Playwright invocation, plus once per worker restart after a failure |
| One Playwright test, whole command (0.3 s test) | 4.7 s wall | So fixed cost per invocation is about 4.4 s |
| One Vitest file, whole command | 0.9 s wall | Per Vitest invocation |

`tests/support/global-setup.ts` runs all three builds every time Playwright starts, unless `BRIDGE_SKIP_BUILD=1`. The acceptance runner starts Playwright once per milestone folder (up to 12 times) and e2e once, so a full run pays this about 13 times: roughly 40 to 60 s in all. Builds are quick, so the fixed costs are small next to the 37 minutes of tests.

## 6. Runs that died or went stale

| Run | How started | Last lines of the log | Cause |
|---|---|---|---|
| `acc1.log` | Background Bash, `(npm run test:acceptance > log; echo EXIT) ` | `EXIT 143` | Stale. I killed it with `pkill` after changing the code |
| `all.log` (05:35) | Background Bash, `( npm run test:all … ) &` inside a background command | Ends mid-M8 with a ✓ line for AC-M8-16 (`assisted.spec.ts`, test 12). No `EXIT` line, no error text. No process when I checked at 06:48 | Unknown. The log shows no memory or timeout error. Most likely the session or container was reset |
| `all2.log` (06:48) | `setsid nohup bash -c 'npm run test:all …'` | Last write 07:06 at M9 explain, test 13 | Stale. I killed it with `pkill` and then rebuilt `dist-test` |
| `all3.log` (07:10) | Same `setsid nohup` command | Ends mid-M8 with a ✓ line for AC-M8-08 (`assisted.spec.ts`, test 9), last write 07:24:22. No `EXIT` line. No process at 08:05 | Unknown, probably the same cause as `all.log`. The environment's kernel string changed from `v1252` to `v1300` between my checks, so the container was probably restarted. I couldn't read `dmesg`, so I can't confirm. `setsid` did not help, which points away from my own shell being reaped |

Both deaths came while M8's `assisted.spec.ts` was running. The same file passed in the run that followed (`rest.log`). That could be a coincidence of timing, or a test in that file stressing the machine. I haven't checked memory use.

I only noticed each death after a gap of 40 to 60 minutes, because I judged "still running" from an unchanged log instead of checking for the process.

## 7. Flakiness

No test failed and then passed on a rerun with the code unchanged. Every failure that later passed did so after a code fix:

- AC-M6-13, AC-M7-13 (four cases) and AC-M8-22: fixed by the full-screen backdrop and click-through rail.
- AC-M12-13 (landscape): fixed by the flex top bar.
- AC-M13-21: fixed by the title layout.
- AC-M8-20 (portrait): broken by the flex change, then fixed by the narrow-screen float.

Failures that remain, none of them flaky:

- AC-M12-13 portrait: the toolbar box overlaps the cost display. It can't be fixed without breaking AC-M8-20 portrait. Waiting on the user.
- AC-M13-01 band test (laptop and iPad): the test never sets the viewport size. Waiting on the user.
- AC-M13-03 toolbar test (laptop and iPad): needs the "Sell pier ($1,500)" label from AC-M13-09 in slice c.
- E2E WF-03, WF-06, WF-10 and WF-05 (single file): these read the whole result title, which now starts with the level name. Only `wf05-reload` was in the planning chat's update list.

AC-M10-16 passed in this run (50.0 s). Earlier notes say it times out here; this time it fit inside its limit.

## 8. CI for the M13b PR

No PR for M13b exists yet, so there are no CI timings. I'll add them when you ask me to open the PR.

## 9. My view

- **Lost time came from runs that died or went stale, not from test speed.** About 100 minutes were dead time after two runs died, and most of that was me not checking whether the process was alive. A run should write its own start time, end time and exit code to its log, and I should check the process before reporting.
- **A full run is about 37 minutes, and I ran it four times.** Per-slice runs by criterion ID (`--grep`) and per-milestone `--only` would have caught the portrait and e2e failures sooner. The runner gives no way to stop at the first failing stage.
- **Worker count is 1 on a 4-CPU machine.** Most browser tests do not share state, so two or three workers could cut the 17 minutes of browser time a lot. I haven't tried it, and the "every way back to Build" tests may depend on timing.
- **Repeated work:** Playwright rebuilds all three outputs on every invocation, AC-M2-10 reruns lint, typecheck and the whole unit suite inside acceptance, and a few tests (AC-M11-10 at 114 s, AC-M7-07, AC-M8-22) take a large share of the browser time.
- **Test updates arrive late.** The `m13-updates` list missed three e2e files (`wf03`, `wf06`, `wf10`), and the AC-M13-01 and AC-M13-03 tests have faults. I only found them in full runs. A grep for `result-title` across `tests/` before starting would have found the e2e ones.
