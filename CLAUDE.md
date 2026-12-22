# Bridge game: notes for every session

A 2D bridge-building browser game, built milestone by milestone, test-first. TypeScript, Vite, Vitest, Playwright; plain DOM over one canvas; deterministic physics (fixed 1/60 s frames). This file loads into every session and subagent, so it stays short: follow the links for detail, and read only the sections you need.

## Which chat are you?
- **Planning chat** (branch `claude/gallant-goldberg-0pilmn`): criteria, failing acceptance tests, design docs, backlog. Never changes `src/`. Start by reading `docs/PLANNING-SESSION.md`.
- **Build chat** (a `claude/bridge-mNN-build` branch): builds a milestone in `src/`. Start by reading `docs/BUILD-SESSION.md`.
- **Anything else** (like ways of working): say which branch you're on and what you'll change before changing it.

## Where things are
| Need | Look in |
|---|---|
| Status of every milestone | `docs/acceptance/README.md` |
| The product, milestones and backlog | `docs/REQUIREMENTS.md` (§16 milestones). It's long: grep for the section, don't read it whole |
| Test process, gating, commands | `docs/TESTING.md` |
| A milestone's criteria | `docs/acceptance/MNN-*.md` (decisions at the top) |
| Lessons from M8 to M13 | `docs/LESSONS.md` |
| Design decisions and brief | `docs/design/decisions.md`, `docs/design/brief.md` |
| Milestone status for CI | `tests/milestones.json` |
| Roadmap and build order, and prompts for the next chats | The current order: "Build order (current)" in `docs/PLANNING-SESSION.md`; prompts and notes in `docs/ideas/` |
| Technical design questions (packs, module boundaries, what a change forces us to re-test) | the `architect` agent (`.claude/agents/architect.md`, Opus); its notes are in `docs/architecture/` |

## Rules that apply everywhere
- **Probe before you promise.** Before writing or disputing any number, failure, diagnosis card or "this level teaches X": `npm run probe -- <level-id>` (options: `--design <file>`, `--wrong <id>`, `--heavier 1.1`, `--margin`, `--level-file <file>`, `--json`). Quote what it prints.
- **Approved criteria and acceptance tests change only with the user's agreement**, marked "*Revised YYYY-MM-DD (reason)*". Criterion IDs never change.
- **Style** for docs and messages: plain English, British spelling, short sentences, "you" for the player.
- **The user decides.** Give options with a recommendation, numbered so they can answer in one message.
- **Git:** work on your session's branch; open PRs only when asked; the user has limited GitHub access, so use `gh api` and give them text to paste.

## Keeping cost down (tokens and GitHub Actions minutes)
- **Read narrowly:** grep or read the section you need; use the Explore agent for broad searches. Don't re-read files already in the conversation.
- **Files, not chat:** long output (drafts, reports, test lists) goes in a file; messages and subagent reports stay short (about 40 lines).
- **Small tasks:** one slice of a milestone (about 6 to 8 criteria) per task; save work as you go, so a usage limit doesn't lose it.
- **Models** (details in `docs/PLANNING-SESSION.md`): Sonnet at medium effort by default; Opus for criteria, physics, design choices and stubborn failures.
- **Fresh chats:** start a new chat at each phase (criteria, tests, build, play-test fixes) and update the handoff file (`docs/PLANNING-SESSION.md` or `docs/BUILD-SESSION.md`) before you stop. Don't leave a chat idle for over an hour mid-task.
- **Keep the handoff current:** update your handoff file (`docs/PLANNING-SESSION.md` for planning, `docs/BUILD-SESSION.md` for building) and push whenever a task finishes, the user approves something or makes a decision, or the user says they're stopping. Record what was decided, what's in progress and what comes next, so a fresh chat can pick up from it alone. The user works intermittently, so assume any turn may be the last before a break. Replace what's out of date instead of adding to it; when a slice merges, move its section unchanged to `docs/history/`, which nobody needs to read whole.
- **CI costs minutes, the session doesn't:** run tests locally, but only what the change needs: unit tests, the slice's criteria (`npm run test:acceptance -- --ids …`) and the earlier milestones it touches (`--only`). CI's ready run is the full regression; a full local `test:all` needs a reason (`docs/TESTING.md` §7).
- **Long runs** (over about 2 minutes): `npm run test:frozen -- <script> [args]`, started as a tracked background task, never `nohup` (an untracked process dies about 5 minutes after the chat goes idle). Check `npm run test:status` before saying a run is going; after a restart, re-run with `--resume`. Open PRs as **drafts**: a draft runs only the quick job; marking it ready runs the full CI once. Don't push to a ready PR repeatedly; convert it back to a draft while fixing.
- **Merge only what was tested:** a merge to `main` doesn't re-run the heavy checks. Before merging, check whether `main` has moved since the PR's checks passed (`gh api repos/andmr-test-acct/Bridge-game/compare/main...<branch> --jq .behind_by`; anything above 0 means it has). If it has, update the PR from `main` (`gh api -X PUT repos/andmr-test-acct/Bridge-game/pulls/N/update-branch`, or merge `main` in and push) and wait for the checks to pass again.
- **Slow tests:** cap every slow call; prefer logic tests to browser tests where both work; when checking that new tests fail, use a short timeout. Browser tests use the fake clock (`tests/support/clock.ts`): never wait for a crossing in real time.
- **Screenshots:** `deviceScaleFactor: 1` for your own checks, 2 only for ones the user will see; compress before committing.
