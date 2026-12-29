# S17: the tornado

**Draft for approval, 2026-12-29. Nothing here is approved yet.** Backlog card B-074. Written against `main` at `3b891ae0` (S10 is in; single file 584,304 bytes). It builds on [S3](S3-disaster-engine.md), [S4](S4-destroy-it.md), [S5](S5-monster.md), [S9](S9-rock-fall.md), [S10](S10-snowstorm.md), [S11](S11-destroy-buttons.md), [S13](S13-plain-words.md) and [S16](S16-heavier-vehicle.md). What they say about Destroy it (shown to players as "Survive") applies here unless this file says otherwise.

You choose **Tornado** and press **Twist it!** A dark funnel comes in from the far bank, against the traffic. It lifts the road as it passes. Cables go slack, light bridges fold upward, and vehicles that lose the road are carried off. Nothing is scored.

**In:** the fifth disaster: its engine, words, buttons, cards, replay and drawing.
**Out:** tornadoes on campaign levels; wind that isn't a tornado; aiming it; pushing or slowing a vehicle in the physics; blowing snow off; tuning the other disasters (B-034); fire; tornadoes in `npm run probe`.

**Two PRs**, as S10 had:
- **PR A**, the engine, strengths, words, run and replay data: AC-S17-01 to 06. Nothing shows in the game yet.
- **PR B**, the screen and the drawing: AC-S17-07 to 11.
- AC-S17-12 (size) covers both. AC-S17-13 is your play-test.

## Questions for you

The criteria below are written as if you choose every recommendation.

1. **How strong is Strong?** Your rule is that Strong breaks no ready-made bridge or level solution.
   - (a) **0.5 kN per metre (recommended).** It keeps the rule, with 30% to spare.
   - (b) 1.25. Marsh's solution then falls with its own truck, so that one case would be left out of the rule. The road still moves only 2 mm on the starter, so you wouldn't see a difference.
2. **How strong are Severe and Extreme?**
   - (a) **6 and 17 (recommended).** All five ready-made bridges fall at both, as AC-S15-02 expects of them for the other disasters. At Extreme, the solutions of Heavy river, Railway truss and Steel arch hold.
   - (b) 6 and 14. More solutions then hold Extreme: Covered truss, Tied arch and the new Cantilever too.
3. **What happens to a vehicle on a road that's still standing?**
   - (a) **It drives on (recommended).** The tornado carries off only a vehicle that has lost the road. "Your bridge held!" then always means the car got across.
   - (b) From Severe up, the tornado carries off any vehicle it passes over, as in the trial. A bridge could then hold and still lose its car, so the held cards would need new words and a new ending rule.
4. **A surprise at Extreme?** The monster, rock fall and snowstorm each have one.
   - (a) **A cow flies past in the rubbish (recommended).** Only a picture, and the first thing to cut if size is tight.
   - (b) No surprise: a bigger, darker funnel.
5. **What does the replay show?** The tornado often lifts the road off its bank before any piece breaks: up to 2.8 s before, on Low rider. Today's replay starts 0.8 s before the first break, so it would miss that.
   - (a) **Start when the road comes off its bank or the first piece breaks, whichever is first, and run to the end of the vehicle's flight (recommended).** At most 5 s of the run, which is 20 s to watch at the replay's quarter speed. Skip works as today.
   - (b) Keep today's 2.8 s (about 11 s to watch). You'd often miss the lift, the flight or both.
6. **Two PRs, and a size share of 6,500 bytes?** Recommended: yes to both. S10's share was 6,500, raised to 6,700.

**Taken as settled. Say if any is wrong:**
- The look is trial 7's, which you approved on 2026-12-24. There's no new picture round: you judge it in the play-test.
- It crosses the whole bridge, so there's nothing to aim: no spot, ring or slider, like the earthquake and snowstorm.
- It always comes from the far bank and takes the same path, so the same bridge and presses always give the same run.
- Snow stays on the bridge through a tornado (S10, decision 11).

## Conventions (the interfaces the tests rely on)

