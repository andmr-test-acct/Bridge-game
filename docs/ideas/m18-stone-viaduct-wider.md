# Stone viaduct (AC-M18-19): a wider river so that one pier isn't enough. Probes, 2026-12-19

Today's 18 m viaduct can be crossed with one pier: a 12 m arch to P2 and a 6 m arch beyond win, robust, for $6,406 (`m18-stone-viaduct-probes.md`). This note looks for a wider river where you need both piers. These are probes only: the criteria are unchanged.

## How it was probed
- Scratch levels built like AC-M18-19 as decided today: ledges A3, A4 and pier tops at −1.5; grid 0.25; build area y −4 to 0; car; Road and Stone; stone pull 20 kN, $70/m, 2 m long at most (build worktree code). Only the width, the pier slots, the right bank, the riverbed's flat bottom (x 2 to L − 2), the goal and the mirror axis change.
- **Pier price:** 0.6 m of water at every slot tried (21 m, 22.5 m and 24 m) → **$1,700 each**, as today.
- **Single-arch search** (to find the longest arch that stands): one symmetric ring from A3 to A4; 3 panel layouts for each span (equal panels of about 1 to 2 m on the 0.25 m grid); every rising set of ring heights −1.25 to 0; crown at 0 or −0.25 (for 16 m also −0.5 to −1, and 3 more layouts); posts from every ring joint; 12 brace patterns (none, end strut, end + one-way diagonals, X in the end panels, X everywhere and so on). Diagonals over 2 m are left out. Each design: static check, simulation, margin check.
- **One-pier search:** buy one pier; the long arch is any of the best or nearest-to-standing long arches from the single-arch search; the short arch beyond the pier is any of the 3 to 4 cheapest robust short arches.
- Scripts and files: `/tmp/claude-0/s/263111054839/scratchpad/probe/` (`gen.mts`, `sspan.mts`, `combo.mts`) and `/tmp/claude-0/s/263111054839/scratchpad/wide/`.

## (a) The longest stone arch on this level shape
| Span | Designs | Win | Robust | Cheapest robust | What governs it |
|---|---|---|---|---|---|
| 12 m | 7,362 | 160 | 128 | $2,884 | road 59% |
| 13 m | 7,208 | 82 | 64 | $3,206 | road 74% |
| 14 m | 6,654 | 13 | 10 | $3,498 | road 86% |
| 14.5 m | 6,520 | 10 | 6 | $3,615 | road 92% |
| 15 m | 6,502 | 3 | 2 | $3,982 | road 94% |
| **16 m** | **37,488** | **0** | **0** | none | road squeezed or buckled, or stone pulled |

- *Probed 2026-12-19:* about three quarters of each set fold at once (mechanisms); the rest were run. At 16 m the nearest designs fail at about 3 to 4 s with the car near the middle: "M7 road compression 100%, t = 4.05", static 106 to 113%.
- **Why:** the rise can't be more than 1.5 m (from the ledge to the road), so the push grows with the span squared, and near the crown the road carries it. The road's 120 kN runs out between 15 and 16 m.

