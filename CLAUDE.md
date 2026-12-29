# Bridge game: notes for every session

A 2D bridge-building browser game, built milestone by milestone, test-first. TypeScript, Vite, Vitest, Playwright; plain DOM over one canvas; deterministic physics (fixed 1/60 s frames). This file loads into every session and subagent, so it stays short: follow the links for detail, and read only the sections you need.

## Which chat are you?
- **Campaign coordinator** (branch `claude/modest-pasteur-46ep1k`): the levels, the main screens and engineering. Settles decisions with the user, reviews other chats' work, and opens and merges the pull requests they approve. Start by reading `docs/PLANNING-SESSION.md`.
- **Sandbox coordinator** (branch `claude/modest-babbage-mbzc29`): the same for free build and Destroy it. Start by reading `docs/sandbox/STATUS.md` on that branch.
- **Planning chat**: criteria, failing acceptance tests and design docs, for a coordinator. Never changes `src/`. Start by reading `docs/PLANNING-SESSION.md`.
- **Build chat** (a `claude/bridge-mNN-build` branch): builds a milestone in `src/`. Start by reading `docs/BUILD-SESSION.md`.
- **Anything else** (like ways of working): say which branch you're on and what you'll change before changing it.

When a coordinator moves to a new chat or branch, it updates its line here.

## Where things are
| Need | Look in |
|---|---|
| Status of every milestone | `docs/acceptance/README.md` |
| What's to be done, and in what order | The backlog board ("The backlog", below); a dated copy is in `docs/BACKLOG.md`. The user's how-to is `docs/BACKLOG-GUIDE.md` |
| The public front page | `README.md`. Keep it short, with no counts or milestone status. The campaign coordinator updates it only when a main part of the game is added or changes |
| The user's vision for the game | `docs/VISION.md` (their words: never edit it) |
| The product and milestones | `docs/REQUIREMENTS.md` (§16 milestones). It's long: grep for the section, don't read it whole |
| Test process, gating, commands | `docs/TESTING.md` |
| A milestone's criteria | `docs/acceptance/MNN-*.md` (decisions at the top) |
| Lessons from M8 to M13 | `docs/LESSONS.md` |
| Design decisions and brief | `docs/design/decisions.md`, `docs/design/brief.md` |
| Milestone status for CI | `tests/milestones.json` |
| Roadmap and build order, and prompts for the next chats | The current order: "Build order (current)" in `docs/PLANNING-SESSION.md`; prompts and notes in `docs/ideas/` |
| Technical design questions (packs, module boundaries, what a change forces us to re-test) | the `architect` agent (`.claude/agents/architect.md`, Opus); its notes are in `docs/architecture/` |

## The backlog
**The board is the only live list of work:** https://claude.ai/artifact/4hXQHT5yZbZPDS8aBreL7Z (private to the user). Read and change it with the claude-artifacts tools `db_query` and `db_write`: slug `1df3e6ff-5da0-4f84-9e98-8f50628e9c00`, collection `cards`.
- **Not on the board, not in the backlog.** Never keep a second list in a chat, a handoff file or `docs/`. New ideas and faults go in as new cards, stage `inbox`, with the next free number (`B-nnn`; numbers are never reused).
- **Only the user sets the order.** Never change `rank`, or move a card into `next` or `later`, unless they ask. To propose it, write one line in the card's `suggest` field.
- **A card's place approves nothing.** Criteria, tests, pull requests and merges still need the user's yes.
- **Coordinators keep their own cards true** (`owner`: `campaign` or `sandbox`). At the start, read your cards in `now`, `waiting` and `next`. When something changes, move the card to `now`, `waiting` or `done`, and put its link in `link`. At most two cards each in `now`.
- **Other chats** report to their coordinator. Codex can't open the board: it reads `docs/BACKLOG.md`, and the coordinator updates the card.
- **Fields:** `cat` is `explore`, `understand`, `experiment`, `enjoy`, `ux` or `eng` (the first four show as Build, Discover, Create and Survive, the names to use with the user); `type` is `feature`, `fault`, `check`, `task`, `decision` or `idea`; `size` is `S`, `M` or `L`; `deps` lists card numbers. Send `update` with only the fields you change and `ifVersion` from your last read. Keep players' names and private details off it.
- **The copy:** whenever you update your handoff file and the board has changed, save the cards with `db_list` (`as_file: true`, `limit: 1000`) and run `npm run backlog:copy -- <that file>`.

