# The toolbar: what to do when its turn comes

**When:** after Force Analysis is built (the agreed order, row 2e in `docs/PLANNING-SESSION.md`). **The user, 2026-12-25: "review and act on them when we get to toolbar changes - doesn't need to interrupt current activity."** Then, the same day: **"yes - start the mockups. And also include the scenario where there are 5 materials so its realistic".** So the mock-ups are made now, in their own chat (`docs/ideas/toolbar-mockups-prompt.md`, branch `claude/toolbar-mockups`); building still waits its turn. No toolbar design is approved. Nothing here is built or turned into criteria before the user chooses.

**The study:** `docs/design/toolbar-study/README.md` on branch `codex/toolbar-design-study`, commit c86fd07 (an independent review, with 35 files: a PDF, an offline prototype and pictures). [Read it](https://github.com/andmr-test-acct/Bridge-game/blob/c86fd07f4ce9389c7f77d916a915c02f818bad35/docs/design/toolbar-study/README.md). It isn't merged here. **A:** two rows at the top. **B:** a dock along the bottom. **C:** a palette on the left.

## What the user said
- They **like all three.** Their main concern with B and C: how moving the toolbar affects the existing tools and panels, and the space for building.
- Evaluate them alongside our own proposals. (They turned both of ours down on 2026-12-25: use them only for comparison, and for parts worth borrowing.)
- **Open to a hybrid** with the strongest parts of each.
- **They want, before anything is settled:** a recommendation, the trade-offs, and integrated mock-ups on laptop and iPad.

- **An assumption we may use (2026-12-25), only if it makes the design easier: never more than four materials shown at once.** Not needed yet, so not in force. If it's used, it changes AC-M22-09 (a sandbox copy of a stone level shows five), which needs the user's agreement and the sandbox's team. Saved bridges don't count in this decision for now (the user, 2026-12-25).

## What to show, in the real game, not in isolation
Laptop 1366 × 768 (and check 1280 × 720), iPad 1024 × 768. The same state for each design, so they can be compared:
1. **Force Analysis,** all three views, while editing: Erase and Undo with a joint's diagram open.
2. **Help me fix it,** and the way back to the same edit.
3. **Hints and the level's instructions** (the left rail), with a piece picked.
4. **Replay,** the Test bar and the result.
5. **Lower anchors** (Soft ground) and **piers** (River crossing), with their price tags. Never show a solution of levels 9 or 10.
6. From the study: a long span, a tall bridge, a level with cable and one with stone, the sandbox's vehicle picker, Cancel and Mirror while placing, level 1's guide.

Mark every control that moves, disappears or takes an extra tap, and say how much of the scene is left for building in each state.

## First look by the coordinator, 2026-12-25 (from the pictures and the code; nothing tried in the game)
**What has changed since the study was drawn:** it assumes Force Analysis is a 72 px bar at the top. The approved design (AC-M23-64) moves it to a strip along the **bottom**, at most 160 px, or 200 px for All the forces.
- **It helps A.** The study's A is 135 px, over today's limit of 104. But today's toolbar with the analysis bar is up to 176 px, and that bar goes.
- **It makes B harder.** The dock (88 px, 16 px above the edge) and the strip want the same place, and the player is still editing. One above the other they'd take up to 264 px of an iPad's 768, or 304 with All the forces. The dock can't simply give way: Erase and Undo have to stay.
- **C** doesn't meet the strip, but meets the level note and the hints, which use the left rail (260 px on the iPad). The two together would take over 40% of its width.

**Other gaps in the drawings:**
- They show three materials. Main levels always show four buttons, and **a sandbox copy of a stone level shows all five, with the vehicle picker too.** As drawn, A's second row has no room for a fourth on the iPad.
- Speed, View (the grid), Fit view, Clear, Lay road and Cancel are in More, or not shown in the main pictures. Each needs a place.
- Hints open on the right in the drawings; in the game they're on the left.

**Worth having in any layout** (so a hybrid is likely):
- the price of a swap before you make it ("Steel +$200"), and "Current" on the piece's own material;
- one dark block for the tool in use, and a tick on the material;
- Mirror as a visible switch;
- a line that says what the current tool does.

**A leaning, not a recommendation:** A's place with B's and C's feedback, compared with B in the real game. The mock-ups may change it.

## How to do it
1. Force Analysis isn't built yet: use the rough version its tests chat makes, so that its strip is real.
2. A throwaway version of the real game for each layout, not redrawn pictures.
3. Use what the new players did with today's toolbar (`docs/ideas/2026-12-player-observation-sheet.md`: changing one piece, its cost, Mirror, Undo). The study asks for the same tasks on the new layouts.
4. **For Force Analysis's build brief:** keep the strip's place and height in the layout code (`src/ui/layout.ts`), in one spot, so that a dock could share the bottom later. No criterion changes for this.
5. Send the user one picture per message, with GitHub links too.
6. Measure the size of the chosen layout before its criteria are written.
