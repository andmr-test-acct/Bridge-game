# Sandbox handoff

**Phase** — S1 “Expanded sandbox”, slice (a), criteria. Review 1 addressed. Awaiting Claude's recheck and then user approval.

**Current base** — Use the latest `origin/main` for all further work. PR #99 merged at `c77f15d199e58dd01f73c0c465607cf2e9582a07`, now included in this branch.

| Revision | Value |
|---|---|
| Branch | `codex/sb-a-criteria` |
| Review 1 checked | `175799e6033209c322500caa792836e4cfb5f02d` |
| Last criteria change | `e3457342f5633770a9b49607a7729d7092409c35` |
| Recheck target | The pushed branch head named in the handoff message. Only this status file changed after the last criteria change. |
| Approved SHA | None |
| Original branch before PR #99 | `origin/claude/modest-babbage-mbzc29` at `39a98fd90febd329e8a4fb6a8d609e959c512849` |
| Starting main | `bd59c8decc41d98d5fbc78fd3ee6c7b3bedfa0c9` |

## Review 1

Claude's report is `docs/sandbox/reviews/sb-a-criteria-review-1.md` at `7d5953a` on `claude/modest-babbage-mbzc29`. The [eight draft criteria](../acceptance/S1-sandbox.md) keep their IDs and the [agreed caps](decisions.md).

- **MF1 and SF4** — The index covers every save key, with a status for unreadable and newer saves. A consistent load makes no writes or removals.
- **MF2** — If repair fails, you can still list and open saves from memory. The next write retries repair. An explicit delete frees space first. A newer index stays read-only.
- **MF3** — Compare the single file with the current merge base with `origin/main`, recording both revisions and sizes.
- **SF1 to SF3** — Added rename checks, the editor's geometry tolerances and anchor exception, and the game's vehicle default for every bundled level.
- **SF5** — The table distinguishes the reviewed revision, the last criteria change and the pushed handoff.

## Checks

Lint, typecheck, all 766 unit and integration tests and trace passed at `e345734`. Trace reports 2/8 because the tooling examples in this checkout still mention S1. No S1 acceptance tests exist yet. Verified that the tree measured at 390,166 bytes matches `main` at `c77f15d`.

## Open questions

1. Allow zero growth in the single file (recommended) or 100 bytes?
2. Count key plus value (recommended) or just JSON towards the per-save limit?
3. Reopen with your last choice of vehicle for that save (recommended) or the source default?
4. Allow duplicate names and distinguish saves by ID (recommended) or require unique names?

## Next step

Claude rechecks the pushed head. Resolve any remaining must-fix findings before user approval. Only after approval, record the approved SHA and write `docs/sandbox/sb-a-tests-prompt.md`. Carry forward review note Q5 for that prompt. Give each check its own test titled with its criterion ID, especially for AC-S1-05 to AC-S1-07. Claude owns the two campaign guards. Start tests in a fresh session after approved criteria merge to `main`. No pull request unless requested.
