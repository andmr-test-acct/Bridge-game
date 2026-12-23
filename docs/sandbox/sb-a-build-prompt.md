# S1 expanded sandbox — slice (a) build

Start a fresh Codex session after PR #104 (both teams' approved tests, S1 registered as `planned`) has merged to `main`. Paste the block below.

```text
You are the sandbox BUILD session for S1 slice (a). Build the sandbox store and import check in src/sandbox/ so that every approved S1 test passes. The user approved the criteria (AC-S1-01 to 08) and both teams' tests on 2026-12-23. This session covers the build only.

Start from the latest origin/main. Check that tests/acceptance/s01/ holds the approved tests, including Claude's guards.test.ts, and that tests/milestones.json lists "S1": "planned". If either is missing, stop and report that PR #104 must merge first. Create codex/sb-a-build from origin/main and record the starting SHA.

Read first
- AGENTS.md, especially "Sandbox milestone (trial)", and CLAUDE.md as directed there.
- docs/acceptance/S1-sandbox.md in full (AC-S1-08 is now [Build]), docs/sandbox/STATUS.md and docs/sandbox/decisions.md.
- docs/architecture/2026-12-sandbox.md §§6–9, 11 and 12. Follow the approved criteria if the note differs.
- The tests in tests/acceptance/s01/: they define the API. Read docs/BUILD-SESSION.md only for the sections AGENTS.md names.

Scope
- Edit src/sandbox/ only, plus your own tests in tests/unit/sandbox/ and tests/integration/sandbox/. Update docs/sandbox/STATUS.md for the handoff.
- Never edit the criteria, the acceptance tests, Claude's guards (guards.test.ts, support/guarded-storage.ts) or the shared fixtures, the decision log, the reviews, tests/milestones.json or the CI workflow. If a test looks wrong, stop and report it with the test name and your evidence; don't work around it.
- src/sandbox/ may import only from src/sandbox, src/core and src/levels. No browser globals (localStorage, window, document and so on), no campaign key literals and no clear(): storage comes in through the SandboxStorage parameter. The import guard checks this.
- Nothing outside src/sandbox/ uses the store yet. Don't touch src/game.ts, the UI or campaign saves: wiring the sandbox into the game is a later Claude task.

Building
- Replace the stubs in src/sandbox/store.ts and src/sandbox/import-check.ts with the real behaviour. Remove the "| undefined" from their return types once nothing returns undefined.
- Keep the stored data exactly as the criteria define it: the index and save key names, version 1, the allow-listed scenario copy, the FNV-1a hash, the caps (25,000 per save including the key, 500,000 in all, 100 saves) and the repair, backup and write-order rules.
- AC-S1-08: the single file must grow by 0 bytes. Nothing in the game imports src/sandbox/ yet, so the build should stay unchanged. If it grows, find out why before going on. If main's size changes while you build, the stored MAIN_BYTES in tests/acceptance/s01/size.spec.ts goes stale: report it, and refresh it only if the user agrees (it's an approved test). Record both clean builds in STATUS.md.
- Add unit tests in tests/unit/sandbox/ for any helper the acceptance tests don't reach directly. Keep them fast.

Prove what ran
- S1 is planned, so test:acceptance skips it. Run the folder directly on the revision you report:

  npm run acceptance:logic -- tests/acceptance/s01/
  BRIDGE_FAST_FAIL=1 npx playwright test tests/acceptance/s01/ --project acceptance

  The target: every test passes (262 logic tests, including Claude's 6 guard tests, and 3 size tests). Report the counts and the tested SHA.
- Run npm run lint, npm run typecheck, npm test and npm run trace. Run no earlier milestones: nothing outside src/sandbox/ changes. Follow docs/TESTING.md §7 for long runs.

Handoff
Update docs/sandbox/STATUS.md with the phase, branch, starting main SHA, last tested SHA, evidence, open questions and next step. Commit and push codex/sb-a-build. Give the user the exact pushed SHA for Claude's review. Stop without opening a PR. Fix any must-fix findings in this build phase, then wait for Claude's recheck and the user's approval. Then the trial pauses for the user's decision: continue, adjust or stop.
```
