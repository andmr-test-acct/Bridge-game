# Bridge game: notes for Codex

You are a **build session** working beside Claude Code sessions. Read `CLAUDE.md` first: its rules apply to you too, except where this file says otherwise. This file stays short on purpose.

## Your job
- Build one small, agreed task at a time, in `src/` or `tools/`, test-first. The task prompt sets the scope. If it needs more than that, stop and say so.
- You don't plan milestones. Approved criteria (`docs/acceptance/`) and acceptance tests (`tests/acceptance/`) are inputs: never change them, or their fixtures, without the user's agreement. If one looks wrong, stop and explain, with a proposed change.
- If a milestone's criteria or tests aren't on your starting branch, stop and say so. Don't write your own.

## What to read
- `docs/BUILD-SESSION.md`: only the "Start here", "Rules for a build session" and "Project facts" sections. The file is very long; don't read it whole.
- `docs/TESTING.md` §6 (conventions) and §7 (which tests to run).
- For a milestone, its criteria file and its tests. Use search for everything else.

## What doesn't apply to you in `CLAUDE.md`
- "Which chat are you?", the model choices, and Claude's subagents (`.claude/agents/`).
- The `gh api` commands, above all those with `/ccr/` in the path: they work only in Claude's cloud sessions.
- Updating the handoff files (see below).

## Avoiding clashes with Claude
- Work on your own branch, named `codex/<task>`, from the latest `main`. Never push to `main` or to a `claude/` branch.
- Don't edit `docs/BUILD-SESSION.md`, `docs/PLANNING-SESSION.md`, `docs/acceptance/README.md`, `tests/milestones.json`, `CLAUDE.md` or this file unless the task says to. Put your handoff in your final summary instead; a Claude session copies it across.
- Don't change physics (`src/physics/`, `src/core/trig.ts`), materials, vehicles, level files or calibration numbers unless the task says to. Small changes there force a lot of re-testing.

## Checks before you say it's done
- Always: `npm run lint`, `npm run typecheck`, `npm test`, `npm run trace`.
- Then the acceptance tests the change needs, chosen with `docs/TESTING.md` §7: `npm run test:acceptance -- --ids …` or `--only …`. Don't run the full `test:all` without a reason.
- Never skip, weaken or delete a test to get a pass. If a check fails or can't run, say so and show the output.
- Quote `npm run probe` output for any claim about what a design or level does.

## Pull requests
- Open one only when the user asks, and as a **draft**: a draft runs only the quick CI job, while a ready one runs the full CI and uses up Actions minutes. If you can't open a draft, tell the user before opening anything.
- End with a short summary in plain English and British spelling: what changed, which files, which checks ran and their results, what's left, and what the user should check by hand.
