# M14 pass 1: design check of five choices

Reviewed from the draft text and brief only. No build, no screenshots.

**2. Member widths (capped).** Agree with the draft, with two changes.
- The cap is right: an uncapped road at 156 px zoomed in hides joints and the stress colours become a slab. Fixed 8 px loses the thick/medium/thin shape cue the brief relies on for colour-blind players.
- Selection: half the drawn width is not enough for touch. Use the larger of half the drawn width and 22 px (44 px target) from the member's centre line, as joints already need. Where members meet, the joint wins over the member.
- Cable at 6 px is thin to hit on an iPad, so the 22 px rule matters most there.
- Keep the stress fill inside the outline (brief C8 minimums) so danger red stays readable on a 6 px cable.
- Recommend: capped widths, with selection radius = max(half drawn width, 22 px).

**3. Below the floor.** Agree.
- Hiding wreckage at the floor or water line, with a splash or puff, matches what the player expects ("it fell in"). The result panel and the failed-member highlight still say what failed, so no information is lost.
- Option (b) is the worse choice: the picture would disagree with the hook and with the 24 m fall.
- Two cautions. First, the puff must be in mood earth or foam colour, never a physics colour. Second, show the break point and the first member to fail for long enough before the wreckage leaves the frame. If the camera doesn't follow, the player must still see the broken member, so don't hide anything above the floor.
- Wreckage falling off the bottom edge on a deep gorge should still rise as dust from the bottom edge (brief §4).
- Recommend: hide below the floor or water line, with a splash or dust puff.

**4. Confetti.** Agree.
- The bounce and flag on every win tell the player the vehicles arrived. Confetti only within budget makes it a reward, so it carries meaning.
- Cost is low. It is seeded, so replay matches, and it stays off under reduced motion.
- Missed: the over-budget pass needs its own cue, such as a calmer flag wave and no confetti, so it doesn't feel like nothing happened. The result panel's stars already do this, so no extra effect is needed.
- Recommend: bounce and flag on every win, confetti only on a pass within budget.

**7. The grid.** Agree, with one caution.
- Build mode only, inside the build area, and hidden in Test, the replay and Force Analysis. That keeps the stress and tension/compression colours uncluttered.
- Check the grid's visible gap against the M13 layout. The grid also helps the player judge snapping and span length, so don't make it so faint that it vanishes on bright sky. White at 35% is invisible over pale cloud or sand, so give it a second, faint ink-coloured line (about 10% alpha) or test it on the lightest mood.
- The grid should not appear over the terrain art outside the build area, or the player may think they can build there.
- Recommend: Build mode only, inside the build area, pale (white about 35% plus a faint ink line).

**8. Soil anchor dust puff.** Agree.
- It answers "why did my bridge drop?" for the one failure that has no member breaking. The plate moving with the freed joint is the key part: without it the anchor looks welded to the ground while the bridge falls away.
- Use the bank's earth colour, never a physics colour. Keep it short (about 0.5 s) and seeded.
- Recommend: dust puff, with the plate and stakes moving with the freed joint.

**Missed by the draft**
- Touch targets: decision 2 is the only one that changes what a finger can hit. Add an acceptance test that every member stays selectable at 44 px on an iPad at default zoom, including a cable between two thick roads.
- Reduced motion: decisions 3 and 8 add puffs and splashes. Make them fade in place rather than vanish under `prefers-reduced-motion`. The brief only mentions confetti.
