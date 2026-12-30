# S18: the disaster stays until you change the bridge

**Approved by the user, 2026-12-30** (the criteria, the three points settled here, and the revisions listed below). Checked twice by the Help and Force Analysis redesign chat. Built 2026-12-30. Written 2026-12-30. Backlog card B-077. The user approved the wording and direction in the Help and Force Analysis redesign chat (section 5 of `docs/design/2026-12-help-and-forces-wording.md`, branch `claude/bold-archimedes-f3ne9j`), and asked for these rules on 2026-12-30.

Today, going to Edit after a disaster throws the run away, and the disaster's forces are gone as soon as you close Force Analysis. After this slice, both stay until you change the bridge.

**In:** the end card comes back; the disaster moment comes back; the new label.
**Out:** starting fresh on a stronger disaster, the new result lines, Why did it break? words and Help (later slices, card B-097 and the Help chat's order).

## Words

- **A change to the bridge:** anything that goes into Undo (add, remove, move, material, pier), Undo and Redo themselves, and picking another vehicle. Undoing a change doesn't take it back. Save a copy, selecting, Mirror, Speed and moving the view are not changes.
- **A finished run:** the latest disaster has ended and its end card has shown. *Revised 2026-12-30 (the Help redesign chat's check; the user agreed): "latest".*

## Criteria

- **AC-S18-01** `[Browser]` + `[Logic]` **The end card comes back.**
  - After a finished run, go to Edit by any route (the card's Edit, See it, or the dock's Edit after closing the card). If you don't change the bridge, Back to Destroy it, Back and Escape bring back the same end card: same heading, line and buttons.
  - Behind it, the bridge is as the disaster left it, damage, lying snow and a taken vehicle included. Watch again, the closest call, Why did it break?, Try Severe, Try Extreme, Try a truck and Reset work as they did before Edit. No confetti plays again (AC-S4-07).
  - While you're in Edit, the bridge shows whole, as today.
  - If the run had **not** finished when you pressed Edit, you come back to a whole bridge and a waiting car, as today.

- **AC-S18-02** `[Browser]` **What ends it.**
  - Change the bridge, then leave Edit: a whole bridge and a waiting car, as today.
  - Edit's Shake it! (Call it!, Let it snow!, Twist it!) starts a new run on a whole bridge, as today, changed or not.
  - **Reset** ends it too: after Reset, Edit and back gives a whole bridge and a waiting car, and Force Analysis shows no disaster moment.
  - **Another disaster**, on the same run too (the main button, Try Severe, Try Extreme, Try a truck), ends the earlier end card and Disaster moment. When it finishes, its own end card is the one kept, and Disaster moment comes back only after you press See it again. Until it finishes, the run is unfinished (AC-S18-01). See it still shows the first piece that broke since the bridge was whole, even if an earlier disaster broke it, as today. *Added 2026-12-30 (the Help redesign chat's check; the user agreed).*
  - Opening another bridge or leaving Destroy it ends it. Nothing is saved: reloading the page forgets it.

- **AC-S18-03** `[Browser]` **The disaster moment comes back.**
  - Once you've pressed See it, **Disaster moment** stays with that run: close Force Analysis and open it again, or go back to Destroy it and into Edit again, and it's there, with the broken piece picked, until what ends it (AC-S18-02 or a change).
  - It opens the same way See it does: How hard? or Stretched or squeezed?; if your last view was All the forces, How hard? that once, without saving it.
  - All the forces shows no disaster moment (AC-M23-67). Switch back to a simple view and Disaster moment is there again.
  - If you never pressed See it, Force Analysis in Edit opens as today, with the label below.
  - A break on the first frame still has no moment, with today's words.

- **AC-S18-04** `[Browser]` **The label.** In Destroy it's Edit, wherever Force Analysis isn't showing the disaster moment (All the forces included), the label reads **"Without the disaster"**, with the accessible name "Estimate, without the disaster."
  - It replaces "Estimate · leaves out disasters". It stays on one line, and both simple views keep one height of at most 160 px (AC-M23-64).
  - *Measured 2026-12-30 (DejaVu Sans, 1024 × 768 touch and 1280 × 720):* 164 px wide against 237 px today; "Disaster moment" is 143 px. All are 24 px high.
  - Force Analysis everywhere else is unchanged.

- **AC-S18-05** `[Build]` **Size.** At most **800 bytes** over the merge base, measured as in AC-S3-10. *A guess, not measured.* The Help redesign shares about 11,400 bytes of room under 650,000 (that chat's estimate).

## Approved criteria this revises (on your yes, dated, applied from the S18 build)

| Criterion | Today's words | Becomes |
|---|---|---|
| AC-S4-08 | Back, Escape and Back to Destroy it: "Either way the run starts fresh, waiting, with your edits." | Fresh only after a change, or if the run hadn't finished (AC-S18-01, 02). |
| AC-S4-08 | "Opening Force Analysis from the toolbar in Edit also gives Estimate." | After See it, it gives Disaster moment again (AC-S18-03). |
| AC-S4-08 | The label "Estimate · leaves out disasters" | "Without the disaster" (AC-S18-04). |
| AC-M23-67 | "Closing and opening from the toolbar also gives Estimate." | Not in Destroy it, after See it (AC-S18-03). |
| AC-S5-04 | "Put it back, or come back from Edit": the spot is kept and shown. | "Come back from Edit" means after a change, or with an unfinished run. Otherwise the run is as the card left it. |
| AC-S5-05 | "Coming back from Edit rebuilds the bridge whole and starts a new run" | The same, for an unfinished or changed run. A monster mid-visit is unfinished, so nothing else changes. |
| AC-S10-03 | "A whole bridge has no snow: after Reset, Edit, …" | "…Edit that changes the bridge…". Snow still doesn't show while you're in Edit. |

Checked and unchanged: AC-S10-11 and AC-S17-10 (Edit's button still takes you back and starts a new one).

## For the tests

- `tests/acceptance/s04/edit.spec.ts` asserts today's label and the fresh run: it needs dated revisions.
- Not checked yet: which other tests count on a whole bridge after Back to Destroy it. The test stage runs them.
