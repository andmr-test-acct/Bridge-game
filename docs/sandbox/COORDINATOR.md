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

## Now (26 December 2026)
- **`main` is `e4af85e`, at 532,453 bytes** (limit 550,000) (1,520 under 531,000). S4 to S8 are merged and "in-progress" for the user's play-tests (the user is play-testing the sandbox).
- **S6:** merged (andmr-test-acct/Bridge-game#146, +5,042 of 5,100). The main lane is told.
- **S8 tests:** merged (andmr-test-acct/Bridge-game#147); the main lane is told.
- **S8 build:** merged (#149, `62ae4bf`), 525,230 bytes. AC-S8-07 is the user's play-test.
- **S7a tests:** merged (andmr-test-acct/Bridge-game#148); the main lane is told.
- **S7a build:** merged (#150). AC-S7-08 is the user's play-test.
- **S9 PR A build:** `codex/s9a-build` at `1aa00d9`, reviewed 2026-12-27: lint, types, 902 unit, trace, 120 S9 logic and Chromium determinism pass; 532,408 bytes (+2,928), **1,408 over 531,000**. **Wording fixes done** (`d2c498a`, checked: 903 unit, 120 S9 logic). Main lane reviewed `1aa00d9`: no findings (a words-only change needs no re-read). It will send the new limit once the user decides. Still owed by the coordinator before the PR: the dated notes on AC-S3-02, 05, 06, 08 and AC-S5-01, 02. No PR yet (needs the user's yes).
- **#153 merged** (`e4af85e`): S9 PR A and the 550,000 limit; main lane told. **S9 PR B** (the screen and drawing) is still to be built, after S11 and the monster redraw.
- **Next, for the user to choose from (asked, not yet answered):**
  1. S9 PR A tests: merged (#151). **S9 PR A build:** `docs/sandbox/S9a-build-prompt.md` given to the user for Codex (`codex/s9a-build`); await the SHA. **It can't merge until 531,000 is raised** (main at 529,480; main lane's to propose).

**Play-test findings so far (2026-12-27):** (1) save a free build and use it in Destroy it (backlog). (2) Two trucks zoom out in Destroy it: as agreed for S8 (Destroy it framing unchanged), but the user had expected no zoom-out; **asked** whether to change it. (3) Show that the disaster button holds more choices (recommended: in S9 PR B; **asked**). (4) Redo the monsters' drawings, action kept (recommended: a pictures-only round first, then criteria and build; needs size; **asked**).

**Agreed for (3) and (4):** the arrow goes in S9 PR B (AC-S9-08 note, on this branch: **carry it to `main` with PR B's tests**). Monster pictures: the user has `docs/sandbox/monster-pictures-prompt.md` for Codex (`codex/monster-redraw-pictures`). **Order asked:** recommended monster build before S9 PR B; not yet confirmed. (5) Destroy it's buttons: agreed, written up as **S11** (`docs/acceptance/S11-destroy-buttons.md`, on this branch). **Approved 2026-12-27.** Tests: **#152 merged** (`93e89a5`, no game code). **Build in draft #154**, `main` merged in (S9 PR A): 533,872 bytes; lint, types, 903 unit, trace, S11 (12 logic, 20 browser), S9 logic and both size tests pass. **Asked:** "Temporary copy" text size, then ready and merge. **Order:** S11, then the monster redraw, then S9 PR B.
- **Later:** the S8 build; the S9 build (its measured size feeds the 531,000 raise); the snowstorm (after everything else); the play-test; S7b.
- **Deferred until after S9 or S10:** size work, the CI trim and the M23 split (`docs/architecture/ci-trim.md`), and the AC-M2-07 flake.
- **Sessions:**
  - S5 PR B build chat `session_017SqYsercm8YPTdoSKJ3pAB`: done, and can be archived.
  - This coordinator is `session_017SqYseUawQXsDyAsau69Gq`; the main lane is told (26 December). The user allows it to push to `claude/modest-babbage-mbzc29`.
  - Old coordinator `session_017SqYsdu1bCYNN3qLFBByCk`: replaced.
