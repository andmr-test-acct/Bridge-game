# Sandbox handoff

**2026-12-24 · S1 UI build · Ready for Claude’s review on `codex/sb-ui-build`**

| Revision | SHA |
|---|---|
| Fetched main after #117, starting commit and final merge base | `2820120ba200e9aac8db166b5e3f9d4c413eb541` |
| Approved AC-M20-02 revision merged | `a3e0f8fe303b01e0023c29a8c0eac860878dd8db` |
| Approved AC-S1-21 fix merged | `3f0b9f695bd36d59d90aaf537839b83e5428a594` |
| UI implementation | `47cca13f4d1b` |
| Tested build including keyboard unit test | `26ba273dc51722f208e2a77f7714d8de38dc15ca` |

The last commit updates this handoff only. The session summary gives the pushed SHA. No PR. Claude to review the four Q1 hooks and the panel, then recheck any required changes before user approval. The user authorised adding AC-S1-14 through 22 to the S1 built list. No acceptance test differs from Claude’s second revision.

## Open for Claude

The full browser run still fails both checks in `tests/acceptance/m22/size-m22.spec.ts` (lines 16 and 22). They enforce 414,000 and 399,910 + 13,500 = 413,410 bytes. The dated revision in [AC-M22-08](../acceptance/M22-sandbox-integration.md) says only AC-M14-27’s 470,000 applies after M22 merges. Please reconcile the approved tests with that revision. No checks were relaxed or skipped in the full run.

Node v24.22.3, clean npm ci and npm run build:single on both commits above. Main measured 412,287 bytes and the tested build measured 418,080 bytes in dist-single/bridge-game.html. Growth was 5,793 of 12,000 bytes. Main did not move.

## Evidence

- Initial merge `53b40a8215764fb758d33311b5c1caa5e97306f1` before UI changes and before the campaign correction. S1 logic 306 passed. Browser 55 failed at the missing UI and named budget assertions, 3 passed (size and recorder), 0 skipped. The first UI attempt exposed an Undo on a newly opened save with empty history. Claude’s approved change starts Empty and lays road before Undo and Redo.
- After implementation, S1 logic 306/306 and browser 58/58 including Claude’s recorder and full journey. Combined M20, M21, M22 and S1 logic 624/624. M2 passed 27 logic and 12 browser tests. Lint, typecheck, separate S1 and revised opening types, trace and 822 unit/integration tests passed. Line coverage 81.57% overall, 97.68% in src/ui/sandbox and 98.28% in src/sandbox.
- The cloud machine’s 52-orbit-os.conf overrode the project’s wide font. The initial full browser run passed 920/935. Both M14 button colour failures reproduced on untouched main. For the wide runs FONTCONFIG_PATH pointed to a temporary conf.d with the system rules except that override. With tests/support/fonts.conf, fc-match system-ui then returned DejaVu Sans. No repo configuration changes.
- Wide font on both mouse sizes and both DPR 2 touch sizes. Targeted S1/M14/M19/M20 rerun 86/86. Full frozen browser run 931/935, including all 202 M20 tests (AC-M20-02 and 05 included) and all S1 tests passing. Two M22 size failures above. M19-27 replay memory timed out after 60 seconds and passed with one worker. M14-26 throttled iPad drawing measured p95 20.8 ms against 16 ms, then mean 8.45 ms against 8 ms with one worker. A clean standalone comparison passed all three timing tests on both base and build. Build mean 6.91 ms and p95 13.3 ms. Record these as intermittent failures without code changes.
- E2E 20/20 in both environments including both wf05 reloads, wf11 campaign and wf12 tablet. [AC-S1-23 checklist](S1-ui-manual.md) still owed separately on a laptop and real iPad, including VoiceOver.

## Test cost

- About 100 minutes of local verification including both full browser runs (34 and 35 minutes).
- The first full run needed repeating with the intended font. No frozen run died or went stale.
- No PR or CI run requested.
- Claude’s S1 journey took 5.9 seconds in the wide full run.
- Check the actual system-ui match with the project font file before starting layout runs.
