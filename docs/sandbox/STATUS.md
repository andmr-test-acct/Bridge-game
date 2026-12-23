# Sandbox handoff

**S1 expanded sandbox, slice (a) · Tests awaiting Claude review**

| Revision | SHA or branch |
|---|---|
| Tests branch | `codex/sb-a-tests` |
| Approved criteria, 2026-12-23 | `df855bb3f46ca7a9680e01df464ca1da657b8459` |
| Starting main | `a422a5ac8335a36399a3bd358d5b189317f5dfb5` |
| Stub only | `8d0e482ddeff759617a75f8347bbf13a425c7f94` |
| Latest main merged | `c985bc5bab8d46009c2d1ebae09c9cd133b60494` |
| Last tested commit, before this handoff | `3102c05eedaac3d55916cead1bd78ed9909159b5` |

The [approved criteria](../acceptance/S1-sandbox.md) and [decisions](decisions.md) stand. Growth is limited to zero bytes. The key counts towards the individual cap. Each save remembers its last vehicle. Duplicate names are allowed.

The tests use a fictional level, independent hash vectors, a controlled clock and in-memory storage that records and can refuse individual operations. The only source additions are the `SandboxStore` and `checkImport` stubs. They return `undefined` until the build phase. The proposed store API exposes a list with an optional repair warning, a reason on damaged entries and the effective vehicle on open. Claude owns both campaign guards and milestone registration.

## Direct runs on the tested commit

S1 is planned. The gated runner would skip it.

| Run | Run count | Passed | Failed | Skipped |
|---|---:|---:|---:|---:|
| `npm run acceptance:logic -- tests/acceptance/s01/` | 259 | 3 | 256 | 0 |
| `BRIDGE_FAST_FAIL=1 npm run acceptance:browser -- tests/acceptance/s01/` | 0 | 0 | 0 | 0 |
| Same browser command with `--reporter=list` before the folder | 0 | 0 | 0 | 0 |

Both browser commands exited 1. Playwright took the folder as a second project in the first command (`Project(s) "tests/acceptance/s01/" not found`). With the arguments separated, it reported `No tests found.` All S1 tests here are Vitest tests. No browser ran.

### Expected Vitest failures (exit 1)

All 256 failures were assertions. The table groups each case by its first failed assertion. All seven files collected and the single-file build succeeded.

| Criterion | Success | Refusal | List | Unchanged import | Total |
|---|---:|---:|---:|---:|---:|
| AC-S1-01 | 7 | 2 | 31 | 0 | 40 |
| AC-S1-02 | 22 | 0 | 0 | 0 | 22 |
| AC-S1-03 | 26 | 1 | 0 | 0 | 27 |
| AC-S1-04 | 1 | 43 | 0 | 19 | 63 |
| AC-S1-05 | 13 | 5 | 3 | 0 | 21 |
| AC-S1-06 | 6 | 20 | 8 | 0 | 34 |
| AC-S1-07 | 4 | 16 | 29 | 0 | 49 |
| **Total** | **79** | **87** | **71** | **19** | **256** |

- **Success** · `Expected a successful result` — the store returned no success for creation, editing, renaming, deletion or opening. This includes the small control writes used to measure the size of an upcoming change.
- **Refusal** · `Expected a refusal` — the operation or import check returned no failure with a reason. Recovery cases that first simulate a refused write stop there.
- **List** · `Expected a save list` — `load()` returned no entries or repair outcome.
- **Unchanged import** · `expected undefined to strictly equal { ok: true, design: { …(3) } }` (16 cases, plus two with `…(4)` and one with `…(5)`) — `checkImport` returned no accepted design.

## AC-S1-08 measurements and passing checks

Separate clean worktrees, Node v24.22.3, `npm ci` then `npm run build:single` in each. The merge base came from `git merge-base HEAD origin/main` after merging M20a. The earlier measurement of 390,166 bytes on the starting main is superseded.

| Revision | SHA | `dist-single/bridge-game.html` |
|---|---|---:|
| Main | `c985bc5bab8d46009c2d1ebae09c9cd133b60494` | 395,071 bytes |
| S1 tests | `3102c05eedaac3d55916cead1bd78ed9909159b5` | 395,071 bytes |

Both files were non-empty and identical by `cmp`. Growth was 0 bytes and the result was under 430,000. Nothing in the game imports the stubs. Vitest builds only the checkout. **After each main merge**, the build session refreshes the stored main SHA and size in `size.test.ts` and records both clean measurements here.

In a throwaway worktree I resized the generated file just before measuring it. I removed that change, verified a clean diff and reran the size file. All three passed again and the file matched main.

| Injected size | Observed assertion failures |
|---|---|
| 0 | `expected 0 to be greater than 0` |
| 395,072 | `expected 395072 to be less than or equal to 395071` |
| 430,001 | `expected 430001 to be less than or equal to 395071` and `expected 430001 to be less than or equal to 430000` |

## Other checks on the tested commit

- `npm run lint` and `npm run typecheck` passed. The standard typecheck skips m18, m20 and s01. A separate TypeScript check including `src` and `tests/acceptance/s01` also passed.
- `npm test` passed all 771 unit and integration tests in 105 files (108 seconds).
- `npm run trace` passed. S1 is unlisted with 8/8 automated criteria covered. The 14 unbuilt M18 warnings are outside this slice.
- Local checks took about three minutes, including the size trials. No CI or earlier milestone run was needed. The size build took about 2.4 seconds. The Playwright folder argument needs a flag before it to end the project list.

## Question for the user

1. Should AC-S1-08 be tagged `[Build]` like AC-M2-03? I recommend it because the check measures the output of `build:single`. It still runs in Vitest without a browser. The approved `[Logic]` tag is unchanged.

## Next step

Claude reviews the exact pushed handoff SHA. Fix any must-fix findings on this tests branch, then wait for Claude's recheck and user approval. Both teams' approved tests must merge to main before a fresh build session starts. No PR or implementation in this session. After slice (a), pause for the user's decision on the trial.
