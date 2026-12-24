# Review 1: S1 slice (b) build

**Reviewed:** `codex/sb-b-build` at `5fbbe6131c5c059402e6d824bfb4eb634c8c399f` (base `ba20135`). **Reviewer:** a Claude session, 2026-12-24. **Verdict: no findings.** Ready for the user's approval.

## Re-run in a clean worktree
- S1 logic: **306 of 306** (AC-S1-01 to 13 and Claude's guards). Sandbox unit tests: 11 of 11.
- `--only M2,S1` (CI mode): both pass. Lint, typecheck and trace pass.
- Line coverage of `src/sandbox/`: **100%** (target 90%); branches 97.7%.
- Size: base 412,292, build **412,287** (5 bytes smaller), within the 0-byte allowance (Q2) and the 470,000 limit.

## Code
- `catalogue.ts`: bundled pack levels only, `levelOpen` and at least one star (help counts), positions within each pack.
- `start-options.ts`: refuses unknown or ineligible levels before reading any design; Empty, then Road from the editor's own Lay road on the copy (no `pack`, so world copies get it, Q4), then Best and Last, each checked by `checkImport` steps 1 to 5 and returned as a fresh copy. The final size check stays with `SandboxStore.create` (key and json passed empty, deliberately).
- `save-format.ts`: `scenarioOf` and `rulesFor` extracted for reuse; behaviour unchanged (slice (a)'s tests pass).
- Approved tests: only the agreed `satisfies CampaignView` (SF1). `tests/milestones.json`: AC-S1-09 to 13 added to `built`.
- Imports stay within `src/sandbox`, `src/core` and `src/levels` (the import guard passes).