## (b) Does one pier win?
| River | Pier slots | One pier: long + short arch | Result | Both piers (family's best) |
|---|---|---|---|---|
| 21 m | 7, 14 | 14 + 7 | **wins, robust, $8,220** | $8,613 robust |
| 21 m | 6.5, 14.5 | 14.5 + 6.5 | **wins, robust, $7,196** | not run |
| 22.5 m | 7.5, 15 | 15 + 7.5 | **wins, not robust, $7,459** | not run |
| **24 m** | **8, 16** | 16 + 8 | **no design: 190 tried, 0 win** | **$9,191 robust** |

- *Probed 2026-12-19:* `probe --level-file <21 m, 7/14> --design one21 --margin` → "Cost $8,220 … governs: member M39 at 94% … win (reached_goal) after 8.52 s … Margin: passes, robust". So at 21 m one pier is even **cheaper** than two.
- *Probed:* 21 m with slots at 6.5 and 14.5, `one21b` → "Cost $7,196 … M34 at 91% … win after 8.52 s … Margin: passes, robust".
- *Probed:* 22.5 m, `one22` → "Cost $7,459 … win after 9.02 s … Margin: passes, not robust: with every vehicle 10% heavier … Road member M7 failed in compression". A win is a pass for you, so the hole stays open.
- *Probed:* 24 m, 30 + 25 long arches (the nearest to standing from all the 16 m searches) × 3 to 4 short arches: **0 wins** (51 `deck-overload`, 75 `generic`/stone pulled, 38 `buckling`). Nearest: `one24` → "Cost $7,816 … lose (vehicle_fell) after 3.17 s … first failure: M7 (road) buckling at 100% … Diagnosis: buckling: 'A long member buckled'".
- *Probed:* `optimize-level --piers P1` and `--piers P2` (300 s limit, 420 s hard stop): both **stopped at 420 s and printed nothing** (not finished, so no proof). `--piers P2 --steps 300 --seed 1` with no time limit → **"no checked design found within the budget", exit 3** (finished, in about 7 minutes with other runs alongside). And the optimiser's own pier report (`--start reference --steps 300 --seed 1 --pier choose`, from the $9,191 design, about 10 minutes): **"piers none: no checked design within the budget; piers P1: no checked design …; piers P2: no checked design …; piers P1, P2: $9,177"**.
- Only P2 was tried by hand; P1 is its mirror image.

## (c) A two-pier reference at 24 m: three equal 8 m arches
| Design (each arch, mirrored) | Cost | Joints, members | Margin | ×1.5 | ×2 | Truck |
|---|---|---|---|---|---|---|
| R: ring 1.25 m (−0.5), 2.75 m (−0.25), crown on the road at 4 m; posts; end strut and one diagonal | $9,191 | 29, 60 | robust | lose | lose | lose |
| ring every 1 m (−0.75, −0.5, −0.5, crown 0); end strut and diagonals | $9,902 | 41, 84 | robust | win | lose | lose |
| **ring 1.25 m (−0.5), 2.75 m (−0.25), crown 0; posts; X braces in every panel below the road** | **$10,650** | **29, 72 (18 road, 54 stone)** | **robust** | **win** | **win** | lose |
| ring every 1 m (−0.75, −0.5, −0.25, crown 0); X in every panel | $11,433 | 41, 102 | robust | win | win (also ×2.5) | lose |
| as above with −0.75, −0.5, −0.5 | $11,598 | 41, 102 | robust | win | win | **win** |

- *Probed 2026-12-19:* `probe --level-file r24 --design r24iii --margin` → "Cost $10,650 … governs: member M34 at 68% … win (reached_goal) after 9.52 s … Margin: passes, robust"; `--heavier 1.5` and `2.0` → win. The truck on the $11,433 design → "lose … M48 (masonry) tension at 100% … 'Stone is weak when pulled'".
- With X braces in only the two end panels, an 8 m arch with 1 m panels folds: its third panel is a square (the 6 m arches didn't have one). So the reference needs braces in every panel below the road.

## (d) No pier
- *Probed 2026-12-19:* `optimize-level --pier without --seed 1 --time-limit 300` → "Stopped by the time limit after 622 of 2000 steps … no checked design found" (stopped by the time limit, so no proof). `--pier without --steps 300 --seed 1` (no time limit) → **"no checked design found within the budget", exit 3** (finished). And no single arch over 15 m stands (a).

## (e) The wrong attempt: one long arch, no piers
- *Probed 2026-12-19:* the AC's shape stretched to 24 m: ring every 1 m at −1.25, −1.25, −1, −1, −0.75, −0.75, −0.5, −0.5, −0.25, −0.25, −0.25, crown 0, mirrored; posts; X in every panel; 45 joints, 114 members (24 road, 90 stone) → **"Cost $9,179 … first failure: M11 (road) compression at 145%, −174.59 of 120 kN, t = 0 s, self-weight … Diagnosis: deck-overload: 'The road was overloaded'"**. That's the wanted card, with a wider margin than at 18 m (114%).
- With X only in the two outer panels it folds instead ("Part of the bridge can fold", `mechanism`), so the fixture must brace every panel, as the 18 m one does.

## (f) The optimiser and the stars (difficulty 4)
- *Probed:* `optimize-level --start reference --steps 300 --seed 1`, starting from the $11,433 design → best **$10,266**: "budget $14,750; ★★ $12,760; ★★★ $10,770".
- *Probed:* the same, starting from the $9,191 design → best **$9,177**: "budget **$13,200**; ★★ **$11,420**; ★★★ **$9,630**". This is the cheaper best, so it should set the stars.
- **Stars the references would earn** with $13,200 / $11,420 / $9,630: $9,191 → ★★★; $9,902 → ★★; **$10,650 → ★★**; $11,433 → ★ only ($13 over ★★).

## Framing and bytes
- **Widest existing levels:** Last crossing (road 28 m, build area x −1 to 29) and The canyon (24 m, x −1 to 25). A 24 m viaduct frames like The canyon, so "the whole span opens in view" (AC-M18-20) is plausible. Not measured in a browser.
- **The 0.25 m grid gets tighter:** at about 1,000 px across, the snap points are about 8 px apart (about 10 px at 18 m). That's an estimate, not a measurement `(check in play-test)`: you may want to zoom in on an iPad.
- **Bytes:** the wider level changes only a few numbers (about 0 bytes). The $10,650 reference has 29 joints and 72 members, like today's reference, so about the same size. The $11,433 one (41 joints, 102 members) would grow by a few hundred bytes (not measured).

## Recommendation
1. **Use 24 m with pier slots at 8 and 16.** It's the only width tried where one pier finds no design: no 16 m arch stands (37,488 tried), and 190 one-pier designs lose. At 21 m and 22.5 m one pier still wins (at 21 m it's even cheaper than two).
2. **Reference: the $10,650 design** (three 8 m arches; ring joints 1.25 m and 2.75 m from each springing at −0.5 and −0.25; crown on the road; posts; X braces in every panel below the road). It's robust, wins at 2× the car, earns ★★, and is the same size as today's. Calibrate from the $9,177 best: $13,200 / $11,420 / $9,630.
3. The hints and the wrong attempt still read right ("three short arches", "The road was overloaded").

## Risks
- **The family search isn't a proof.** The 18 m hole was found by hand. The physics gives a reason (a 1.5 m rise, the road's 120 kN), but a cleverer 16 m arch may exist.
- **The `one-pier` run is slow:** with a 300 s time limit it times out without printing; with 300 steps it finishes (no design) in about 7 minutes (`--pier without`: about 3.5). The lesson check (`lessons --pack world`) needs a run that finishes, so it would need a step count rather than a time limit, and the test would be slow (CI budget).
- A 24 m level costs a little more simulation time in the tests (9.5 s crossings against 7.5 s).
- Truck: no lean design carries one; only the $11,598 design does. That's fine for a car level.
