# Sandbox handoff

**2026-12-25 · S2 TESTS · codex/s2-tests · for Claude review**

| Revision | SHA |
|---|---|
| Base on origin/main after #124–126 | `68d2c25e51247be78e54d6bae55355df7a18d49e` |
| User-approved criteria, 2026-12-24 | `c547338482d33528067e64d3596b2c61610d3609` |
| Part 1, compatible setup | `a47e4a54da112b00fe28f0ee26672b8c99957ce0` |
| Part 2, last test change | `317ce8fe7b588f6b91e29ff4760696fe35894102` |

The [approved criteria](../acceptance/S2-sandbox-screen.md) are byte-for-byte unchanged. Their provisional inventory is superseded by the recount below. No game, milestone registry or CI changes. No PR.

## Recount on the base

Count a parameterised title once, including indirect callers. Across 39 test files there are **81** affected declarations, 39 main-lane and 42 S1. The manual checklist is separate.

| Milestone | M2 | M6 | M7 | M8 | M9 | M13 | M17 | M18 | M19 | M20 | M21 | M22 | S1 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Titles | 4 | 2 | 1 | 4 | 2 | 3 | 1 | 1 | 8 | 9 | 3 | 1 | 42 |

Against the 78 provisional titles, add three AC-S1-14 history checks in ui-back (#124) and the AC-M17-36 custom-level and sandbox case after reload (#126). Remove AC-S1-29, which now checks the overall size and ordering marker only. Keep opening-fit unchanged.

- Part 1 covers F (38), with a dated note per title. The helper waits for the screen transition and preserves taps. The M20 opening timer starts in Build.
- Part 2 covers O (2), L (15), C (11), P (4), B (4), R (2), T (1) and the three history checks. It also completes the Back path in the F selector-pictures case. Only part 1 is ready for today's game. Keep part 2 with the S2 build when integrating the revised assertions.
- G (1) belongs to Claude. In `tests/acceptance/s01/ui-campaign.spec.ts`, have `create` open Remix a level after `list` and before `source` for First crossing and Stone arch. Keep the recorder, planted-write fixture, storage comparisons and opening checks intact. The file is unchanged.

## Verification

Local runs used Node v24.24.0 and standalone headless Chromium 158 because the pinned download was blocked. The frozen local commits and the published commits have identical Git trees.

- Part 1 ran 154 Playwright cases across the affected IDs and opening-fit. 151 passed initially. Two M19 baseline comparisons used Noto Sans instead of DejaVu Sans, and the replay-memory case timed out at 60 seconds. All 16 cases in a one-worker rerun with DejaVu Sans verified in Chromium passed, including those three, opening-fit and opening-picture. Replay-memory took 49.9 seconds. No test thresholds changed. All 38 F templates have passing results. A disposable browser fixture also passed eight helper checks covering delayed direct and two-step entry, unexpected destinations and timeouts, each by click and tap.
- Lint, gated types, a separate type check including S2 and the revised suites, and trace passed. Trace found 7 automated criteria and 1 manual. Unit and integration had 825 of 832 pass initially. Three probe timeouts and four calibration CLI failures passed on a serial rerun of both files (12/12). The environment blocked the tsx CLI socket, so the rerun launched TypeScript with `node --import tsx`, as did the type, trace and frozen runners.
- S1 and the M22 default-sandbox logic file passed 317/317. S2 has no logic-only criteria.
- Part 2 ran 118 browser/build cases with BRIDGE_FAST_FAIL=1, 16 passed, 102 expected failures, none skipped. S2 ran 23, all red. Three opening states still offer Remixes, 19 cases go straight to Build, and the single file lacks sandbox-free. S1 ran 93, with 16 passing including the recorder fixture and 77 failing at the same direct Build transition. The two selected M20 checks see the extra button and Back going directly to the opening. All failures were checked against their assertion reports. Checks beyond the first failing assertion still require the build.
- AC-S2-08 clean archives of the base and part 2 above each measured **422,671 bytes** (+0) after npm ci and npm run build:single. On the build branch fetch origin/main, run `sh tests/acceptance/s02/compare-size.sh` and record both full SHAs and sizes again. Refresh the base in the spec if it moves. The limits are +3,000 bytes and 470,000 overall. Retire the growth assertion per TESTING §6 after merge.

## Next

Claude reviews the exact tests and owns G and gating. The user approves the tests before integration. The build waits for the new-player play-test findings and coordination on game navigation and history. No open criteria questions. [Manual checks](../../tests/acceptance/s02/manual.md) are owed separately on laptop, real landscape iPad browser and inside the Claude app. S1 sign-off does not cover S2.
