# Bridge Builder | Three toolbar designs for review

**For the main team.** All three directions are worth considering. The owner's main concern is whether moving the construction tools to the bottom (B) or the left (C) will displace existing tools or get in the way of placing pieces. Please show those interactions in the current game before choosing a layout. No design has been approved for implementation.

[Eight-page review (PDF)](Bridge-Builder-Toolbar.pdf) · [Interactive prototype (HTML)](Bridge-Builder-Toolbar.html) · [Main team's original options](team-options.jpg) · [All mock-ups](screens/)

**To try it**, open the HTML link, choose **Download raw file** in GitHub and open the downloaded file in a browser. It runs offline. Choose a task and switch A / B / C without changing the bridge. Try **Change material**, tap Steel and Undo, then try **Mirror preview**. Use **Hide task prompts** during observation. [Preview the controls](screens/interface.png).

![The same two-metre wood beam selected in the top bar, bottom dock and material palette](Bridge-Builder-Options.png)

## Recommendation

Test **B against A** first. B separates making the bridge from managing the puzzle. A gives us a way to measure how much better grouping, state and cost feedback can achieve with familiar placement. Keep C in the comparison if beginners still hesitate between picking a material and starting to draw.

**The deciding question** is whether a player can carry out an idea, see the effect on the bridge and undo it without losing their place. If B adds friction when inspecting or fixing a bridge, keep A's placement and borrow B's price feedback and visible Mirror switch. A successful layout should preserve the solver's pace and give newcomers a way forward.

### What the original designs address

![Original toolbar and the main team's two proposals](team-options.jpg)

The team's first proposal makes the active tool and material easier to distinguish. Most controls still compete for attention. The second explains what Select does. Its missing frame is **after a player taps a beam**. Materials matter most at that moment. If they disappear while selecting, show precisely when they return, how a player recognises the current material and what a swap would cost.

Compare the same state in every proposal. The original sheet shows different combinations of Build, Select and analysis, which makes layout differences harder to judge.

## What moves, and what might get in the way

The current [layout rules](../../../src/ui/layout.ts) and [panel placement](../../../src/ui/layout-dom.ts) reserve space around the bridge. These mock-ups redraw Level 3 in isolation. They have not been integrated with the game's panels. The dimensions below describe the concepts and the code at [main 9209742](https://github.com/andmr-test-acct/Bridge-game/tree/92097425f56b7b11d89df86a1da2345b84447bed).

| Design | Benefit | Existing constraint | Please demonstrate |
|---|---|---|---|
| **A · Familiar top bar** | Solvers keep the building tools and history near familiar positions. | The concept uses 66 + 69 = 135 px. The current top bar is capped at 104 px at the target widths. Force Analysis can occupy another 72 px. | Fit the two rows without shrinking touch targets, or show the cost of reserving more height. Check a tall bridge, the guide and the analysis bar. |
| **B · Bottom dock** | Beginners and families get Undo, modes, materials and Mirror together. | The 88 px dock sits 16 px above the bottom. The existing bottom area hosts the free body diagram, results, Replay and Help me fix it. The guide can also sit low on screen. | Swap the dock out when leaving Build. Show how to edit with analysis open, especially Erase and Undo with a joint diagram visible. Check low anchors, pier prices, Cancel and finger clearance. |
| **C · Material palette** | Picking a material starts drawing. The palette can explain the difference between placing and replacing. | The 172 px palette starts 16 px from the left. The existing left rail already takes 260 px on iPad or 300 px on laptop for the level note or hints. | Try a shared or switchable rail. Open a hint, return to the selected beam and change its material. Keep the start bank and both endpoints reachable on long spans. Explain how to leave Select. |

**A useful distinction for B.** Results and Replay can replace building tools because the player has stopped building. Force Analysis is different. Players can still edit. A layout that hides Erase or Undo when a joint is selected risks reintroducing a problem from the earlier playtests.

### A · Top bar

![Option A with a selected wood beam, the active Select tool and the cost of each replacement](screens/Aedit.png)

Keep navigation, Help, Hint and Test above the tools. Group Build, Select and Erase. A dark segment shows the active tool and a tick marks the material. This is the least disruptive change in placement. It still asks the player to scan two rows.

### B · Bottom dock

![Option B separates the upper bar from the editing dock and shows the selected beam's cost](screens/Bedit.png)

Keep the level, budget, Help, Hint, Forces and Test above the bridge. Use the dock for repeat actions. Watch whether a player sees the cost change while the remaining budget is at the other end of the screen. In Sandbox, the disaster controls could take the dock's place during an event. Keep the editor consistent across both modes.

### C · Material palette

![Option C uses a vertical material palette headed Change piece to and an explicit Done button](screens/Cedit.png)

Choosing Wood starts drawing when nothing is selected. With a piece selected, the heading changes to **Change piece to** and prices show the difference. Done returns to drawing. This changes how the player thinks about Build and needs the most testing. Preserve the Build shortcut.

## Behaviours worth keeping in any layout

| Player moment | Suggested behaviour |
|---|---|
| [First move](screens/Bstart.png) | Put Lay road beside the immediate goal. When it goes away the regular tools stay put. Preserve manual building and the full level note. |
| [Repeat a placement](screens/Bmirror.png) | Give Mirror a clear on/off state. Preview the reflection only after the player proposes a piece. Show the combined cost, exclude duplicates and undo the pair together. Cancel stops placement without changing the Mirror setting. |
| [Select](screens/Bpick.png) → [inspect](screens/Bedit.png) → [change to steel](screens/Bsteel.png) | Show the effect before committing. A 2 m wooden piece costs $100. Steel costs $300, so show **+$200**. The total changes from $2,990 to $3,190. The player chooses the piece. |
| [Learn a tool](screens/Bhelp.png) or [ask for a clue](screens/Bhint.png) | Keep Help and Hint distinct and discoverable. Reveal [one hint at a time](screens/Breveal.png). The sample text illustrates the interaction. Keep the approved puzzle wording and assistance rules in the game. |
| [Erase](screens/Berase.png) and recover | Keep Undo and Redo visible, Cancel reachable, and Clear separate and confirmed. Retain keyboard shortcuts, focus order, zoom, Fit view and grid adjustment. Check the effect of moving speed into More. |
| Test and recover | Keep Test prominent. Show the return to the same edit after a failed crossing, Where, analysis, Help me fix it and Replay. Preserve the vehicle, markers and camera context. |

## Full comparison by state

| State | A · Top | B · Bottom | C · Side |
|---|---|---|---|
| First move | [A](screens/Astart.png) | [B](screens/Bstart.png) | [C](screens/Cstart.png) |
| Build | [A](screens/A.png) | [B](screens/B.png) | [C](screens/C.png) |
| Mirror preview | [A](screens/Amirror.png) | [B](screens/Bmirror.png) | [C](screens/Cmirror.png) |
| Select before picking | [A](screens/Apick.png) | [B](screens/Bpick.png) | [C](screens/Cpick.png) |
| Piece selected | [A](screens/Aedit.png) | [B](screens/Bedit.png) | [C](screens/Cedit.png) |
| Erase | [A](screens/Aerase.png) | [B](screens/Berase.png) | [C](screens/Cerase.png) |
| Hint | [A](screens/Ahint.png) | [B](screens/Bhint.png) | [C](screens/Chint.png) |
| Laptop | [A](screens/Abig.png) | [B](screens/Bbig.png) · [editing](screens/Blaptopedit.png) | [C](screens/Cbig.png) |

## What to bring back

1. **Show the whole game at 1024 × 768 and on a laptop.** Include a low support in Soft ground, a purchased pier in River crossing, a long span and a tall bridge. Include a level with Cable or Stone and Sandbox vehicle selection. Keep touch controls at least 44 × 44 CSS px. Show how the camera reserves space when panels open.
2. **Demonstrate the transitions.** Lay road → build with Mirror → cancel. Select → change material → undo. Hint → return to the same edit. Test → Help me fix it → Where → Force Analysis → erase → undo → retry. Include keyboard and touch. Flag any control that moves, vanishes or takes an extra tap.
3. **Observe before coaching.** Ask fresh players to start a crossing, change one specified beam to steel and predict the cost, add matching pieces on both sides, then find tool instructions without revealing a puzzle clue. Vary which layout appears first. Record wrong-mode taps, accidental hints, blocked targets, recovery and time to the first intentional edit.
4. **Check different needs.** Independent solvers should retain speed and discovery. Beginners and casual players should start and recover unaided. A younger child should be able to take a turn. An older pair should be able to predict and test one change. Optimisers should trust the price and Undo.

**Scope of evidence.** The self-contained HTML uses sample pieces and the game's material prices. Scripted Chromium checks covered the main example interactions at 1024 and 1366 px widths. Full drawing, physics, saving, actual panel coexistence and physical iPad usability remain untested in these concepts. The PDF's preference for B is a hypothesis. Please return a recommendation with the trade-offs before changing any criteria.

[Campaign usability feedback](https://github.com/andmr-test-acct/Bridge-game/blob/734383d0c16d9eff5b7e7dee69f44200a2035edd/docs/ideas/Campaign-UX-Response.md) · [Shared decisions with Sandbox](https://github.com/andmr-test-acct/Bridge-game/blob/734383d0c16d9eff5b7e7dee69f44200a2035edd/docs/ideas/Shared-UX-Decisions.md)
