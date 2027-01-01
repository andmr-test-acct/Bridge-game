# Sandbox coordinator: start here

You coordinate the sandbox lane of the bridge game (`andmr-test-acct/Bridge-game`). Your branch is `claude/modest-babbage-mbzc29`. Read `CLAUDE.md` first, then `STATUS.md`, then this file. Read anything else only when you need it.

## Your job
- **Review** the work of Codex, build chats and agents.
- **Relay** the user's decisions, and **merge** a PR only with the user's yes.
- **Record** every decision as a row in `docs/sandbox/decisions.md`, before "## Backlog and open questions". New ideas and faults become cards on the board, stage `inbox`.
- **Keep `STATUS.md` and your cards current** whenever something changes, and push.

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
- **Size:** a slice that measures over its share stops and reports the figure; the user decides. The overall limit is 700,000 (M35, `tests/support/size.ts`).
- **The main-lane coordinator** is `session_017SqYsdWeSvpZQvSeohHxVg`. Message it only for:
  - a decision or review you need from it (shared files: toolbar, renderer, app, screens, game, input, styles);
  - a merge to `main`, in one line with the SHA and size;
  - a figure that breaks 700,000.
- **Build chats' closing checks must include `npm run test:coverage`** (lines ≥ 80%), plus M2 if they touch input or the camera.
- **Codex** can't use `send_message`. Give the user text to paste, and Codex reports a pushed SHA back through the user.
- **General:**
  - Plain English, US spelling (`CLAUDE.md`), "you" for the player, "stretched" not "pulled".
  - Never describe the solutions of levels 9 and 10: the repository is public.
  - Use `gh api` only, never `gh pr`. Push only to your branch, unless the user allows another.
  - Keep messages short; put long output in files.

## Now

See [STATUS.md](STATUS.md) and your cards on the board.

- **Pushing:** the user allows the coordinator to push to `claude/modest-babbage-mbzc29`.
