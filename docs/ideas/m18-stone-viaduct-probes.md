# Stone viaduct (AC-M18-19): should it follow the Stone arch? Probes, 2026-12-19

The Stone arch now has ledges at y −2, opens on the 0.25 m grid and allows a slight road hump (maxY 0.75). This note asks whether the Stone viaduct should follow. Probes only: the criteria are unchanged.

## How it was probed
- The viaduct level built as a scratch JSON exactly from AC-M18-19 (18 m, A1 pin, A2 roller, A3/A4 at −1.5, pier slots P1 (6, y) and P2 (12, y), the riverbed, car, road and stone, grid 0.5, budget $11,900), on the build branch's code (`claude/optimistic-einstein-rob42w`, stone at 20 kN, $70/m, 2 m long at most).
- **Check of the build:** the AC's reference → **$9,288, governed by M28 pulling 12.17 kN of 20 (61%), win 7.52 s, Margin: passes, robust**. The AC's wrong attempt → **$6,676, road M9 squeezed at 114%, card `deck-overload`**. Both match the AC exactly.
- **Pier price:** the water depth comes from the riverbed and the mood's water line (y −4.4), not from the pier top. Pier tops at −2 → still **0.6 m of water, $1,700 each**. No change.
- **Family search** (scratch scripts): three equal 6 m arches on both piers; half-ring layouts of 1 m panels (joints at 1, 2, top at 3) or 1.5 m panels (joint at 1.5, top at 3); ring heights on the level's grid, rising to the top; top on the road or below it; posts from every ring joint; braces none, one diagonal (either way) or X, in the end panel, the two end panels or all panels. Diagonals longer than 2 m are left out. Each design: static check, simulation, and the margin check on its own level.

## Results
| Variant | Designs | Robust | Cheapest robust | Like the reference (1 m panels, top on the road, X in 2 end panels) |
|---|---|---|---|---|
| (a) today: ledges −1.5, 0.5 m grid | 144 | **11** | $9,269 | 3 robust; cheapest ring −0.5, −0.5: $9,269, 52% |
| (b) ledges and pier tops −2, 0.5 m | 270 | **9** | $8,675 | **1** robust: ring −0.5, −0.5: $8,675, 65% |
| (c) ledges −1.5, 0.25 m grid | 693 | **80** | $8,596 | 13 robust, including the AC's reference ($9,288) |
| (d) = what the Stone arch now has: −2, 0.25 m, hump allowed | 1,404 flat | **55** | $8,510 | 4 robust: cheapest ring −0.5, −0.25: $8,510, 52% |

- *Probed 2026-12-19:* family search, 2,511 designs in all; 160 won and 155 of those were robust. **No design with 1.5 m panels won in any variant** (as the AC found).
- **The AC's reference is not on its own grid.** Its ring heights −0.75 and −0.25 are not on the 0.5 m grid, so you couldn't build it. On today's 0.5 m grid the closest robust design is ring −0.5, −0.5 (top on the road, X in the two end panels): 29 joints, 72 members, **$9,269**, 52%, win 7.52 s, robust; `--heavier` 1.5 and 2: win.
- **At −2 the 6 m arches change shape.** Rise 2 m on a 6 m arch is steep. With the top on the road, only rings whose first joint is high (−0.5 or −0.75 at x = 1) stand; a first joint at −1 or −1.5 fails ("Stone is weak when pulled": the first ring stone pulls 152–163% at once; or "The road was overloaded"). The Stone arch's own shape (−1, −0.5, −0.5 on 1.5 m panels) does not carry over to 6 m arches. Also the diagonal from the ledge or pier top up to the road is 2.24 m, too long for stone, so the end panels take one diagonal, not an X: the −2 reference has **66 members** (18 road, 48 stone), not 72.
- **A −2 reference** (b and d): ring −0.5, −0.5, top on the road: **$8,675**, M31 65%, win 7.52 s, robust; `--heavier` 1.5 and 2: win. It is below today's ★★★ ($8,700), so the stars would need re-calibrating.

