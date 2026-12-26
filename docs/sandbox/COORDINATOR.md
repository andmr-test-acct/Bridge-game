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
- **`main` is `d3860df`, at 523,731 bytes.** S4, S5 and S6 are merged, and all are "in-progress" for the user's play-tests.
- **S6:** merged (andmr-test-acct/Bridge-game#146, +5,042 of 5,100). The main lane is told.
- **S8 tests:** approved; draft PR andmr-test-acct/Bridge-game#147 (`1496aad`, `main` merged in). Next: quick check, mark ready, full CI, then ask the user to merge. Then the S8 build.
- **S8 build:** Codex, when #147 merges. **Then give the user `docs/sandbox/S8-build-prompt.md`** (drafted; the user asked for it after the merge).
- **S7a tests:** written and reviewed, pushed to `claude/s7a-tests` (`fa13f59`). **Waiting for the user:** approve the tests; the extra earlier-test changes (AC-S4-01 top bar, AC-S4-09 and AC-S5-12 keyboard order); and three wording fixes in the S7a criteria (a redrawn highest-numbered piece keeps its ID; `getDestroyState()`; milestone `S7`). Then a PR after #147 (merge `main`, update `STATUS.md`). **Codex builds S7a** after that. Its build changes `src/game.ts` (`adoptSave`, the check in `back()`), which `AGENTS.md` keeps for Claude: the build prompt must allow those two changes, and the main lane reviews them.
- **Next, for the user to choose from (asked, not yet answered):**
  1. The S9 rock fall tests for PR A, with the test-writer agent. Nothing blocks them.
- **Later:** the S8 build; the S9 build (its measured size feeds the 531,000 raise); the snowstorm (after everything else); the play-test; S7b.
- **Deferred until after S9 or S10:** size work, the CI trim and the M23 split (`docs/architecture/ci-trim.md`), and the AC-M2-07 flake.
- **Sessions:**
  - S5 PR B build chat `session_017SqYsercm8YPTdoSKJ3pAB`: done, and can be archived.
  - This coordinator is `session_017SqYseUawQXsDyAsau69Gq`; the main lane is told (26 December). The user allows it to push to `claude/modest-babbage-mbzc29`.
  - Old coordinator `session_017SqYsdu1bCYNN3qLFBByCk`: replaced.
