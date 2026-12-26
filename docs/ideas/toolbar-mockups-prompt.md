# Prompt: the toolbar, five layouts in the real game

You are the **toolbar mock-ups chat**. Branch: `claude/toolbar-mockups`, from `claude/modest-pasteur-46ep1k`. **The user asked for these on 2026-12-25: "yes - start the mockups. And also include the scenario where there are 5 materials so its realistic".** Mock-ups and a recommendation only: no change pushed to `src/`, tests, approved criteria or `main`, and no pull request. Nothing is agreed until the user says so, through the coordinator (session_017SqYsdqHNSCjpBk2Tk7GLh).

**Read first, narrowly:**
- `docs/ideas/toolbar-evaluation-brief.md`: the user's request in full, what to show, and a first look at the clashes. **It's your checklist.** Its "leaning" isn't a recommendation: judge for yourself.
- The study: `git show c86fd07:docs/design/toolbar-study/README.md`, its pictures in `screens/`, and its prototype.
- Our own two proposals, **which the user turned down**: the toolbar part of `docs/design/force-analysis/options.md`, pictures 08 to 13.
- `src/ui/toolbar.ts`, `layout.ts`, `layout-dom.ts`; the rules in force in `docs/acceptance/M20a-toolbar.md`.
- The approved Force Analysis: `docs/acceptance/M23-force-analysis.md`, AC-M23-64 to 72.

## The layouts
**A** (top bar), **B** (bottom dock), **C** (left palette), from the study; **H,** a hybrid of your own with the strongest parts of each; and **today's toolbar,** as the yardstick. Our two earlier proposals: one picture side by side with the rest is enough, and borrow from them if it helps.

The user likes all three of the study's. **Their worry is B and C: how they affect the tools and panels there already, and the space for building.** Answer that above all.

## What the game looks like when you start
- **Base:** `origin/claude/bridge-clear-and-honest` (the six fixes, being finished now: the price label, the reach circle), so the pictures show what's coming.
- **Force Analysis's new strip:** `docs/design/force-analysis/rough.patch` on `origin/claude/force-analysis-tests`, once it's there: fetch now and then. Until it is, do the other states first. If it still isn't there when all else is done, draw the strip from AC-M23-64 and pictures 16 and 17 at its largest approved height, and say so on the picture.

## Four materials, or five
*Changed 2026-12-25 by the user:* **"if needed, you can make a simplifying assumption that we will never show more than 4 materials at any given point. If that makes the UI design easier, record that as an assumption."**
- Design each layout for four. Try five once in each, on both sizes, say whether it fits, and keep one picture of it.
- If the recommended layout needs the assumption, record it at the top of `options.md`, with what it saves. If none does, don't use it.
- **Its cost:** a sandbox copy of a stone level shows five today (AC-M22-09, approved). Say how it could keep to four there. *Saved bridges are left out of this decision for now (the user, 2026-12-25).* The user decides, with the sandbox's team.

*What the brief said before, for the facts:*
**Five materials:** Road, Wood, Steel, Cable and Stone. It's real: a sandbox copy of the Stone arch or the Stone viaduct shows all five (`docs/acceptance/M22-sandbox-integration.md`), with the **vehicle picker, Speed and no budget** beside them. Show every layout in it, on **both sizes**: while building, with a piece picked (the prices of a swap on all five), and with Force Analysis open. Main levels always show four buttons, so four is the normal state, not three as in the study.

## Every state, for every layout
1. Building, four materials: the start, a piece being placed (Cancel, Mirror on, the price label).
2. A piece picked: the swap's price before you make it, and "Current" on its own material.
3. Force Analysis, all three views, while you edit: with a joint's diagram open, Erase and Undo still there.
4. Help me fix it, then Back to build to the same edit.
5. The hints and the level's instructions, with a piece picked.
6. The Test bar, the result, Replay.
7. Lower anchors (Soft ground), piers with price tags (River crossing), a long span, a tall bridge, level 1's guide.
8. The five materials: one picture (see above).

**Measure, don't judge by eye:** the scene left free for building (px and % of the screen) in each state; what's covered (joints, anchors, price tags, the vehicle, the guide); every control that moves, vanishes or takes one more press than today; buttons at least 44 × 44 px by touch. Put it in one table.

Every control of today needs a place in every layout: Levels, Undo, Redo, Clear, Fit view, the grid (View), Help, Force Analysis, Hint, Speed, Test, Build, Select, Erase, the materials, Lay road, Mirror, Cancel, the budget, the vehicle picker. Fit view is rarely used; Undo and Redo were hard to find on the iPad before (the user, play-testing). Keep the keyboard shortcuts.

## How
- **In the real game:** a throwaway worktree in your scratch folder, with one switch between the layouts. Never push that code.
- **Sizes:** 1366 × 768 with a mouse; 1024 × 768 with touch (`hasTouch: true`, or the buttons measure 28 px). Check 1280 × 720 for fit.
- **Never show or describe a solution of main levels 9 or 10,** and give no level's answer away: use wrong attempts or half-built bridges. The repository is public. No player names.
- **Pictures:** `docs/design/toolbar/`, JPEG, `deviceScaleFactor` 2, under 300 KB each. For the user: **at most 16**, each one state with the layouts side by side, readable on its own. The rest go in a `more/` folder.
- **The page:** `docs/design/toolbar/options.md`. First your recommendation, then the trade-offs, the table, the pictures, and numbered questions, each with a recommendation. Plain English, British spelling, short sentences. Say which approved criteria the recommended layout changes, and its size in bytes (a guess, or measured from your rough version).
- Also a **playable file** if it's cheap: one offline HTML with the switch, committed nowhere, so the user can try the layouts on their iPad. Tell the coordinator where it is, or how to build it.
- At most 3 browser workers; other chats are running. No subagents. **The account is close to its usage limit: commit and push after each state.**

## Report
Message the coordinator **twice**, about 12 lines each: when A, B, C and H are drawn in states 1, 3 and 8 (so a wrong turn is caught early), and when it's all done. Say what you couldn't check.
