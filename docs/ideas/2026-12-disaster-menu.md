# A disaster menu: the user's eight ideas, checked

Asked for by the user, 2026-12-24. **Ideas and measurements, with the user's decisions so far below. No criteria.** The earthquake decisions in `docs/design/weather-design-round.md` still stand.

## Decided by the user, 2026-12-24
1. **Two modes:** "Destroy it" in the sandbox first, then "Survive it" in the campaign.
2. **Order:** the earthquake, then rockfall with the meteor as its top setting, then the tornado.
3. **Corrosion isn't agreed.** The user asked whether we want it at all. *Suggested, not agreed:* drop it, and have fire instead.
4. **Hurricane and ship wait for M18d; flood comes last.**
5. **Snow comes back as an ice storm or blizzard:** real, and could look interesting even if it's mechanically easy. Its place in the order isn't settled.

## What was tested
Quick tests on the cheapest known design of main levels 1 to 10 (the real-world levels too, where named), with the trial physics. Scripts: `d1.ts`, `d2.ts` and `d3.ts` in `docs/ideas/weather-trial/scripts/`. Levels 9 and 10 are reported as pass or fail only.

| Disaster | What was measured |
|---|---|
| **Earthquake** | Already measured and tried. At 0.8 g, 6 of 10 fail and Marsh loses an anchor |
| **Hurricane** | The steady sideways push fails none of the 10, even at 80 m/s (Marsh breaks something but the truck crosses). With gusts lifting and pressing the road: 5 fail at 60 m/s, 6 at 70, 8 at 80 |
| **Tornado** (a 6 m wide patch of lift that travels along the bridge) | At 4 kN per metre 2 of 10 fail, at 8 kN 4, at 12 kN 6. At 12 kN the total lift is about 48 kN; the truck weighs about 35 kN |
| **Rockfall** (falls 5 m, no vehicle) | 25 kg breaks nothing on the 10. 100 kg breaks 9 of 10 in at least one of three spots. 500 kg breaks all 10 at every spot |
| **Meteor** (one piece destroyed, then the vehicle crosses) | Taking out one piece at a time, the vehicle still crosses in 24 of 349 cases (7%). Sturdier: the Railway truss reference 39 of 78, the Stone viaduct reference 36 of 72 |
| **Corrosion** | Every piece 20% weaker: 4 of 10 fail. 30%: 7. 50%: 8. If only steel and cable rust, none of the 10 fails even at 50%; the Railway truss fails at 20% |
| **Ship** (a pier knocked away) | Nothing survives on the three levels with piers |
| **Flood** (a pier sinks as the river washes out its bed) | Heavy river fails when a pier sinks 2 cm. River crossing survives 5 cm and fails at 10 cm |

### Can a better bridge survive?
A simple search: the best single change per dollar, again and again, for under a minute. "Not found" doesn't mean impossible.

| Test | Level | Result |
|---|---|---|
| 100 kg rock at three known spots | Soft ground | +19% |
| | River crossing | +9%, holds at all three |
| | Stronger stuff | +58%, over that level's budget. It also held at six other spots |
| | Cable stays | Not found; one of three spots still breaks |
| | Wider gap | Not found |
| Tornado, 12 kN per metre | Stronger stuff | +8% |
| | Cable stays | +9%, crosses both ways |
| Everything 30% weaker | River crossing | +9% |
| | Wider gap | Not found |

**A rock-proof bridge is only proof where you expected the rock.** The Soft ground repair broke at 5 of 6 other spots, River crossing's at 3 of 6. So a campaign challenge must show where the rock will land.

## Limits of these numbers
- **Rock:** the result depends on how hard the rock is, which is a number we choose. A softer one (a quarter as stiff) at 100 kg breaks 2 of 10 instead of 9; a harder one (5 times) breaks all 10. It hits the first piece it meets, and the force goes to that piece's two joints, as a wheel's does: pieces here don't bend.
- **Tornado:** the lift was chosen to see an effect, not taken from real tornadoes.
- **Meteor and ship** were tested as "a piece vanishes" and "a pier vanishes", with no blast or push.
- Nothing was drawn, played or tried on an iPad.

## The side view matters
The game shows the bridge from the side, so a river flows towards you or away from you. A river's current, a ship on that river and a hurricane blowing across the road all push **into the screen**, where the game has no physics. An honest version of each needs a different effect: gusts lifting the road (hurricane), a pier sinking or debris (flood), a pier lost (ship).

## Suggested shape
Two ways to use the same disasters:
1. **"Destroy it" in the sandbox.** Pick a disaster, turn it up until the bridge falls. No stars, no fail. It ends with what it took. Nothing has to be balanced.
2. **"Survive it" in the campaign.** One fixed, checked challenge on a passed level, always the same, and beatable within a sensible cost.

| Disaster | Teaches | Size (a guess, except the earthquake) | Suits |
|---|---|---|---|
| Earthquake | Strength for shaking, both ways | 15 to 17 KB, with the replay, messages and results the others would share | Both |
| Rockfall | A spare path for the load; protect the weak spot | Small to medium | Sandbox; campaign with a marked spot |
| Meteor | Hardly anything: pure spectacle | Small, as rockfall's top setting | Sandbox |
| Tornado | Loads can push up: cables go slack, pieces swap push and pull | Medium | Both |
| Corrosion ("Old age") | Margin, and the choice of material | Small in physics, more in drawing | Both, better as a campaign challenge |
| Hurricane | Little on short bridges | Medium | Later, with the long bridges (M18d) |
| Ship | Keep piers out of the shipping lane | Medium, and needs its own level | Campaign, with M18d2's ship channel |
| Flood | Fewer piers in the water | Large: piers need a strength | Last |

## Second look: more ideas (same day)
Script: `d4.ts`. Main levels 1 to 10, cheapest known designs.

| Idea | What was measured | Suggested |
|---|---|---|
| **Ice storm** (ice on every piece, not only snow on the road) | 1 of 10 fails at 0.25 kN per metre of piece, 5 at 0.5, 9 at 1. Snow on the road alone: 4 of 10 at 2 kN per metre | Yes. Every piece you add collects ice, so a light, simple bridge does better |
| **Fire** (weakens pieces in a 4 m stretch) | At half strength, 8 of 10 fail in at least one of three spots; at 30% weaker, 7 | Yes, instead of corrosion: the same weakening, but you can see it, and place matters |
| **Giant monster** (stamps on the bridge) | Not measured: it would use the falling rock's physics | Maybe, sandbox only, for fun |
| **Landslide** (an anchor sinks) | 7 of 10 fail when the worst anchor sinks 2 cm | No: no fair design answer seen |
| **Marching in step** | Not tested. The slowest natural sway measured is 4.2 Hz; people walk at about 2 steps a second | No: these bridges are too stiff |
| **Lightning** | Not tested | Only as the way a fire starts |

The fire test weakened the pieces from the start; it didn't spread or grow.

## Also open
- **File size:** the earthquake and M18d already don't both fit under 470,000 bytes (`docs/PLANNING-SESSION.md`, "Build order").
- **Force Analysis:** the same rule as for the earthquake would apply: no prediction.
