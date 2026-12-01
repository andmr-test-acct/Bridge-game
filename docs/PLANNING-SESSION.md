# Planning session: handoff

The planning chat writes acceptance criteria, failing acceptance tests, design documents and the backlog. The build chat writes the code (`docs/BUILD-SESSION.md`). This file lets a new planning chat pick up where the last one stopped. Written 2026-11-30.

## Where things stand
| Milestone | Planning | Build |
|---|---|---|
| M2–M10, M12 | Done | Done and merged on `main` (M10 is PR #10) |
| M11 Levels 1–10 | Done (`docs/acceptance/M11-levels.md`, approved, decisions 1–8) | Built on `claude/bridge-m11-build` (e.g. `e0f7845`), full suite green. **Waiting for the user's sign-off** (levels 9 and 10 deferred: the user is keeping them fresh). PR after 1 December, when the GitHub Actions minutes reset |
| M13 Usability fixes | **Criteria approved** (`docs/acceptance/M13-usability.md`, 24 criteria, decisions 1–9) and **failing tests written** (`tests/acceptance/m13/`, `tests/support/hook-m13.ts`, `m13-browser.ts`, `cards-m13.ts`, fixtures in `tests/fixtures/m13/`, and replacement copies of 19 earlier tests in `tests/m13-updates/`). On the planning branch only | Not started; starts after M11 is merged |
| M14 Visual polish | Design brief done (`docs/design/brief.md`); decisions in `docs/design/decisions.md`. Criteria **not written** | — |
| M15+ | Backlog (REQUIREMENTS §16) | — |

**Owed from earlier milestones:** the manual iPad checks for M6, M7, M8 and M12 (both orientations) and M9 (landscape), when the user has a tablet. Levels 9 and 10 of M11 to be played by the user later.

## Branches
- **Planning branch:** `claude/gallant-goldberg-0pilmn`. It is `main` plus 16+ planning commits: M13's criteria and tests, the design work, CI trigger changes, docs updates, and dated "Revised by AC-M13-NN" notes on M3–M12's criteria. **Not merged to `main` yet.**
- **Build branches:** `claude/bridge-m11-build` (current); earlier ones are merged.
- The M11 build branch has docs changes of its own (M10 and M11 criteria notes). When the planning branch and a build branch both change a doc, merge the docs three-way (`git merge-file`), not the code.
- The user merges PRs, or asks a chat to. The user has limited GitHub access: give them text to paste, and do GitHub actions through `gh api` when asked.

## How a milestone goes
*Revised 2026-12-01 (ways of working: probe first, decisions first, small slices, a model for each task).*

Plan **one milestone ahead** of the build, not two, and split big milestones into **slices of about 6 to 8 criteria** (M13a, M13b…), each built and play-tested on its own. A slice that turns out wrong then costs one slice of rework, not a milestone.

1. **Pass 1, scope and decisions:** the **requirements-writer** probes the physics (`npm run probe`, `tools/probe.ts`) and returns the scope, a one-line list of planned criteria, the probe results and numbered decisions. No full criteria yet.
2. **Design check (only for slices with player-facing choices):** the **design-reviewer** reviews pass 1's choices about what the player sees or does. Short list, no screenshots.
3. **The user answers every decision in one message.**
4. **Pass 2, the criteria:** the requirements-writer writes them, each number with its "*Probed*" note. The user approves; the file is marked "Approved YYYY-MM-DD (decisions recorded)".
5. The **test-writer** writes the failing tests (`tests/acceptance/mNN/`, `tests/support/hook-mNN.ts`, fixtures), checking them against the latest build branch in a scratchpad worktree. Criteria marked `(check in play-test)` get loose tests.
6. The planning branch reaches `main` through a PR (or the build chat merges it), **after each slice**, so the branches don't drift.
7. The **build chat** builds the slice, runs the full suite once, and gives the user a single-file build to play.
8. The user play-tests; feedback becomes dated amendments (criteria and tests here, code there).
   **Sync the docs after each build (lesson 7):** once a build branch is ready or merged, bring its doc changes here before planning the next slice: for each doc both branches changed, merge it three-way (`git merge-file`), never the code; for the others, take the build branch's copy. Then re-probe any number the build changed (`npm run probe`) and check the next slice's criteria still agree with it.
9. The user signs off; the build chat marks it done, opens the PR and merges once every check is green.

The **design-reviewer** subagent also builds the game, takes screenshots on a laptop and an iPad in landscape, and writes usability audits, mock-ups and briefs under `docs/design/`.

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
- **Decisions** are recorded at the top of each criteria file, and design decisions in `docs/design/decisions.md`.
- **Tests** start with their criterion ID. Milestone status lives in `tests/milestones.json` (done blocks CI, in-progress reports only, planned is skipped).
- **Changing tests of done milestones:** a helper that works before and after, or replacement copies (like `tests/m13-updates/`) for the build to swap in.
- **Touch:** iPad landscape only from M9 onwards; M8 and earlier keep their portrait checks.
- **CI** (revised 2026-12-01): runs on pull requests and pushes to `main` only, and skips docs-only changes. A **draft** PR and a push to `main` run only the quick `test` job; the heavy jobs (three acceptance jobs by milestone, e2e, and the calibration check) run when the PR is marked ready, or on demand. Open PRs as drafts (`gh api ... pulls -F draft=true`) and mark them ready once (`gh api -X POST repos/andmr-test-acct/Bridge-game/pulls/N/ccr/ready_for_review`).
- **`ci.yml` on this branch is M11's version** (acceptance split by milestone with `--only`) plus the draft gating. Merge M11 first: before then, `--only` doesn't exist on `main`. If git reports a conflict in `ci.yml`, keep this branch's version.
- **Agents' limits:** subagents share the user's usage limit (5-hour and weekly). Keep tasks small (one pass, one slice); save work as you go; resume a stopped agent rather than starting over. Agents keep their final message short; the detail goes in files.
- **Stop hook:** this environment asks for uncommitted changes to be committed and pushed at the end of a turn; mark half-done work "(work in progress)".
- **Style for docs and messages to the user:** plain English, British spelling, short sentences, "you" for the player.

## Where to look
- `docs/REQUIREMENTS.md`: the product; §16 has the milestones and the backlog.
- `docs/TESTING.md`: the test process, layers, gating and workflows.
- `docs/acceptance/README.md`: every milestone's status.
- `docs/BUILD-SESSION.md`: the build chat's rules and the next build.
- `docs/LESSONS.md`: lessons from M8 to M13, not yet applied to the agent files.
- `docs/design/`: the usability audit, mock-ups, brief and design decisions.

## Open items
1. **M11:** the user's sign-off, then the PR (after 1 December).
2. **M13 build:** after M11 merges. The planning branch must reach the build first (merge it, or a PR to `main`). The build swaps in `tests/m13-updates/` as it builds each change.
3. **M14 criteria:** from the brief, after M13 is under way.
4. **`docs/LESSONS.md` applied** (2026-12-01). Lessons 1, 2, 3, 4, 5, 6, 8 and 9 were applied to the agent files on 2026-12-01; lesson 7 was applied to `docs/BUILD-SESSION.md` (rule 4) and step 8 above. All nine lessons are now applied.
6. **M13 slicing:** M13's 24 approved criteria and tests were written before this process; decide whether to build them in slices (M13a, M13b…) and probe their numbers (e.g. the cable fix's anchor height) before the build.
5. **Ways of working:** changes 1 to 4 applied 2026-12-01 (this file's "How a milestone goes", the agent files, `tools/probe.ts`). CI gating, `CLAUDE.md`, slimmer reading lists and faster test-writer runs (`BRIDGE_FAST_FAIL=1`) applied the same day; session hygiene and screenshots are in `CLAUDE.md`.
