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

**Coordinator:** `session_017SqYsc4K8NcNBBGYAFTV4a`; watching no PR. #155 (`6f530b4`), #157 (broken ends, `aa5ab25`) and #156 (`ac7e63a`) are merged; play-test file sent.

**First, do these.**
1. **S9 PR B is andmr-test-acct/Bridge-game#158** (`claude/friendly-gates-f1wa0x`, `d60dc16`, 540,063 bytes; this chat's branch, on top of Codex's `3defc34`). **Merge approved** (2026-12-27): mark ready after the quick check, merge on a full pass with behind_by 0, then tell the main lane and send the user a play-test file.

2. **S12 (save a free build):** Codex does all phases; the user was given the criteria prompt (`S12-criteria-prompt.md`). Review its SHA, then write the tests prompt. S10 stays reserved; S12 is the next free ID.
3. **Door subtitles** (yours to build, after #158): Build it "Build anything. Test cars, trucks and trains." Destroy it "Earthquakes, monsters and more!" Ask before a PR. **Built and tested** (unit, and S1, S2, S4, S6 browser tests): Build it "Your free build, Unlimited spending, Experiment!" (the user's choice), Destroy it "Earthquakes, monsters and more!". It's `door-subtitles-wip.patch` (applies to `d60dc16`). After #158 merges, restart `claude/friendly-gates-f1wa0x` from `main`, apply, push, and **ask before a PR**.

**State**
- `main` is `aa5ab25`, 535,763 bytes; the limit is 550,000. S4 to S8 and S11 are merged and "in-progress" for the user's play-tests (AC-S7-08, AC-S8-07).
- **S9 rock fall:** PR A merged (#153). PR B: tests merged (#156), **Codex builds it**. Rock fall's share may run a few hundred bytes over 6,500: the user decides then. When Codex reports: review, **check the pictures at a middle aim and on a long bridge** (the monster build missed the middle), show the user, then ask before a PR. The main lane reviews shared files.
- **Order:** S9 PR B (Codex), then its review and PR.
- **Open with the user:** two trucks zoom the view out in Destroy it (as agreed for S8; they expected no zoom). Recommended: decide at the camera revisit after S9.
- **Backlog from the play-test:** save a free build and use it in Destroy it.
- **Later:** the snowstorm (after everything else); S7b.
- **Deferred until after S9 or S10:** size work, the CI trim and the M23 split (`docs/architecture/ci-trim.md`), and the AC-M2-07 flake.
- **Sessions:**
  - The coordinator before this one, `session_017SqYseUawQXsDyAsau69Gq`, has stopped (it watched nothing and left no scheduled task).
  - S5 PR B build chat `session_017SqYsercm8YPTdoSKJ3pAB` and the old coordinator `session_017SqYsdu1bCYNN3qLFBByCk`: done.
- **Pushing:** the user allows the coordinator to push to `claude/modest-babbage-mbzc29`.
