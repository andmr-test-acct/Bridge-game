# M18b2: hint wording for the world levels (DRAFT, not approved)

Drafted 2026-12-22, waiting for the user's answers. Same rules as `m19b-hint-wording.md`. Levels: the two shipped stone levels, and the Railway truss (not built yet). "Checked" quotes `npm run probe` on 2026-12-22; the train and the Railway truss draft were added in a scratch copy only.

## Stone arch
- **Hint 1:** Build a curved stone arch from one low support to the other, mostly under the road. Stone is strong when squeezed but weak when pulled. The road may rise a little in the middle.
- **Why 1:** A curve turns the car's weight into a squeeze that runs down into the supports. A flat stone frame gets pulled instead, and snaps.
- **Hint 2:** Start the arch 1.5 m out from each low support and 1 m higher, then rise gently to the road in the middle. Stand short stone posts on it. Near each bank, add a sloping stone piece in each gap. If one snaps, slope it the other way.
- **Why 2:** The posts carry the road down to the arch. The sloping pieces stop it folding. On a real bridge, stone packed above the arch does that job.

*Checked:* reference $3,111, wins, robust. Flat stone frame (the wrong attempt): 654%, falls. No sloping pieces, or no posts: "NOT stable (mechanism)". Third gap sloped the other way: falls, "Stone is weak when pulled"; second gap sloped the other way: still wins.

## Stone viaduct
- **Hint 1:** Buy two piers, one on each side of the middle, and build three short arches. One long arch can't reach across this river: it would be far too flat.
- **Why 1:** Piers cut one long gap into short ones. A single arch here is so flat that it gives way under its own weight.
- **Hint 2:** Start each arch on a low support or a pier, and let its top touch the road. Stand short stone posts on the arches. In every four-sided gap, cross two sloping stone pieces.
- **Why 2:** A four-sided gap can fold, and stone snaps when pulled. One sloping piece in each gap isn't enough, so cross two.

*Checked:* reference $10,650, wins, robust. One arch, no piers: falls at t = 0 under its own weight. No sloping pieces, or no posts: "NOT stable (mechanism)". One sloping piece per gap, four patterns: all four fail. Piers on one side only (6 and 8, or 16 and 18): no design found (AC-M18-52's probe, not re-run).

**Today's hint 1 misleads:** "Which two is up to you" includes the two pairs on one side, which leave a gap of 16 m or more.

## Railway truss
- **Description:** Carry the whole train: a locomotive and two wagons. (as in AC-M18-25)
- **Hint 1:** This train weighs 28 tonnes, nearly four times a heavy truck. A low bridge will give way, so make yours tall.
- **Why 1:** The further apart the top and bottom of a bridge, the less they are squeezed and pulled. This frame of triangles is called a truss.
- **Hint 2:** Build steel triangles above and below the road, about 2.5 m each way, with a row of steel along the top and another along the bottom. Don't use the road as the bottom: it gets pulled apart.
- **Why 2:** The bottom of a bridge is pulled. With 3 m of triangles above and the road as the bottom, the road is asked for 258% of what it can hold.
- **Why this works:** A train is long and heavy, so this bridge has to be tall. The further apart its top and bottom, the less they are squeezed and pulled.

*Checked:* 2 m above and below: falls (106%). 2.5 m: 88%, wins, robust. 3 m: 76%. 3 m above only: road at 258%, falls.

**The approved draft's hint 1 is wrong:** "The whole train is on the bridge at once". The axles span 30 m and the road is 24 m, so at most 24 t is on it.

## Card (Railway truss)
Hayden Railroad Bridge · Springfield, Oregon, USA · built 1882 · wrought-iron through truss
- **why (new):** A frame of triangles saves weight: each piece is only squeezed or pulled.
- **more:** Bollman Truss Railroad Bridge, USA
- **link:** https://en.wikipedia.org/wiki/Hayden_Railroad_Bridge
- **about:** agreed (AC-M18-48). **Drawing:** as proposed, restyled like M18b3's.

## Other findings (2026-12-22)
- AC-M18-25's figures still hold: $28,176 (88%, 18.67 s), $31,280 (76%), $25,182 falls at 5.72 s, wrong attempt $16,840 (same card). `optimize-level` seed 1 still finds $23,860, so the budget and stars stand. Not re-run: $24,011, seed 2.
- A road-only try on the Railway truss gets the old `mechanism` card ("add a diagonal across each square"): `bare-road` and `loose-tops` need wood (AC-M19-12).
- Size: the two vehicles cost 221 bytes; the level, card and these hints 4,553 more. Looks, picker and text are estimated at 1,000 to 2,000.
- Earlier tests to change, beyond the criteria's table: the hint words pinned by AC-M18-13, 19 and 52, and AC-M19-10's "world levels have no Why".
