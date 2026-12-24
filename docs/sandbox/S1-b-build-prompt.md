# S1 slice (b) build

Start a fresh Codex **build** session only after the user approves the reviewed tests and they merge to main, and after M21 and M22 are built and merged. Check the latest origin/main for those changes, including M22's `src/sandbox/campaign-view.ts`. If anything is missing, flag it to Claude and wait. Do not define CampaignView or build its adapter. Record the base SHA and branch from it as `codex/sb-b-build`.

## Read first

Read AGENTS.md (Sandbox milestone), CLAUDE.md and the sections AGENTS names, docs/sandbox/STATUS.md and decisions.md, docs/acceptance/S1-sandbox.md (including Q2, Q4 and slice (a)), M22's contract, docs/architecture/2026-12-sandbox.md §§5, 8, 10–12 and docs/TESTING.md §§6–7. Read the S1 tests and guards, the store, import check, pack data and Lay road in the editor.

## Build AC-S1-09 to 13 only

- Replace the two empty functions in src/sandbox/catalogue.ts and start-options.ts. Use M22's CampaignView for both view parameters and remove the stub return type's undefined. Keep one-based positions within packs. Refresh eligibility on both calls. Never consult hints or reference bridges.
- Return the four labelled choices in order for an eligible level. Each success supplies the store's Remix fields except name. Each refusal explains why. Keep the choices independent. Apply Lay road on a sandbox copy, including for Stone arch. Keep Stone only where the source permits it.
- Apply AC-S1-04 steps 1–5 before offering a design. Leave key allocation and complete size checks to SandboxStore.create with the real name. Propagate its refusal. Preserve the original data.
- Only src/sandbox/ and your own tests under tests/unit/sandbox/ and tests/integration/sandbox/ are in scope, plus the sandbox handoff. Stay browser-free. Import only sandbox, core and level data. Never write, remove or clear campaign progress, its corrupt copy, guide or grid data. No game wiring, UI, shared hooks, storage adapter, engine, pack edits or configuration.
- Leave approved criteria, acceptance tests and fixtures, Claude's guards, reviews, decisions, registry and CI alone. Report any conflict with evidence. Claude owns built IDs and any change to tests/milestones.json.

## Re-tests and handoff

Run S1 directly before and after the build. The gate skips unbuilt IDs. Include Claude's guards.

```sh
npm run acceptance:logic -- tests/acceptance/s01/
BRIDGE_FAST_FAIL=1 npx playwright test tests/acceptance/s01/ --project acceptance
npm run lint
npm run typecheck
npm test
npm run test:coverage
npm run trace
```

Check 90% line coverage for sandbox logic and verify the S1 files separately if typecheck still skips them. Follow TESTING §7 for tracked frozen runs. No earlier milestone or end-to-end suite for these isolated additions. If a PR touches tests/milestones.json, also run `npm run test:acceptance -- --only M2`, whoever changes it.

Q2 allows **0 bytes growth for (b)** and **430,000 bytes overall**. AC-S1-08 now checks only non-empty output and the overall cap. Compare clean builds yourself. After fetching main, use `git merge-base HEAD origin/main` and the tested build commit. Use the same Node version and run `npm ci` then `npm run build:single` on each. Record both SHAs, non-zero dist-single/bridge-game.html byte counts and difference. Refresh if the base moves. The 12,000-byte UI allowance belongs to the later UI build.

Update docs/sandbox/STATUS.md with the exact SHAs, counts, size evidence, any questions and next step. Commit and push the branch. Give the user the full base and pushed SHAs for Claude's review. No PR. Resolve must-fix findings in this phase, then await recheck, approval and merge. UI tests and UI build each get their own session after the prerequisites including M20b.
