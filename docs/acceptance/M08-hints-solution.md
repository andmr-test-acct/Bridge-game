# M8: Hints and Show Solution, Acceptance Criteria

**Status:** Draft, awaiting approval
**Goal:** tiered hints, a see-through solution overlay, loading the solution into the editor, and tracking whether a level was passed with help (§8).

**Assisted rule (needs your confirmation):**
- A level is marked *assisted* when it is passed with a design that came from **Load into editor**.
- Copying the see-through overlay by hand **does not** count as assisted, because you still built the bridge yourself.
- The badge clears once the level is passed with a design that wasn't loaded from the solution.

## Hints
- **AC-M8-01** `[Browser]` (§8). *Given* a level with 3 hints, *when* **Hint** is pressed three times, *then* hints 1, 2 and 3 appear in order. After that the button is turned off and reads "No more hints".
- **AC-M8-02** `[Browser]` (§8). Hints already revealed stay visible after leaving the level and coming back, and after reloading the page.
- **AC-M8-03** `[Logic]` (§8, §13). The number of hints used for each level is stored, and `SimResult.hintsUsed` reports it.

## Show Solution
- **AC-M8-04** `[Browser]` (§8). **Show Solution** first asks for confirmation. The message explains that *loading* the solution marks the level as assisted, but viewing the overlay doesn't.
- **AC-M8-05** `[Browser]` (§8). The see-through overlay draws every member of the level's reference solution on top of the player's design, using that member's material colour. The player's design stays exactly as it was. The player can keep building while the overlay is showing, and can turn it on and off.
- **AC-M8-06** `[Browser]` (§8). **Load into editor** replaces the design with the reference solution. A single undo brings back the design from before.
- **AC-M8-07** `[Logic]` (§8). Every design records where it came from: `origin: 'player'` or `origin: 'solution'`. A design loaded from the solution stays `'solution'` even after later edits. Clearing the design starts a fresh `'player'` design.
- **AC-M8-08** `[Browser]` (§8). Passing with an `origin: 'solution'` design marks the level as assisted, and Level select shows the badge. Passing it again later with an `origin: 'player'` design clears the badge. Stars are awarded normally in both cases.
- **AC-M8-09** `[Logic]` (§8). A level is shown as having a solution only if it has at least one reference design. Show Solution is turned off when it doesn't.

## Implementation tests expected
- **Unit:**
  - revealing hints step by step, and saving that;
  - tracking where a design came from (`origin`) through every kind of edit;
  - the rules for setting and clearing the assisted flag.
- **Integration:**
  - the solution overlay, editing the design and the cost all working together;
  - loading the solution into the editor, then undoing it;
  - a result updating the assisted flag in progress.
- **E2E:** **WF-08** (getting help). It's extended in M9 with "Why this works".

## Manual sign-off
- [ ] The hint text reads well, and the hints get more helpful step by step.
- [ ] The overlay is easy to copy by hand without blocking your own design.
- [ ] You're happy with the assisted rule above.
