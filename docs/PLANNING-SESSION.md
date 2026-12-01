# Planning session: handoff

The planning chat writes acceptance criteria, failing acceptance tests, design documents and the backlog. The build chat writes the code (`docs/BUILD-SESSION.md`). This file lets a new planning chat pick up where the last one stopped. Updated 2026-12-01, after the M11 merge and the first M13 probes.

## Start here (a fresh planning chat)
**State on 2026-12-01:** M11 merged to `main` (PR #11, `e65d56e`; levels 9 and 10 still to be played). `main` is merged into this branch (`c7653de`, no conflicts, lint, typecheck and 562 tests green), and `CLAUDE.md` gained a "Keep the handoff current" rule (`a1fead9`). **Steps 2 and 3 below are done**; a fresh chat only needs to pull. **The user's decisions on M13 (2026-12-01):** build it in slices; build the cards slice first; probe numbers before building; send this branch to `main` as a draft PR. The slice grouping was agreed the same day (open item 3). PR #12 (this branch to `main`, draft) is **held** until the user says to mark it ready. The user was sent the latest single-file build to play level 6. **M14 is on hold:** the user wants to discuss it separately, after the M13 slice plan.
1. **Model:** the user switches this chat to Sonnet at medium effort (`/model`). The requirements-writer runs on Opus by itself; see the table below.
2. **Branch:** open the chat on `claude/gallant-goldberg-0pilmn` and pull it. If the session was given a different branch, fetch this one, work on it and push to it (the user has agreed to that); the handoff files exist only here.
3. **Check M11 and bring `main` in.** `git fetch origin main`; check the M11 PR with `gh api "repos/andmr-test-acct/Bridge-game/pulls?state=closed&per_page=5"`.
   - **If M11 has merged:** merge `main` into this branch (step 9 of "How a milestone goes"). Take `main`'s copy of M11's docs and status (`docs/acceptance/M11-levels.md`, its row in `docs/acceptance/README.md`, `tests/milestones.json`, `docs/BUILD-SESSION.md`, `docs/playtest-notes.md`). The files the M11 chat copied from here (`CLAUDE.md`, `tools/probe.ts`, the CI workflows, `playwright.config.ts`, `tests/unit/tools/ci-gating.test.ts`) should match; if any differs, show the user before choosing. Where both sides changed a doc, merge it three-way. Run `npm run lint`, `npm run typecheck` and `npm test`, commit, push, and tell the user what changed. Then update "Where things stand" below.
   - **If M11 hasn't merged:** tell the user, and do only the parts of the next task that don't need M11's levels (see open item 3).
4. **Read:** this file, then only what the next task needs. `CLAUDE.md` is already loaded; `docs/LESSONS.md` is already built into the agent files, so don't re-read it; don't read `docs/REQUIREMENTS.md` whole.
5. **Next task: finish the M13 review** (open item 3). Decide with the user whether to build M13 in slices, and probe its numbers before the build starts, starting with the cable fix's anchor height on Cable stays (AC-M13-19). Then rewrite `docs/BUILD-SESSION.md`'s "Current build" section for M13 (or its first slice); it still describes finishing M11. It reaches `main` with this branch's PR. Then M14's criteria (open item 5).

## What changed on 2026-12-01 (ways of working)
To cut token use and Actions minutes, and to stop criteria the physics can't meet:
- **`npm run probe -- <level-id>`** (`tools/probe.ts`): shows what the physics really does with a level and a design (cost, static worst case, simulation outcome, first failure, diagnosis card, margin). Every number in a criterion must be probed and recorded ("*Probed YYYY-MM-DD:* …").
- **Decisions first:** the requirements-writer works in two passes (scope and decisions, then criteria), one slice of about 6–8 criteria at a time.
- **A model and effort for each agent**, set in `.claude/agents/*.md`.
- **Slimmer reading lists** in every agent file; **`CLAUDE.md`** holds the shared rules and loads into every session.
- **Faster test-writer runs:** logic tests first, build once, `BRIDGE_FAST_FAIL=1` (2 s waits instead of 10 s) when checking that new tests fail. One M13 test file went from 4 min 15 s (with builds) to 1 min 47 s.
- **CI:** a draft PR and a push to `main` run only the quick `test` job; the heavy jobs run once a PR is marked ready.
- **All nine lessons in `docs/LESSONS.md` are applied** to the agent files, this file and `docs/BUILD-SESSION.md`.

## Where things stand
| Milestone | Planning | Build |
|---|---|---|
| M2–M10, M12 | Done | Done and merged on `main` (M10 is PR #10) |
| M11 Levels 1–10 | Done | Done and merged on `main` (PR #11, 2026-12-01) for levels 1–8; levels 9 and 10 still to be played by the user (their manual checks stay open in `docs/acceptance/M11-levels.md`) |
| M13 Usability fixes | **Criteria approved** (`docs/acceptance/M13-usability.md`, 24 criteria, decisions 1–9) and **failing tests written** (`tests/acceptance/m13/`, `tests/support/hook-m13.ts`, `m13-browser.ts`, `cards-m13.ts`, fixtures in `tests/fixtures/m13/`, and replacement copies of 19 earlier tests in `tests/m13-updates/`). Written before the new process. **Probing started 2026-12-01** (AC-M13-19 only; see open item 3). Slicing agreed (a to d). On the planning branch only | Not started; M11 is merged, so it can start once the slice plan and its probes are done |
| M14 Visual polish | Design brief done (`docs/design/brief.md`); decisions in `docs/design/decisions.md`. Criteria **not written; on hold** (the user will discuss it after the M13 slice plan) | — |
| M15+ | Backlog (REQUIREMENTS §16) | — |

**Owed from earlier milestones:** the manual iPad checks for M6, M7, M8 and M12 (both orientations) and M9 (landscape), when the user has a tablet. Levels 9 and 10 of M11 to be played by the user later.

## Branches and merge order
- **Planning branch:** `claude/gallant-goldberg-0pilmn`. It is `main` plus about 20 planning commits: M13's criteria and tests, the design work, docs updates, dated "Revised by AC-M13-NN" notes on M3–M12's criteria, and the ways-of-working changes (`tools/probe.ts`, `CLAUDE.md`, the agent files, `ci.yml`, `calibrate.yml`, `playwright.config.ts`, `tests/unit/tools/ci-gating.test.ts`). **Not merged to `main` yet.**
- **Build branches:** `claude/bridge-m11-build` (current); earlier ones are merged.
- **Merge M11 first, then this branch.** `ci.yml` here is M11's version (acceptance split into three jobs with `--only`) plus the draft gating; `--only` doesn't exist on `main` until M11 merges. If git reports a conflict in `ci.yml`, keep this branch's version.
- **Docs both branches changed:** the M11 build branch has docs changes of its own (M10 and M11 criteria notes). Merge those docs three-way (`git merge-file`), never the code.
- The user merges PRs, or asks a chat to. The user has limited GitHub access: give them text to paste, and do GitHub actions through `gh api` when asked.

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
- **Changing tests of done milestones:** a helper that works before and after, or replacement copies (like `tests/m13-updates/`) for the build to swap in.
- **Touch:** iPad landscape only from M9 onwards; M8 and earlier keep their portrait checks.
- **CI:** runs on pull requests and pushes to `main` only, and skips docs-only changes. A **draft** PR and a push to `main` run only the quick `test` job; the heavy jobs (three acceptance jobs by milestone, e2e, and the calibration check) run when the PR is marked ready, or on demand. Open PRs as drafts (`-F draft=true` when creating through `gh api`) and mark them ready once (`gh api -X POST repos/andmr-test-acct/Bridge-game/pulls/N/ccr/ready_for_review`).
- **Agents' limits:** subagents share the user's usage limit (5-hour and weekly). Keep tasks small (one pass, one slice); save work as you go; resume a stopped agent rather than starting over. Agents keep their final message short (about 40 lines); the detail goes in files.
- **Fresh chats:** start a new chat at each phase (criteria, tests, build, play-test fixes), and update this file before you stop. Don't leave a chat idle for over an hour mid-task.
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

## Open items
1. **M11:** merged (PR #11, `e65d56e`). Still open: the user plays levels 9 and 10 and signs off their manual checks; any feedback becomes dated criteria for a small follow-up.
2. **Merge `main` into this branch (done 2026-12-01, `c7653de`), then this branch to `main`:** a **draft** PR from here to `main` (mark it ready once; if `main` moves before it merges, update it from `main` and let the checks run again), so M13's tests and the new ways of working reach every chat. The user agreed on 2026-12-01. The M13 review doesn't wait for it.
3. **M13 review (in progress):** decided with the user on 2026-12-01: build in slices; **build the cards slice first** (the physics-sensitive part, independent of the layout); probe numbers before building.
   - **Probed so far (AC-M13-19, recorded in `M13-usability.md`):** Cable stays' anchors H1 and H2 are 3 m above the road, so the 2.5 m threshold admits them. Marsh (5 m), The canyon and Last crossing (8 m) also qualify, so the cable fix can appear there too (level 9's `bottom-chord-tension` card). A no-cable "sagging deck" on Cable stays could **not** be reproduced: about 12 designs gave `buckling` or `mechanism`, never `bottom-chord-tension` or `deck-overload`. The criterion stands; the play-test (or the user's own level 6 design) confirms it helps.
   - **Slice grouping, agreed 2026-12-01 (after checking the test files):** in build order, **M13a Cards and text** (19, 20, 21); **M13b Building flow** (06, 07, 08, 09, 10, 22; all in `building.spec.ts`); **M13c Layout and HUD** (01, 02, 03, 04, 05); **M13d Scene, results, analysis and touch** (11, 12, 13, 14, 15, 16, 17, 18, 24, then 23 "nothing else changes" last). 17 and 18 use the free scene rectangle from 01 and 02, so they come after M13c. M13d has 10 criteria, over the 6 to 8 guide: split it (for example d: 11–15; e: 16–18, 24, 23) when M13c is built. Each spec file covers several slices, so a slice runs its tests by criterion ID (`--grep AC-M13-nn`), not by file.
   - **Probed 2026-12-01:** AC-M13-20's fixture (today's card is `gap`, so the new variant is a real change; recorded in the criteria file). Still to check: numbers in M13b to M13d as each slice comes up. `docs/BUILD-SESSION.md`'s current build matches the agreed grouping; the build chat starts M13a once PR #12 (held for now, draft) is on `main`. Any change to an approved criterion needs the user's agreement.
4. **M13 build:** after items 1 to 3. The build swaps in `tests/m13-updates/` as it builds each change.
5. **M14 criteria:** from the brief, after M13 is under way, with the two-pass process.
6. **First runs of the new process:** watch the first requirements-writer and test-writer runs. If the test-writer's tests on Sonnet are weaker, override it to Opus for that run and note it here.
7. **Level 6 (Cable stays) can be beaten with wood alone, under ★★★ (found by the user's play-test, 2026-12-01; decision pending).** The user's all-wood design (a 3 m deep trapezoid truss with a 1.5 m mid chord, 51 members, joints every 2 m, cables unused; rebuilt from their screenshot) probes at **$5,604**, passes with 91% worst member, still passes at 1.1× load (`npm run probe -- cable-stays --design <file> --margin` → "passes, robust"). That is below `stars.three` ($6,390) and the reference ($6,092), so AC-M11-09 ("without cables you can pass but not get ★★★") doesn't hold: its optimiser check missed this design. Options for a small M11 follow-up: lower `stars.three` below the cheapest wood-only design, tighten the budget, or make cables essential some other way; re-run the calibration check. Also raised: the result panel said "Assisted" because the design was loaded from the solution and only part of it deleted (the rule: it stays assisted until no members are left, M8 decision 3, plus hint 4 makes the whole visit assisted, decision C). Possible change: clear the solution origin once the design differs enough, or leave as is.
