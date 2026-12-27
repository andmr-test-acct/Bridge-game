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
- **`main` is `e4af85e`, at 532,453 bytes; the limit is 550,000** (the user, 2026-12-27). S4 to S8 are merged and "in-progress" for the user's play-tests (AC-S7-08, AC-S8-07).
- **S11, Destroy it's buttons:** criteria approved, tests merged (#152). **Build in draft #154** (`claude/s11-build`, `main` merged in): 533,872 bytes; lint, types, 903 unit, trace, S11 (12 logic, 20 browser), S9 logic and both size tests pass. Text-size change pushed; **approved: ready, then merge on a full pass**; then tell the main lane (SHA and size) and offer a play-test file.
- **Monster redraw:** Rumble A and Rift B2 at the pictured size, approved. **Codex builds it** on `codex/monster-redraw-build` from `monster-build-prompt.md` (with `monster-size-revision.patch`); await the SHA, then review, show the user its pictures and ask before a draft PR.
- **S9 rock fall:** PR A merged (#153). **PR B tests** (AC-S9-07 to 12) being written by the test-writer on `claude/s9b-tests` (local, `/home/user/Bridge-game-s11`); review, then ask before pushing. No new rock or meteor pictures for now; rocks brown `#5e4222` (criteria revised on that branch).
- **Order:** S11, the monster redraw, then S9 PR B.
- **Open with the user:** two trucks zoom the view out in Destroy it (as agreed for S8; they expected no zoom). Recommended: decide at the camera revisit after S9.
- **Backlog from the play-test:** save a free build and use it in Destroy it.
- **Later:** the snowstorm (after everything else); S7b.
- **Deferred until after S9 or S10:** size work, the CI trim and the M23 split (`docs/architecture/ci-trim.md`), and the AC-M2-07 flake.
- **Sessions:**
  - S5 PR B build chat `session_017SqYsercm8YPTdoSKJ3pAB`: done, and can be archived.
  - This coordinator is `session_017SqYseUawQXsDyAsau69Gq`; the main lane is told (26 December). The user allows it to push to `claude/modest-babbage-mbzc29`.
  - Old coordinator `session_017SqYsdu1bCYNN3qLFBByCk`: replaced.
