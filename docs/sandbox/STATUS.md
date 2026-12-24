# Sandbox handoff

**2026-12-24 · S1 UI tests · Awaiting Claude's review and user approval**

| Revision | SHA or branch |
|---|---|
| Branch | `codex/sb-ui-tests` |
| Starting and last fetched origin/main, through #115 | `ba201350aee25181ffc1f14f3bc841efb603a53d` |
| Approved AC-S1-09 to 23 | `721c4f028da78cc4285f907e33c5964baf0b5178` |
| Last test change and tested revision | `062019212e2e49e1e29435b4a37b5ed6e4634e72` |

The handoff commit adds documentation only. Review the full pushed SHA in the session summary. PR #116 was still open on the last check. Fetch and merge of origin/main returned “Already up to date”. No PR opened. Only tests/acceptance/s01/ui*.ts and the sandbox handoff documents changed.

## Evidence

Node v24.22.3, npm ci, Playwright Chromium with the M20 font and the shared fake clock. S1 is in progress so the gate skips unbuilt IDs. Both direct suites ran at the tested revision.

| Command | Run | Passed | Failed | Skipped |
|---|---:|---:|---:|---:|
| `BRIDGE_FAST_FAIL=1 npx playwright test tests/acceptance/s01/ --project acceptance` | 56 | 2 | 54 | 0 |
| `npm run acceptance:logic -- tests/acceptance/s01/` | 306 | 262 | 44 | 0 |

Both existing build checks passed. All 54 new browser tests failed at UI assertions. No setup, import, clock, navigation or test timeout failures. The gate's mentionsCriteria and builtPattern recognised all 54 distinct titles. The table records the first failure for each group. Later assertions behind missing UI still need the build.

| ID | Failed | First failure and coverage |
|---|---:|---|
| AC-S1-14 | 9 | Remixes absent in three opening states, empty, refreshed and filtered lists, and three dismissal paths. |
| AC-S1-15 | 7 | Remixes absent before explanations and switching, five start cases including world Road, and name validation. |
| AC-S1-16 | 3 | Named saves still show the budget. One checks the original displays first. Two reached results and returned to Build using M22. |
| AC-S1-17 | 3 | Two missing Remixes entries for separate attempts and ineligible source. Browser Back after deletion showed no “Save not found.” |
| AC-S1-18 | 3 | Remixes absent before both rename boundaries and deletion of matching names. |
| AC-S1-19 | 5 | Remixes absent for damaged and newer saves, newer index, read failure, failed index repair and unavailable storage. |
| AC-S1-20 | 11 | Four missing live warnings for missing save, blocked open, blocked write and 500,000-character cap. Seven missing Remixes entries for three refused operations, three partial index failures and the 100-save cap. |
| AC-S1-22 | 13 | Four wide-title checks reached Build and found a visible budget. Remixes absent before eight layout journeys and the keyboard check. Mouse 1366×768 and 1280×720, landscape touch 1024×768 and 1180×820 at DPR 2. |

The 44 existing logic failures are slice (b). On this main catalogue and startOptions still return undefined. Counts by ID are 09 (3), 10 (9), 11 (4), 12 (7) and 13 (21). The 262 passing checks include Claude's six guards. Repeat after #116 merges.

Lint, typecheck and trace passed. Typecheck skips s01, so a separate `node_modules/.bin/tsc -p .test-cache/tsconfig.s01.json` also ran and passed. The local config extends ../tsconfig.json and includes ../tests/acceptance/s01/*.ts and ../src/**/*.d.ts. Trace found 21 of 22 automated S1 criteria and one manual criterion.

## For Claude

- AC-S1-21 is yours. No guard edits. Account for M21's start-up write and removal of bridge-game.probe. The S1 fixture seeds storage once before opening and uses keepGuide to avoid the shared opener's guide write.
- Reconcile tests/acceptance/m20/opening-buttons.spec.ts with revised AC-M20-02 before the UI build. Its exact arrays still end at Sandbox. Review opening-fit.spec.ts too. No earlier tests or criteria edited here.
- Review the new DOM assumptions in ui.ts. The list offers level buttons directly, named groups identify saves, the active dialogue contains the form or confirmation, and labelled radio controls expose starts. There are no new game hooks. M22's openSandboxSave exercises Build and failures independently of the new entry.
- Review the exact pushed SHA. Resolve must-fix items in this phase, then seek recheck, user approval and merge. The [build prompt](S1-ui-build-prompt.md) covers Q1, the 12,000-byte allowance, the revised 470,000 overall limit and re-tests. Both sessions in the [AC-S1-23 checklist](S1-ui-manual.md) are owed. No open product questions.

## Test cost

- About five minutes of local checks, including focused runs. `npm run test:frozen -- test` passed all 816 unit and integration tests in 74 seconds, none failed or skipped.
- About 15 seconds on a layout measurement that treated the opening's rotated decorative letters as overlapping text. The final check uses their title boards.
- No CI or PR.
- Final browser run 47.3 seconds. Slowest new test was the First crossing results case at 2.7 seconds. Each new test is capped at 20 seconds.
- Check layout on existing screens before asserting the new entry so geometry mistakes surface early.
