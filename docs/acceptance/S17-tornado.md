# S17: the tornado

**Approved by you, 2026-12-30:** the criteria, the points taken as settled and the dated notes to earlier criteria listed at the end. Backlog card B-074. Written against `main` at `c3bab24` (S10 and M18d2 are in; single file 595,992 bytes). It builds on [S3](S3-disaster-engine.md), [S4](S4-destroy-it.md), [S5](S5-monster.md), [S9](S9-rock-fall.md), [S10](S10-snowstorm.md), [S11](S11-destroy-buttons.md), [S13](S13-plain-words.md) and [S16](S16-heavier-vehicle.md). What they say about Destroy it (shown to players as "Survive") applies here unless this file says otherwise.

You choose **Tornado** and press **Twist it!** A dark funnel comes in from the far bank, against the traffic. It lifts the road as it passes. Cables go slack and light bridges fold upward. From Severe up it also carries off vehicles, even from a road that's still standing. Nothing is scored.

**In:** the fifth disaster: its engine, words, buttons, cards, replay and drawing.
**Out:** tornadoes on campaign levels; wind that isn't a tornado; aiming it; pushing or slowing a vehicle in the physics; blowing snow off; tuning the other disasters (B-034); fire; tornadoes in `npm run probe`.

**Two PRs**, as S10 had:
- **PR A**, the engine, strengths, words, run and replay data: AC-S17-01 to 06. Nothing shows in the game yet.
- **PR B**, the screen and the drawing: AC-S17-07 to 11.
- AC-S17-12 (size) covers both. AC-S17-13 is your play-test.

## Your answers (2026-12-30)

1. **Strong** breaks nothing. **Severe** brings down all five ready-made bridges. **Extreme** leaves only the strongest bridges standing.
2. **From Severe up, the tornado picks up a vehicle it passes over,** even when the road is fine.
3. **Which vehicles:**
   - Severe takes the car and the truck, and each truck of a convoy.
   - Extreme also takes the heavy truck and the monster truck.
   - The train is never taken. Strong takes nothing.
4. **If the bridge survives, it still counts as held:** "Your bridge held, but the car didn't!" There's confetti at Extreme, as usual.
5. **A cow flies past at Extreme.** It's only a picture, and no words mention it.
6. **After a fall, the replay shows the whole moment,** from the start of the trouble to the end of the vehicle's flight, even at 16 to 25 s to watch. *Revised 2026-12-30 (measured on the build; the throwaway gave 16 to 27 s).*
7. **Two PRs,** with up to 8,500 bytes for both together. *Revised 2026-12-30 (the user agreed to raise the combined size share from 7,000 bytes).*
8. **After a held run that lost a vehicle,** the card's button is "Watch it fly".

## Taken as settled (you agreed, 2026-12-30)

**From the first draft:**
- The look is trial 7's, which you approved on 2026-12-24. There's no new picture round: you judge it in the play-test.
- It crosses the whole bridge, so there's nothing to aim.
- It always comes from the far bank and takes the same path, so the same bridge and presses always give the same run.
- Snow stays on the bridge through a tornado (S10, decision 11).

**New, because of answer 2:**
- **A picked-up vehicle's weight comes off the road over half a second, not at once.** If it vanishes at once, the bridge jumps, and Heavy river falls at Extreme with every truck.
- **Each tornado takes only the vehicles already on their way.** No new ones set off until you press again.
- **A vehicle is safe on the bank.** It's taken only while its middle is over the bridge.
- **A convoy:** each truck is taken when the funnel reaches it. If one is left, the run waits for it to cross.
- **The ending:** with nothing left on the road, the card comes about 9 s after you press.
- **The held card's buttons stay as they are,** with "Try a truck" and the rest. Only the heading changes, and "Watch", which becomes "Watch it fly".
- **With traffic off,** there's nothing to take, and the card is today's.

## Conventions (the interfaces the tests rely on)

