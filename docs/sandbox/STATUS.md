# Sandbox handoff

**2026-12-24 · S1 play-test fixes · Tests for Claude’s review on `codex/sb-fix-tests`**

| Revision | SHA |
|---|---|
| Main and merge base | `ce5186c436ce2ccf87affbae7ddc6653d9d743ce` |
| User-approved criteria, copied unchanged | `bf16ab628ba1e4aefb45d9d6dd76f5b7d22ef614` |
| Approved test and fixture revisions | `46869609fa25ec29d246a2d336840988071c8d5b` |
| Tests for review | `415a801973ebec8ec90647daca7e1a5cef6a093d` |

The last commit updates this handoff only. The session summary gives the pushed SHA. No PR. Claude’s criteria reviews 1 and 2 are at `52a9c69`. No changes to implementation, milestone gating or Claude’s campaign checks.

## Decisions and evidence

The user agreed to the duplicate-name revisions in the approved impact table. The fixtures seed existing version 1 twins and their index. The revised checks use accessible IDs. Main still displays IDs in place of levels, so AC-S1-27 checks visible levels in companion tests for the same rows and delete dialogue. AC-S1-26 uses flat `packId`, `levelId`, `levelName` and `updatedAt` fields on readable list entries.

On unchanged main code, the revised suite passed 306/306 logic tests and 58/58 browser tests, including the layout, campaign and guard checks. On the test revision the S1 logic run had 313 cases, 306 passed, 7 failed and 0 skipped. Browser checks ran in two groups on the same application builds, 90 cases in total, 58 passed, 32 failed and 0 skipped. All 39 new cases failed at the assertions below. No import, setup or test timeout failures. The browser runs used system Chromium 156 with the project font file and a temporary fontconfig path excluding the machine’s Orbit override. Verified DejaVu Sans. No repository configuration changes.

| New coverage | Expected assertion failures on main |
|---|---|
| AC-S1-01 | Create and rename both accept a duplicate in a consistent store and after a stale scan, including a match on both levels. |
| AC-S1-24 | The input is empty instead of offering Remix 1 or the first gap. |
| AC-S1-25 | Enter makes no save or rename, gives no validation and leaves the twin form open. Cross-level warnings and duplicate refusals are missing. The button accepts a duplicate. |
| AC-S1-26 | Consistent, missing and stale indexes all yield readable entries without the saved source, level name and update time. |
| AC-S1-27 | Level names are missing from rows and confirmations, including all four wrapping layouts. Damaged rows display IDs. |
| AC-S1-28 | Rows follow storage enumeration and the ordering caption is missing. Includes failed repair, read-only, edits, rename, partial writes and unchanged saves. |
| AC-S1-29 | The single file lacks the required ordering text. Separate disposable build checks below exercise both byte limits. |
| AC-S1-30 | The Your remixes heading is missing for long, empty and read-only lists. |

M22 passed 87 logic and 14 browser checks. The sandbox integration file passed 3 tests and the sandbox unit folder passed 12. None creates two coexisting saves on one level with the same name. M22 uses A/B or Mine/Other when creating pairs. Integration uses A/B. The unit test removes its first save before reusing the name.

Lint, the standard typecheck, separate S1 typecheck and trace passed. All 822 unit and integration tests passed. Trace found all 29 automated criteria. The manual criterion remains separate.

## Size and next steps

Node v24.22.3 with `npm ci` and `npm run build:single` measured 418,182 bytes on main and 418,182 bytes on the tests branch, a difference of 0. The files matched byte for byte. Disposable copies including the ordering text passed at +2,000 bytes and failed at +2,001 and 470,001 overall. The original build was restored. Refresh the baseline if main moves and repeat both clean builds in the build phase.

Claude to review the pushed SHA, then the user to approve the tests before the separate build phase. No open design questions. AC-S1-23 remains due on laptop and real iPad, including VoiceOver and the on-screen keyboard.
