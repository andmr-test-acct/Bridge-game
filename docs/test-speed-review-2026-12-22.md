# Build speed review (2026-12-22)

The three-milestone review that `docs/TESTING.md` §7, rule 8 asks for. It follows `docs/test-speed-measurements.md` (2026-12-07). **Agreed 2026-12-22 (the user):** proposal 1 (six acceptance jobs), and the AC-M18-01 fix from proposal 6 (not its gating change). `bridge-card-view.test.ts` moved to `tests/unit/ui/`, where the guard allows a test written since M18 to read the pack. Proposal 3 (trim the handoff files) was agreed and done the same day: `docs/history/` holds exact copies of the old ones. Proposal 2 was changed when measured (the user agreed, 2026-12-22): the calibration check runs in three parallel parts and says when a run was cut off, and **no step counts change**. Full CI already takes about 8 minutes, so a check of 7 to 8 minutes holds nothing up, and fewer steps would only weaken it. The other proposals are still open. Sources: every GitHub Actions run since 1 December, the job logs of three full runs (20 and 22 December), the commit history, and timing runs in this container.

## 1. Where the time goes

**CI.** The 7 December changes worked, and most of the gain has held. What crept up is one job.

| Job (minutes) | 7 Dec, before | 8 Dec, after | 16 to 22 Dec |
|---|---|---|---|
| `acceptance-m02-m07` | 12.5 to 13.9 | 6.6 to 8.9 | 6.2 to 9.3 |
| `acceptance-m08-m09` | 13.1 to 14.8 | 5.4 to 8.9 | 5.9 to 8.8 |
| **`acceptance-m10-m12`** | 6.3 to 8.3 | 4.5 to 9.8 | **10.7 to 19.8** |
| `e2e` | 5.2 to 5.5 | 2.6 to 4.2 | 2.4 to 3.7 |
| `test` | 4.0 to 5.0 | 2.7 to 5.0 | 2.1 to 5.2 |
| Calibration check (when it runs) | not run | 11.1 to 15.1 | 13.6 to 18.2 |

