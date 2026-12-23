# M18b2: hint wording for the world levels (approved and final 2026-12-23)

Drafted 2026-12-22. **Approved by the user 2026-12-23** (questions 3 to 9, as recommended), **Final 2026-12-23:** new players tried the plain style and found the hints easier to understand (the user). **The words now live in one file, `tests/fixtures/m18/wording-b2.json`: change them there** (and in the level files once built). This page is the record of why. Same rules as `m19b-hint-wording.md`. "Checked" quotes `npm run probe` on 2026-12-22; the train and the Railway truss draft were added in a scratch copy only.

## Stone arch

*Checked:* reference $3,111, wins, robust. Flat stone frame (the wrong attempt): 654%, falls. No sloping pieces, or no posts: "NOT stable (mechanism)". Third gap sloped the other way: falls, "Stone is weak when pulled"; second gap sloped the other way: still wins.

## Stone viaduct

*Checked:* reference $10,650, wins, robust. One arch, no piers: falls at t = 0 under its own weight. No sloping pieces, or no posts: "NOT stable (mechanism)". One sloping piece per gap, four patterns: all four fail. Piers on one side only (6 and 8, or 16 and 18): no design found (AC-M18-52's probe, not re-run).

**Today's hint 1 misleads:** "Which two is up to you" includes the two pairs on one side, which leave a gap of 16 m or more.

## Railway truss

*Checked:* 2 m above and below: falls (106%). 2.5 m: 88%, wins, robust. 3 m: 76%. 3 m above only: road at 258%, falls.

**The approved draft's hint 1 is wrong:** "The whole train is on the bridge at once". The axles span 30 m and the road is 24 m, so at most 24 t is on it.

## Card (Railway truss)
In the wording file. The `why` line is from the Warren truss page's "each individual strut, beam, or tie is only subject to tension or compression" (`m18-bridge-facts.md`); `about` is AC-M18-48's. Drawing: as proposed, restyled like M18b3's.

## Other findings (2026-12-22)
- AC-M18-25's figures still hold: $28,176 (88%, 18.67 s), $31,280 (76%), $25,182 falls at 5.72 s, wrong attempt $16,840 (same card). `optimize-level` seed 1 still finds $23,860, so the budget and stars stand. Not re-run: $24,011, seed 2.
- A road-only try on the Railway truss gets the old `mechanism` card ("add a diagonal across each square"): `bare-road` and `loose-tops` need wood (AC-M19-12).
- Size: the two vehicles cost 221 bytes; the level, card and these hints 4,553 more. Looks, picker and text are estimated at 1,000 to 2,000.
- Earlier tests to change, beyond the criteria's table: the hint words pinned by AC-M18-13, 19 and 52, and AC-M19-10's "world levels have no Why".
