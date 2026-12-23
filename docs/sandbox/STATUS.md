# Sandbox handoff

**Phase** — S1 “Expanded sandbox”, slice (a). The user approved [AC-S1-01 to AC-S1-08](../acceptance/S1-sandbox.md) on 2026-12-23. Claude's second review found no outstanding issues. The criteria phase is complete.

| Revision | Value |
|---|---|
| Criteria branch | `codex/sb-a-criteria` |
| Approved SHA | `df855bb3f46ca7a9680e01df464ca1da657b8459` |
| Starting main | `bd59c8decc41d98d5fbc78fd3ee6c7b3bedfa0c9` |
| Latest main merged | `e3516cc70c973464c703b12863931c506dc8644f` |
| Approval wording and tests prompt | `a7dbfbcde13df330014e642ab7fd7a8448067fe0` |

## Decisions

The user accepted all four recommendations, recorded in [PR #102](https://github.com/andmr-test-acct/Bridge-game/pull/102).

1. The single file may grow by 0 bytes in slice (a).
2. The key and value together count towards the 25,000-character limit per save.
3. Reopening a save restores your last vehicle choice for it.
4. Saves may share a name. Their IDs tell them apart.

The approved criteria below the decisions are unchanged. No questions remain for this phase.

## Next step

Claude opens the criteria PR. Once it merges, start a fresh Codex session from the latest `origin/main` on `codex/sb-a-tests` using the [tests prompt](sb-a-tests-prompt.md). Claude writes the storage and import guards. Both teams' approved tests must merge before the build. After slice (a), pause for the user's decision on the trial.
