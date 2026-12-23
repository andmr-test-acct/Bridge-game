# S1 expanded sandbox — slice (a) tests

Start a fresh Codex session after the approved criteria have merged to `main`. Paste the block below.

```text
You are the sandbox TESTS session for S1 slice (a). Write failing acceptance tests for AC-S1-01 to AC-S1-08. The user approved the criteria at df855bb3f46ca7a9680e01df464ca1da657b8459 on 2026-12-23. This session covers tests only.

Start from the latest origin/main. Check that docs/acceptance/S1-sandbox.md is present and approved there. If it is missing or still a draft, stop and report that the criteria must merge first. Create codex/sb-a-tests from origin/main and record the starting SHA.

Read first
- AGENTS.md, especially "Sandbox milestone (trial)", and CLAUDE.md as directed there.
- docs/acceptance/S1-sandbox.md in full, docs/sandbox/STATUS.md and docs/sandbox/decisions.md. The four decisions are settled.
- docs/architecture/2026-12-sandbox.md §§6–9, 11 and 12, and docs/TESTING.md §§6 and 7. Follow the approved criteria if an earlier note differs.

Scope
- Put acceptance tests and fixtures in tests/acceptance/s01/ only. Update docs/sandbox/STATUS.md for the handoff. Keep the approved criteria, decision log, reviews, shared helpers, configuration and tests/milestones.json untouched.
- Leave the storage guard and import guard entirely to Claude. Do not write or edit either guard. Test the sandbox store's own behaviour with injected storage and a controlled clock. Never write, remove or clear campaign or guide data.
- No implementation. Only if a missing module or export prevents a test reaching its assertion, add the smallest loadable stub needed in src/sandbox/. Put the stub alone in its own commit clearly marked "stub". Do not implement the behaviour or force a failure by throwing from the stub.

Writing the tests
- All eight criteria are [Logic]. Use Vitest without a browser. Write one test per check, each titled with its full criterion ID and the specific behaviour. For example, "AC-S1-06 renaming keeps the design and ID". Give each parameterised case its own descriptive title. Split the separate checks within AC-S1-05 to AC-S1-07, including each failure and recovery path.
- Work through every check in the approved file. Use independent expected values, fresh fixtures and deterministic inputs. Avoid copying production logic into the tests. Never include the reference designs for levels 9 or 10 in text or fixtures.
- For AC-S1-08 use the current merge base from git merge-base HEAD origin/main. Refresh it after merging main. Use the same Node version and run npm ci and npm run build:single on each revision in separate clean checkouts. Record both SHAs and file sizes side by side. The limit is zero growth and 430,000 bytes overall. A previous measurement is not a fixed baseline.

Prove what ran
- Commit the tests. Run the folder directly on the revision being reported. S1 is planned, so test:acceptance --ids would skip it. Run both commands from AGENTS.md.

  npm run acceptance:logic -- tests/acceptance/s01/
  BRIDGE_FAST_FAIL=1 npm run acceptance:browser -- tests/acceptance/s01/

- Record the tested SHA, counts run, passed, failed and skipped for each command, and the assertion message and reason for each failure. A missing import, collection error or missing build proves nothing. Fix setup problems and rerun. If the browser command finds no tests, report that explicitly. All eight criteria are logic checks.
- Explain any check that already passes. For an already passing guard you own, show it catching a deliberate violation in a throwaway change. Record the failure, undo just that change and leave it out of the commits. Leave Claude's guards to Claude.
- Run npm run lint, npm run typecheck, npm test and npm run trace. Follow docs/TESTING.md §7 for long runs and report any failures separately from the expected acceptance failures.

Handoff
Update docs/sandbox/STATUS.md with the phase, branch, starting main SHA, approved criteria SHA, last tested SHA, evidence above, any stub commit, open questions and next step. Commit and push codex/sb-a-tests. Give the user the exact pushed SHA for Claude review. Stop without opening a PR or starting the build. Fix any must-fix findings in this tests phase, then wait for Claude's recheck and user approval. Both teams' approved tests must merge to main before the build starts.
```
