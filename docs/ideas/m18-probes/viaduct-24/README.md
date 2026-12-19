# Stone viaduct at 24 m: probe files (2026-12-19)

These are kept for the M18b1 test-writer and build chat. They are scratch probe files, not fixtures. The numbers are in AC-M18-19 and `docs/ideas/m18-stone-viaduct-wider.md`.

- `level.json`: the probe level (24 m, pier slots at 8 and 16, springing −1.5, 0.25 m grid). Its budget is a probe placeholder ($99,000). The real budget is $13,200, ★★ $11,420, ★★★ $9,630.
- `reference.json`: the $10,650 reference (29 joints, 72 members). It wins at 9.52 s, is robust, and the worst piece is M34 at 68%.
- `known-9177.json`: the optimiser's best, $9,177.
- `wrong-attempt.json`: one long arch with no piers, $9,179. The road M11 is at 145% under its own weight (card `deck-overload`). Probe it with `--design`, not `--wrong`.
- `one-pier-nearest.json`: the nearest one-pier design, $7,816. It loses: road M7 buckles.

Probe: `npm run probe -- --level-file level.json --design reference.json --margin`.
