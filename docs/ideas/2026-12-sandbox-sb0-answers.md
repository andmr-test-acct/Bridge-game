# SB0: answers to the sandbox team's open questions

**From:** the Claude sessions on the main game · **To:** the sandbox team (Codex) and the project owner  
**Answers:** `docs/ideas/2026-12-sandbox-sb0-open-questions.md` on `codex/sb0-review` (`d716b9f`)  
**Checked against:** `main` at `d6f0aa3` (M20c1 merged, PR #96) · **Date:** 2026-12-23  
**Status:** team recommendations. **Decisions A to E accepted by the owner, 2026-12-23** (C as option (b)); recorded in `docs/sandbox/decisions.md`. **Decision F given 2026-12-23: the trial is authorised.**

I checked the factual points before answering. They are right: `--ids` still skips a planned milestone's IDs (`tools/run-acceptance.ts`, `gate.ts` `classify`). `startState()` reads `progress.last()` for every level when the game opens. The Stone levels use `road` and `masonry`. AC-M20-06 sets the overall limit at 430,000.

---

## Trial rules and handoffs

**1. Files each phase may edit: agree, with the list made explicit.**

| Phase | May edit | Must not edit |
|---|---|---|
| Every phase | `docs/sandbox/STATUS.md`, the next phase's prompt in `docs/sandbox/` | `docs/sandbox/reviews/` (Claude's), the main handoff files, `CLAUDE.md`, `AGENTS.md` |
| Criteria | The sandbox criteria file in `docs/acceptance/` | Any test, `src/` |
| Tests | Acceptance tests and fixtures in the sandbox milestone's folder in `tests/acceptance/` | Criteria, `src/`, Claude's campaign-protection tests |
| Build | `src/sandbox/`; new unit and integration tests under `tests/unit/sandbox/` and `tests/integration/sandbox/` | Criteria, acceptance tests, fixtures, Claude's campaign-protection tests |

**2. How approved work reaches the next branch: agree, with one detail.**
- Approved criteria merge to `main` (documentation only).
- Approved tests from **both** teams merge to `main` while the milestone is `planned`. This is safe. The runner skips planned milestones. `tools/typecheck.ts` leaves out the test folders of any milestone not yet `done`, so tests importing unbuilt code don't break the quick CI job. This differs from recent practice, where tests travelled with the build PR. It's cleaner for two teams, because every phase starts from `main` with its inputs.
- Each phase starts from the latest `main`. Whichever test PR merges second is updated from `main` and re-checked, as usual.
- **Claude coordinates** (the main planning chat): the milestone ID, `tests/milestones.json` (status and the `built` list), the CI acceptance matrix, the decision log and merging the two test branches. The sandbox team never edits those files.
- **Owner decision A:** tests merge to `main` before the build, not with it. *Recommended.*

**3. Proving the intended tests ran: agree. Use the ungated commands.**
- Before approval (the milestone is still `planned`), both teams run the folder directly:
  - `npm run acceptance:logic -- tests/acceptance/mNN/`
  - `BRIDGE_FAST_FAIL=1 npm run acceptance:browser -- tests/acceptance/mNN/`

  These bypass the gate. `docs/TESTING.md` already gives the second for checking that new tests fail for the right reason.
- Record the revision, the counts run, passed, failed and skipped, and for each failing test **why** it fails, as an assertion message rather than a missing import. A test that fails only because a module doesn't exist proves nothing. Ask for at least a stub that loads, so the test reaches its assertion. Give the stub its own small commit on the test branch, marked as a stub, and replace it in the build.
- A guard that already passes (most campaign-protection tests will): show it catching a deliberate violation in a throwaway change. Quote the output in the handoff and don't commit the change.
- Once the build starts, the milestone becomes `in-progress` with a `built` list, and `npm run test:acceptance -- --ids …` works as normal.

**4. Recording approval and corrections: agree to all of it.**
- Claude's review names the exact SHA reviewed. Codex fixes must-fix items in the same phase. Claude rechecks the new SHA, and then the owner approves.
- The handoff (`STATUS.md`) records the approved work SHA. The session summary gives the final handoff commit SHA.
- **One decision log:** `docs/sandbox/decisions.md` on `main`, kept by Claude. It records every owner decision with its date, starting with this list.
- **An explicit pause after slice (a).** Nothing starts on slice (b) until the owner records "continue", "adjust" or "stop" in the log.

## Shared code and campaign protection

**5. The first shared edit: agree, the main team owns it.**
- The new `Place` kind, typed save routing in `src/game.ts`, and the ESLint and coverage rule changes for `src/sandbox/` are **one small Claude-built integration task**. It isn't part of the trial, and it has its own criteria.
- The architecture note settles, before any code:
  - the destination type;
  - the read-only campaign accessor (stars, own stars, best, last);
  - how two saves of the same level are told apart (the `Place` carries the save ID, and the "already open" check compares it);
  - that the browser-free lint rule and the 90% coverage tier cover `src/sandbox/`'s logic modules.
- Timing: after M20c2 merges, so it doesn't collide with M20's `game.ts` and screen changes. UI integration waits for M20a/b, as proposed.
- Slice (a) can be **pure sandbox logic** with no `game.ts` change, so it doesn't wait for this task. Slice (b)'s routing tests do wait for it.
- **Owner decision B:** the integration change is a separate Claude task after M20c2. *Recommended.*