## Rules that apply everywhere
- **Probe before you promise.** Before writing or disputing any number, failure, diagnosis card or "this level teaches X": `npm run probe -- <level-id>` (options: `--design <file>`, `--wrong <id>`, `--heavier 1.1`, `--margin`, `--level-file <file>`, `--json`). Quote what it prints.
- **Measure sizes in the test font.** Before asking the user to approve a width, height or spacing, measure it in the browser tests' font (DejaVu Sans, `docs/TESTING.md` §6), with the longest real label. Give the font, screen size and label with the number.
- **Approved criteria and acceptance tests change only with the user's agreement**, marked "*Revised YYYY-MM-DD (reason)*". Criterion IDs never change.
- **Style** for docs and messages: plain English, US spelling, short sentences, "you" for the player.
- **The user decides.** Give options with a recommendation, numbered so they can answer in one message.
- **`src/game.ts` doesn't grow with new features** (the user, 2026-12-29): a new one gets its own file in `src/game/`; `Game` gets one field for it, and callers use `game.<part>.<name>`, not a new pass-through. No line limit, and no split for its own sake.
- **Git:** work on your session's branch; open PRs only when asked; the user has limited GitHub access, so use `gh api` and give them text to paste.

## Keeping cost down (tokens and GitHub Actions minutes)
- **Read narrowly:** grep or read the section you need; use the Explore agent for broad searches. Don't re-read files already in the conversation.
- **Files, not chat:** long output (drafts, reports, test lists) goes in a file; messages and subagent reports stay short (about 40 lines).
- **Small tasks:** one slice of a milestone (about 6 to 8 criteria) per task; save work as you go, so a usage limit doesn't lose it.
- **Models** (details in `docs/PLANNING-SESSION.md`): Sonnet at medium effort by default; Opus for criteria, physics, design choices and stubborn failures.
- **Fresh chats:** start a new chat at each phase (criteria, tests, build, play-test fixes) and update the handoff file (`docs/PLANNING-SESSION.md` or `docs/BUILD-SESSION.md`) before you stop. Don't leave a chat idle for over an hour mid-task.
- **Keep the handoff current:** update your handoff file (`docs/PLANNING-SESSION.md` for planning, `docs/BUILD-SESSION.md` for building) and push whenever a task finishes, the user approves something or makes a decision, or the user says they're stopping. Record what was decided, how to resume what's in progress and the numbers of its cards, so a fresh chat can pick up from it and the board alone. The user works intermittently, so assume any turn may be the last before a break. Replace what's out of date instead of adding to it; when a slice merges, move its section unchanged to `docs/history/`, which nobody needs to read whole.
- **CI costs minutes, the session doesn't:** run tests locally, but only what the change needs: unit tests, the slice's criteria (`npm run test:acceptance -- --ids …`) and the earlier milestones it touches (`--only`). CI's ready run is the full regression; a full local `test:all` needs a reason (`docs/TESTING.md` §7).
- **Long runs** (over about 2 minutes): `npm run test:frozen -- <script> [args]`, started as a tracked background task, never `nohup` (an untracked process dies about 5 minutes after the chat goes idle). Check `npm run test:status` before saying a run is going; after a restart, re-run with `--resume`. Open PRs as **drafts**: a draft runs only the quick job; marking it ready runs the full CI once. Don't push to a ready PR repeatedly; convert it back to a draft while fixing.
- **Merge only what was tested:** a merge to `main` doesn't re-run the heavy checks. Before merging, check whether `main` has moved since the PR's checks passed (`gh api repos/andmr-test-acct/Bridge-game/compare/main...<branch> --jq .behind_by`; anything above 0 means it has). If it has, update the PR from `main` (`gh api -X PUT repos/andmr-test-acct/Bridge-game/pulls/N/update-branch`, or merge `main` in and push) and wait for the checks to pass again.
- **Slow tests:** cap every slow call; prefer logic tests to browser tests where both work; when checking that new tests fail, use a short timeout. Browser tests use the fake clock (`tests/support/clock.ts`): never wait for a crossing in real time.
- **Screenshots:** `deviceScaleFactor: 1` for your own checks, 2 only for ones the user will see; compress before committing.
