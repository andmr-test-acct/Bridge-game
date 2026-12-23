# Sandbox handoff

**S1 expanded sandbox, slice (a) · Review 1 fixes awaiting Claude recheck**

| Revision | SHA or branch |
|---|---|
| Tests branch | `codex/sb-a-tests` |
| Approved criteria, 2026-12-23 | `df855bb3f46ca7a9680e01df464ca1da657b8459` |
| Starting main | `a422a5ac8335a36399a3bd358d5b189317f5dfb5` |
| Stub only | `8d0e482ddeff759617a75f8347bbf13a425c7f94` |
| Latest main merged | `c985bc5bab8d46009c2d1ebae09c9cd133b60494` |
| Claude review 1 | `89467ae6fe5560dbdf320b822121091d435876b7` |
| Last tested commit, before this handoff | `94c16504f22669dabb2e9f60a0d8d4e514214594` |

The [approved criteria](../acceptance/S1-sandbox.md) and [decisions](decisions.md) stand. Growth is limited to zero bytes. The key counts towards the individual cap. Each save remembers its last vehicle. Duplicate names are allowed.

The tests use a fictional level, independent hash vectors, a controlled clock and in-memory storage that records and can refuse individual operations. The only source additions are the `SandboxStore` and `checkImport` stubs. They return `undefined` until the build phase. The proposed store API exposes a list with an optional repair warning, a reason on damaged entries and the effective vehicle on open. Claude owns both campaign guards and milestone registration.

## Review 1 fixes

- **MF1** — All titles now start with `AC-S1-nn: `. The runner's `mentionsCriteria` changed from false on all seven test files to true on each file for its own IDs. I checked the Vitest and Playwright listings with `builtPattern`. All 259 titles match, including the generated cases.
- **SF1** — The three size checks moved to `size.spec.ts`. They read the shared Playwright output with `requireBuild('single')` and open no page. The user approved the AC-S1-08 tag change to `[Build]` on 2026-12-23. Only that tag and its revision note changed in the criteria.
- Claude's review, decision record and guards are on `claude/modest-babbage-mbzc29`. The counts below cover this branch only. The fixtures, including `remix()` and `design()`, are unchanged.

## Direct runs on the tested commit

S1 is planned. The gated runner would skip it. The Playwright command uses `--reporter=list` to separate the folder from the npm script's project option.

| Run | Run count | Passed | Failed | Skipped |
|---|---:|---:|---:|---:|
| `npm run acceptance:logic -- tests/acceptance/s01/` | 256 | 0 | 256 | 0 |
| `BRIDGE_FAST_FAIL=1 npm run acceptance:browser -- --reporter=list tests/acceptance/s01/` | 3 | 3 | 0 | 0 |

### Expected Vitest failures (exit 1)

All 256 failures were assertions. The table groups each case by its first failed assertion. All six Vitest files collected. Each case produced the same assertion message as before the title change.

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
| S1 tests | `94c16504f22669dabb2e9f60a0d8d4e514214594` | 395,071 bytes |

Both files were non-empty and identical by `cmp`. Growth was 0 bytes and the result was under 430,000. The shared Playwright build matched both. Nothing in the game imports the stubs. **After each main merge**, the build session refreshes the stored main SHA and size in `size.spec.ts` and records both clean measurements here.

I temporarily resized the shared output and reran the spec with `BRIDGE_SKIP_BUILD=1`. I restored the clean file, checked it with `cmp` and reran the spec. All three checks passed again.

| Injected size | Playwright assertion failures |
|---|---|
| 0 | `Expected: > 0`, received 0 |
| 395,072 | `Expected: <= 395071`, received 395072 |
| 430,001 | `Expected: <= 395071` and `Expected: <= 430000`, received 430001 |

## Other checks on the tested commit

- `npm run lint` and `npm run typecheck` passed. The standard typecheck skips m18, m20 and s01. A separate TypeScript check including `src` and `tests/acceptance/s01` passed too.
- `npm run test:frozen -- test` passed all 771 unit and integration tests in 105 files (111 seconds).
- `npm run trace` passed. S1 is unlisted with 8/8 automated criteria covered. The 14 unbuilt M18 warnings are outside this slice.
- Local checks took about three minutes, including the size trials. The three size checks took 8 ms, 2 ms and 2 ms after shared setup. No CI or earlier milestone run was needed.

## Next step

No open questions. Claude rechecks the exact pushed handoff SHA against review 1. Both teams' tests need user approval and must merge to main before a fresh build session starts. No PR or implementation in this session. After slice (a), pause for the user's decision on the trial.
