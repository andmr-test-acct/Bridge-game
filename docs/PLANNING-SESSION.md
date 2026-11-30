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
1. The **requirements-writer** subagent drafts or revises the criteria (`docs/acceptance/MNN-*.md`). The user answers its decisions; the criteria are marked "Approved YYYY-MM-DD (decisions recorded)".
2. The **test-writer** subagent writes the failing acceptance tests (`tests/acceptance/mNN/`, `tests/support/hook-mNN.ts`, fixtures). It checks them against the latest build branch in a scratchpad worktree.
3. The planning branch reaches `main` through a PR (or the build chat merges it).
4. The **build chat** builds the milestone, runs the full suite once, and gives the user a single-file build to play.
5. The user play-tests; feedback becomes dated amendments (criteria and tests here, code there).
6. The user signs off; the build chat marks it done, opens the PR and merges once every check is green.

The **design-reviewer** subagent (`.claude/agents/design-reviewer.md`, created 2026-11-30) builds the game, takes screenshots on a laptop and an iPad in landscape, and writes usability audits, mock-ups and briefs under `docs/design/`.

## Conventions
- **Dated revisions:** "*Revised YYYY-MM-DD (reason)*" on any changed criterion; criterion IDs stay stable.
- **Decisions** are recorded at the top of each criteria file, and design decisions in `docs/design/decisions.md`.
- **Tests** start with their criterion ID. Milestone status lives in `tests/milestones.json` (done blocks CI, in-progress reports only, planned is skipped).
- **Changing tests of done milestones:** a helper that works before and after, or replacement copies (like `tests/m13-updates/`) for the build to swap in.
- **Touch:** iPad landscape only from M9 onwards; M8 and earlier keep their portrait checks.
- **CI:** runs on pull requests and pushes to `main` only, and skips docs-only changes. Three acceptance jobs by milestone, each with a 30-minute limit.
- **Agents' limits:** subagents share the user's usage limit (5-hour and weekly). Keep tasks small; save work as you go; resume a stopped agent rather than starting over.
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
4. **Apply `docs/LESSONS.md`** to `.claude/agents/*.md` and `docs/BUILD-SESSION.md` (the user wanted to consider ways of working first).
5. **Ways of working:** the user wants to optimise token use and output quality; a new chat was started for that.
