# Marsh: how the truck gets across with an anchor gone

*Weather research chat, 2026-12-24, at `70a29df` with the trial's shaking. Research only. Asked for by the user (decision 8 in `docs/design/weather-design-round.md`). Scripts: `m1.ts` to `m4.ts` in `docs/ideas/weather-trial/scripts/`. All of it is about Marsh's reference design; for level 10, only counts are given.*

## The answer first
1. **It's a seesaw, and the physics is believable.** Anchor A1, on the left bank, spends most of the crossing holding that end of the bridge **down**. With it gone, the bridge still hangs from its four cables and rests on the right bank. Once the truck is past the middle, its weight pushes the right side down and the left end swings up behind it, by about 3 m. The truck is already on the part that's still held.
2. **The anchor isn't needed to cross at all.** With A1 gone from the start and no shaking, the truck still gets across.
3. **Weak against strong shaking is timing, not strength.** When the raised end swings back down it can hit the bank hard and break the bridge. Whether that happens before the truck is off decides the result.
4. **"Crossed but broken" is rare on the cheapest designs and fairly common on sturdier ones.** So a partial win would come up often enough to mean something.

## The evidence
**What A1 does** (intact bridge, truck at different places): with the truck in the right half, A1's force on the bridge is downwards, up to 13.6 kN, plus a sideways pull of up to 24.6 kN. Its limit is 30 kN.

**With A1 gone:** under its own weight the bridge stands (17% used at most). With the truck's front wheels from 8 to 18 m, the static solver finds no balance in the built shape: the bridge has to swing to a new position. Without the *right* anchor (A2) it can't stand at all.

| Shaking | A1 goes at | Truck's front then | What happens | Result |
|---|---|---|---|---|
| none, A1 removed | start | – | left end swings up about 2.6 m and settles | crosses |
| 0.2 g | 5.2 s | 14.7 m | up 2.3 m, settles | crosses |
| 0.4 g (Strong) | 4.5 s | 12.5 m | up 3.2 m, slams back at 6.7 s and breaks three members with the back wheels still on the bridge | **falls** |
| 0.5 and 0.6 g | 3.6 s | 9.8 m | up 2.9 m, lands more softly | crosses |
| 0.7 g | 3.6 s | 9.7 m | up 2.8 m, two more members break under the truck | **falls** |
| 0.8 g (Severe) | 2.4 s | 6.2 m | the left end breaks off behind the truck | crosses |
| 0.9 and 1 g | 2.4 s | 6.1 m | too much breaks | **falls** |

At 0.4 g the truck was about a third of a second from getting its back wheels off the bridge.

**No bug was found.** The one thing worth a second look is how hard a joint may hit the bank: that landing decides several of these results, and a small change there could flip them.

## How often a bridge crosses with something broken
| Designs | Runs | Whole | Crossed, but broken | Fell |
|---|---|---|---|---|
| Main levels, cheapest designs (4 strengths, 8 seeds) | 320 | 177 | **13 (4%)** | 130 |
| 55 sturdier designs, not levels 9 or 10 (3 strengths, 3 seeds) | 495 | 327 | **63 (13%)** | 105 |

- On the cheapest designs it happens only on the soil levels: Marsh 9, level 10 3, Soft ground 1.
- On the sturdier designs it's mostly First crossing (18 of 45), Wider gap (27 of 99), Stronger stuff (9 of 117), Marsh (6 of 36) and Soft ground (3 of 18).
- The sturdier designs are ones earlier research made for heavier loads, plus this research's repairs. They stand in for players' bridges, which weren't measured.

## What it means for a partial win (the user's idea)
**Decided by the user, 2026-12-24: option (a), a third result with no star, for shaking tests only. Ordinary tests stay as they are.** The exact words aren't settled.

- **It has a real lesson behind it:** a bridge with a spare path for the load can lose a part and still get people across. Engineers design for exactly that.
- **On Marsh it's partly luck,** so a partial win shouldn't earn the same as holding. An acknowledgement is safer than a star.
- **Options:** (a) a third result, "Everyone got across, but the bridge is damaged", with no star; (b) as (a), but worth one star; (c) no partial win, only the wording. **Recommended: (a).** Stars for earthquakes aren't decided, so (b) can wait.
- **Shaking tests only.** Today an ordinary test passes, stars and all, whenever every vehicle crosses, even if something broke (`decideOutcome` in `src/physics/dynamic/outcome.ts`). "A broken part means not passed" and any third result apply only with shaking, and the criteria should say so. Changing ordinary passes would be a separate decision, and could take stars from players who have them. (Raised by the design-review chat.)
