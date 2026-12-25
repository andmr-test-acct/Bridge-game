# Prompt: mock-ups for a simpler Force Analysis and the toolbar

You are the **design chat** for Force Analysis and the toolbar. Branch: `claude/force-analysis-design`, from `claude/modest-pasteur-46ep1k`. The user asked for these mock-ups on 2026-12-25. **Mock-ups and options only.** Don't change `src/`, tests, approved criteria or `main`, and open no pull request. Nothing you propose is agreed until the user says so, through the coordinator chat (session_017SqYsdqHNSCjpBk2Tk7GLh).

## What it's for
Players find Force Analysis overwhelming. The user wants it **approachable, with its engineering depth kept**. The test: after a fall, a beginner can point to a weak place, change one thing on purpose and test again, without reading an equation. An engineer still gets to everything, fast.

## Read first (grep, don't read whole)
- The reviewer: `git show origin/codex/campaign-sandbox-ux-review:docs/ideas/Campaign-UX-Response.md` (§2 above all), and `Shared-UX-Decisions.md` §3 beside it. The first brief: §5 and §7 of `docs/ideas/Bridge-Builder-Campaign-Usability-Brief.md` on `origin/codex/campaign-usability-brief-8f4795e`.
- What we checked: `docs/ideas/2026-12-campaign-review-response.md` (points 7 to 9).
- Earlier thinking: `git show origin/claude/player-feedback:docs/ideas/2026-12-player-feedback.md` (proposal D, F4, F9).
- The rules in force: `docs/acceptance/M04-force-analysis.md` (AC-M4-12 to 24), M13 (AC-M13-16, 17, 25), `M23-help-me-fix-it.md` (AC-M23-45, 48), `M20a-toolbar.md`.
- The sandbox's results: `docs/design/sandbox-disasters/` (04b, 05b) on `origin/claude/modest-babbage-mbzc29`.

## Part 1: Force Analysis (first; send it as soon as it's ready)
Use **one real failed attempt in every view** (level 3, all wood: `tests/fixtures`, the save in the all-wood fixture) and the **road-only level 1** bridge, which folds with nothing broken. Show the route: Help me fix it → Where → Open Force Analysis → edit → Test.

1. **How close is it to the limit?** The first view: a capacity scale you can read, the hardest-working piece picked, where the vehicle is, one short sentence. When the bridge moves freely, say what can move and show no percentage. Say plainly when it's an estimate and when it's what a test recorded.
2. **Is it pulled or squeezed?** Labels and direction cues for pulled, squeezed and slack.
3. **How do the forces balance?** The free body diagram, arrows, kN, reactions and load cases: all kept, one press away, and remembered for people who use them.

**Red means two things today:** over 90% used in a test, squeezed in Force Analysis. Propose one meaning for capacity on every screen, with a key and a second cue that isn't colour. Squeezed isn't the same as in danger. The sandbox shares this key, so show it beside their mock-up.

Give **two options and a recommendation** for the first view. For each: what a beginner sees, what an engineer presses to get back to today's view, which approved criteria it would change, and a guess at its size in bytes (say it's a guess).

**Rules:**
- **Never give the answer.** No list of weak pieces, no "make this steel". The user took out marks that gave the answer away on level 3: read AC-M23-45's note. Say so if a view comes close: the picture of every piece's load is today's Force Analysis, but the first view shouldn't point to more than one piece.
- Ordinary Force Analysis never includes shaking or any other disaster.
- Marks clear on Back to build (AC-M23-48). You may mock up an optional "Keep this mark", for the failure just seen, as a separate question.

## Part 2: the toolbar
Build, Select and Erase apart from the materials; the tool and material in use obvious ("Building with wood"); Test, Lay road, Undo, Mirror, Help and Hint easy to find. Show selected, disabled and highlighted states without relying on colour, a crowded joint by touch, and the state after Try it → Lay road with Steel still picked. Say what to do about that last one, but recommend watching new players before changing it. Keep familiar places and shortcuts unless there's a good reason. Recent decisions by the user: Undo and Redo made easier to find, Fit view and the grid moved into View, Help in the toolbar.

## How
- **Draw it in the real game:** a throwaway worktree in your scratchpad, changed there and photographed. Never push that code.
- **Sizes:** 1366 × 768 with a mouse and 1024 × 768 with touch (Playwright `hasTouch: true`; without it the buttons measure 28 px and you'll report a false fault). Check 1280 × 720 for fit.
- **Never show or describe a solution to levels 9 or 10.** The repository is public. No player names.
- Pictures: `docs/design/force-analysis/`, JPEG, `deviceScaleFactor` 2 for the ones the user will see, about 12 in all, each under 300 KB. The options page: `docs/design/force-analysis/options.md`, short, plain English, British spelling, "you" for the player, with numbered questions and a recommendation for each.
- **Keep cost down:** the account is close to its weekly limit. No subagents, few test runs. Commit and push after each part.

## Report
Message the coordinator once after Part 1 and once after Part 2: the commit, the recommendation in a few lines, the questions for the user, the criteria affected, and anything you couldn't check. End commit messages with the attribution lines your own instructions give.