- **Units:** lift is in kN for each metre of a piece's level span, at the middle of the funnel.
- **The plan** (`src/core/event-plan.ts`): `EventKind` adds `'tornado'`. A tornado plan has no `aim`, like a quake's.
- **The engine:** a new `src/physics/events/tornado.ts` (DOM-free) exports:
  - `TORNADO = { strong: 0.5, severe: 6, extreme: 17, other: 0.15, half: 3, pull: 0.5, limit: 12 }`. A plain object, read on each call, so the guard fixtures can change it;
  - `TAKES = { strong: [], severe: ['car', 'truck'], extreme: ['car', 'truck', 'heavy-truck', 'monster-truck'] }` (vehicle ids), `REACH = 2.2` (m) and `LETS_GO = 0.5` (s);
  - `TORNADO_SECONDS = 8` (a visit) and `PATH = { at: 1.5, seconds: 5.5 }`;
  - `funnelX(since, start, end)`: where the middle of the funnel is (m), for a road from `start` to `end`.
  - `EventCommand` adds `{ type: 'tornado'; strength }`. `SimEvents` adds `wind(t): { since: number; lift: number; takes: readonly VehicleId[] } | null`, null when no tornado is there.
- **The vehicles** (`src/physics/dynamic/vehicles.ts`): `VehicleState` adds `'taken'`. Only a tornado sets it. A taken vehicle is neither `finished` nor `fallen`.
- **The run** (`DisasterRun`): `disaster`, `lastKind` and `look` may be `'tornado'`, and `choose('tornado')`.
  - `atBreak.unlanded` may be `'tornado'`.
  - `cutAt: number | null` is the frame the road was cut.
  - `taken: { vehicle: number; frame: number; x: number; y: number; heading: number }[]` lists the vehicles carried off, with the pose they had then. It holds both the ones picked up from the road and the ones that had lost it. A call starts it empty.
  - `FLIGHT_SECONDS = 3`.
- **Replay frames:** `ReplayFrame.event` gains an optional `tornado: { since, x, strength }`, only while the tornado is there.
- **Drawing:** a new `src/render/tornado.ts` exports `TORNADO_COLOURS` (AC-S17-08) and two pure functions:
  - `tornadoLook(since, strength, reduceMotion)`, returning `{ shown, sky, turn, arrows, rubbish }`;
  - `flightPose(taken, seconds, funnel)`, returning `{ x, y, heading }`.
- **Test hook:** `getDestroyState()` adds `tornado`: `null` when none is drawn, else `{ ...tornadoLook, x, flying }`. `flying` lists the drawn pose of each vehicle being carried.
- **Test IDs:** `destroy-pick-tornado`. Everything else is as today: the big button is `destroy-shake`.
- **Words** live in `src/learning/destroy-words.ts` and S3's diagnosis files. **`src/game.ts` doesn't change.**

## What was measured

*Probed 2026-12-29, and again with vehicles picked up on 2026-12-30.* `npm run probe` can't run disasters, so a throwaway engine ran each fixture through `DisasterRun`, the second time on `main` at `c3bab24`. The code isn't kept. These numbers are true only for the lift, width, path and pick-up rule in AC-S17-02 and 03: **if the build changes any of those, measure again before fixing the strengths.**

- **Bridges:** the five ready-made bridges and all 19 level solutions, with the car, with traffic off, and with the level's own vehicle. The five ready-made bridges and the three that hold Extreme also ran with all six vehicles.
- **The trial's strengths (6, 12, 20 and 35) aren't used.** 6 was its Strong, and it brings down all five ready-made bridges.

| Strength | Lift | The limit that matters | Room |
|---|---|---|---|
| Strong | 0.5 | Marsh's solution with its own truck holds 0.65 and falls at 0.7. Next: Marsh with the car holds 1.5, and Two towers 1.7 | 30% |
| Severe | 6 | All five ready-made bridges fall from 4 | 1.5 times |
| Extreme | 17 | Heavy river holds 19 and falls at 20, with the car, its own heavy truck or traffic off | 12% |

- **Extreme is the thin one.** Its guard is 18.5. If the build's engine brings Heavy river down in F7 or F8, stop and ask.
- **How fast the weight comes off matters at Extreme** *(probed 2026-12-30)*:
  - All at once, Heavy river falls at 17 with the truck, heavy truck, monster truck and convoy, and at 18 with the car.
  - Over 0.25 s or more, it holds to 19 with all of them. So 0.5 s has room to spare.
  - Severe's results for the ready-made bridges don't depend on it: all five fall either way.
