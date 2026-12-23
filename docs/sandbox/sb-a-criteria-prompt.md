# Sandbox slice (a): criteria session prompt

Written 2026-12-23 by a Claude session, under the sandbox trial (`AGENTS.md`, "Sandbox milestone (trial)"). Start a **fresh Codex session** from the latest `main` and paste the block below.

```text
You are a sandbox CRITERIA session (the sandbox trial in AGENTS.md is in force). Task: draft the acceptance criteria for slice (a) of the expanded sandbox. Criteria only: no tests, no src/.

Branch: codex/sb-a-criteria, from the latest main. You may edit only:
- docs/acceptance/S1-sandbox.md (new; the criteria file),
- docs/sandbox/STATUS.md (new; your handoff file),
- docs/sandbox/sb-a-tests-prompt.md (new; the prompt for the next phase, written only after the user approves the criteria).

Read first, narrowly:
- AGENTS.md: the "Sandbox milestone (trial)" section, then the rest.
- docs/sandbox/decisions.md: every decision so far. Don't re-ask any of them.
- docs/architecture/2026-12-sandbox.md: the agreed design. Slice (a)'s contents, the storage format and the storage caps come from here.
- docs/ideas/2026-12-sandbox-sb0-response.md §1.2 and §2a, and docs/ideas/2026-12-sandbox-sb0-answers.md Q1, Q3, Q6 and Q8.
- One approved criteria file for format: docs/acceptance/M20-visual-redesign.md (status line, goal, out of scope, decisions at the top, then criteria).
- docs/TESTING.md §6 and §7.

Milestone: S1 "Expanded sandbox", the first sandbox milestone (sandbox milestones use their own S prefix; recorded in docs/sandbox/decisions.md). Criterion IDs are AC-S1-01, AC-S1-02, ... and never change once approved. Its tests will live in tests/acceptance/s01/.

Scope of slice (a): pure sandbox logic in src/sandbox/, with no change to src/game.ts, the UI or any campaign file. The list comes from the architecture note (§6 to §9, and the slice (a) row in §11):
1. save-format: the version-1 save (§6 fields, the allow-list scenario copy), parsing and upgrading.
2. hash: the source level hash (FNV-1a over the allow-list copy).
3. rules: unlimited spending without serialising infinity, the materials rule (the source level's materials plus the sandbox's usual set), and the vehicle choice (§8).
4. import-check: the checks in §9, refusing with the first failure in plain words, never changing the design.
5. store: an index plus one key per save under bridge-game.sandbox.*, the write order, isolation of corrupt and newer-version saves, a corrupt index rebuilt, the caps in §7 checked before every write, failures returned to the caller, and nothing ever written, removed or cleared outside bridge-game.sandbox.*.
6. session: a save turned into a LevelSpec plus rules for the game to use, with the save ID kept distinct from the source level ID.
If this needs more than about 8 criteria, propose splitting it into slices (a1) and (a2), with a recommendation (for example, store and save format first; rules, import check and session second).
Out of scope: reading campaign progress (slice (b), after save resilience), the level catalogue and starting options, the new Place kind and save routing in src/game.ts (a Claude task), any UI, experiments, terrain editing and weather.

Write about 6 to 8 criteria, each tagged [Logic], [Browser] or [Manual]. Slice (a) is logic, so expect [Logic] throughout. Each must be testable without a browser and say exactly what is checked. Include:
- one criterion that the single-file build's size doesn't grow by more than a small stated number of bytes (slice (a) isn't wired into the game);
- what earlier milestones must still pass (from the note's re-test map).
Leave the campaign-protection guards (storage writes and the import guard) to Claude: list them under "Written by Claude" with a one-line description each, but don't write their criteria text.

Put open choices to the user as numbered options, each with a recommendation, at the top of the file under "Questions for the user". Use the caps and choices recorded in docs/sandbox/decisions.md; don't decide a number the note and the log leave open: ask.

When the draft is ready: commit and push codex/sb-a-criteria, update docs/sandbox/STATUS.md (phase, branch, SHA, what's drafted, open questions, next step: Claude review), and stop. A Claude session will review the exact SHA; fix every must-fix finding in this same session or a continuation of it, then the user approves. Only after approval: write docs/sandbox/sb-a-tests-prompt.md, update STATUS.md, push, and stop. Don't open a pull request unless the user asks.

Style: plain English, British spelling, short sentences, "you" for the player. Final summary: branch, final SHA, the main commit you started from, whether pushed, and the questions for the user.
```
