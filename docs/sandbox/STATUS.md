# Sandbox handoff

**S1 expanded sandbox, slice (a) · Build complete, awaiting Claude review**

| Revision | SHA or branch |
|---|---|
| Build branch | `codex/sb-a-build` |
| Approved criteria | `df855bb3f46ca7a9680e01df464ca1da657b8459` with the approved AC-S1-08 Build revision |
| Approved tests | `5c59056` plus Claude's guards, merged in #104 |
| Starting main and merge base | `65d7e88bb5feb49b68d4ce2866c0a4c6c71623e0` |
| Last tested code | `fa97a1ecd0627e954acd7181ce5fd3039cb9a608` |

The user approved the [criteria](../acceptance/S1-sandbox.md) and both teams' tests on 2026-12-23. S1 remains planned. Only this handoff changed after the tested commit.

## What changed

The store creates, opens, edits, renames and deletes remixes through injected storage. It scans current keys for each list or change, checks each intermediate storage total before writing and keeps a successful save if its index write fails. Opening reads the requested key afresh without repairing the index. The first vehicle choice is implicit until selected. Two saves can share a name.

The import check follows the approved fault order and preserves the supplied design, including the original pier list. Seven unit tests cover additional cases including duplicate index entries, impossible dates, blocked reads and repeated pier purchases. Nothing in the game imports the store. Campaign saves, screens, shared configuration and approved inputs are unchanged.

## Evidence on the tested code

| Run | Run count | Passed | Failed | Skipped |
|---|---:|---:|---:|---:|
| `npm run acceptance:logic -- tests/acceptance/s01/` including all six guards | 262 | 262 | 0 | 0 |
| `BRIDGE_FAST_FAIL=1 npx playwright test tests/acceptance/s01/ --project acceptance` | 3 | 3 | 0 | 0 |
| `npm test` via `npm run test:frozen -- test` in 106 files | 778 | 778 | 0 | 0 |

Lint, typecheck and trace passed. The standard typecheck skips m18, m20 and s01. A separate TypeScript check of src and tests/acceptance/s01 returned zero diagnostics. Trace found tests for 8/8 S1 criteria and reported 14 existing unbuilt M18 warnings. No earlier acceptance milestones ran.

### AC-S1-08

Node v24.22.3, clean `npm ci` then `npm run build:single` at each revision. Main was still at the same merge base on recheck.

| Revision | SHA | dist-single/bridge-game.html |
|---|---|---:|
| Main | `65d7e88bb5feb49b68d4ce2866c0a4c6c71623e0` | 395,071 bytes |
| Build | `fa97a1ecd0627e954acd7181ce5fd3039cb9a608` | 395,071 bytes |

Both files were non-empty and identical by `cmp`. Growth was 0 bytes, within the 430,000 byte ceiling. The approved MAIN_BYTES still matches.

### Test cost

- Local checks took about six minutes including the frozen suite (3 min 20 s).
- Less than a minute lost to a blocked tsx pipe. Retried with local IPC enabled.
- No CI run or PR.
- The seven new unit tests took 72 ms together in the frozen run.
- Running S1 directly catches issues the planned milestone gate would skip.

## Next step

No open build questions or manual UI checks. Claude reviews the exact pushed handoff SHA. Fix any must-fix findings on this branch, then wait for Claude's recheck and user approval. Pause after slice (a) for the user's continue, adjust or stop decision in the [decision log](decisions.md). Game integration belongs to Claude.