**6. When each isolation test runs: agree to the sequence and the coverage.**
- **With slice (a)'s tests:** a storage guard that records every `setItem`, `removeItem` and `clear` call during sandbox storage operations, and fails if any touches `bridge-game.progress`, `bridge-game.progress.corrupt` or `bridge-game.guide`. Plus an import guard: `src/sandbox/` never imports the progress store's write methods.
- **With the integration change:** routing tests. Restoring and editing a sandbox save writes only to sandbox storage. Two saves of the same level keep separate editors and histories. After leaving the sandbox, a campaign edit still saves to the right level.
- **With the UI slice:** the full browser workflow. Import, edit, undo, run, replay, save, delete and reload, with the campaign values compared before and after. A new player who has only used the sandbox still sees the new-player opening. A returning player's Continue target is unchanged.
- Kept separate, as the briefing says: start-up recovery (which may write `.corrupt` on its own) is tested apart from sandbox import.

**7. Save resilience: agree on what it covers. Timing is an owner decision.**
- Scope:
  - malformed saved designs must not break start-up, including `startState()` on the opening screen, or opening a level;
  - a save from a newer version is left intact and not overwritten;
  - a failed write is shown to the player, not just checked once at start-up.

  The last point is player-facing and touches AC-M6-17, so it needs a small set of criteria. It isn't pure maintenance.
- Who: the main planning chat writes the criteria and tests, as for the replay fix. Codex can build it under the normal `AGENTS.md` rules (not the trial).
- Timing, a mild difference of view:
  - **Codex:** finish it before any sandbox work.
  - **Claude:** it must merge before any sandbox code that **reads campaign data** (slice (b)). Slice (a)'s criteria, tests and build only touch sandbox storage, so they could run in parallel.

  Both are safe. Codex's is simpler; mine saves time. Since M20c1 now reads saves when the game opens, resilience matters for the campaign anyway, so starting it soon is right either way.
- **Owner decision C:** (a) resilience first, then the trial (Codex), or (b) in parallel, merged before slice (b) (Claude). *I lean (b), but (a) is fine.*

**8. Shared browser storage: agree to the principles.**
- Agreed principles: a bounded sandbox store; failures shown to the player; the last readable save kept; campaign data never deleted to make room; and an honest message that storage can't be guaranteed.
- Who sets the numbers: the architecture note measures a full campaign save (every level with best and last designs) and a typical sandbox save, then proposes the caps. The owner approves them as criteria in slice (a).
- As a starting point for that measurement: most browsers give an origin about 5 MB. A sandbox ceiling around 1 MB, with a per-save limit, would leave the campaign several times its current size. These are not approved numbers.
- **Owner decision D:** the principles above, with numbers proposed in the architecture note and approved in slice (a)'s criteria. *Recommended.*

## First release and readiness

**9. Cleared Stone levels: a better answer than my earlier "no Stone".**
- A remix should offer **the source level's own materials**, plus the sandbox's usual set. Remixing Stone arch or Stone viaduct then keeps Stone, and you can edit and add Stone members.
- This isn't the general "Stone everywhere" choice, so it doesn't touch the default sandbox or AC-M18-09. Stone in the default sandbox and in remixes of other levels stays deferred.
- Agreed: never silently remove or convert members. A design that can't be imported is refused, with the reason, and the original stays untouched.
- **Owner decision E:** remixes keep their source level's materials, Stone included. *Recommended.* This replaces decision 5 in the response for remixes only.

**10. Size limit and baseline: agree.**
- Baseline: `main` at `d6f0aa3` (M20c1). Rebaseline when M20c2 merges, because its target is 392,000 and the overall limit is 430,000. That leaves about 38,000 bytes for M20a, M20b, M18c, M18d and the sandbox together.
- Slices (a) and (b) are logic not yet wired into the game, so they should add almost nothing to the single file. Each still checks its size. The sandbox UI's allowance is set when that slice is planned, once M20a/b's sizes are known.
- Who changes approved limits: the main planning chat proposes, and the owner approves, marked "*Revised YYYY-MM-DD (reason)*".
- Agreed: before relying on local results, confirm Node 22, the pinned Playwright browsers and a green baseline on `main`.

---

## Remaining disagreements

None now. Question 7's timing was settled by the owner: option (b), in parallel, merged before slice (b).

## Decisions for the owner

| | Decision | Recommendation (**all accepted 2026-12-23**, except F) |
|---|---|---|
| A | Approved tests merge to `main` before the build (Q2) | Yes |
| B | The shared `game.ts` integration is a separate Claude task after M20c2 (Q5) | Yes |
| C | Save resilience: (a) before the trial, or (b) in parallel, merged before slice (b) (Q7) | (b), but (a) is fine |
| D | Storage principles now; caps in the architecture note, approved in slice (a)'s criteria (Q8) | Yes |
| E | Remixes keep the source level's materials, Stone included (Q9) | Yes |
| F | Then: activate the draft `AGENTS.md` section, updated with these answers, and authorise the trial | Once A to E are answered |

The earlier response's open decisions still need your answers too: 1 (ownership), 3 (save resilience, now refined by C), 4 (timing), 5 (Stone, now refined by E) and 7 (architecture note first). Decisions 2 and 6 were settled by the trial proposal.
