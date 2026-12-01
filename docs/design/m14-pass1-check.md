# M14 pass 1: design check of five decisions

Read: the decisions section and probe notes of `docs/acceptance/M14-visual-polish.md`, and brief §1.3, §3.8, §4. No screenshots, no build. Numbers below come from the draft's own probe notes; anything else is marked "needs probing".

## 2. Member widths (capped)
**Agree with the cap; add three guards.**
- A cap is right. At 400 px/m an uncapped road is 156 px wide and hides everything. By my arithmetic the caps bite from about 58 to 70 px/m, so they apply just above the default 50 px/m. Zooming in then barely thickens members. That is fine, but say so in the criterion, so nobody reads it as a bug.
- Fixed pixel widths would lose the "road is thickest, cable thinnest" ordering only if the ratios were wrong; they would also stop the bridge feeling bigger as you zoom out. Keep metres plus the cap.
- **Joints can be swallowed.** The brief's joint radius is max(4 px, 0.12 m). At 60 px/m that is 7 px, so a 14 px joint sits on a 24 px road and is mostly hidden. Players need to see joints to tap them. Suggest: joint radius at least half the widest member joined, or at least 8 px. Needs a look at a road joint at the default zoom.
- **Touch selection.** "Half the drawn width" gives a cable a 3 px radius, far below 44 px. On an iPad, keep a minimum hit radius (about 22 px) whatever the width, and prefer the nearest member when several overlap. Check the existing touch criteria (M12) still hold.
- **Stress colour on thin members.** Confirm whether the 6 px cable is the fill or includes the outline. If the fill is only 1 px, the band colour is unreadable. Rule C2 only tests colour against ink, not area. Needs a pixel-level check once built: the fill should be at least 3 px wide in Test mode.

## 3. What falls below the floor
**Agree with (a): hide below the floor or water line, with a splash or dust puff.**
- It is honest: what you see matches the hook's positions, and the player learns that a failure means it is gone. Resting wreckage (b) would show a pile the physics doesn't have.
- Player risk: on a canyon level the floor is deep (14 m), so the failure may be invisible and the puff comes from below the frame. Keep the brief's "puff rising from the bottom edge", and consider holding the camera or the result panel for about 0.5 s so the player sees the break before the panel covers it. Needs a play-test.
- Wreckage must also stay drawn while it is above the line, in the replay too, or the break (the main thing that teaches) is cut short.

## 4. Confetti
**Agree.** Bounce and flag on every win say "you got across"; confetti only within budget makes the budget feel like an achievement and doesn't cheer a result the panel then rates as poor.
- Make sure the result panel's wording agrees with the picture: an over-budget pass should say so plainly, not just lack confetti (the player may think confetti is broken).
- Reduced motion: no confetti, and the bounce should also be skipped or shortened. The draft says only "no confetti and no snap growth".
- Cost: 40 pieces over 0.8 s is cheap on an iPad.

## 7. The grid
**Agree, with two changes.**
- Build mode only, inside the build area, is clearer: the grid then shows where you may place joints, which is useful information.
- Hide it in Test, replay and Force Analysis. Hiding it in Force Analysis matters because pale lines would confuse the tension and compression colours.
- White at 35% can vanish on a pale sky or snow mood, and over the bright road guide. Check contrast against each mood's sky band; use ink at low alpha if white fails. Needs a mock-up or a play-test per mood.
- Add a touch note: on an iPad there is no hover to show snap, so the grid is the only cue for the snap spacing. Keep it visible while dragging.
- Existing tests that read grid draw calls would need a dated revision (the draft lists the other tests; grep for the grid too).

## 8. Dust puff when a soil anchor pulls out
**Agree.** A puff at the anchor teaches the cause of the failure (the bank gave way, not the bridge) and costs almost nothing.
- Must read as different from the break puff: use the bank's earth colour (the draft does) and place it at the plate, not at a member.
- Moving the plate and stakes with the freed joint is good. Check the danger halo and "anchor pulled out" label still point at the same place.
- Not seen in the brief, so add it there so the effects table and the "colours never physics" test (ΔE 15) cover it.

## Missed by the draft
1. Joints hidden under capped road width (see 2).
2. Touch hit size on thin members (see 2).
3. Fill width of the cable for stress colours (see 2).
4. The player may not see the failure on deep levels before the result panel (see 3).
5. Reduced-motion handling of the win bounce (see 4).
