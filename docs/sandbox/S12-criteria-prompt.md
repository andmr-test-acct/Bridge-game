# S12 criteria prompt (Codex): save your free build

Paste into a fresh Codex session, **once andmr-test-acct/Bridge-game#158 is merged**.

You're the sandbox **CRITERIA** session for **S12: save your free build, and use it in Destroy it**. This session writes criteria only: no tests, no code.

**Branch:** `git fetch origin main claude/modest-babbage-mbzc29`, create `codex/sb-s12-criteria` from the latest `origin/main`, and push only to it. No PR.

## What the user asked for (27 December 2026)
"For a player to build a bridge in Build it, save it and then bring that up in Destroy it."

The coordinator's reading, which the user has not objected to: **add "Save a copy" to Build it**. The copy appears in Your bridges and on Destroy it's shelf. The free build itself is not listed in Destroy it, and saving never changes it.

## Read first
- `CLAUDE.md` and `AGENTS.md` (the sandbox sections).
- `docs/acceptance/S7a-save-a-copy.md`: reuse its name form, names, refusals, read-only and 100-bridge cases.
- `docs/acceptance/S4-destroy-it.md` (the shelf, question 12) and `S6-landing.md` (Build it, Carry on).
- `docs/acceptance/S1-sandbox.md` for storage rules, and `AC-M22` for the free build.
- Code, read only: `src/sandbox/save-copy.ts`, `src/sandbox/store.ts`, `src/ui/sandbox/destroy.ts` (the Save a copy form), `src/game.ts` (the `sandbox` place), `src/ui/toolbar.ts`.

## Write
`docs/acceptance/S12-save-free-build.md`, in the shape of the other sandbox criteria files: IDs `AC-S12-01` onwards, each tagged `[Logic]`, `[Browser]`, `[Build]` or `[Manual]`, short, in plain English with British spelling, "you" for the player. Include:
- where the button is (it must fit at 1024 × 768 and 1440 × 900; the toolbar is shared, so say what moves);
- what you see after saving (stay in your free build, or move to the copy);
- an empty free build;
- the vehicle saved with it;
- that the free build and campaign saves are unchanged;
- the approved criteria it touches, listed with the change each needs;
- a size limit for the slice, with your estimate (the whole file's limit is 550,000 bytes);
- your play-test.

Put each choice the user must make at the end as a numbered question with a recommendation.

## Rules
- Change nothing else except `docs/sandbox/STATUS.md`. Never describe the solutions of levels 9 and 10: the repository is public.
- When done, give the user the final pushed SHA. The coordinator reviews that SHA, then the user approves.
