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
- **`main` is `ebe7913`, at 523,731 bytes.** S4, S5 and S6 are merged, and all are "in-progress" for the user's play-tests.
- **S6:** merged (andmr-test-acct/Bridge-game#146, +5,042 of 5,100). The main lane is told.
- **S8 tests:** merged (andmr-test-acct/Bridge-game#147); the main lane is told.
- **S8 build:** draft PR andmr-test-acct/Bridge-game#149 (`c6173fd`, 525,230 bytes; reviewed here and by the main lane). Quick check, mark ready, full CI, then merge (**the user has said yes**). Full CI failed AC-M12-13 and -17; **the user agreed to point them at the real Free build** (pushed; M12 20/20 locally). Back to draft: quick check, mark ready, full CI, merge.
- **S7a tests:** merged (andmr-test-acct/Bridge-game#148); the main lane is told.
- **S7a build:** `codex/s7a-build` at `4e7665b`, +4,250 of 5,000 (527,981; 529,480 with S8). All checks pass here (S7, S1-S6, M12, M13, M20-M22). **The main lane passed the shared files.** Before merge: add a dated revision note to the `onScreen` / `toMatchObject` edits in `tests/acceptance/s07` (the user agreed the edits); no re-read unless `src/` changes beyond the merge of `main`. **The user said yes:** after #149 merges, merge `main` in, add the note, push, open a draft PR. Asked the user: a draft PR once S8 has merged? Merge `main` in first (`milestones.json`, `STATUS.md` conflict with S8). S9 will need a raise of 531,000.
- **Next, for the user to choose from (asked, not yet answered):**
  1. The S9 rock fall tests for PR A (AC-S9-01 to 06): **the user said yes**; start the test-writer on `claude/s9-tests` once #149 has merged. S8 took CI group i, so S9 needs group j. The S9 build needs a raise of 531,000 first (about 535,980 with S7a and S8 measured; main lane's to propose).
- **Later:** the S8 build; the S9 build (its measured size feeds the 531,000 raise); the snowstorm (after everything else); the play-test; S7b.
- **Deferred until after S9 or S10:** size work, the CI trim and the M23 split (`docs/architecture/ci-trim.md`), and the AC-M2-07 flake.
- **Sessions:**
  - S5 PR B build chat `session_017SqYsercm8YPTdoSKJ3pAB`: done, and can be archived.
  - This coordinator is `session_017SqYseUawQXsDyAsau69Gq`; the main lane is told (26 December). The user allows it to push to `claude/modest-babbage-mbzc29`.
  - Old coordinator `session_017SqYsdu1bCYNN3qLFBByCk`: replaced.