- **Why light bridges fold up:** they were built to hold weight. When the wind lifts more than the road weighs, the cables go slack. Then nothing holds the shape, and the road rises like a folding ruler until its far end slides off its support. On the starter at Severe with traffic off, it rises 4 m with nothing broken yet.

## Fixtures

Each is a `DisasterRun` from the first press to its ending, with one tornado. **Car:** the car looping. **Off:** no traffic. **Own:** the level's own vehicle, if a level can choose it. **All six:** each vehicle in the picker.

| ID | Bridge | Strength | Vehicles | Expected |
|---|---|---|---|---|
| F1 | the five ready-made bridges, and every bundled and world level's solution | Strong, 0.5 | car, off, own | nothing breaks |
| F2 | the same | a guard, 0.55 | the same | nothing breaks |
| F3 | the five ready-made bridges | Severe, 6 | all six, off | falls |
| F4 | the same | a guard, 5 | all six, off | falls |
| F5 | the same | Extreme, 17 | all six, off | falls |
| F6 | the same | a guard, 14 | all six, off | falls |
| F7 | Heavy river's, Railway truss's and Steel arch's solutions | Extreme, 17 | car, off, own | nothing breaks |
| F8 | the same | a guard, 18.5 | the same | nothing breaks |

- "Falls" means the run ends **fell** or **cut**.
- *Probed 2026-12-30, with vehicles picked up:* F1 to F8 all came out as the table says.
- **Heavy river and Steel arch with the train aren't fixtures.** The train breaks both with no wind at all. Railway truss holds it at Extreme.
- *Not fixtures:* Tied arch and Covered truss at Extreme, which are close to their limits. Nothing here describes levels 9 and 10 beyond F1 and F2.

## Criteria

### The engine (PR A)

- **AC-S17-01** `[Logic]` **A tornado plan; no change for anything else.**
  - `parseEventPlan` accepts a `'tornado'` plan at each strength, and it survives a JSON round trip unchanged. A tornado plan with an `aim` is refused without throwing. Every other plan parses as before.
  - The frozen files in `tests/fixtures/determinism/` stay as they are on `main` when PR A starts, and pass. S3's, S5's, S9's and S10's acceptance tests pass, apart from the changes listed below.
  - The new code runs only inside the simulation's existing `if (this.events)` guard, and adds nothing to a run with no tornado. Static analysis never sees one. No campaign level, save or challenge can hold a plan.
  - `tornado.ts` is DOM-free and uses no `Math.random`, `Date`, `Math.hypot` or platform maths beyond S3's rules.