## The hump (d)
- *Probed 2026-12-19:* the 55 robust flat designs of (d), each with four road profiles (rising 0.25, 0.5 or 0.75 m to the middle, or 0.25 m over the middle arch only), ring kept or lifted with the road: **440 designs, 120 win, 0 robust**. In nudged trials **the car gets stuck** (for example ring −0.75, −0.75 lifted by a 0.25 m hump: $9,108, win 7.5 s, "Margin: passes, not robust: in nudged trial 3, the car got stuck"); 213 more lose with `vehicle-stalled` or `mechanism`.
- On the viaduct the road pieces are 1 m, so a 0.25 m step is a 14° kink; on the Stone arch (1.5 m pieces) the earlier hump designs stay robust (re-probed: $3,308 and $3,482, robust). So **a hump is no help here**; allowing it (maxY 0.75) costs nothing but would give you designs that sometimes stall.

## Lesson rows: no pier, one pier
- *Probed 2026-12-19:* `optimize-level stone-viaduct --dir <variant> --pier without --seed 1 --time-limit 300` and `--piers P1` (same caps, 420 s hard stop): no pier → **no checked design** in a, b, c and d (c and d stopped by the time limit after 1,034 and 916 of 2,000 steps); one pier (P1) → **no checked design** in a and b; in c and d the run hit the 420 s stop and printed nothing (not finished). So the optimiser alone would still let `lessonVerdict` print "passes".
- **But hand-built one-pier designs win, in every variant, today's included.** Buy P2 only; build a 12 m arch from A3 to P2 (a Stone-arch-search design) and a 6 m arch from P2 to A4:
  - (a) today, 0.5 m grid: **4 of 6 win** (cheapest **$6,752**: 12 m ring −0.5, −0.5, −0.5 with the end diagonal and two panel diagonals; 6 m ring −1, −0.5, X2); none robust, but a win is a pass for you.
  - (c) 0.25 m grid: **104 of 198 robust**, cheapest **$6,406** (also robust on the 0.5 m level, but its joints are off that grid).
  - (b)/(d) −2: **26 of 36 robust**, cheapest **$6,570**: the Stone arch's new reference ($3,111) reused as the 12 m arch, plus the −2 six-metre arch; M47 62%, win 7.52 s, robust, `--heavier 1.5`: win.
- All three are **cheaper than both piers** ($8,510 to $9,288) and below ★★★ ($8,700). The AC's own one-pier probe used the old Stone arch reference, which lost; other 12 m arches stand. So **"One pier is not enough" is false today**, and following the Stone arch makes it worse: at −2 you can copy your Stone arch answer straight onto the viaduct.

## Wrong attempt (one long arch, no piers)
- *Probed 2026-12-19:* the AC's shape (heights −1.25 … 0) at −2: **$6,455, road M10 squeezed at 101%, card `deck-overload`**. Still the right card, but only 1% over. Two X diagonals in the end panels are too long at −2, so 82 members, not 84.
- A sturdier −2 fixture: ring −1.5, −1.5, −1.25, −1.25, −1, −1, −0.75, −0.75, top 0, posts, X in every panel: **$7,607, road M10 at 111%, `deck-overload`**.
- 20 other no-pier shapes at −1.5 and at −2 (flatter, deeper ends, parabola, lower; X or one-way braces): all lose, with `deck-overload`, `mechanism` or "Stone is weak when pulled". None stood.

## Recommendation
1. **Fix the one-pier hole first, whichever way the ledges go.** It breaks the level's lesson and its stars today. Options (none probed): a wider river where one pier leaves an arch longer than 12 m that fails (but 8 m arches have not yet been found to work, so a 24 m level needs a fresh search); or drop the "One pier is not enough" row and let one pier be a fair answer (then the level teaches less). Needs the user's choice and a new probe.
2. **Open the viaduct on the 0.25 m grid** (c), as the Stone arch now does. It makes the AC's reference buildable, gives 80 robust designs instead of 11, and keeps you on the grid you just learned. About 0 bytes (a number in the level).
3. **Keep the ledges and pier tops at −1.5** (do not follow −2). At −2 the 6 m arches need a steep first stone that the Stone arch never taught, the X braces at the ends become too long, fewer designs stand (55 against 80 on 0.25 m), and the Stone arch's answer fits the one-pier route exactly. A different ledge height on a different level is not a consistency problem you'll notice: you place the arch where the ledges are.
4. **No hump on the viaduct** (keep maxY 0). It doesn't help, and humped designs stall the car in the margin check.

Not probed: a truck on any variant; pier slots at other heights than the ledges; the optimiser's own best for (b), (c) and (d) (the AC's $8,288 is for (a)); one pier at P1 (mirror of P2, expected the same).
