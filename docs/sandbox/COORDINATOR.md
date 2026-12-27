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
- **Size:** no shrinking work until after S9 or S10. A slice that measures over its share stops and reports the figure; the user decides. The overall 531,000 raise is put to the user by the main lane, with measured trials of S9 and S10.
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

## Now (26 December 2026)
- **`main` is `62ae4bf`, at 525,230 bytes.** S4, S5, S6 and S8 are merged, and all are "in-progress" for the user's play-tests.
- **S6:** merged (andmr-test-acct/Bridge-game#146, +5,042 of 5,100). The main lane is told.
- **S8 tests:** merged (andmr-test-acct/Bridge-game#147); the main lane is told.
- **S8 build:** merged (#149, `62ae4bf`), 525,230 bytes. AC-S8-07 is the user's play-test.
- **S7a tests:** merged (andmr-test-acct/Bridge-game#148); the main lane is told.
- **S7a build:** draft PR andmr-test-acct/Bridge-game#150 (`ddb05b1`, `main` merged in, 529,480 bytes, +4,250 of 5,000; main lane passed the shared files). Quick check, mark ready, full CI, then **ask the user to merge**. AC-S7-08 is the user's play-test.
- **Next, for the user to choose from (asked, not yet answered):**
  1. S9 PR A tests: **written, reviewed and pushed** (`claude/s9-tests`; 68 logic tests fail as expected, lint/types/901 unit/trace pass; trial scripts left off that branch). **Asked the user** to approve the assumptions (seed counter, CI group j) and a draft PR. The S9 build needs a raise of 531,000 first (about 535,980 with S7a and S8 measured; main lane's to propose).
- **Later:** the S8 build; the S9 build (its measured size feeds the 531,000 raise); the snowstorm (after everything else); the play-test; S7b.
- **Deferred until after S9 or S10:** size work, the CI trim and the M23 split (`docs/architecture/ci-trim.md`), and the AC-M2-07 flake.
- **Sessions:**
  - S5 PR B build chat `session_017SqYsercm8YPTdoSKJ3pAB`: done, and can be archived.
  - This coordinator is `session_017SqYseUawQXsDyAsau69Gq`; the main lane is told (26 December). The user allows it to push to `claude/modest-babbage-mbzc29`.
  - Old coordinator `session_017SqYsdu1bCYNN3qLFBByCk`: replaced.