- **AC-S17-02** `[Logic]` **How the tornado moves and lifts.** From the start of the frame after a call:
  - **The path:** its lifting patch is 6 m wide. The patch's edge reaches the road's right end at 1.5 s and leaves the left end at 7 s, at a steady speed on every bridge. `acting` is true for 8 s.
  - **The lift** is greatest in the middle and fades to nothing at the edges: the strength times `1 - d²`, where `d` is the distance from the middle divided by 3 m. In all that is 4 times the strength: 2, 24 and 68 kN.
  - **On what:** every unbroken road piece takes the full lift on the part of its level span inside the patch. Every other unbroken piece takes 0.15 of it, except cables, which take none.
  - **Where:** each piece's lift acts at the middle of its own share, split between its two ends by distance.
  - **It also draws pieces toward the middle:** a sideways pull of half the lift times `d`.
  - **It can't throw things forever:** both fade in proportion to the piece's own speed that way, to nothing at 12 m/s.
  - It lifts pieces. Vehicles are picked up by the next criterion's rule. The ground doesn't move, `push(t)` is empty and there are no bodies.
  - It uses no seed and doesn't move the seed counter, so later quakes and rocks are the same as without it.
  - **Another call:** one tornado at a time, and lift never adds up. In the engine, the latest call takes over (S3's rule). Snow on the bridge keeps its weight, and a tornado called during a storm stops the snowfall where it is (AC-S10-03).
    - *Probed 2026-12-29:* six Strong tornadoes in a row break none of the ready-made bridges. Strong snow then a Strong tornado holds on all five, and then a Severe one brings all five down. *To be probed:* a tornado on deeper snow.
  - **Determinism:** the same plan and commands give the same checkpoints in Node, Chromium and WebKit, from a new `tests/fixtures/determinism/hashes-tornado.json`. The build records it once, with the date and commit, and never regenerates it. Cases: the starter at Strong and at Severe with the car; Two towers at Severe with traffic off; Heavy river at Extreme with the car; Railway truss at Severe with the truck convoy; the starter with Strong snow, then a Severe tornado.

- **AC-S17-03** `[Logic]` **The strength rule holds, and the tornado picks up vehicles.**
  - Fixtures F1 to F8 hold, and the numbers in `TORNADO`, `PATH`, `TAKES`, `REACH` and `LETS_GO` are the ones above.
  - **Picked up:** a vehicle in the strength's `TAKES` list becomes `taken` when it's still driving, its middle (halfway between its first and last wheels) is between the road's two ends, and the middle of the funnel is within 2.2 m of it. This can happen only between 1.5 and 7 s after the call.
  - **Its weight** stays where it was picked up and fades steadily to nothing over 0.5 s. It never moves or loads the road again.
  - **Too heavy:** a vehicle not on the list drives on under the funnel, as today. So the train is never taken, and Severe leaves the heavy truck and the monster truck.
  - **In a convoy,** each truck is judged on its own. The truck behind a taken one drives on as if the road ahead were empty.
  - **Traffic:** once a tornado has taken a vehicle, no new vehicles set off until the next call of any disaster. They then start at the left again, on the bridge as it stands.
  - A run with no tornado is unchanged, whatever its vehicles do.
  - *Probed 2026-12-30:* Heavy river, Railway truss and Steel arch hold Strong, Severe, Severe, Extreme, Extreme in a row, each with the car, the convoy and the heavy truck. The car is taken once and both convoy trucks are taken at each Severe and Extreme. The heavy truck is taken only at Extreme.
  - *Probed 2026-12-30:* on the starter at Severe, the car is picked up at 3.18 s, before the road comes off its bank at 4.12 s. *Revised 2026-12-30 (the built engine cuts the road at 4.12 s, not the throwaway's 4.08 s).*

- **AC-S17-04** `[Logic]` **The words say it was the tornado.** For a failure whose cause has `kind: 'tornado'` *(all check in play-test)*:
  - the figures sentence says "…during the tornado, …", "…after the tornado had passed, …" or "…before the tornado came, …". The rest of it is as today;
  - **why:** "The tornado lifted the road while the bridge was carrying the car. A bridge that is fine for ordinary traffic can still break when the wind lifts it this hard." With no vehicle on the bridge, "while the bridge was carrying the car" is left out. A taken vehicle isn't on the bridge, from the moment it's picked up, and the figures sentence doesn't say where its wheels were;
  - **if the road was cut before the first break,** it says "The tornado lifted the road off its bank…" instead. The rest is the same;
  - **S13's rule:** when the first piece breaks less than 1.5 s after the call, the why line is "It broke before the tornado reached the bridge." This also holds when another disaster came before. If the break was on the first frame, S13's "It broke at once, …" line follows.
  - S13's everyday words hold (AC-S13-02): `whyWords().lines` has no piece numbers, "kN" or "%", and starts with the first break's own sentence. No advice and no static estimate, as for every event run.
  - Quake, monster, rock-fall, snow and ordinary runs keep today's words exactly.
  - *Probed 2026-12-29:* with no wind at all, the starter breaks under the monster truck at 0.82 s and the train at 0.93 s, so the "before" line is right for both.
  - *A known limit:* the truck breaks the starter by itself at 2.10 s and the heavy truck at 1.82 s, just after the tornado arrives at the other end. The card then names the tornado. S10 has the same limit.

- **AC-S17-05** `[Logic]` **How a tornado run ends, and which vehicles are carried off.** S4's endings apply (AC-S4-04), with these differences:
  - **It lasts at least the 8 s,** whether the road holds or not, as with the monster.
  - **If the road holds and nothing was taken,** it then waits for the next vehicle to finish crossing, or 1 s with traffic off.
  - **If the road holds and a vehicle was taken,** it ends once every other vehicle has crossed, and at least 1 s after the 8 s.
  - **A taken vehicle doesn't change the ending's name:** it's still held, held-extreme, damaged, cut or fell, by S4's rules.
  - **held-extreme** comes after an Extreme tornado when nothing broke, **with traffic on or off:** the wind lifts an empty road just as hard.
  - **closest** looks at the 8 s.
  - **No call of any disaster during the 8 s:** `ready` is false and the big button shows it. Edit's button always works, because Edit ends the run.
  - **No spot:** `spot.shown` is false, and a tap on the scene does nothing. Your aim for the monster and rocks is kept. A tornado that cuts the road marks no monster spot or ring as hit (S10's rule).
  - **`taken`** gains each vehicle that AC-S17-03 picks up. It also gains a vehicle on the same strength's list that starts to fall, or is left hanging, between 1.5 and 7 s after the call. One that's too heavy, or falls outside that time, falls as today.
  - **The flight is for show.** Where it goes changes nothing in the simulation. A vehicle that had already lost the road keeps falling in the physics, so the run still ends as fell.
  - **The run waits for the flight:** it never ends less than 3 s after the last vehicle joined `taken`, even past S4's limit of 5 s after the cut.
  - *Probed 2026-12-30:* the starter ends **held** at 11.73 s (Strong, car). It falls and ends at 8.80 s (Severe, car) and 8.33 s (Extreme, car). Heavy river ends **held** (Severe) and **held-extreme** (Extreme) at 9.00 s, with the car taken at 3.90 s.
  - *Probed 2026-12-30:* on every ready-made bridge, at Severe and Extreme, the car is taken: picked up, or carried off after losing the road, between 2.68 and 4.17 s. The waiting for a flight isn't probed: the throwaway had none.

- **AC-S17-06** `[Logic]` **A tornado can be replayed.**
  - Each frame while the tornado is there carries `event.tornado`. Replay runs no simulation, so the funnel, sky, arrows and rubbish come only from it. The flight comes from `taken` and the frame's number.
  - The first break's frame keeps its cause and its tornado, whatever its age (AC-S3-08).
  - **After a fall, the replay** starts 0.8 s before the first of these: a vehicle was picked up, the road was cut, or the first piece broke. It runs to 2 s after the first break or the end of the last flight, whichever is later. As a safety limit it's never longer than 7 s of the run. Every other disaster keeps S4's window exactly.
    - *Probed 2026-12-30, with the car:* the ready-made bridges need 4.0 to 6.2 s of the run, which is 16 to 25 s to watch at the replay's quarter speed. Low rider at Severe is the longest: the car is picked up at 2.68 s and nothing breaks until 6.08 s. No other ready-made bridge needs more than 5.9 s (23 s to watch). Skip works as today. *Revised 2026-12-30 (the built engine first breaks Low rider at 6.08 s, not 6.62 s; the range and the second-longest, Two towers at Extreme with 5.85 s, are measured on the build at Severe and Extreme).*
  - **After a held run in which a vehicle was taken,** "Watch it fly" plays from 0.8 s before the first was picked up to the end of the last flight.
  - In a run with no tornado, frames have no `tornado` key and are the same as before this slice.

### Destroy it (PR B)

- **AC-S17-07** `[Browser]` **The chooser, the dock and the words** *(words: check in play-test)*.
  - **The chooser** lists Earthquake, Monster, Rock fall, Snowstorm and **Tornado**, in that order. Its icon is a funnel at every strength. Choosing it fires nothing.
  - **The dock** is the earthquake's: no Aim, Random or slider.
  - **The big button** reads **"Twist it!"**, then **"Twist again"** from the first press until the bridge is whole again.
  - **The strip:** "Ready · Severe tornado"; "Severe tornado · Here it comes"; "The tornado took the car", from when it's taken until something breaks or the run ends ("took a truck" for one of a convoy, "took the trucks" for both); "Tornado gone · Waiting for the car to cross", only while a vehicle is still on its way; "Traffic off." At Extreme it mentions no surprise.
  - **Fit:** S11's fit check (AC-S11-05) holds with Tornado chosen, and the chooser shows all five in one row, with no name cut off and nothing to scroll, from 1024 px wide.
    - *Probed 2026-12-29 (DejaVu Sans, 1024 × 768, Chromium; a copy of the chooser with a fifth button):* at today's 500 px, "Earthquake" needs 76 px and gets 66. At **600 px** all five fit exactly, at 86 px each, 121 px tall. The chooser becomes 620 px wide, for 4 px to spare.
    - *Probed 2026-12-29 (DejaVu Sans, 14 px semi-bold):* "Twist it!" is 64 px against 71 for "Shake it!", and "Twist again" 89 against 96. So the row is no wider than the earthquake's.

- **AC-S17-08** `[Logic]` + `[Browser]` **The tornado is drawn** *(check in play-test)*.
  - **The funnel** is narrow at the bottom and wide at the top, with a solid outline and bands that climb as they turn. It's 6 m wide at the road, where the lift is: the hook's `x` matches `funnelX` within 0.1 m. It comes in from the right before 1.5 s and leaves to the left after 7 s.
  - **You can still read the bridge:** the funnel's body is drawn behind the bridge. Only its front bands, the arrows, the rubbish and the dust are in front. The stress colors stay visible.
  - **Lift arrows** rise through the road inside the patch, only while the patch is over the road.
  - **Rubbish** (planks and leaves) goes round and up, with dust at the foot. At Extreme a cow goes round once. It's a surprise: no words mention it.
  - **The sky** turns darker behind the bridge and vehicle, more at each strength. Funnel and sky fade in over the first second and out over the last.
  - **`[Logic]` the colors** in `TORNADO_COLOURS` are each at least ΔE2000 18 from the three stress colors, broken, the highlight and the Where mark.
    - *Probed 2026-12-29:* funnel `#706a8a` 19.6, light band `#eeeafa` 36.5, dark band `#342e4c` 30.5, sky `#26223a` 32.9, dust `#cec4b6` 22.7, planks `#c98a4b` 18.6, leaves `#2f5a3a` 26.3, arrows `#ffffff` 28.2.
    - The trial's green (`#3f8f4f`) and brown (`#7a5a3a`) can't be used: 6.7 from the calm stress color and 11.9 from broken.
  - **Order:** the first-break outline goes over everything. Snow on the bridge still shows.
  - **Reduce Motion:** the funnel crosses, still and upright, with the darker sky and still arrows. No turning bands, swaying, rubbish, cow or dust.
  - **Not drawn** in Edit or Force Analysis. See it shows the disaster moment without the tornado, as with the others.
  - **`[Browser]` replay:** the same frame shows the same `tornado` values each time, live, in a replay and in each Reduce Motion still.

- **AC-S17-09** `[Logic]` + `[Browser]` **The vehicle's flight is drawn** *(check in play-test)*.
  - **`[Logic]` `flightPose`** starts at the pose where the vehicle was picked up or left the road, with no jump (within 0.05 m on the first frame). It's drawn toward the funnel at no more than 13 m/s and circles up inside it, rocking, for about 2 s and 5 m. Then it's flung out to the left, away from the road, by 3 s. *(Targets, except the start.)*
  - It uses no randomness. The same frame gives the same pose.
  - While a vehicle flies, it's drawn once: at `flightPose`, not where the physics has it. After 3 s it's gone from the scene.
  - Its first moments are readable: it's drawn over the funnel's body, in its own colors.
  - **Reduce Motion:** no flight. A picked-up vehicle fades out where it was, over 0.5 s. One that lost the road falls as the physics has it.
  - See it shows no vehicle that was picked up before the first break. One that lost the road is where the physics has it.
  - **`[Browser]`** on the starter at Severe with the car: `flying` has one vehicle from the frame it was picked up, in the live run and the replay, and none at Strong. The card shows only after the flight.

- **AC-S17-10** `[Browser]` **Cards, confetti, the heavier vehicle and Edit.**
  - **The held heading,** when a vehicle was taken, is "Your bridge held, but the car didn't!" After Extreme it's "It held at Extreme, but the car didn't!" It names the vehicle: "the truck", "the heavy truck", "the monster truck", "one truck" of a convoy, or "the trucks" for both. If nothing was taken, the headings are today's *(check in play-test)*.
    - *Probed 2026-12-30 (DejaVu Sans, 22 px bold):* the longest, "It held at Extreme, but the monster truck didn't!", is 604 px. The card has 720 px inside, less about 56 for the face, so it's one line from 1024 px wide.
  - **The held line** is "Severe tornado · Road open." The damaged, cut and fell cards keep S4's words, whether or not a vehicle was taken.
  - **The held card's buttons** are today's, in today's order, with "Try a truck" and the rest (S16). When a vehicle was taken, "Watch the closest call" becomes **"Watch it fly"**.
  - **The face** (`destroy-card-face`) is the funnel, hidden from screen readers. The card's name is "Tornado result".
  - **"Try Severe" and "Try Extreme"** call a stronger tornado on the bridge as it stands.
  - **"Try a truck"** and the rest (S16) call the same tornado on a whole bridge, with Traffic on.
  - **Paper confetti** plays once for held-extreme, with traffic on or off and with a vehicle taken or not, and never with Reduce Motion.
  - **Why did it break?** shows AC-S17-04's words in S13's order. **Watch again** plays AC-S17-06's window.
  - **Edit's button** reads **"Twist it!"** It takes you back and calls a tornado at the chosen strength. It fits AC-M23-79's widest sandbox case at 1366 × 768, 1280 × 720 and 1024 × 768 touch. *Not probed in the toolbar:* the label is narrower than "Shake it!", which fits.
  - *Revised 2026-12-30 (S19; the user agreed; applies from the S19 build):* Try Severe and Try Extreme start fresh when nothing broke, and Why did it break? shows the disasters and the tally ([S19](S19-stacked-disasters.md)).

- **AC-S17-11** `[Browser]` **For everyone, on iPad and laptop.** AC-S5-12 holds with Tornado chosen, and:
  - *Revised 2026-12-30 (S20, [Help elsewhere](S20-help-elsewhere.md); the user agreed):* Help is in the Tab order, just before Menu.
  - In the chooser, Tab moves Earthquake, Monster, Rock fall, Snowstorm, Tornado, Cancel. Each is at least 44 × 44 px.
  - The canvas's label is "Bridge and the tornado" *(check in play-test)*.
  - The strip announces the call, the first break and the ending, once each. It also announces that a vehicle was taken, once.
  - At 1024 × 768 and 1180 × 820 (touch, DPR 2), and 1280 × 720, 1280 × 800 and 1366 × 768, nothing overlaps, is cut off or scrolls sideways. iPad portrait may need panning but mustn't break: the chooser fits its 768 px.

### Size, and you

- **AC-S17-12** `[Build]` **Size.** PR A and PR B together add at most **8,500 bytes**, each measured over its own merge base with `main` (`compare-size.sh`, both byte counts recorded). The file stays within the overall limit in `tests/support/size.ts`. *Revised 2026-12-30 (the user agreed to raise the combined size share from 7,000 bytes).*
  - *Probed 2026-12-30:* the throwaway engine, with vehicles picked up, added 1,880 bytes, with no words or drawing. *An estimate for the rest, not measured:* words, cards and run about 1,300; the funnel, sky and rubbish about 2,500; the flight about 900; the cow about 300.
  - *Probed 2026-12-30:* `main` is 595,992 bytes. With all of S17's share that is about 603,000 of 650,000.
  - **If it goes over,** cut the dust first, then the leaves. The cow, funnel, arrows, sky and flight stay, because you asked for them: dropping one needs your yes.

- **AC-S17-13** `[Manual]` **You play it,** on a laptop and an iPad in landscape (Safari and the Claude app recorded separately):
  - Is it clear at once that this is a tornado, and that it's lifting the road? In the trial it was the hardest disaster to picture.
  - Strong on the starter: nothing breaks. Is that still worth watching?
  - Severe on the starter and Two towers: the road folds up before it breaks. Does that look like wind, or like a mistake? Does it stay on the screen?
  - On a bridge that holds, watch the car being picked up. Is it clear that the bridge won and only the car was lost? Does "Your bridge held, but the car didn't!" read well?
  - Try the convoy, the heavy truck and the train. Is it clear why some are taken and some aren't?
  - Watch the car being carried off. Is it fun? Does the start look smooth?
  - Is the replay too long? Does it start at the right moment?
  - Extreme on Heavy river's solution: does holding feel earned?
  - Extreme: did you spot the cow?
  - Can you still see the stress colors with the funnel over them?
  - Read Why did it break? on a bridge that folded up.
  - Call a tornado on a snowy bridge. Does the snow staying on look wrong?
  - Try Reduce Motion, the keyboard and VoiceOver. Note the frame rate on the iPad as it crosses.

## Changes to approved criteria and tests

**You agreed these, 2026-12-30.** Each gets a dated note. IDs don't change.

| Criterion | What changes |
|---|---|
| AC-S3-02, 05, 08 | `kind` may be `'tornado'`, with no `aim`; `acting` covers its 8 s; frames gain the optional `tornado` |
| AC-S3-06 | The tornado's words (AC-S17-04) |
| AC-S4-03, 04, 05, 07, 08 | "or a tornado" where S10 added a snowstorm; the run waits for a flight, and a taken vehicle ends the wait for a crossing; the held headings and "Watch it fly" when a vehicle was taken |
| AC-S4-03 (traffic) | No new vehicles set off after one was taken, until the next call |
| AC-S4-05, AC-S5-12 | The strip also announces, once, that a vehicle was taken (AC-S17-11). *Added 2026-12-30 (agreed by the user)* |
| AC-S4-06 | The replay's window, for a tornado only (AC-S17-06) |
| AC-S5-05 | No call of any disaster during a tornado's 8 s; held-extreme without traffic for it too |
| AC-S5-08, AC-S9-08, AC-S10-08 | The chooser lists five and is 620 px wide |
| AC-S5-12, AC-S9-12, AC-S10-12 | The chooser's Tab order gains Tornado |
| AC-S13-03 | The line for a break before the tornado arrives |
| AC-S16-01 | "Today's main button" and the order hold with the new held headings |
| AC-S16-01 (words) | "Watch the closest call" reads "Watch it fly" when a vehicle was taken (AC-S17-10). *Added 2026-12-30 (agreed by the user)* |
| AC-S16-02 | "The same disaster" includes a tornado |

**Tests that must change** (as patches in `tests/s17-updates/`, applied by PR B): the chooser's Tab order in `s05/access.spec.ts`, `s09/access.spec.ts` and `s10/destroy-access.spec.ts`, and its count in `s09/room.spec.ts` and `s10/destroy-room.spec.ts`. The test writer checks for others.

**Files shared with the campaign lane, which need its review:**
- **PR A:** `src/physics/dynamic/simulation.ts` and `vehicles.ts` (the `'taken'` state), and `src/learning/diagnosis/context.ts` and `shared.ts`.
- **PR B:** `src/render/design-renderer.ts`, `src/render/vehicle-looks.ts` (the drawn pose), `src/ui/toolbar.ts` (Edit's button) and `src/testing/test-hook.ts`.
- **#182 (M18d2) has merged,** so neither PR waits for it.

## Implementation tests expected

- **Logic:** AC-S17-01 to 06, and the pure parts of 08 and 09. F1 to F8 are about 285 runs, about 70 s at the probe's speed.
- **Determinism (Chromium and WebKit):** `tests/determinism/determinism-tornado.spec.ts`.
- **Browser** (fake clock, `stepDestroy`): AC-S17-07 to 11, about 13 tests, looping over sizes inside a test.
- **Build:** AC-S17-12.

*CI time budget:* about **6 minutes** of new tests. S17 joins **group h** (S5, S7, S12), the shortest: 2.9 and 3.5 minutes in the last two full runs of 2026-12-29. That makes about 9.5. The failing tests' commit adds `"S17": "planned"` to `tests/milestones.json` and S17 to group h in `ci.yml`, and changes group h's line in `ci-workflow.test.ts`.

**Re-tests:** PR A: `npm test`, `npm run test:determinism`, and `--only M5,M7,M9,M18,S3,S4,S5,S9,S10,S16` (M9 and M18 for vehicles, convoys and the train). PR B: `--only S4,S5,S9,S10,S11,S13,S16`, M23's toolbar fit, S8 and M14 for vehicle drawing, and the size test.
