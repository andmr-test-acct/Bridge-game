# Bridge game: notes for Codex

You are a **build session** working beside Claude Code sessions. Read `CLAUDE.md` first: its rules apply to you too, except where this file says otherwise. This file stays short on purpose.

## Your job
- Build one small, agreed task at a time, in `src/` or `tools/`, test-first. The task prompt sets the scope. If it needs more than that, stop and say so.
- You don't plan milestones. Approved criteria (`docs/acceptance/`) and acceptance tests (`tests/acceptance/`) are inputs: never change them, or their fixtures, without the user's agreement. If one looks wrong, stop and explain, with a proposed change.
- Within that scope, make routine implementation decisions yourself (names, file layout, helper functions, test structure), following the code around you. Mention any that matter in your summary. Stop and ask only when a choice would change the scope, what the player sees beyond what was asked, a criterion, an approved test or a number.

## Two kinds of task
- **Standalone maintenance** (a tool fix, a small refactor, a bug): the task prompt is the whole specification. It needs no milestone criteria, no acceptance tests written beforehand and no milestone status change. Write your own unit or integration tests, and see them fail first.
- **Milestone build** (the prompt names a milestone or `AC-M…` IDs): the approved criteria and their failing acceptance tests must already be on your starting branch. If they aren't, stop and say so. Don't write your own.

If the prompt doesn't say which it is and names no criteria, treat it as standalone maintenance.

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
- Commit finished work and push it to that branch without asking. If the task or the app gives you a different branch, use that one and say so. Pushing a branch doesn't start CI; opening a pull request does.
- **If you can't push** (no GitHub write access), keep the commits on your local branch, and don't open a pull request to get round it. Say that the push failed, quote the error, and give the user the work as a patch (`git format-patch origin/main --stdout`) or through the app's own way of sharing changes.
- Don't edit `docs/BUILD-SESSION.md`, `docs/PLANNING-SESSION.md`, `docs/acceptance/README.md`, `tests/milestones.json`, `CLAUDE.md` or this file unless the task says to. Put your handoff in your final summary instead; a Claude session copies it across.
- Don't change physics (`src/physics/`, `src/core/trig.ts`), materials, vehicles, level files or calibration numbers unless the task says to. Small changes there force a lot of re-testing.

## Checks before you say it's done
- Always: `npm run lint`, `npm run typecheck`, `npm test`, `npm run trace`.
- Then the acceptance tests the change needs, chosen with `docs/TESTING.md` §7: `npm run test:acceptance -- --ids …` or `--only …`. Don't run the full `test:all` without a reason.
- Never skip, weaken or delete a test to get a pass. If a check fails or can't run, say so and show the output.
- Quote `npm run probe` output for any claim about what a design or level does.

## Pull requests
- Open one only when the user asks, and as a **draft**: a draft runs only the quick CI job, while a ready one runs the full CI and uses up Actions minutes. If you can't open a draft, tell the user before opening anything.

## Final handoff
- **Branch and commit:** the branch name, the full SHA of its last commit, the `main` commit it started from, and whether it was pushed.
- **Summary,** short, in plain English and British spelling: what changed, which files, which checks ran and their results, what's left, and what the user should check by hand.
