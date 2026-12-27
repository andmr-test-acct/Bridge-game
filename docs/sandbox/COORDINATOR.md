# Sandbox coordinator: start here

You coordinate the sandbox lane of the bridge game (`andmr-test-acct/Bridge-game`). Your branch is `claude/modest-babbage-mbzc29`. Read `CLAUDE.md` first, then this file. Read anything else only when you need it.

## Your job
- **Review** the work of Codex, build chats and agents.
- **Relay** the user's decisions, and **merge** a PR only with the user's yes.
- **Record** every decision as a row in `docs/sandbox/decisions.md`, before "## Still open". Backlog items go under "## Backlog".
- **Keep this file's "Now" section current** whenever something changes, and push it.

## Rules
- The user decides. Give numbered options with a recommendation.
- Don't read a combined "yes" as covering separate questions: ask which.
- **Approved criteria and tests** change only with the user's yes, marked "*Revised YYYY-MM-DD (reason)*". Criterion IDs never change.
- **PR flow:**
  1. Open the PR as a draft.
  2. Wait for the quick check.
  3. Mark it ready: `gh api -X POST repos/andmr-test-acct/Bridge-game/pulls/N/ccr/ready_for_review`.
  4. Merge on a full pass with behind_by 0: `gh api -X PUT .../pulls/N/merge -f merge_method=merge -f sha=<head>`.
  - Re-run a failed job at most once. AC-M2-07 (Space and left drag) is a known flake: re-run it once.
- **Size:** no shrinking work until after S9 or S10. A slice that measures over its share stops and reports the figure; the user decides. The overall limit is 550,000.
- **The main-lane coordinator** is `session_017SqYsbz58ubzcrBR2j44oC`. Message it only for:
  - a decision or review you need from it (shared files: toolbar, renderer, app, screens, game, input, styles);
  - a merge to `main`, in one line with the SHA and size;
  - a figure that breaks 550,000.
- **Build chats' closing checks must include `npm run test:coverage`** (lines ≥ 80%), plus M2 if they touch input or the camera.
- **Codex** can't use `send_message`. Give the user text to paste, and Codex reports a pushed SHA back through the user.
- **General:**
  - Plain English, British spelling, "you" for the player, "stretched" not "pulled".
  - Never describe the solutions of levels 9 and 10: the repository is public.
  - Use `gh api` only, never `gh pr`. Push only to your branch, unless the user allows another.
  - Keep messages short; put long output in files.

## Now (27 December 2026, handed over to a new chat)

**First, do these.** Both merges are approved by the user (rows dated 2026-12-27 in `decisions.md`).
1. `subscribe_pr_activity` for #155 and #156 (the old chat has stopped watching).
2. **#155, the monster redraw** (`codex/monster-redraw-build`, head `8be65fc`): marked ready, full checks running. On a full pass with behind_by 0, merge with `sha`. Then tell the main lane (merge SHA; 535,632 bytes) and send the user a play-test file (`npm run build:single` from `origin/main`).
3. **#156, the S9 PR B tests** (`claude/s9b-tests`, head `9897cf9`): draft. After the quick check, mark ready. After #155 merges it is behind: update it from `main` (`gh api -X PUT .../pulls/156/update-branch`), wait for the checks again, merge. Tell the main lane.
4. When #156 is merged, give the user this text for Codex:
   > Please build S9 PR B. Run `git fetch origin main claude/modest-babbage-mbzc29`, then read and follow `git show origin/claude/modest-babbage-mbzc29:docs/sandbox/S9b-build-prompt.md`. Push only to `codex/s9b-build`, open no PR, and give me the final SHA.
5. Tell the main lane your session ID.

**State**
- `main` is `281029b`, 533,915 bytes; the limit is 550,000. S4 to S8 and S11 are merged and "in-progress" for the user's play-tests (AC-S7-08, AC-S8-07).
- **S9 rock fall:** PR A merged (#153). PR B: tests in #156, **Codex builds it**. Rock fall's share may run a few hundred bytes over 6,500: the user decides then. When Codex reports: review, **check the pictures at a middle aim and on a long bridge** (the monster build missed the middle), show the user, then ask before a PR. The main lane reviews shared files.
- **Order:** #155 and #156, then S9 PR B, then the stretching-pieces fix.
- **Stretching pieces** (the user, queued after S9 PR B): see the backlog row in `decisions.md`. Shared code; the main lane reviews.
- **Open with the user:** two trucks zoom the view out in Destroy it (as agreed for S8; they expected no zoom). Recommended: decide at the camera revisit after S9.
- **Backlog from the play-test:** save a free build and use it in Destroy it.
- **Later:** the snowstorm (after everything else); S7b.
- **Deferred until after S9 or S10:** size work, the CI trim and the M23 split (`docs/architecture/ci-trim.md`), and the AC-M2-07 flake.
- **Sessions:**
  - The coordinator before this one, `session_017SqYseUawQXsDyAsau69Gq`, has stopped (it watched nothing and left no scheduled task).
  - S5 PR B build chat `session_017SqYsercm8YPTdoSKJ3pAB` and the old coordinator `session_017SqYsdu1bCYNN3qLFBByCk`: done.
- **Pushing:** the user allows the coordinator to push to `claude/modest-babbage-mbzc29`.
