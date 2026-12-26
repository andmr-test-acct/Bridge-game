# Bridge Builder toolbar review  |  H+ Light

**Please take H+ Light forward for the next design pass.** Keep H’s two rows of tools at the top during editing. Keep **Help me fix it** and the tip that comes back into Build at the bottom. Keep the bridge in the middle and the level instructions and hints on the left.

The player review favoured Light over Ink, supported the clearer toolbar and repair flow, and leaned towards H over B. The screenshots below update the earlier study to show **bottom repair guidance throughout**. They illustrate the direction for the main team. Exact spacing, copy, criteria and the file-size allowance still need review.

![Level 3 on a tablet with the light toolbar at the top, an unmarked bridge and an optional repair action at the bottom](01-repair.png)

[See the same repair on a laptop](01-repair-laptop.png) · [Start building](10-build.png) · [Team’s original five layouts and measurements](https://github.com/andmr-test-acct/Bridge-game/blob/0c82c3017a2c5dbedf1fca60a7e9dad4f8fe4b33/docs/design/toolbar/options.md)

## Why H and why Light

In playtests, players enjoyed Mirror once they found it. Some missed the extra hints. At Level 3, casual players struggled to turn a failure into a decision about wood or steel. The toolbar can make the next action visible while leaving the puzzle to the player.

- **H keeps familiar places.** The team measured 664 px of available scene height in a typical tablet build with H and 644 px with B. B may be easier to reach, but its dock competes with repair and analysis and adds a step for Speed and Clear. C also competes with the hint panel. Keep the bottom free for feedback.
- **Light makes the active tool stand out.** One dark segment identifies the current mode. A separate purple tick identifies the material. The bridge stays prominent. Carry forward the grouping, prices and switch from the other designs. One visual treatment is enough.

## What stays at the top

| Area | Recommended design |
| --- | --- |
| Puzzle row | Levels, level title, View, cost and remaining budget, Help, **Hint** with a bulb and count remaining, Force Analysis, quieter speed control, prominent **Test**. Keep Help and Hint adjacent. In the sandbox, make room for the vehicle picker and omit unavailable campaign actions. |
| Building row | Undo, Redo, subdued Clear with confirmation, then **Build / Select / Erase** as one group, material buttons, Lay road, **Mirror** and a reserved Cancel position. Keep each action one press away. |
| Materials | Use the bridge’s colours and textures, a name and a price per metre. On selection show **Current** and the signed cost of changing that whole piece. Distinguish **Locked** and **Too long**. Use fixed widths so prices and ticks never move adjacent controls. |
| Ordinary editing | Show one short cue just below the toolbar only when selecting, erasing or placing needs explanation. Leave it out during idle building. Keep existing placement, reach and cost feedback. Suppress duplicate cues during a guided repair. |

![Mirror switched on with a preview of both beams, a short instruction and Cancel in its reserved position](05-mirror.png)

**Mirror needs a first encounter.** Keep the labelled switch and preview both halves before placement. At the first useful symmetric build, try a one-time, dismissible cue such as “Mirror builds the other side too.” Check whether beginners discover it without a facilitator. Keep the shortcut for repeat players.

## What stays at the bottom

Keep the existing failure strip and its optional explanations, replay and route into Force Analysis. When a tip follows the player back to Build, replace the strip with **one compact action card** in the same lower area. Never stack it over another bottom panel. The first picture shows the example “Try a stronger material”.

1. **Select a piece** closes the tip and activates Select. **Got it** dismisses it without changing tools. Only offer the selection action when it fits the advice.
2. **Let the player choose.** Leave the bridge unmarked until they pick a piece. Link that piece to the material button with a purple, white-edged outline. Keep the separate failure marker in Where.
3. **Show the consequence before commitment.** In this example Wood is current and Steel adds $200. A material change updates the beam, budget and confirmation. Undo restores the original material and total. Let the player decide when to test again.

| 1 · Select is active | 2 · Player picks wood | 3 · Player changes to steel |
| --- | --- | --- |
| [![Choose any piece](02-select.png)](02-select.png) | [![Wood is current and Steel adds $200](03-wood.png)](03-wood.png) | [![Steel is current and the cost has increased](04-steel.png)](04-steel.png) |
| No beam preselected | $2,990 before the swap | $3,190 after the swap |

These three views keep the repair prompt at the bottom. Once the player leaves the guided action, ordinary editing resumes. Keep repair optional for independent solvers. Beginners and families get a concrete step, while curious learners can open Why or Force Analysis and optimisers can compare exact costs.

## Check the tightest layouts

![Five sandbox materials with Mirror on, a placement in progress and Cancel visible on the tablet](08-placement.png)

[Hint open alongside the bridge](06-hint.png) · [Five possible materials with a beam selected](07-five.png) · [1280 × 720 laptop during placement](09-laptop.png)

- Preserve the **104 px touch** and **84 px mouse** toolbar heights at the illustrated sizes. Use icons above labels on the tablet and beside labels on the laptop. Keep touch targets at least 44 × 44 CSS px. Reserve Cancel’s space even when hidden.
- Maintain one owner of the bottom area at a time. Check Force Analysis with a joint open, test results, Replay, the guide, Compare and sandbox disaster controls. Keep Undo and Erase usable where supported. Check the lowest anchors, deep piers and price tags with the repair card visible. Allow for the iPad safe area.
- Keep keyboard focus and Tab order predictable. Announce tool state, material, signed price and the result of an edit in words. Check high contrast, long amounts and reduced motion. Keep “Over by $11,111” if the full wording crowds the budget. Keep Clear beside Undo and Redo.

## What the team should resolve before building

1. **Reconcile the repair criteria.** [AC-M23-48](../../../acceptance/M23-help-me-fix-it.md) currently puts the returning card at the **top centre**. Propose changing its position and adding the optional action. Preserve existing eligibility, dismissals, guide priority and hiding in Force Analysis. Keep the [one-hint-at-a-time rules](../../../acceptance/M23-clear-and-honest.md). Entering Select alone must never spend a hint, alter stars, change the design or add an undo step.
2. **Update the toolbar proposal.** Review AC-M20-17/18/19/21 and AC-M13-03 against the revised order and labels. Cover swap arithmetic, unavailable materials, cue priority and the five-material case. Keep left-panel folding as a separate study.
3. **Measure before deciding on the cap.** The team’s trial put the six fixes plus rough Force Analysis at 469,477 bytes against 470,000, with rough H estimated at another 7,300 bytes. Measure the integrated build and bring back the smallest justified change. No increase is agreed here.
4. **Try it with players.** On a physical iPad and a laptop, ask a new player to build both sides, change one beam after a failure, predict the cost and undo it. Watch whether they find Mirror and the next hint unaided. Ask a returning solver to ignore the tip and continue. Check reach and mis-taps beside Mirror and Cancel.

**Evidence and scope.** These are browser mock-ups made in a temporary copy of the game. Simulated touch verified the Select → pick → Steel → Undo example and the laptop check verified dismissal. The example demonstrates editing, without claiming that one swap solves the level. Physical iPad usability and player discovery remain open. This handoff changes documentation and pictures only.
