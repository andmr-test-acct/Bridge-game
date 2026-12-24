# A disaster menu: the user's eight ideas, checked

Asked for by the user, 2026-12-24. **Ideas and measurements, with the user's decisions so far below. No criteria.** The earthquake decisions in `docs/design/weather-design-round.md` still stand.

## Start here: for the criteria
**The trials are finished (the user, 2026-12-24). Next: detailed criteria, in a planning chat.** Trial 7 is what the user approved; earlier trials show how it got there. The earthquake's own decisions are in `docs/design/weather-design-round.md`.

**Settle first: the file size.** "Destroy it" is about 28 KB of trial code (minified, before any trimming), on top of the earthquake work (13.1 KB measured in trial 4). Some of the two overlaps. The coordinator's last figure for spare space was about 13 KB.

**Also open:**
1. The slices. The agreed order is earthquake, ice storm, rock and meteor, tornado, fire, and "Destroy it" in the sandbox before "Survive it" in the campaign. The monster has no place in the order yet.
2. How "Destroy it" fits the sandbox's own screen (S2).
3. "Survive it": which levels, a fixed strength, spot and angle for each, and proof that each can be beaten at a fair cost.
4. Whether the monster also appears in the campaign, just for show.
5. Stars for these challenges, what Extreme counts for, and the exact words.
6. The trial's numbers (rock weights, ice, wind, burning and punches) were picked by feel, not taken from real data.
7. Force Analysis: the earthquake's rule (no prediction before the test) was meant for later events too.
8. Checks still owed: a real iPad, Safari, long runs, a screen reader.

## Decided by the user, 2026-12-24
1. **Two modes:** "Destroy it" in the sandbox first, then "Survive it" in the campaign.
2. **Order:** earthquake, ice storm, rockfall with the meteor as its top setting, tornado, fire.
3. **Corrosion is dropped; fire takes its place.**
4. **Hurricane and ship wait for M18d; flood comes last.**
5. **Snow comes back as the ice storm** (or blizzard): real, and could look interesting even if it's mechanically easy.
6. **The giant monster stays a maybe for the sandbox,** "and maybe in the main campaign also just for the visual effect".
7. **A playable "Destroy it" trial:** yes. See below.

## The "Destroy it" trial (trial 5)
Sent to the user 2026-12-24 and played the same day. Patch: `weather-trial/trial-5.patch`. Throwaway code.

- **How it plays:** the bridge stands with its level's traffic crossing again and again. You throw earthquakes, ice, rocks, meteors and tornadoes at it, in any mix, at four strengths. It ends when the road is cut: a slow-motion replay, then a card with what it took. You can rebuild, keep smashing or watch again.
- **In it:** main levels 1 to 8 and the three real-world levels. **Not in it:** fire and the monster.
- **Choices made for the trial, not agreed:** rocks of 50, 200, 800 and 3,000 kg falling 5 m; ice growing 1, 2, 4 or 8 cm a second; tornado lift of 6, 12, 20 or 35 kN per metre; earthquakes of 0.4, 0.8, 1.2 and 2.4 g; a meteor destroys what it touches instead of pushing on it.
- **Checked:** in Chromium at laptop and iPad sizes, all 11 levels, each disaster alone and mixed, the replay, Skip, Reduce Motion and an ordinary test. No page errors; about 60 frames a second on this machine. **Not checked:** a real iPad, Safari, long runs of many minutes, a screen reader.
- **Known:** an empty road hardly notices an earthquake, so leave Traffic on for those.

### What the user said (2026-12-24)
"Overall, this is fun!"
- **Earthquake and ice storm:** great to see.
- **Meteor:** really fun, and the replay makes it even better. But it wasn't clear that you had to click a spot.
- **Rock:** unclear how it works. It should start to fall somewhere, and a click should move the spot.
- **Tornado:** hard to visualise, so the least fun for now.

### Trial 6: the changes
Patch: `weather-trial/trial-6.patch`. Sent and played the same day.
- **Rock and meteor** come down on their own at a marked spot, about 1.3 s after you press. A tap moves the spot while they're on their way. After one lands, a tap throws another.
- **Tornado:** a solid funnel under a darker sky, with bands that spin upwards, arrows where it lifts the road, and flying rubbish. It takes 8 s to cross instead of 5. From Severe up it carries off a vehicle it passes over: that flight is for show, not physics.
- **Checked** as before, on all 11 levels, with no page errors.

### What the user said about trial 6 (2026-12-24)
- **Rocks** should come in at an angle, like the meteor. Both should come at a different, random angle each time.
- **How easily bridges fall:** fine. **The card as the ending:** fine, so no score.
- **Tornado:** at Extreme it doesn't catch the truck, though it destroys the bridge. Could it come from the opposite side? "We can also discuss this in detailed criteria and build."
- **Fire and the monster:** go ahead.

### Trial 7: the changes
Patch: `weather-trial/trial-7.patch`. Sent the same day. **Approved by the user, 2026-12-24** ("yes to all"): the tornado, fire and monster work, fire burns at a good speed, and the trials stop here.
- **Rocks and meteors** come from either side at a random slant (0.3 to 1 m sideways for each metre down).
- **Tornado** comes from the far side, against the traffic, and sucks in any vehicle that starts to fall. It carried one off in 240 of 240 runs from Severe up (10 levels, 8 starting moments; the Railway truss wasn't counted). The replay waits for the truck's flight.
- **Fire:** lightning strikes a spot you can move. Wood and road burn and spread it to the pieces they touch; steel and cable don't burn but weaken; stone hardly notices. The road is cut after about 2 to 38 s on the 10 levels counted, by strength and level; at Strong the Stone viaduct hadn't fallen after 45 s. All the burning rates are made up for the trial.
- **Monster:** rises behind the bridge and punches a spot you can move, three times. Punches of 30, 60, 120 and 300 kN.
- **Not decided:** in the campaign, random angles would make a test different each time, so a "Survive it" challenge needs a fixed one.
- **Checked** as before on all 11 levels, with no page errors.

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
| **Ice storm** (ice on every piece, not only snow on the road) | 1 of 10 fails at 0.25 kN per metre of piece, 5 at 0.5, 9 at 1. Snow on the road alone: 4 of 10 at 2 kN per metre | Agreed. Every piece you add collects ice, so a light, simple bridge does better |
| **Fire** (weakens pieces in a 4 m stretch) | At half strength, 8 of 10 fail in at least one of three spots; at 30% weaker, 7 | Agreed, instead of corrosion: the same weakening, but you can see it, and place matters |
| **Giant monster** (stamps on the bridge) | Not measured: it would use the falling rock's physics | Maybe, sandbox only, for fun |
| **Landslide** (an anchor sinks) | 7 of 10 fail when the worst anchor sinks 2 cm | No: no fair design answer seen |
| **Marching in step** | Not tested. The slowest natural sway measured is 4.2 Hz; people walk at about 2 steps a second | No: these bridges are too stiff |
| **Lightning** | Not tested | Only as the way a fire starts |

The fire test weakened the pieces from the start; it didn't spread or grow.

## Also open
- **File size:** the earthquake and M18d already don't both fit under 470,000 bytes (`docs/PLANNING-SESSION.md`, "Build order").
- **Force Analysis:** the same rule as for the earthquake would apply: no prediction.
