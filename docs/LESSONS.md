# Lessons learned (M8 to M13)

What the build chat's feedback and the user's play-testing taught us about how this project writes criteria and tests. Each lesson has the evidence behind it and the rule it suggests. Written 2026-11-30 by the planning chat; all nine applied on 2026-12-01: to the subagent instructions (`.claude/agents/`), `docs/PLANNING-SESSION.md` and `docs/BUILD-SESSION.md` (with `tools/probe.ts` and `BRIDGE_FAST_FAIL`). Each lesson ends with an "Applied in" line naming where its rule now lives.

## 1. Criteria promised numbers the physics couldn't deliver
**Evidence:**
- M9's fixtures didn't fail the way the criteria said: a shallow wood truss buckles its top chord rather than snapping the bottom chord; a plain step in the road never stalls a vehicle; a 1 m over 2 m slope breaks road's 2 m length limit.
- M11's wrong-attempt cards came out different on three levels (River crossing buckles; The canyon gets bottom-chord-tension; Last crossing got cable-slack-collapse).
- M11's balance checks: rock anchors gave no saving on Soft ground or Last crossing; River crossing without its pier cost 32% more against a 25% limit.
- M13's cable fix assumed anchors 4 m above the road; Cable stays has them at 3 m.
- The one time a number was probed first (M10: Soft ground fails the 10% margin at 39 kN; only 40–40.6 kN works), it caught the problem before any test was written.

**Rule (requirements-writer):** before writing any number, fixture outcome or "this level teaches X" claim, run a quick probe in the real simulation and record the result. Where a number is a target, give its tolerance and say so.

**Applied in:** `tools/probe.ts` (`npm run probe`); requirements-writer, "Probe before you promise" (probe, record, tolerances); test-writer, "Numbers and fixtures" (assert only probed numbers); `docs/BUILD-SESSION.md`, rule 8; `CLAUDE.md`, "Rules that apply everywhere".

## 2. Criteria that clashed with each other
**Evidence:** M9's mechanism rule also caught road gaps (fixed by requiring a continuous road); a slack cable's See it couldn't show a free body diagram because the analysis is unstable; M8's `starStates` on `ResultInfo` clashed with M8's own determinism test; an M10 test built a level that M8 and M9's rules reject (no reference but hints and `why`).

**Rule (requirements-writer):** for each new rule, check how it interacts with existing ones: which rule wins, what happens when the structure is unstable, whether an edge case trips an earlier criterion. Run each fixture against all the rules, not just its own.

**Applied in:** requirements-writer, "Probe before you promise" ("Check interactions").