- **Every milestone since M10 has been added to `acceptance-m10-m12`:** it now runs M10 to M16 and M18. In the 22 December run (PR #59), M14 took 4 min 17 s, M18 2 min 35 s and M13 2 min.
- **The tests themselves aren't slow.** The full acceptance run is 23.5 minutes of tests on one worker (14 min 47 s here on 7 December). No single browser acceptance test takes over 30 s.
- **PRs mostly wait.** The ten code PRs from #41 to #63 (#41, 47, 49, 50, 51, 56, 57, 58, 59, 63) spent 281 minutes with CI or the calibration check running: 28 minutes each on average, and most of the time they were open.

**Planning and tests.** Commits since 16 December on the branches fetched here: 146 docs only, 51 tests, 29 touching `src/`. The build is now the smallest part. M18b3's main build ran from 17:59 to 18:45; its PR then waited 18 minutes on CI.

- **The handoff files have grown about sixfold in two weeks.** `BUILD-SESSION.md` went from 13 KB to 97 KB (only the first 8 KB is current; the rest is past builds). `PLANNING-SESSION.md` went from 19 KB to 91 KB. That is over 20,000 tokens (estimated at 4 bytes a token) before a new chat starts work.
- **`M18-real-bridges.md` is 288 KB,** about 70,000 tokens. The test-writer and requirements-writer are both told to read the milestone's file whole, though one slice's section is 12 to 54 KB.
- **Changing old tests costs more than the change.** M19a's tests (PR #64) carry 26 whole-file copies of earlier tests: 4,323 lines, of which 260 lines differ (added plus removed).
- **About half of all commits on `main` since 16 December (98 of 193) touch a handoff file.**

**Added after PR #64 (M19a's tests, merged 13:01 UTC).** `acceptance-m10-m12` took 19.8 minutes, the slowest run so far; every other job had finished in 7.5 minutes or less. It ran the same milestones as PR #59 (M19 is `planned`, so it was skipped), but each took about 20% to 85% longer: M14 5 min 59 s, M18 4 min 18 s, M10 1 min 26 s. The likely cause is a slower GitHub machine. With proposal 1's split, the longest job at these timings would have been about 7.5 minutes. The PR changed nothing in `src/`, so it is also a case for proposal 8.

**Measured on PR #66 (the six-job split, merged 2026-12-22).** The whole CI run took 8.0 minutes, against 19.8 for PR #64's. The slowest group, M14, took 7.6 minutes (6 min 26 s of tests); the other five took 4.6 to 6.6. That is at the slow end of the projection (6 to 7.5 minutes). M14 on its own now sets the time, so splitting its tests in two is the next step if CI needs to be faster.

**The two slow calibration runs, measured 2026-12-22** (this container, about half the speed of the fastest CI machine; the tool's own options for each run, seed 1, a 20-minute limit instead of 5):

| Run | Steps done | Time | Design found |
|---|---|---|---|
| Heavy river `no-pier-no-steel` | 300 of 300 | 10 min 3 s | None |
| The canyon `no-cable`, 1 step asked for | 1 of 1 | 4 min 28 s | None |
| The canyon `no-cable` | **55 of 300, stopped by the limit** | 20 min 19 s | None |

- **The canyon is cut off in every CI run** (303 to 313 s). Its start-up is most of the 5 minutes, and each step takes about 17 s here. All 300 steps would take about 90 minutes here (estimated).
- **Heavy river is right at the limit.** It finished in 288 s on 22 December, and again in 303 s on PR #68, the first run that says whether it was cut off (the limit is only checked between steps, so a finished run can end just past 300 s). The 301 and 303 s runs on 19 and 20 December may have finished or been cut off: the old log can't say. A slower machine will cut it off.
- **The check doesn't say so.** `optimize-level --check` prints the time-limit message for a level's main run only, not for its restricted runs.

**Measured on PR #68 (the three-part check, merged 2026-12-22).** The calibration check took 7.3 minutes, against 14 to 17 before: Heavy river 7.2, The canyon 6.4, the rest 3.8. The canyon's `no-cable` run was cut off after **9 of 300 steps**. The full CI run beside it took 6.6 minutes.

**The stone levels' re-check, measured 2026-12-22** (`calibrate-check -- --pack world`, this container, a 30-minute limit so that nothing was cut off). The user agreed to add both to CI's check: the Stone viaduct as a fourth part, the Stone arch with "everything else", which now covers every pack:

| Run | Result | Time |
|---|---|---|
| Stone arch | $2,759, as recorded | 5 s |
| Stone viaduct | $9,177, as recorded | 8 s |
| Stone viaduct, `pier-without` | No design, as recorded | 3 min 1 s |
| Stone viaduct, `one-pier` (four pier positions) | No design, as recorded | 14 min 24 s (about 3 min 36 s a position) |

**Measured on PR #69 (the stone levels added, merged 2026-12-22).** The four-part check, started by hand, took 9.8 minutes: Stone viaduct 9.7, Heavy river 7.8, The canyon 6.1, the rest 4.4. Every stone run finished. Heavy river's `no-pier-no-steel` run was cut off after 222 of 300 steps, and The canyon's `no-cable` after 11. In the CI run beside it, the M3, M7 and M16 group took 13.5 minutes instead of about 6, because "Install Playwright browser" took 7 min 34 s instead of 18 s. Its tests took the usual 5 minutes.

## 2. Problems found on the way

1. **A test is failing on `main` and nothing blocks it.** AC-M18-01's guard fails because `tests/integration/bridge-card-view.test.ts` (added in PR #59) imports the pack. M18 is `in-progress`, so CI only reports it. PR #59 and PR #63 both merged with it failing.
2. **Two calibration runs probably never finish.** Heavy river `no-pier-no-steel` and The canyon `no-cable` took 282 to 313 s in all four CI runs checked, at the optimiser's 300 s safety stop. In `--check` mode the tool doesn't print the time-limit message for restricted runs, so the log says "still finds no design, as recorded" either way. Together they are about 10 of the job's 14.5 minutes.
3. **The repository is public.** It was private at 07:05 UTC on 17 December. At 09:27 that day jobs stopped starting (a billing or spending-limit message), and by 18 December it was public. GitHub doesn't charge for standard runners on public repositories, so the "save Actions minutes" rules no longer save money. But `PLANNING-SESSION.md` still says the game is private for now.

## 3. Proposals

Savings are projected from the timings above unless marked measured.

| # | Change | Saves | Cost or risk |
|---|---|---|---|
| 1 | **Split acceptance into six balanced jobs** (longest about 4.3 min of tests, plus about 1.3 min of setup): M14; M9, M10; M4, M6, M8, M15, M19; M2, M12, M18; M3, M7, M16; M5, M11, M13 | CI from 13 to 20 min down to about 6 | Edits `ci.yml` and `tests/unit/tools/ci-workflow.test.ts`. If the repository goes private again, about 4 more job-minutes a run |
| 2 | **Stop the two calibration runs waiting out the clock:** a fixed, lower step count for those two, and print a message when any run is cut off | Calibration from about 15 min to about 5 | Changes stored values, so it needs your agreement. The check gets no weaker if they are being cut off today; confirm that first |
| 3 | **Trim both handoff files** to what's current (about 10 KB each) and move the history to `docs/history/` | Over 20,000 tokens per new chat, and faster starts | One tidy-up. The history stays searchable |
| 4 | **One criteria file per slice** from M19 on, and tell both writer agents to read only their slice | Up to 60,000 tokens per agent run on a milestone like M18 | Small edits to two agent files. M18's file can stay as it is |
| 5 | **Patches, not whole-file copies,** when a slice changes earlier tests | Most of the copied lines, and a patch fails loudly if the original has moved | The build chat applies patches. PR #64 stays as it is |
| 6 | **Let built criteria block CI** even while their milestone is `in-progress`, and fix AC-M18-01 | Failures found in the PR that causes them | Changes AC-M2-12's gating rule, so it needs your agreement |
| 7 | **Batch decisions and handoff commits:** all of a slice's questions in one message, one handoff update per batch | Fewer round trips. M19a's nine answers came in six rounds | You answer more at once |
| 8 | **Don't wait for the heavy jobs on planning PRs** that change only docs and `planned` milestones' tests | About 18 min each (PRs #46, #48 and #64) | Less useful once 1 is done |

**Decided 2026-12-22 (the user, all as recommended):**
- **1, 2 and 3: done** (PRs #66 to #69). Proposal 2 kept the step counts and split the check into four jobs instead.
- **4: yes.** The agents read only their slice; one file per slice from the next new milestone after M19.
- **5: yes, from M19b2 on.** M19b1's copies were already written. A copy had silently dropped the "middle of three timings" agreed for AC-M7-14 on 2026-12-07 (added by PR #17, lost in PR #20). It's back. Of the 70 copies made so far, 26 differ from what they replaced in a way worth a look; the 7 most suspicious were checked by hand and this was the only real loss.
- **6: yes.** AC-M2-12 revised; M14 marked `done`.
- **7: yes.** **8: no,** because the full run is now short enough.
- **Two Playwright workers in CI, and no font download:** see "Two workers in CI" below.
- **AC-M7-14's limit** is 1 s for The canyon and Last crossing, and stays 0.5 s for the rest.

**Two workers in CI (measured 2026-12-22):** four hand-started runs on this branch. Job times in the first: M14 6.2 to 3.6 min, M2/M12/M18 7.3 to 4.1, M9/M10 6.1 to 3.4; M5/M11/M13 gained nothing. In the second, AC-M7-14 took 0.511 s against 0.5 s before any browser test had started, and one job sat on the font download for 14 minutes until it was cancelled. `playwright install --with-deps` fetched nine font packages the tests don't use (they pin DejaVu Sans), usually in seconds but sometimes in 4 to 7 minutes. Without it, the third and fourth runs passed; the third took 5.2 minutes in all.

**Not recommended:**
- **More than two Playwright workers in CI.** Four workers here took 9.6 minutes against about 19 minutes of browser tests on CI's one worker: about twice as fast, not four times, with this 4-CPU machine overloaded (load about 7). More jobs give a bigger gain without tests competing for the processor.
- **Cutting tests.** The time is in how they're grouped, not in a few bad ones.

## 4. Measured in this container (4 CPUs)

| Run | Result |
|---|---|
| All acceptance logic tests in one Vitest call, 4 forks | 3 min 7 s, 1,169 of 1,170 passed (the failure is AC-M18-01) |
| All acceptance and e2e browser tests, two halves at once, 2 workers each | 550 of 550 passed, no flakes, in 9.6 minutes (8.1 for the shorter half) |

The two machines differ, so compare these with CI's times only roughly. Not measured: the calibration runs with a longer limit (proposal 2 starts with that), and the six-job split on GitHub.
