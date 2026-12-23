# Sandbox handoff

**Phase** — S1 “Expanded sandbox”, slice (a), criteria. Draft ready for Claude review. No approval yet.

**Current base** — Use the latest `origin/main` for all further work. The original branch below records where the draft started before PR #99 merged.

| Revision | Value |
|---|---|
| Branch | `codex/sb-a-criteria` |
| Last work SHA for review | `fdb8bd0df31e24136cdf15f4d7335875489c5bc2` |
| Approved SHA | None |
| Original branch | `origin/claude/modest-babbage-mbzc29` at `39a98fd90febd329e8a4fb6a8d609e959c512849` |
| Starting main | `bd59c8decc41d98d5fbc78fd3ee6c7b3bedfa0c9` |
| Main merged after PR #99 | `c77f15d199e58dd01f73c0c465607cf2e9582a07` |

## Draft and checks

[AC-S1-01 to AC-S1-08](../acceptance/S1-sandbox.md) cover the save format, scenario and hash, rules and sessions, imports, storage limits, writes, recovery and single-file size. The [agreed decisions](decisions.md) stand. Claude owns the two campaign guards. No source, tests or milestone registration changed.

Lint, typecheck, all 766 unit and integration tests and trace passed at `17fbe69`. The merge above left that tree identical. Trace reports 2/8 for unlisted S1 because `tests/unit/tools/sandbox-ids.test.ts` uses the first two IDs as examples. There are no S1 acceptance tests yet. The single-file build at `39a98fd` was 390,166 bytes.

## Open questions

1. Allow zero growth in the single file (recommended) or 100 bytes?
2. Count key plus value (recommended) or just JSON towards the per-save limit?
3. Reopen with your last choice of vehicle for that save (recommended) or the source default?

## Next step

Claude reviews the exact work SHA above. Fix every must-fix finding on this branch and ask Claude to recheck before user approval. Only after approval, record the approved SHA, write `docs/sandbox/sb-a-tests-prompt.md` and update this handoff. Start tests in a fresh session after approved criteria merge to `main`. No pull request unless requested.
