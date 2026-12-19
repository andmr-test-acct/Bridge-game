# Stone arch: options for making it easier (2026-12-19, for the user to choose)

Sources: `docs/ideas/m18-stone-arch-probes.md` (requirements-writer, probed) and `docs/design/m18-stone-arch-help.md` (design-reviewer). Your three pain points: finding the first joints, knowing when the arch is good, and stone "pulling". The hint-3 guide, the stone look and the hint-button wording are being handled in another chat, so they are not here.

## What the probes found
- **The real barrier is the diagonals, not the pull.** A stone ring with posts and no diagonals folds, at any pull strength. 234 of 302 grid designs fold. The card you then see is the wood truss card, "Part of the bridge can fold. Triangulate it", and it never says why a stone bridge needs that.
- **The grid is too coarse for today's ledges.** With the ledges at −1.5 m, the 0.5 m grid has 1 robust design (95%, on the edge); the 0.25 m grid has 33.
- **Ledges at −2 m fix the grid.** 6 robust designs on the 0.5 m grid. The best has heights −1, −0.5, −0.5, costs $3,111, the road governs at 48%, stone at 44%, robust, and wins with the car 2.5 times heavier. *Re-probed by the planning chat:* "Cost $3,111 … M5 at 48% … win after 5.5 s … Margin: passes, robust". The 2 m stone limit leaves one place for the first joint: (1.5, −1).
- **More pull barely helps.** Robust designs on the 0.5 / 0.25 m grid: 20 kN 1 / 33; 25 kN 5 / 80; 30 kN 14 / 137. None without diagonals. The wrong attempt still fails at 25 to 40 kN.
- **8 m is much more forgiving.** 32 robust of 75 stable designs on the 0.5 m grid; simplest $2,002, stone at 36%. *Re-probed:* "Cost $2,002 … M15 at 36% … win after 4.18 s … Margin: passes, robust". 10 m: 20 robust.
- **Build note:** the snap opened on 1 m in the build, not the level's 0.5 m (the design-reviewer saw it). The build chat must check this whatever you choose.

## Options
1. **Ledges to −2 m, plus stone-specific feedback (recommended).** The level stays 12 m, car, 20 kN. A new reference on the 0.5 m grid ($3,111). The budget and stars are re-calibrated (the optimiser's best is $2,861, so about $4,200 / $3,600 / $3,000; to be confirmed). Feedback: a stone sentence on the fold card ("On a stone bridge, the stone fill above the arch stops each panel changing shape. Here a diagonal does that job."); a stone line in the Force Analysis legend; the stone most pulled shown on the pass panel; and pull wording 2 (below). Optional: ring dots (7 spots to click). Bytes: level 0, feedback about +0.9 KB (+0.5 KB with dots). Revises AC-M18-12, 13 and 14 and their tests. Stone viaduct: its ledges and piers stay at −1.5 m (not probed whether −2 m would help it).
2. **Option 1 plus a new, gentler first stone level (8 m) before the 12 m arch.** This is the softest start. It adds a level, with new criterion IDs, tests, a pack-order change and difficulty ratings. Bytes: about +3.5 to 4.5 KB on top of option 1. Probed at 8 m; its hints, card and pack place are not probed.
3. **Smallest change: keep the geometry and open the level on the 0.25 m grid, plus the feedback.** Bytes about +0.9 KB. But the finer grid makes placement more precise, which you already found hard.
4. **Raise stone's pull to 25 or 30 kN.** Not recommended. It does not remove the need for diagonals, and it weakens "stone is weak when pulled". It costs 0 bytes.

## The pull wording (for options 1 to 3)
- **Wording 2 (recommended):** "In this game, stone can take a small pull, but its limit is low. In Force Analysis, red stone is squeezed and happy; blue stone is stretched. Keep the blue pieces few and short." It is honest that this is a game rule, and it ties to colours you see.
- Wording 1: "Mortar and the weight of the road press the blocks together, so a stone piece can take a small pull. Not much: aim to keep the stone squeezed." It is easier to picture, but it sounds like a claim about real stone.
- Bending stone (no pull at all) stays out of scope: a separate milestone of 15 to 25 criteria.

## Size
The single file is at 318,830 bytes against a 319,000 target (limit 370,143). Options 1 and 3 need the target raised by about 1 KB, and option 2 by about 5 KB. You decide on raising it.
