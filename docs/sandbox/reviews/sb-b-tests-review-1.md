# Review 1: S1 slice (b) tests

**Reviewed:** `codex/sb-b-tests` at `efdff970c06b4a4322f63d65c23f2773041bcaa6` (3 commits: a stub, the tests, the handoff). **Reviewer:** a Claude session, 2026-12-24. **Verdict:** ready for the user's approval. No must-fix items.

## Re-run in a clean worktree
- `npm run acceptance:logic -- tests/acceptance/s01/`: **44 failed, 262 passed** (306). Every failure is an assertion against the stub (`expected undefined …`, `Expected a successful result`, `Expected a refusal`). No import or setup errors. The 262 earlier S1 tests, including Claude's guards, still pass.
- `lint`, `typecheck` and `trace`: all pass. Every title starts `AC-S1-nn: `.

## Facts checked independently
- **Road:** the real `Editor.layRoad()` on a sandbox copy gives exactly the expected designs: `J1`–`J3` at 2, 4, 6 m on First crossing, and `J1`–`J5` at 2 to 10 m on Stone arch, with `M1`… Road pieces. The copy has no `pack`, so the world restriction doesn't apply (Q4).
- **Pier bridge:** River crossing has slots P1 (8 m), P2 (4 m) and P3. `SandboxStore.create` accepts the test's pier bridge, so Best and Last really are valid.
- **Materials:** First crossing is Road and Wood, and gains Steel from the default list. Stone arch is Road and Stone. Wood and Stone are 2 m long at most, so the 3 m "overlong Wood" is a true fault.
- **Coverage:** each clause of AC-S1-09 to 13 has a test, including positions kept when earlier rows are missing, eligibility refreshed on the same view, no reads of `best` or `last` while listing, no hint or reference reads (with getters planted as a trap), mutation isolation, fault order, and the boundary at 25,000 and 25,001 characters, which only `create` checks.
- **Guards:** Claude's import guard walks the whole of `src/sandbox/`, so it already covers `catalogue.ts` and `start-options.ts`.
- **Stub:** two empty functions in their own commit marked "stub". No working logic.

## Should fix (in the build, agreed now)
**SF1.** The fake campaign view (`tests/acceptance/s01/campaign.ts`) is untyped, because M22's `CampaignView` doesn't exist yet. When M22 has merged, the build may add `satisfies CampaignView` to the fake. That changes only the type, not what any test checks. If the shapes differ, stop and report.
