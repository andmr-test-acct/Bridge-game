# Test speed: measurements and decisions (2026-12-07)

Written by the test-speed chat (branch `claude/test-speed`, open item 9 in `docs/PLANNING-SESSION.md`). Inputs: `docs/test-timing-m13b.md` and its addendum. All runs below are on `main` at `63c9874` (M13b merged, font pinned), in this container: 4 CPUs, 16 GB, Node 22.23.5, Playwright 1.63.0, UTC. Nothing in `src/` or in the committed tests was changed to take them: the experiments ran on scratch git worktrees.

## 1. What was measured

| Measurement | Result |
|---|---|
| One Playwright call, one 0.3 s test, with the three builds | 4.9 s |
| The same with `BRIDGE_SKIP_BUILD=1` | 1.4 s (so each call's builds cost about 3.5 s) |
| M9 browser (72 tests), 1 worker, two runs | 390 s, 391 s, 72/72 passed both times |
| M9, 2 workers, two runs | 203 s, 202 s, 72/72 both (1.9× faster) |
| M9, 3 workers, two runs | 178 s, 178 s, 72/72 both (2.2×; M9 has only 7 spec files, and a file runs on one worker) |
| Memory and load during the sweep | at least 14.5 GB free; load at most 3.1 |
| `m08/around-test.spec.ts` (6 tests), real clock | 114 s, 6/6 |
| The same, fake clock | 56 s, 6/6 (AC-M8-22 "every way back": 39 s → 14 s) |
| M7, M8, M9 browser, fake clock, 1 worker | 166 s, 178 s, 186 s, all passed (37, 67, 72 tests) |
| The same with the real clock (build chat's local figures, and the 390 s above) | about 363 s, 339 s, 390 s |
| **Full acceptance, fake clock, 3 workers, one build** | **616 s (10.3 min)**, against about 31 min today |
| E2E, fake clock, 3 workers | 71 s, 14/14, against 4.4 min today (other checks ran at the same time) |
| AC-M11-10 and WF-11 with the fake clock | about 42 s each (114 s each today) |

**Fake clock** (what was tried): `useTestBuild` installs Playwright's clock (`page.clock.install()`) before each test. Time then flows normally, so nothing else changes. `runTest` alone, after clicking Test, runs the clock forward in 0.5 s steps (`page.clock.runFor(500)`) until the result panel shows. The game still advances by the time between animation frames (`src/app.ts` loop, capped at 0.25 s a frame) and simulates fixed 1/60 s steps, so the run, its result and its replay are the same; they arrive sooner. Seven lines in `tests/support/game.ts` and `tests/support/loop.ts`; no test file and no `src/` change.

**Environment parity:** with the pin, `system-ui` resolves to DejaVu Sans here (Inter without it). Local and CI use the same Playwright, so the same Chromium build; both are UTC, device scale 1, en-US. CI run 2 on PR #15 was green.

**CI run 2 (PR #15, `eecde16`):** `test` 4.0 min, `e2e` 5.5, `acceptance-m10-m12` 8.1, `acceptance-m02-m07` 12.5, `acceptance-m08-m09` 13.9 (the critical path). Each job spends about 78 s on setup.

## 2. Problems found on the way (on `main` today)

1. **AC-M13-21 is flaky.** Repeated 10 times (20 tests): **4 failed with 1 worker, 15 failed with 3 workers**, with the real clock on an unchanged `main`. A triple-click selects nothing (`result-thresholds: selecting it gives its text`, received `""`). It passed in CI by chance, and M13 is in progress, so its failures don't block. It must be fixed before more workers are safe for M13. It's an approved test, so the fix needs the user's yes (and it may be an app bug).
2. **AC-M7-14 sits on its limit.** "Seeking to the last frame takes under 0.5 s" measured 0.531 s once in the full run and 0.510 s once in five runs on its own, with the machine otherwise idle. It's a wall-clock limit on a 4-CPU machine, so it fails now and then whatever else changes. Approved test: the user decides.
3. **TESTING.md §6 says** "tests never depend on wall-clock time… the simulation is advanced in steps by the test". The browser tests don't: they wait for real-time crossings. The fake clock would make the statement true.

## 3. Projected times

| Run | Today | With fake clock and 3 workers (measured or projected) |
|---|---|---|
| Full local `test:all` (lint to e2e) | about 37 min | about 13 min (12 s lint and types, 48 s coverage, 10.3 min acceptance, 1.2 min e2e) |
| A slice's targeted tiers (unit, the slice's IDs, two earlier milestones) | not used | about 3 to 5 min |
| CI wall time | 13.9 min | about 6 to 7 min, projected (M8 and M9 at 1 worker take 6 min of tests with the fake clock); then re-split from real timings |

## 4. Idle-restart test

A heartbeat (no tracked task) wrote the time and uptime every 30 s from 12:06:21, when this chat went idle. Its last line is 12:10:51; when the user next wrote, at 16:10, the machine had been up for 163 s. **The container's processes stop about 5 minutes after a chat goes idle; files on disk survive.** By contrast, the 25-minute worker sweep survived while the chat waited on an armed Monitor (a task the harness tracks). The three dead M13b runs were started with `nohup` or `setsid`, which the harness doesn't track. So: start long runs as tracked background tasks (Bash `run_in_background`, or keep a Monitor armed until the run ends), never as a bare `nohup`.

## 5. Decisions

**The user agreed to all ten as recommended on 2026-12-07.** Each lists **Recommended** first.

1. **Fake clock for test runs.** **Recommended:** adopt it in `tests/support/` for every browser test (local and CI), with a per-test opt-out for anything that needs real time. M14 tests are written with it (it fast-forwards only inside `runTest`, so M14c's `setSceneryClock` freeze and effects driven by simulation frames are unaffected). Alternatives: local only (CI keeps real time); or don't adopt.
2. **Playwright workers locally.** **Recommended:** 2 now, and 3 once AC-M13-21 is fixed; CI stays at 1 for now. Set through `BRIDGE_WORKERS` with the default in `playwright.config.ts`. Alternatives: 3 now (M13's flake will fail often); stay at 1.
3. **The two flaky tests** (AC-M13-21, AC-M7-14). **Recommended:** the next build chat (slice c) fixes AC-M13-21 first, with your yes for any test change; for AC-M7-14, take the median of 3 seeks rather than one, keeping the 0.5 s limit. Alternatives: raise AC-M7-14's limit; leave both and live with reruns.
4. **Targeted tiers instead of a local `test:all`.** **Recommended:** before any run over about 2 minutes, the chat writes one line with the last green commit, what changed since, and the tiers it will run (unit tests; the slice's criteria by ID; the earlier milestones a grep of `tests/` shows it touches; trace if tests changed). CI's ready run is the full regression. The runner gains `--ids AC-M13-01,…` (gate-aware) and builds once per run. Alternatives: keep `test:all` but faster; tiers only during the build, `test:all` before hand-over.
5. **Reliable long runs.** **Recommended:** a `npm run test:frozen -- <args>` script that runs on a git worktree of `HEAD` with its own build, writes start, stage and end timestamps and an exit line to a log, and appends each result (commit, stage, result) to `.test-cache/runs.jsonl`, so a re-run after a restart skips milestones that passed on the same commit (`--resume`). A chat checks the process and the uptime, not only the log. Alternatives: only the rules, no script; only the log format.
6. **AC-M11-10 `@slow` (proposal 4).** **Recommended:** no. With the fake clock it takes 42 s. Alternative: tag it, saving 42 s locally.
7. **A test-hook shortcut to the result (proposal 5).** **Recommended:** no; the fake clock does the same without a `src/` change. Alternative: add the hook as well.
8. **CI.** **Recommended:** after decision 1, re-split the acceptance jobs from this PR's own CI timings (perhaps two jobs instead of three, saving about 78 s of minutes each); print every failing test ID in the job summary; cache the Playwright browser. Alternatives: only the summary; leave CI as it is.
9. **Keep improving.** **Recommended:** the run log from decision 5 doubles as timing data; `docs/BUILD-SESSION.md` gets a five-line "test cost" note at each hand-over (local minutes, minutes lost by cause, CI wall time, slowest new tests, one lesson); rules for new tests go in `docs/TESTING.md` and `.claude/agents/test-writer.md` (fake clock unless the criterion is about timing; tolerances for geometry; no copies of app logic in support code without a guard test; a pre-slice grep for affected IDs and selectors); a review like this one every three milestones. Alternatives: only the hand-over note; nothing now.
10. **AC-M2-10 re-running the unit tests, lint and types inside acceptance** (about 30 s). **Recommended:** leave it; small. Alternative: skip it when `test:all` has just run them (changes an approved test).

## 6. After the changes (same machine, 2026-12-07)

| Run | Before | After |
|---|---|---|
| Full acceptance, 1 worker (CI's setting), frozen run | about 31 min | **14 min 47 s**, every milestone passed |
| Per milestone (1 worker) | M7 363 s, M8 339 s, M9 390 s | M2 52 s, M3 9, M4 9, M5 52, M6 56, M7 172, M8 166, M9 178, M10 51, M11 71, M12 17, M13 54 |
| CI acceptance jobs (projected from the above plus 78 s setup) | 12.5, 13.9, 8.1 min | about 7.2, 7.0, 4.5 min; the three-job split is kept (two jobs would save about 1.3 job-minutes but take about 10 minutes) |
| `--ids AC-M6-13,AC-M9-13` (15 tests) | not possible | 1 min 23 s |
