# Sandbox: decision log

The project owner's decisions on the expanded sandbox, newest last. Kept by a Claude session; the sandbox team reads it but doesn't edit it. Nobody re-asks a recorded decision. Background: `docs/ideas/2026-12-sandbox-sb0-response.md` (the response to the SB0 briefing) and `docs/ideas/2026-12-sandbox-sb0-answers.md` (answers to the sandbox team's questions).

| Date | ID | Decision |
|---|---|---|
| 2026-12-23 | Process | Preferred approach (confirmed with the trial, F): the sandbox team writes criteria, then tests, then builds, in separate sessions on separate branches. Claude reviews criteria and tests; the owner approves each. All seven safeguards in the response's §2a apply |
| 2026-12-23 | A | Approved tests from both teams merge to `main` while the milestone is `planned`, before the build |
| 2026-12-23 | B | The shared `src/game.ts` change (new `Place` kind, typed save routing) and the ESLint and coverage rules for `src/sandbox/` are a separate Claude task with its own criteria, after M20c2 merges |
| 2026-12-23 | C | Save resilience (malformed designs at start-up, newer save versions, visible failed writes) runs in parallel with slice (a). It must merge before slice (b) or any sandbox code that reads campaign data. Criteria and tests by the main planning chat; Codex may build it under the normal rules |
| 2026-12-23 | D | Sandbox storage is capped, failures are shown, the last readable save is kept, campaign data is never deleted to make room. The architecture note measures and proposes the caps; the owner approves them in slice (a)'s criteria |
| 2026-12-23 | E | A remix offers its source level's own materials plus the sandbox's usual set, so Stone arch and Stone viaduct keep Stone. Stone in the default sandbox and other remixes stays deferred. Designs are never silently changed on import |

## Still open
- **F:** activate the "Sandbox milestone" section of `AGENTS.md` and authorise the trial.
- From the response: **1** ownership (sandbox team owns remix; main team owns M17 and the campaign), **4** timing (sandbox logic on the side lane during M20, UI after M20a/b), **7** architecture note (`docs/architecture/2026-12-sandbox.md`) before any code. Decisions 3 and 5 are settled by C and E; 2 and 6 by the trial process.