- **Units:** lift is in kN for each metre of a piece's level span, at the middle of the funnel.
- **The plan** (`src/core/event-plan.ts`): `EventKind` adds `'tornado'`. A tornado plan has no `aim`, like a quake's.
- **The engine:** a new `src/physics/events/tornado.ts` (DOM-free) exports:
  - `TORNADO = { strong: 0.5, severe: 6, extreme: 17, other: 0.15, half: 3, pull: 0.5, limit: 12 }`. A plain object, read on each call, so the guard fixtures can change it;
  - `TORNADO_SECONDS = 8` (a visit) and `PATH = { at: 1.5, seconds: 5.5 }`;
  - `funnelX(since, start, end)`: where the middle of the funnel is (m), for a road from `start` to `end`.
  - `EventCommand` adds `{ type: 'tornado'; strength }`. `SimEvents` adds `wind(t): { since: number; lift: number } | null`, null when no tornado is there.
- **The run** (`DisasterRun`): `disaster`, `lastKind` and `look` may be `'tornado'`, and `choose('tornado')`.
  - `atBreak.unlanded` may be `'tornado'`.
  - `cutAt: number | null` is the frame the road was cut.
  - `taken: { vehicle: number; frame: number; x: number; y: number; heading: number }[]` lists the vehicles carried off, with the pose they had then.
  - `FLIGHT_SECONDS = 3`.
- **Replay frames:** `ReplayFrame.event` gains an optional `tornado: { since, x, strength }`, only while the tornado is there.
- **Drawing:** a new `src/render/tornado.ts` exports `TORNADO_COLOURS` (AC-S17-08) and two pure functions:
  - `tornadoLook(since, strength, reduceMotion)`, returning `{ shown, sky, turn, arrows, rubbish }`;
  - `flightPose(taken, seconds, funnel)`, returning `{ x, y, heading }`.
- **Test hook:** `getDestroyState()` adds `tornado`: `null` when none is drawn, else `{ ...tornadoLook, x, flying }`. `flying` lists the drawn pose of each vehicle being carried.
- **Test IDs:** `destroy-pick-tornado`. Everything else is as today: the big button is `destroy-shake`.
- **Words** live in `src/learning/destroy-words.ts` and S3's diagnosis files. **`src/game.ts` doesn't change.**

## What was measured

*Probed 2026-12-29.* `npm run probe` can't run disasters, so a throwaway engine on `main` at `3b891ae0` ran each fixture through `DisasterRun`. The code isn't kept. These numbers are true only for the lift, width and path in AC-S17-02: **if the build changes any of those, measure again before fixing the strengths.**

- **Bridges:** the five ready-made bridges and all 17 level solutions, with the car, with traffic off, and with the level's own vehicle. Also the two new solutions from [#182](https://github.com/andmr-test-acct/Bridge-game/pull/182) (Cantilever and Suspension), run without its ship channel.
- **The trial's strengths (6, 12, 20 and 35) aren't used.** 6 was its Strong, and it brings down all five ready-made bridges.

| Strength | Lift | The limit that matters | Room |
|---|---|---|---|
| Strong | 0.5 | Marsh's solution with its own truck holds 0.65 and falls at 0.7. Next: Marsh with the car holds 1.5, and Two towers 1.7 | 30% |
| Severe | 6 | The starter falls from 2.5, and all five ready-made bridges from 4 | 1.5 times |
| Extreme | 17 | Heavy river with traffic off holds 19 and falls at 20. Railway truss and Steel arch hold 35 | 12% |

- **Extreme is the thin one.** Its guard is 18.5. If the build's engine brings Heavy river down in F7 or F8, stop and ask.
- **Why light bridges fold up:** they were built to hold weight. When the wind lifts more than the road weighs, the cables go slack. Then nothing holds the shape, and the road rises like a folding ruler until its far end slides off its support. On the starter at Severe that is 2.9 m up with nothing broken yet.

## Fixtures

Each is a `DisasterRun` from the first press to its ending, with one tornado. **Car:** the car looping. **Off:** no traffic. **Own:** the level's own vehicle, if a level can choose it.

| ID | Bridge | Strength | Vehicles | Expected |
|---|---|---|---|---|
| F1 | the five ready-made bridges, and every bundled and world level's solution | Strong, 0.5 | car, off, own | nothing breaks |
| F2 | the same | a guard, 0.55 | the same | nothing breaks |
| F3 | the five ready-made bridges | Severe, 6 | car, off | falls |
| F4 | the same | a guard, 5 | car, off | falls |
| F5 | the same | Extreme, 17 | car, off | falls |
| F6 | the same | a guard, 14 | car, off | falls |
| F7 | Heavy river's, Railway truss's and Steel arch's solutions | Extreme, 17 | car, off, own | nothing breaks |
| F8 | the same | a guard, 18.5 | the same | nothing breaks |

