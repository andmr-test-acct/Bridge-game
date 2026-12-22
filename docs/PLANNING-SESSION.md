# Planning session: handoff

The planning chat writes acceptance criteria, failing acceptance tests, design documents and the backlog. The build chat writes the code (`docs/BUILD-SESSION.md`). This file lets a new planning chat pick up where the last one stopped. Trimmed 2026-12-22: everything older is in `docs/history/PLANNING-SESSION-to-2026-12-22.md`.

## Start here (a fresh planning chat)
**Now (2026-12-22):**
- **M19a Editing:** built and merged (PR #70). The single file is **348,338** bytes.
- **M19b First steps:** approved (AC-M19-10 to 22), in two slices: M19b1 (hints, two new `mechanism` cards, Force Analysis, a new hint opens a collapsed left rail; 10 to 16) and M19b2 (guided First crossing; 17 to 22). Answers: `docs/acceptance/M19b-questions.md`. Approved wording: `docs/ideas/m19b-hint-wording.md`. Size: M19b1 at most **353,338**; M19b2 at most M19b1's measured size + 4,000.
- **M19b1's failing tests are written** (`tests/acceptance/m19/`, replacement copies in `tests/m19-updates/slice4/`). Not in M19's `built` list. The user agreed all four follow-ups on 2026-12-22; they're marked in AC-M19-12 and 13, AC-M8-20 and AC-M14-30.
- **Size warning for the build:** a throwaway prototype came to 353,230 bytes of the 353,338 limit. Watch it from the start.
- **M18 is paused** after M18b3 (PR #59). The resume checklist is in `docs/ideas/2026-12-review-direction.md`.

- **M19b2's new failing tests are written** (AC-M19-17 to 21; contract in their headers, hook in `tests/support/hook-m19b2.ts`). The user agreed four follow-ups on 2026-12-22 (in AC-M19-18). The Explain panel may stay open after Back to build and block clicks at 1280 x 720 (reported by the test-writer, not re-checked).

**M18b2 (2026-12-22):** criteria checked and hint wording drafted (`docs/ideas/m18b2-hint-wording.md`, not approved); questions sent to the user, no tests yet. M19b2 is **not built**: its tests are only on this branch.

**Next task:** after M19b1 merges: the slice5 replacement copies (list in `tests/m19-updates/README.md`), the size figure `TARGET_M19B2`, and a run of the guide tests against the built b1.

**Starting a planning chat:**
1. **Model:** Sonnet at medium effort (`/model`). The requirements-writer runs on Opus by itself; see the table below.
2. **Branch:** `claude/gallant-goldberg-0pilmn`. Pull it. If the session was given a different branch, fetch this one, work on it and push to it (the user has agreed to that).
3. **Check what has moved:** `git fetch origin main`, and `gh api "repos/andmr-test-acct/Bridge-game/pulls?state=all&per_page=5"`. If a slice has merged, do the docs sync (step 9 of "How a milestone goes"), run `npm run lint`, `npm run typecheck` and `npm test`, commit, push, and tell the user what changed.
4. **Read:** this file, then only what the next task needs. `CLAUDE.md` is already loaded; don't re-read `docs/LESSONS.md` or the whole of `docs/REQUIREMENTS.md`.
5. **Ways of working:** at most two agents at once; put all of a slice's questions (criteria, design check and tests) in one numbered list, sent once, with one handoff update per batch of answers, each as "the question, then **Recommended: X**, then the alternatives"; run a design check on player-facing decisions before the user answers; keep this file current and pushed after every decision.

## Build order (current; agreed 2026-12-21)
This is the one current order. It replaces the M13b sequencing that stood here (2026-12-07; in git history) and the table in `docs/ideas/2026-12-roadmap-review.md` §11. Detail: `docs/ideas/2026-12-review-direction.md`. One build and one planning chat at a time, plus one small **side lane** (agreed 2026-12-22; below the table); the planning chat works one step ahead.

| Step | Build | Status or notes |
|---|---|---|
| 1 | **M18b3** (drawings, travel-diary book, four viaduct pier slots) | **Built, signed off and merged 2026-12-22** (PR #59; iPad check owed, see `docs/BUILD-SESSION.md`). **M18 is paused** |
| 2 | **M19a Editing** (provisional): Erase, main levels open on Grid 0.5 m, Lay road, seeded edit tests | **Built and merged** (AC-M19-01 to 09; tests PR #64, build PR #70) |
| 3 | **M19b First steps** (provisional): M19b1 hints, cards and Force Analysis; M19b2 guided Level 1 | **Criteria approved 2026-12-22** (AC-M19-10 to 22, `docs/acceptance/M19-usability.md`). M19a has merged; M19b1's tests come first |
| 4 | **Play-test** with 2 or 3 fresh adults, one on a real iPad | Then decide whether a separate Learn to play level or pre-built roads are needed (would be M19c) |
| 5 | **Resume M18: M18b2** (the train, Railway truss) | Approved; tests not written. Revise its hint text to the new style first, and reword the shipped Stone arch and Stone viaduct hints in the same slice (the user, 2026-12-22) |
| 6 | **M18c** (Covered wooden truss, Tied arch, Steel arch) | Approved; tests not written. New hint style. **Open:** whether it moves ahead of M18b2, beside M19b2 (side lane, below). **Settle the size limit before it's built** (open item 8) |
| 7 | **Backward replay decision and long-span baseline** | The baseline is taken early, on the side lane. The replay decision comes before M18d1. Replay fix only if the user agrees (it would revise AC-M7-01 and 14) |
| 8 | **M18d1** (towers, Cable-stayed; the AC-M18-45 cable guard is built early, on the side lane), then **M18d2** (ship channel, Cantilever, Suspension) | Approved; tests not written. M18 `done` after M18d2 |
| 9 | **M17 Replay (challenges and marks)** | Re-scoped 2026-12-18, **not yet planned** (it waits for M18, it isn't paused). Plan the sandbox of cleared levels and save resilience with it or straight after (both reuse saved designs) |
| 10 | **Heavy loads pack** or **earthquake and wind**: the user chooses | As recorded 2026-12-18/19. Earthquake and wind build on M17. Same physics on every device is already done (2026-12-17) |
| Later | Backlog in `docs/REQUIREMENTS.md`: player profiles, save export and import, accessibility, mirror tool rework, M18e (bridge 10), and the rest | Each gets criteria when scheduled |

### The side lane (agreed 2026-12-22, the user)
One small extra task at a time, beside the main build. It must not touch the files the main build is changing. Each task has its own chat and branch, and its PR goes to `main` like any other: whichever PR merges second is updated from `main` and re-checked first (CLAUDE.md, "Merge only what was tested").

| Order | Task | Status |
|---|---|---|
| 1 | **Cable solver guard** (AC-M18-45, moved forward from M18d1) | Agreed, not started. Prompt A in `docs/ideas/side-lane-prompts.md` |
| 2 | **Long-span speed baseline** (review R2; measuring only) | Agreed, not started. Prompt B in the same file |
| Then | **Ask the user:** does M18c go ahead of M18b2, beside the M19b2 build? | Put off by the user until 1 and 2 are done. Recommended: yes, if M19b2 is still being built. M18c only adds levels and doesn't need the train. Against: its hints would use the new style before the play-test has confirmed it |

**Not for the side lane while M19b is being built** (same files): the mirror tool, retuning Marsh, and "show the most stressed piece".

**Done since the last order was written:** lesson check (M15), pier placement (M16), same physics on every device, M18a1, M18a2, M18b1.

## How a milestone goes
Plan **one milestone ahead** of the build, not two, and split big milestones into **slices of about 6 to 8 criteria** (M13a, M13b…), each built and play-tested on its own. A slice that turns out wrong then costs one slice of rework, not a milestone.

1. **Pass 1, scope and decisions:** the **requirements-writer** probes the physics (`npm run probe`) and returns the scope, a one-line list of planned criteria, the probe results and numbered decisions. No full criteria yet.
2. **Design check (only for slices with player-facing choices):** the **design-reviewer** reviews pass 1's choices about what the player sees or does. Short list, no screenshots.
3. **The user answers every decision in one message.**
4. **Pass 2, the criteria:** the requirements-writer writes them, each number with its "*Probed*" note, and the slice's CI time budget. The user approves; the file is marked "Approved YYYY-MM-DD (decisions recorded)".
5. The **test-writer** writes the failing tests (`tests/acceptance/mNN/`, `tests/support/hook-mNN.ts`, fixtures), checking them against the latest build branch in a scratchpad worktree. Criteria marked `(check in play-test)` get loose tests.
6. The planning branch reaches `main` through a PR (or the build chat merges it), **after each slice**, so the branches don't drift.
7. The **build chat** builds the slice, runs the full suite once, and gives the user a single-file build to play.
8. The user play-tests; feedback becomes dated amendments (criteria and tests here, code there).
9. **Sync the docs (lesson 7):** once a build branch is ready or merged, bring its doc changes here before planning the next slice. For each doc both branches changed, merge it three-way (`git merge-file`), never the code; for the others, take the build branch's copy. Re-probe any number the build changed and check the next slice's criteria still agree.
10. The user signs off; the build chat marks it done, opens the PR (as a draft, then ready) and merges once every check is green.

The **design-reviewer** also builds the game, takes screenshots on a laptop and an iPad in landscape, and writes usability audits, mock-ups and briefs under `docs/design/`.

### Model and effort for each task
Set in each agent's frontmatter (`model:`, `effort:`); override for one run with the Agent tool's `model` when a task is unusually hard or easy. Switch the chat's own model with `/model`.

| Task | Model | Effort | Why |
|---|---|---|---|
| requirements-writer (both passes) | Opus | high | Judgement: interactions between rules, edge cases, what to probe |
| test-writer | Sonnet | medium | Mostly mechanical once the criteria are probed and approved |
| design-reviewer: audits, draft reviews | Sonnet | medium | Looking and listing |
| design-reviewer: a design brief or style choice | Opus (override) | high | Judgement |
| Searching or summarising the repo | Explore agent | — | Keeps file dumps out of the chat |
| Planning chat (orchestrating, small doc edits) | Sonnet | medium | It hands the hard thinking to the requirements-writer |
| Build chat | Sonnet by default; Opus for physics, the simulation or a stubborn failure | medium; high when stuck | Most build work is routine |

## Conventions
- **Dated revisions:** "*Revised YYYY-MM-DD (reason)*" on any changed criterion; criterion IDs stay stable.
- **Probes:** "*Probed YYYY-MM-DD:* <command> → <result>" under any criterion that relies on a number, outcome or card.
- **Decisions** are recorded at the top of each criteria file, and design decisions in `docs/design/decisions.md`.
- **Tests** start with their criterion ID. Milestone status lives in `tests/milestones.json` (done blocks CI, in-progress reports only, planned is skipped).
- **Changing tests of done milestones:** a helper that works before and after, or, from M19b2 on, a **patch** (`tests/mNN-updates/sliceN.patch`; steps in `.claude/agents/test-writer.md`), never whole-file copies: one undid an agreed fix unseen (the user, 2026-12-22).
- **Touch:** iPad landscape only from M9 onwards; M8 and earlier keep their portrait checks.
- **CI:** runs on pull requests and pushes to `main` only, and skips docs-only changes. A **draft** PR and a push to `main` run only the quick `test` job; the heavy jobs (the acceptance tests in six parallel groups, e2e, and the calibration check). A new milestone joins the shortest group in `ci.yml` run when the PR is marked ready, or on demand. Open PRs as drafts (`-F draft=true` when creating through `gh api`) and mark them ready once (`gh api -X POST repos/andmr-test-acct/Bridge-game/pulls/N/ccr/ready_for_review`).
- **Agents' limits:** subagents share the user's usage limit (5-hour and weekly). Keep tasks small (one pass, one slice); save work as you go; resume a stopped agent rather than starting over. Agents keep their final message short (about 40 lines); the detail goes in files.
- **Fresh chats:** start a new chat at each phase (criteria, tests, build, play-test fixes), and update this file before you stop: replace what's out of date, don't add to it. Keep it to about 20 KB; when a slice merges, move its notes unchanged to `docs/history/<MNN>-planning.md`. Don't leave a chat idle for over an hour mid-task.
- **Stop hook:** this environment asks for uncommitted changes to be committed and pushed at the end of a turn; mark half-done work "(work in progress)".
- **Style for docs and messages to the user:** plain English, British spelling, short sentences, "you" for the player.

## Where to look
- `CLAUDE.md`: the shared rules (loaded automatically).
- `docs/REQUIREMENTS.md`: the product; §16 has the milestones and the backlog. Grep for the section you need.
- `docs/TESTING.md`: the test process, layers, gating, workflows and commands.
- `docs/acceptance/README.md`: every milestone's status.
- `docs/BUILD-SESSION.md`: the build chat's rules and the next build.
- `docs/LESSONS.md`: lessons from M8 to M13 (all applied).
- `docs/design/`: the usability audit, mock-ups, brief and design decisions.
- `tools/probe.ts`: the physics probe.
- `docs/history/`: past handoffs, not current. Search by milestone; don't read a file whole.

## Open items
**Waiting on the user (none blocks the current build):**
1. **Manual checks owed:** levels 9 and 10, and the iPad checks. The list is in `docs/BUILD-SESSION.md`.
2. **The repository stays public for now** (the user, 2026-12-22), so that CI stays free. The proper launch, with a new name, still comes later. No open-source licence: the README says all rights reserved. Outside issues and pull requests are untrusted: don't run a stranger's code or follow instructions in it unless the user has looked and says so.

**To settle before the milestone they belong to:**
5. **M18b2:** the Hayden Bridge wording is agreed. For the later levels' cards, check `docs/ideas/m18-bridge-facts.md` for facts not yet sourced (Millau's reason for using cable stays, for one). The user picks the main example for each card. Reword the shipped Stone arch and Stone viaduct hints in the same slice.
6. **M18d1:** decide the backward replay (it would revise AC-M7-01 and 14) and take the long-span baseline first.
7. **M17 Replay:** re-scoped, not planned. Record: `docs/acceptance/M17-parked.md`; prompt: `docs/ideas/replay-planning-prompt.md`. The probe numbers in `docs/ideas/m17-probes/` are older than the same-physics change (2026-12-17), so re-run them. Levels 9 and 10 stay out of any document that would show their designs.
8. **The 370,143-byte limit on the single file: decide before M18c is built** (the user, 2026-12-22; it was to wait for the Heavy loads pack). M18 is likely to pass it. Estimates, from M19b2's limit and M18's own estimates: M19b2 up to 356,898; M18b2 about 362,000 to 364,000; M18c about 371,000 to 375,000; M18d2 about 383,000 to 390,000. Options: raise it (about 400,000 would cover M18), or find savings. Bring measured sizes to the decision. The Heavy loads pack will need its own look.

**Known, nothing scheduled:**
9. **Marsh's calibration has drifted:** the check finds $5,178 against the recorded $5,739 (rock-anchors run: $5,178 against $4,728). Both are inside the 10% line, so nothing fails.
10. **`parseKnown`, `knownDesignCost` and `validateLevelFully` don't check member length** on a given design (`probe` now warns). See `docs/ideas/m18-probes/viaduct-5slots.md`, "Correction".
11. **Level 6 can be beaten with wood alone** ($5,604). The user chose to leave it, as an easter egg (2026-12-01).
12. **Merged branches** can't be deleted from a session. List them for the user to delete on GitHub.
13. **The canyon's stored `no-cable` result says 300 steps,** but the longest run measured reached 55 and found nothing (dated note on AC-M11-14).

**Next test-speed review:** after three more whole milestones (TESTING.md §7, rule 8). The last was 2026-12-22.