## 3. Tests checked incidental details instead of the intent
**Evidence:** these broke later for no real reason:
- an exact list of `SimResult` keys (M9 added one field);
- levels found by position (M11 reordered them);
- "no bundled level is flagged" (M11's Marsh is allowed a warning);
- the starter levels' fixed budgets (M11 re-set them);
- a message required in brackets even when it repeated the sentence.

**Rule (test-writer):** assert what the criterion means ("no help fields", not "exactly these seven keys"); always find levels by ID; avoid absolutes that a planned later milestone will change, and if a test must pin one, name the milestone that will revise it; run every modified level or fixture through `validateLevel` before using it.

**Applied in:** test-writer, "Tests that don't break for the wrong reason".

## 4. Tests that passed for the wrong reason
**Evidence:** "Explain is hidden after a pass", "levels without `why` show no Why this works", and the optimiser's mesh-start and pier-without runs passed only because the feature didn't exist or returned nothing.

**Rule (test-writer):** every "hidden" or "absent" assertion is paired with a check that the thing exists where it should; every "it ran" check confirms the work actually happened (steps run, a design returned).

**Applied in:** test-writer, "Tests that don't break for the wrong reason".

## 5. Time and CI cost came last
**Evidence:** an `--all --check` call with no step limit; CI's single job going over 30 minutes; the account's 2,000 free GitHub Actions minutes running out (CI ran on every push to every branch, five jobs each); test-writer runs of 10–16 minutes while missing controls waited out 60 s timeouts; subagents repeatedly hitting the 5-hour and weekly usage limits mid-task.

**Rules:**
- **test-writer:** cap every slow call; prefer logic tests to browser tests where both work; confirm new tests fail with a short timeout; report the expected CI time.
- **requirements-writer:** include a CI time budget in each milestone (as M10 did).
- **all agents:** smaller tasks, work saved as you go, so a usage limit doesn't lose progress.
- CI now runs only on pull requests and pushes to `main`, and skips docs-only changes (2026-11-30).

**Applied in:** test-writer, "Keeping it fast" (with `BRIDGE_FAST_FAIL=1` in `playwright.config.ts`); requirements-writer, "CI time budget" and "Work in two passes" (one slice at a time, outline saved first); `.github/workflows/ci.yml` and `calibrate.yml` (heavy jobs only on a ready PR); `CLAUDE.md`, "Keeping cost down"; `docs/PLANNING-SESSION.md`, conventions (agents' limits, fresh chats).

## 6. UX choices reversed after play-testing
**Evidence:** the explanation panel closing on Back to build (M9 decision 14, reversed by 15); the guide drawn under your members (M8 decision 4, reversed by 14); Retry (removed); Clear with one choice (now two); technical card text (M13 rewrites it).

**Rules:**
- **requirements-writer:** mark any choice about what the player sees or does as "check in play-test", and prefer the least surprising behaviour.
- **design-reviewer:** review a draft's UX choices before the user approves the criteria.
- Player-facing text leads with plain words; technical detail is optional.

**Applied in:** requirements-writer, "Choices the player sees"; design-reviewer, "Reviewing a criteria draft"; test-writer, "Numbers and fixtures" (loose tests for play-test choices); `docs/PLANNING-SESSION.md`, "How a milestone goes", step 2.

## 7. Build changes didn't flow back into the docs
**Evidence:** the build changed level geometry (Marsh's soil to 30 kN, Cable stays' span to 16 m, Last crossing's soil to 50 kN) while the criteria still showed the old targets; interfaces were fixed only in test-file headers.

**Rules:**
- **build chat:** whenever a criterion's target changes during the build, update the criteria text in the same commit, with a dated note.
- **planning chat:** sync docs from the build branch after each build (a three-way merge of the docs both sides changed, not the code).

**Applied in:** `docs/BUILD-SESSION.md`, rule 4 ("Keep the docs in step with the code"); `docs/PLANNING-SESSION.md`, "How a milestone goes", step 9.

## 8. Changing finished milestones' tests needs a safe path
**Evidence:** M11 (levels by ID) and M13 (chaining, the shorter wait, plain cards) both needed to change tests of milestones marked done, which CI blocks on.

**What worked:** a shared helper that works before and after the change (`placeMember` ends a chain only when one is open); and replacement copies in `tests/m13-updates/` for the build to swap in as it builds each change.

**Rule (test-writer):** use one of these two methods whenever a milestone changes behaviour that earlier, done tests check.

**Applied in:** test-writer, "Tests that don't break for the wrong reason" (the last point).

## 9. Smaller points
- **design-reviewer:** screenshots started at 4.4 MB; compress them and keep the number down by default.
- **Fixture ownership:** the build chat was rightly blocked from overwriting a planning fixture (Marsh's wrong attempt). The build chat proposes the change; the user approves it.

**Applied in:** design-reviewer, "How to look at the game" ("Keep screenshots cheap"); `CLAUDE.md`, "Keeping cost down"; fixture ownership in `docs/BUILD-SESSION.md`, rule 4 (a change to a planning fixture needs the user's agreement).

## 10. From M13c (added 2026-12-07 at the docs sync)
- **Never rewrite unchanged text in a refresh loop.** **Evidence:** AC-M13-21's triple-click test failed in 8 of 12 runs on 3 workers. A per-frame refresh rewrote every panel's `textContent`, and replacing a text node discards any selection in it. **Rule:** UI code writes text only when it changed (`src/ui/set-text.ts`); when a failure shows only under load, log DOM mutations and selection events before blaming the test. Slices d and e add more live text (the replay clock, the result scene).
- **Shared test helpers can carry old behaviour.** **Evidence:** `clickDesign` (`tests/support/ui-only.ts`) clicked each member's two joints with no Esc; under AC-M13-07's chaining WF-04, 05, 08 and 10 built the wrong bridge. `tests/m13-updates/README.md`'s "no change needed" list had missed them. **Rule:** when a criterion changes an input behaviour, grep `tests/support/` for helpers that drive it, not only the specs (the test-speed chat's pre-slice grep covers this).
- **Push the handoff before marking a PR ready.** **Evidence:** a push after M13c's PR was marked ready cancelled its full CI run (about 7 minutes lost). **Rule:** finish every doc push, then mark ready once.

**Applied in:** `docs/history/BUILD-SESSION-to-2026-12-22.md` (M13, for slices d and e); `tests/m13-updates/README.md` (the `clickDesign` change, logged by the build chat).

## 11. From M13e (added 2026-12-08 at the docs sync)
- **A handoff written after the merge doesn't reach `main`.** **Evidence:** M13e's handoff commit, pushed after PR #23 merged, needed PR #24 to land. **Rule:** push the handoff to the PR's branch before merging; anything later goes in the next PR.
- **Merged branches can't be deleted from a session.** **Evidence:** the proxy refuses remote branch deletion (HTTP 403), so build branches piled up. **Rule:** the chat that merges a PR lists its branch for the user to delete on GitHub.


## 12. From M16a (added 2026-12-16)
- **Vitest collects a frozen worktree's tests.** **Evidence:** a gated slice run from the main checkout also ran every test in `.test-cache/frozen/<commit>/tests/` (about 1.2 minutes doubled). **Rule:** remove finished frozen worktrees (`git worktree remove --force .test-cache/frozen/<commit>`) before running Vitest in the main checkout.
- **A level redesign reaches browser tests too.** **Evidence:** M16a's logic copies pinned earlier tests to the frozen rivers, but 27 browser tests in done milestones (M8, M9, M13) still loaded the bundled rivers and failed. **Rule:** when a slice changes a bundled level, list every browser spec that loads it and give the slice their pinned copies, or the slice can't merge on its own.

## 13. From M18b1 (added 2026-12-19)
- **Check the file layout a writing tool needs before a 15-minute run.** **Evidence:** `optimize-level --write` ran its whole search, then failed at the very end ("the level file has no budget to replace") because the draft level was in a 1-space layout and the tool rewrites only the 2-space one; 15 minutes lost. **Rule:** before a long `--write` run, re-indent the level file (`JSON.stringify(x, null, 2)`) or try the write on a copy with `--steps 1`.
- **Don't pipe a tracked run into `head`.** **Evidence:** `npm run test:frozen -- … | head -5` killed the run with SIGPIPE; the status said "DIED". **Rule:** start frozen runs plainly in the background and read the log.
- **A hidden element is still on the page.** **Evidence:** M18b1's tests count elements (`toHaveCount(0)`), so `hidden` buttons and dialogs failed them. **Rule:** where a test says "no X", build X only while it applies.


## 14. From M18b2 (added 2026-12-23)
- **`optimize-level --write` also starts from the level's known designs.** **Evidence:** the Railway truss criterion fixes its budget from a plain run ($23,860); with the known designs as starts the tool found $22,744 and would have moved the budget. **Rule:** where a criterion's figure comes from a plain run, set the known-designs file aside for the `--write`, and say what the other run finds.
