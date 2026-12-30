# B-065: more bridges for Discover

2026-12-30. Exploring with the user; no criteria yet.

**Decided (the user, 2026-12-30):** build the Sea Link (two piers, cables in the middle) and Brooklyn. The Sea Link takes Leonel Viera's space for now. Leonel Viera, Golden Gate and the rest are B-090.

## Can the game build them? (judged from materials and rules, not test-built unless said)
- Probably or yes: Mumbai Coastal Road bow arch (tied arch), Bay Bridge west, Brooklyn, Howrah, Chenab, Bandra-Worli Sea Link.
- Not sure: Bay Bridge east (self-anchored suspension).
- Not yet: Tower Bridge (lifting road), Leonel Viera (stressed ribbon; see M26).
- Golden Gate: leave out of Discover for now (advised; too like the Suspension level).

## Sea Link test-build
A simplified Bandra span: 20 m, one tower in the middle, four cables each side, road held at both ends and at the tower.

*Probed 2026-12-30:* `npm run probe -- --level-file docs/ideas/b065-discover-bridges/sea-link-level.json --design docs/ideas/b065-discover-bridges/sea-link-design.json` → cost $6,332; static stable; heavy truck crosses, highest static use 70% (road squeezed next to the tower).
- With the right end on a sliding support: the truck crosses (90%), the heavy truck falls (deck buckles).
- With every other cable removed, or all cables: falls at once (the road swings where its pieces join).

The level file is a probe copy of Cable-stayed, not a finished Discover bridge (no About words or backdrop).

## Lopsided version (you asked, 2026-12-30)
Tower at x = 8, cables on the left and middle, a pier at x = 16 with three steel struts holding the right end.

*Probed 2026-12-30:* `npm run probe -- --level-file docs/ideas/b065-discover-bridges/sea-link-lopsided-level.json --design docs/ideas/b065-discover-bridges/sea-link-lopsided-design.json` → cost $5,638; static stable; heavy truck crosses, highest static use 64%.

## Two piers, cables in the middle (you asked, 2026-12-30)
28 m: tower in the middle, three cables each side, a three-prop pier near each end.

*Probed 2026-12-30:* `npm run probe -- --level-file docs/ideas/b065-discover-bridges/sea-link-two-piers-level.json --design docs/ideas/b065-discover-bridges/sea-link-two-piers-design.json` → cost $8,595; static stable; heavy truck crosses, highest static use 79%.

## Leonel Viera: cable under the road (you asked, 2026-12-30)
- Posts only, no diagonals (sags 0.5 to 3 m, 20 m): falls every time; the road breaks in tension as the shape shifts.
- With crossed cables between the posts it stands: 20 m flat road, sag 1 m takes a truck, sag 2 or 3 m takes a heavy truck.
- A dipping road (0.8 m) over a 2 m cable, 19 m: heavy truck crosses.
- But it reads as an upside-down suspension bridge, not a thin ribbon.

*Probed 2026-12-30:* `npm run probe -- --level-file docs/ideas/b065-discover-bridges/ribbon-braced-level.json --design docs/ideas/b065-discover-bridges/ribbon-braced-design.json` → cost $9,131; static stable; heavy truck crosses.

## Leonel Viera: short steel pieces under a dipping road (you asked, 2026-12-30)
Car and truck only. 19 m, both ends held; the road dips 1.2 m and a zigzag of short steel sits 0.8 m under it.
- Steel chain with posts only: falls (sag and depth 0.3 to 0.8 m).
- Zigzag steel: stands. A thin, ribbon-like band, though it's really a shallow truss, with one dip and no waves.

*Probed 2026-12-30:* `npm run probe -- --level-file docs/ideas/b065-discover-bridges/ribbon-steel-level.json --design docs/ideas/b065-discover-bridges/ribbon-steel-design.json` → cost $8,269; static stable; truck crosses, highest static use 88% (car 57%).

## Brooklyn (you asked, 2026-12-30)
32 m, towers at x = 7 and 25, main cables with hangers, three stays each side of each tower, a shallow steel truss above the road. Existing physics only.
- Full bridge: car 15%, truck 27%, heavy truck 45%; all cross.
- Without the main cables: heavy truck still crosses (55%). Without the hangers: crosses.
- Without the stays, or without the truss: falls (in this rough shape; not proof that it must).

*Probed 2026-12-30:* `npm run probe -- --level-file docs/ideas/b065-discover-bridges/brooklyn-level.json --design docs/ideas/b065-discover-bridges/brooklyn-design.json` → cost $31,801; static stable; heavy truck crosses, highest static use 45%.

## Golden Gate, for later (the user liked these, 2026-12-30; B-090)
- Give the Suspension level's card and drawing to Akashi Kaikyo (needs revising the approved wording and `m18d2-suspension-level.test.ts`).
- Discover's Golden Gate: equal spans; one tower near shore, one out in the water (shown by shoreline and water); the fort arch under the San Francisco end.
- A different length and its own design, so it doesn't give away the Suspension level.
