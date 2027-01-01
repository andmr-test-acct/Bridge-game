# Test-speed review, 2027-01-01 (B-103)

From one full CI run (PR #202, run 53086589453, all green). The last review was [2026-12-22](test-speed-review-2026-12-22.md). Changes 1 and 2 were agreed and made the same day; 

## Result
Merged as PR #203, all checks green. A full run took **9.5 minutes** (was 17.8). The slowest jobs: M23 part 3 of 4 and the M2, M12, M18 job, both 9.4 (the latter was 17.7). The next target, if needed: M23's fourth part takes only 2.6 minutes, so its parts are still uneven.

## Where the time went before
A full run takes **17.8 minutes**: the jobs run side by side, so the slowest one sets it.

| Job | Minutes | Why |
|---|---|---|
| M2, M12, M18 | **17.7** | 15.8 minutes of logic tests, run one file at a time |
| M23, part 1 of 3 | **13.3** | 17.5 minutes of browser tests; parts 2 and 3 have 6.2 and 7.5 |
| S8, S11, S13, M24 to M36 | 9.6 | every new milestone joins it |
| M9, M10, M20 / M14, M17, M22 | 9.2 / 9.0 | |
| the other nine | 2.6 to 8.0 | |

- **The same two commands run over and over.** `validate-levels --pack world` (about 72 s) runs in 4 M18 test files, and `lessons --pack world` (about 66 s) in 5. The repeats cost about **8 minutes**.
- **M23's three parts are uneven.** They're split by test count, and the slowest tests (AC-M23-24 and AC-M23-84, 30 to 60 s each) fall in part 1.
- AC-M2-10 runs the unit tests, lint and type check again (104 s), though the `test` job already does.

## Proposals
1. **Run each of the two world-pack commands once and share the result.** The same checks; about 8 minutes off the slowest job, here and in CI. It edits M18's approved tests, so it needs your yes. *Recommended.*
2. **Rebalance CI:** M23 in four parts, and move some of M24 to M30 out of the S8 group. Only `ci.yml` and its test change. *Recommended.*
3. **Skip AC-M2-10's repeat in CI** (it still runs locally). About 1.7 minutes off that job. *Not needed if 1 is done.*

**Expected with 1 and 2** (an estimate): about **10 minutes** for a full CI run, and a local full run about 8 minutes shorter (it was about 67).

## Not proposed now
- Running logic test files side by side: a bigger gain, but tests that build the game or write files could then clash.
- Shortening the slow M23 browser tests: more work, and it changes what they check.
