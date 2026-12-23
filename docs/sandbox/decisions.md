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
| 2026-12-23 | 1 | Ownership: the sandbox team owns remixing cleared levels (the backlog's "sandbox of cleared levels"). The main team owns M17 Replay, the campaign, its saves, the engine and shared screens. Both share the saved-design reading contract |
| 2026-12-23 | 4 | Timing: sandbox logic (slices (a) and (b)) runs on the side lane during M20, touching only sandbox files. Sandbox screens wait until M20a/b merge |
| 2026-12-23 | 7 | The `architect` agent writes `docs/architecture/2026-12-sandbox.md` before any sandbox code. It fixes the destination type, the read-only campaign accessor, how two saves of one level are told apart, the storage format and measured caps, and the lint and coverage rules |
| 2026-12-23 | F | The sandbox team confirmed it can work to the final instructions. The trial is authorised: the "Sandbox milestone" section of `AGENTS.md` is in force once this merges to `main`. First steps: the sandbox team's criteria session for slice (a); the architecture note; save resilience criteria by the main planning chat |
| 2026-12-23 | ID | Sandbox milestones get their own prefix: **S1, S2, …** (criteria `AC-S1-01`, tests in `tests/acceptance/s01/`). The first is **S1 "Expanded sandbox"**. The tools (gate, trace, typecheck, CI failure summary) accept S milestones from this change on; M milestones list first. S1 is registered in `tests/milestones.json` when its first tests merge. *Replaces the M21 allocation made earlier the same day* |
| 2026-12-23 | Arch 1–7 | The architecture note's recommendations, all accepted (`docs/architecture/2026-12-sandbox.md` §14): typed save destination; `{ kind: 'sandbox-save'; saveId }` place with level ID `sandbox:<saveId>` and an `inSandbox` helper; a sandbox-owned campaign view with a game adapter; storage as an index plus one key per save; caps of **25,000 characters per save, 500,000 in all, 100 saves**; vehicle is your choice, defaulting to the source level's; browser-free lint and the 90% coverage tier on all of `src/sandbox/**` |
| 2026-12-23 | Arch Q1 | A campaign `last` design with `origin: 'solution'` (you loaded the answer) is treated as unavailable as a starting design |
| 2026-12-23 | Arch Q2 | A save made by a newer version can be deleted from this version, only by an explicit delete |
| 2026-12-23 | S1 (a) criteria | **Approved:** AC-S1-01 to 08 at `codex/sb-a-criteria` `df855bb` (after Claude's reviews 1 and 2 in `docs/sandbox/reviews/`). With the criteria's questions: (1) the single file grows by **0 bytes** in slice (a); (2) a save's **key plus value** counts towards its 25,000-character limit; (3) a reopened save uses **your last vehicle choice** for it; (4) **two saves may share a name** |
| 2026-12-23 | AC-S1-08 tag | Revised from `[Logic]` to `[Build]`: it measures the build output. Its test reads the shared build (`requireBuild('single')`) in a no-page spec, like every other size test. Only the tag changes |
| 2026-12-23 | S1 (a) tests | **Approved:** Codex's tests at `codex/sb-a-tests` `5c59056` (after Claude's reviews 1 and 2) and Claude's guards (`tests/acceptance/s01/guards.test.ts`, `support/guarded-storage.ts`). They merge with S1 registered as `planned` (CI group e). The build starts from `main` after the merge |
| 2026-12-23 | AC-M2-12's test | Revised (the user agreed): the check on IDs in `tests/milestones.json` accepts `S` as well as `M` (`/^[MS]\d+$/`, as in `tools/lib/gate.ts`). Found by PR #104's full CI. The criterion is unchanged |

## Still open
- After slice (a): continue, adjust or stop.
