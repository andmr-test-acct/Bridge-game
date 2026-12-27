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
- **Size:** no shrinking work until after S9 or S10. A slice that measures over its share stops and reports the figure; the user decides. The overall 550,000 (was 531,000) raise is put to the user by the main lane, with measured trials of S9 and S10.
- **The main-lane coordinator** is `session_017SqYsbz58ubzcrBR2j44oC`. Message it only for:
  - a decision or review you need from it (shared files: toolbar, renderer, app, screens, game, input, styles);
  - a merge to `main`, in one line with the SHA and size;
  - a figure that breaks 531,000.
- **Build chats' closing checks must include `npm run test:coverage`** (lines ≥ 80%), plus M2 if they touch input or the camera.
- **Codex** can't use `send_message`. Give the user text to paste, and Codex reports a pushed SHA back through the user.
- **General:**
  - Plain English, British spelling, "you" for the player, "stretched" not "pulled".
  - Never describe the solutions of levels 9 and 10: the repository is public.
  - Use `gh api` only, never `gh pr`. Push only to your branch, unless the user allows another.
  - Keep messages short; put long output in files.

## Now (27 December 2026)
- **`main` is `281029b`, at 533,915 bytes; the limit is 550,000** (the user, 2026-12-27). S4 to S8 and S11 are merged and "in-progress" for the user's play-tests (AC-S7-08, AC-S8-07).
- **S11, Destroy it's buttons:** merged (#154). The main lane is told; the user has the play-test file `bridge-game-play-test-281029b.html`.
- **Monster redraw:** **draft #155** (`codex/monster-redraw-build` 8be65fc, with the review fix and the AC-S5-10 note). **Approved:** ready after the quick check, merge on a full pass with `behind_by` 0; then tell the main lane (SHA and size) and give the user a play-test file.
- **S9 rock fall:** PR A merged (#153). **PR B tests** written and reviewed, local on `claude/s9b-tests` (57245ae, `/home/user/Bridge-game-s11`): 19 logic, 43 browser, `tests/s9-updates/s5.patch`; `main` stays green. **Waiting for the user:** AC-S9-07 vs S5's rule for Edit's button (tests follow S5), push and draft PR, who builds. Build notes: widen the chooser (three entries, `destroy.css`); `rocks` is null by 5.5 s and the ring then shows by `spot.shown`.
- **Order:** #155 and S9 PR B's tests (both under way), then S9 PR B, then the stretching-pieces fix (backlog).
- **Open with the user:** two trucks zoom the view out in Destroy it (as agreed for S8; they expected no zoom). Recommended: decide at the camera revisit after S9.
- **Backlog from the play-test:** save a free build and use it in Destroy it.
- **Later:** the snowstorm (after everything else); S7b.
- **Deferred until after S9 or S10:** size work, the CI trim and the M23 split (`docs/architecture/ci-trim.md`), and the AC-M2-07 flake.
- **Sessions:**
  - S5 PR B build chat `session_017SqYsercm8YPTdoSKJ3pAB`: done, and can be archived.
  - This coordinator is `session_017SqYseUawQXsDyAsau69Gq`; the main lane is told (26 December). The user allows it to push to `claude/modest-babbage-mbzc29`.
  - Old coordinator `session_017SqYsdu1bCYNN3qLFBByCk`: replaced.