- "Falls" means the run ends **fell** or **cut**.
- *Probed 2026-12-29:* F1 to F8 all came out as the table says, with Cantilever and Suspension in F1 and F2.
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
  - It lifts pieces, not vehicles. The ground doesn't move, `push(t)` is empty and there are no bodies.
  - It uses no seed and doesn't move the seed counter, so later quakes and rocks are the same as without it.
  - **Another call:** one tornado at a time, and lift never adds up. In the engine, the latest call takes over (S3's rule). Snow on the bridge keeps its weight, and a tornado called during a storm stops the snowfall where it is (AC-S10-03).
    - *Probed 2026-12-29:* six Strong tornadoes in a row break none of the ready-made bridges. Strong snow then a Strong tornado holds on all five, and then a Severe one brings all five down. *To be probed:* a tornado on deeper snow.
  - **Determinism:** the same plan and commands give the same checkpoints in Node, Chromium and WebKit, from a new `tests/fixtures/determinism/hashes-tornado.json`. The build records it once, with the date and commit, and never regenerates it. Cases: the starter at Strong and at Severe with the car; Two towers at Severe with traffic off; Heavy river at Extreme with the car; the starter with Strong snow, then a Severe tornado.

- **AC-S17-03** `[Logic]` **The strength rule holds** on fixtures F1 to F8, and the numbers in `TORNADO` and `PATH` are the ones above.

- **AC-S17-04** `[Logic]` **The words say it was the tornado.** For a failure whose cause has `kind: 'tornado'` *(all check in play-test)*:
  - the figures sentence says "…during the tornado, …", "…after the tornado had passed, …" or "…before the tornado came, …". The rest of it is as today;
  - **why:** "The tornado lifted the road while the bridge was carrying the car. A bridge that is fine for ordinary traffic can still break when the wind lifts it this hard." With no vehicle on the bridge, "while the bridge was carrying the car" is left out;
  - **if the road was cut before the first break,** it says "The tornado lifted the road off its bank…" instead. The rest is the same;
  - **S13's rule:** when the first piece breaks less than 1.5 s after the call, the why line is "It broke before the tornado reached the bridge." This also holds when another disaster came before. If the break was on the first frame, S13's "It broke at once, …" line follows.
  - S13's everyday words hold (AC-S13-02): `whyWords().lines` has no piece numbers, "kN" or "%", and starts with the first break's own sentence. No advice and no static estimate, as for every event run.
  - Quake, monster, rock-fall, snow and ordinary runs keep today's words exactly.
  - *Probed 2026-12-29:* with no wind at all, the starter breaks under the monster truck at 0.82 s and the train at 0.93 s, so the "before" line is right for both.
  - *A known limit:* the truck breaks the starter by itself at 2.10 s and the heavy truck at 1.82 s, just after the tornado arrives at the other end. The card then names the tornado. S10 has the same limit.

- **AC-S17-05** `[Logic]` **How a tornado run ends, and which vehicles are carried off.** S4's endings apply (AC-S4-04), with these differences:
  - **It lasts at least the 8 s,** whether the road holds or not, as with the monster. If the road holds, it then waits for the next vehicle to finish crossing, or 1 s with traffic off.
  - **held-extreme** comes after an Extreme tornado when nothing broke, **with traffic on or off:** the wind lifts an empty road just as hard.
  - **closest** looks at the 8 s.
  - **No call of any disaster during the 8 s:** `ready` is false and the big button shows it. Edit's button always works, because Edit ends the run.
  - **No spot:** `spot.shown` is false, and a tap on the scene does nothing. Your aim for the monster and rocks is kept. A tornado that cuts the road marks no monster spot or ring as hit (S10's rule).
  - **Carried off:** at Severe and Extreme, a vehicle that starts to fall, or is left hanging, between 1.5 and 7 s after the call joins `taken` once. Each vehicle of a convoy or train counts on its own. At Strong, or outside that time, it falls as today.
  - **The flight is for show.** The simulation's vehicles, forces and result are the same as without it.
  - **The run waits for the flight:** it never ends less than 3 s after the last vehicle joined `taken`, even past S4's limit of 5 s after the cut.
  - *Probed 2026-12-29:* the starter ends **held** at 11.73 s (Strong, car) and 9.00 s (Strong, off). It falls and ends at 9.00 s (Severe, car) and 8.33 s (Extreme, car). In every fixture that fell with a vehicle on, one lost the road, between 1.98 and 5.87 s, so each was in time to be carried off. The waiting itself isn't probed: the throwaway had no flight.
  - *Probed 2026-12-29:* at 14 lifts from 0.5 to 17, no vehicle left a road that then ended held or damaged.

- **AC-S17-06** `[Logic]` **A tornado can be replayed.**
  - Each frame while the tornado is there carries `event.tornado`. Replay runs no simulation, so the funnel, sky, arrows and rubbish come only from it. The flight comes from `taken` and the frame's number.
  - The first break's frame keeps its cause and its tornado, whatever its age (AC-S3-08).
  - **After a fall, the replay** runs from 0.8 s before the road was cut or the first piece broke, whichever is first, to 2 s after the first break or the end of the last flight, whichever is later. It's never longer than 5 s of the run. Every other disaster keeps S4's window exactly.
    - *Probed 2026-12-29:* seconds from the call to the cut, then to the first break, at Severe: the starter 4.17 and 5.10, Two towers 2.38 and 3.65, The cricket 2.67 and 4.45 (each with the car), Low rider 3.92 and 6.67 (traffic off).
    - A few flights end after the 5 s. Marsh with its own truck is cut at 2.60 s and loses the truck at 5.87 s.
  - In a run with no tornado, frames have no `tornado` key and are the same as before this slice.

### Destroy it (PR B)

- **AC-S17-07** `[Browser]` **The chooser, the dock and the words** *(words: check in play-test)*.
  - **The chooser** lists Earthquake, Monster, Rock fall, Snowstorm and **Tornado**, in that order. Its icon is a funnel at every strength. Choosing it fires nothing.
  - **The dock** is the earthquake's: no Aim, Random or slider.
  - **The big button** reads **"Twist it!"**, then **"Twist again"** from the first press until the bridge is whole again.
  - **The strip:** "Ready · Severe tornado"; "Severe tornado · Here it comes"; "Tornado gone · Waiting for the car to cross"; "Traffic off." At Extreme it mentions no surprise.
  - **Fit:** S11's fit check (AC-S11-05) holds with Tornado chosen, and the chooser shows all five in one row, with no name cut off and nothing to scroll, from 1024 px wide.
    - *Probed 2026-12-29 (DejaVu Sans, 1024 × 768, Chromium; a copy of the chooser with a fifth button):* at today's 500 px, "Earthquake" needs 76 px and gets 66. At **600 px** all five fit exactly, at 86 px each, 121 px tall. The chooser becomes 620 px wide, for 4 px to spare.
    - *Probed 2026-12-29 (DejaVu Sans, 14 px semi-bold):* "Twist it!" is 64 px against 71 for "Shake it!", and "Twist again" 89 against 96. So the row is no wider than the earthquake's.

- **AC-S17-08** `[Logic]` + `[Browser]` **The tornado is drawn** *(check in play-test)*.
  - **The funnel** is narrow at the bottom and wide at the top, with a solid outline and bands that climb as they turn. It's 6 m wide at the road, where the lift is: the hook's `x` matches `funnelX` within 0.1 m. It comes in from the right before 1.5 s and leaves to the left after 7 s.
  - **You can still read the bridge:** the funnel's body is drawn behind the bridge. Only its front bands, the arrows, the rubbish and the dust are in front. The stress colors stay visible.
  - **Lift arrows** rise through the road inside the patch, only while the patch is over the road.
  - **Rubbish** (planks and leaves) goes round and up, with dust at the foot. At Extreme a cow goes round once (question 4). It's a surprise: no words mention it.
  - **The sky** turns darker behind the bridge and vehicle, more at each strength. Funnel and sky fade in over the first second and out over the last.
  - **`[Logic]` the colors** in `TORNADO_COLOURS` are each at least ΔE2000 18 from the three stress colors, broken, the highlight and the Where mark.
    - *Probed 2026-12-29:* funnel `#706a8a` 19.6, light band `#eeeafa` 36.5, dark band `#342e4c` 30.5, sky `#26223a` 32.9, dust `#cec4b6` 22.7, planks `#c98a4b` 18.6, leaves `#2f5a3a` 26.3, arrows `#ffffff` 28.2.
    - The trial's green (`#3f8f4f`) and brown (`#7a5a3a`) can't be used: 6.7 from the calm stress color and 11.9 from broken.
  - **Order:** the first-break outline goes over everything. Snow on the bridge still shows.
  - **Reduce Motion:** the funnel crosses, still and upright, with the darker sky and still arrows. No turning bands, swaying, rubbish, cow or dust.
  - **Not drawn** in Edit or Force Analysis. See it shows the disaster moment without the tornado, as with the others.
  - **`[Browser]` replay:** the same frame shows the same `tornado` values each time, live, in a replay and in each Reduce Motion still.

- **AC-S17-09** `[Logic]` + `[Browser]` **The vehicle's flight is drawn** *(check in play-test)*.
  - **`[Logic]` `flightPose`** starts at the pose where the vehicle left the road, with no jump (within 0.05 m on the first frame). It's drawn toward the funnel at no more than 13 m/s and circles up inside it, rocking, for about 2 s and 5 m. Then it's flung out to the left, away from the road, by 3 s. *(Targets, except the start.)*
  - It uses no randomness. The same frame gives the same pose.
  - While a vehicle flies, it's drawn once: at `flightPose`, not where the physics has it. After 3 s it's gone from the scene.
  - Its first moments are readable: it's drawn over the funnel's body, in its own colors.
  - **Reduce Motion:** no flight. The vehicle falls as the physics has it.
  - See it shows the vehicle where the physics has it.
  - **`[Browser]`** on the starter at Severe with the car: `flying` has one vehicle from the frame it left the road, in the live run and the replay, and none at Strong. The card shows only after the flight.

- **AC-S17-10** `[Browser]` **Cards, confetti, the heavier vehicle and Edit.**
  - **The held line** is "Severe tornado · Road open." The other cards keep S4's words.
  - **The face** (`destroy-card-face`) is the funnel, hidden from screen readers. The card's name is "Tornado result".
  - **"Try Severe" and "Try Extreme"** call a stronger tornado on the bridge as it stands.
  - **"Try a truck"** and the rest (S16) call the same tornado on a whole bridge, with Traffic on.
  - **Paper confetti** plays once for held-extreme, with traffic on or off, and never with Reduce Motion.
  - **Why did it break?** shows AC-S17-04's words in S13's order. **Watch again** plays AC-S17-06's window.
  - **Edit's button** reads **"Twist it!"** It takes you back and calls a tornado at the chosen strength. It fits AC-M23-79's widest sandbox case at 1366 × 768, 1280 × 720 and 1024 × 768 touch. *Not probed in the toolbar:* the label is narrower than "Shake it!", which fits.

- **AC-S17-11** `[Browser]` **For everyone, on iPad and laptop.** AC-S5-12 holds with Tornado chosen, and:
  - In the chooser, Tab moves Earthquake, Monster, Rock fall, Snowstorm, Tornado, Cancel. Each is at least 44 × 44 px.
  - The canvas's label is "Bridge and the tornado" *(check in play-test)*.
  - The strip announces the call, the first break and the ending, once each. The flight isn't announced.
  - At 1024 × 768 and 1180 × 820 (touch, DPR 2), and 1280 × 720, 1280 × 800 and 1366 × 768, nothing overlaps, is cut off or scrolls sideways. iPad portrait may need panning but mustn't break: the chooser fits its 768 px.

### Size, and you

- **AC-S17-12** `[Build]` **Size.** PR A and PR B together add at most **6,500 bytes**, each measured over its own merge base with `main` (`compare-size.sh`, both byte counts recorded). The file stays within the overall limit in `tests/support/size.ts`.
  - *Probed 2026-12-29:* the throwaway engine added 1,270 bytes, with no words or drawing. *An estimate for the rest, not measured:* words, cards and run about 1,200; the funnel, sky and rubbish about 2,700; the flight about 900; the cow about 300.
  - *Probed 2026-12-29:* `main` is 584,304 bytes, and #182 builds to 595,897 at `95c0278e`. With all of S17's share that is about 602,400 of 650,000.
  - **If it goes over,** cut in this order: the cow; the dust; the leaves. The funnel, arrows, sky and flight stay, because you approved them.

- **AC-S17-13** `[Manual]` **You play it,** on a laptop and an iPad in landscape (Safari and the Claude app recorded separately):
  - Is it clear at once that this is a tornado, and that it's lifting the road? In the trial it was the hardest disaster to picture.
  - Strong on the starter: nothing breaks. Is that still worth watching?
  - Severe on the starter and Two towers: the road folds up before it breaks. Does that look like wind, or like a mistake? Does it stay on the screen?
  - Watch the car being carried off. Is it fun? Does the start look smooth?
  - Is the replay too long? Does it start at the right moment?
  - Extreme on Heavy river's solution: does holding feel earned?
  - Extreme: did you spot the cow?
  - Can you still see the stress colors with the funnel over them?
  - Read Why did it break? on a bridge that folded up.
  - Call a tornado on a snowy bridge. Does the snow staying on look wrong?
  - Try Reduce Motion, the keyboard and VoiceOver. Note the frame rate on the iPad as it crosses.

## Changes to approved criteria and tests

**These need your agreement, with the criteria.** Each gets a dated note. IDs don't change.

| Criterion | What changes |
|---|---|
| AC-S3-02, 05, 08 | `kind` may be `'tornado'`, with no `aim`; `acting` covers its 8 s; frames gain the optional `tornado` |
| AC-S3-06 | The tornado's words (AC-S17-04) |
| AC-S4-03, 04, 05, 07, 08 | "or a tornado" where S10 added a snowstorm; the run waits for a flight |
| AC-S4-06 | The replay's window, for a tornado only (AC-S17-06) |
| AC-S5-05 | No call of any disaster during a tornado's 8 s; held-extreme without traffic for it too |
| AC-S5-08, AC-S9-08, AC-S10-08 | The chooser lists five and is 620 px wide |
| AC-S5-12, AC-S9-12, AC-S10-12 | The chooser's Tab order gains Tornado |
| AC-S13-03 | The line for a break before the tornado arrives |
| AC-S16-02 | "The same disaster" includes a tornado |

**Tests that must change** (as patches in `tests/s17-updates/`, applied by PR B): the chooser's Tab order in `s05/access.spec.ts`, `s09/access.spec.ts` and `s10/destroy-access.spec.ts`, and its count in `s09/room.spec.ts` and `s10/destroy-room.spec.ts`. The test writer checks for others.

**Files shared with the campaign lane, which need its review:**
- **PR A:** `src/physics/dynamic/simulation.ts`, and `src/learning/diagnosis/context.ts` and `shared.ts`.
- **PR B:** `src/render/design-renderer.ts`, `src/render/vehicle-looks.ts` (the drawn pose), `src/ui/toolbar.ts` (Edit's button) and `src/testing/test-hook.ts`.
- **#182 also changes `design-renderer.ts` and `test-hook.ts`,** so PR B starts after it merges. PR A doesn't touch its files.

## Implementation tests expected

- **Logic:** AC-S17-01 to 06, and the pure parts of 08 and 09. F1 to F8 are about 190 runs, about 45 s at the probe's speed.
- **Determinism (Chromium and WebKit):** `tests/determinism/determinism-tornado.spec.ts`.
- **Browser** (fake clock, `stepDestroy`): AC-S17-07 to 11, about 12 tests, looping over sizes inside a test.
- **Build:** AC-S17-12.

*CI time budget:* about **5 minutes** of new tests. S17 joins **group h** (S5, S7, S12), the shortest: 2.9 and 3.5 minutes in the last two full runs of 2026-12-29. That makes about 8.5. The failing tests' commit adds `"S17": "planned"` to `tests/milestones.json` and S17 to group h in `ci.yml`, and changes group h's line in `ci-workflow.test.ts`.

**Re-tests:** PR A: `npm test`, `npm run test:determinism`, and `--only M5,M7,M9,S3,S5,S9,S10`. PR B: `--only S4,S5,S9,S10,S11,S13,S16`, M23's toolbar fit, S8 and M14 for vehicle drawing, and the size test.
