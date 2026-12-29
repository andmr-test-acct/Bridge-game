# S10: the snowstorm, with an avalanche at Extreme

**Draft for approval, 2026-12-29. Not approved.** Backlog card B-031. Written against `main` at `9ccc86c7` (M27 slice B is in; single file 571,679 bytes). Design trial: [snowstorm/README.md](https://github.com/andmr-test-acct/Bridge-game/blob/claude/modest-babbage-mbzc29/docs/design/sandbox-disasters/snowstorm/README.md) on `claude/modest-babbage-mbzc29`. Builds on [S3](S3-disaster-engine.md), [S4](S4-destroy-it.md), [S5](S5-monster.md), [S9](S9-rock-fall.md), [S11](S11-destroy-buttons.md), [S13](S13-plain-words.md) and [S16](S16-heavier-vehicle.md). What they say about Destroy it applies here unless this file says otherwise.

You choose **Snowstorm** and press **Let it snow!** Snow piles up on the whole bridge and gets heavier until weak spots break. At Extreme an avalanche also comes along the road, as a surprise. Nothing is scored.

**In:** the fourth disaster: its engine, words, buttons, cards, replay and drawing.
**Out:** snow on campaign levels; sheltered pieces catching less snow; snow slowing, pushing or burying a vehicle in the physics; snow on the ground, piers or vehicles; melting; wind; tuning the other disasters; snowstorms in `npm run probe`.

- **Two PRs** (question 7). **PR A**, the engine, strength rule, diagnosis words and replay data: AC-S10-01 to 06. **PR B**, Destroy it's screen and drawing: AC-S10-07 to 12. AC-S10-13 (size) covers both. AC-S10-14 is your play-test.
- **The avalanche's drawing is the last commit of PR B,** so it can be dropped without touching the rest.

## Decided (the user, 2026-12-29)

1. Snow piles up and gets heavier until weak spots break. It falls on the whole bridge: nothing to aim, no spot, no ring.
2. It settles on every unbroken piece except cables, sheltered or not.
3. At Extreme, an avalanche moves along the road. It leaves deep snow on the road (the vehicle and structures may be hidden) and a heap by the goal flag (the flag may be hidden). The road snow keeps its weight.
4. The look in the trial pictures: snow caps, falling flakes, a greyer sky, and that avalanche.
5. The strength rule: Strong breaks no starter or level solution; the starter falls at Severe; only the strongest bridges survive Extreme.
6. The avalanche is the first thing to cut if size is tight.

## Questions for you (recommendations first)

These criteria are written as if every recommendation is accepted. "All as recommended" is enough.

1. **Lower Strong from 0.25 to 0.15?** *Recommend yes.* At 0.25, two bridges break: The mantis (a ready-made bridge) with the car, and level 6's solution with its own truck. The trial missed both, because it stopped at 12 s and tried only the car. Both hold up to 0.22. The other choice is 0.2, which holds with only a tenth to spare.
2. **What does a second storm do on a snowy bridge?** *Recommend:* a **stronger** storm brings the snow up to its own depth; the **same or a weaker** one adds its full load on top. So "Try Extreme" is a fair test, and pressing "More snow" always does something, until the bridge breaks. The other choices: always add (then, with the car, only one of the 21 bridges survives "Try Extreme" after Severe, not four), or never add (then "More snow" does nothing).
3. **When does the avalanche come?** *Recommend early:* it rolls in from the left at once and crosses the road from 1.5 to 4.5 s, while the snow is still piling up. The trial had it last. But 15 of the 21 bridges break under the pile first, so you'd almost never see it on a standing bridge. Early, 20 of 21 are still whole when it reaches them. The final weight is the same.
4. **Does the avalanche stay a surprise?** *Recommend yes,* like the meteor and Rift: no button, chooser entry or live strip mentions it. The card names it afterwards. The other choice is to say "Avalanche" when you pick Extreme.
5. **Does the snow stay until Reset, even if you call another disaster next?** *Recommend yes:* "on the bridge as it stands" is already the rule for damage. A quake on a snowy bridge is then harder to survive. The other choice is to clear the snow whenever another disaster starts.
6. **Once the road is cut, may the run end while it's still snowing?** *Recommend yes:* the starter's card comes about 3 s after it falls. The other choice is to wait for the full 8 s, as with the monster and rocks, which means watching snow fall on a wreck.
7. **Two PRs, and a size share of 6,500 bytes?** *Recommend yes.* A working trial of everything added 6,134 bytes, 2,228 of them the avalanche. `main` has 8,321 spare, so 1,821 would be left for the campaign and everything else. The other choice is no avalanche: about 3,900 bytes.
8. **Extreme with a level's own heavy vehicle?** *Recommend leaving it.* Four level solutions survive Extreme with the car or with no traffic. None of the four does with its own truck, convoy or heavy truck. The other choice is a much lighter Extreme (under half), which would no longer be extreme for the car.

## Conventions (the interfaces the tests rely on)

- **Units:** loads are in kN for each metre of a piece's level span (its width seen from above, at that moment). A vertical piece carries none.
- **The plan** (`src/core/event-plan.ts`): `EventKind` adds `'snow'`. A snow plan has no `aim`, like a quake's. There is no `'avalanche'` kind: it's a `'snow'` plan or command at `'extreme'`. `EventCause.kind` is `'snow'` for both.
- **The engine:** a new `src/physics/events/snow.ts` (DOM-free) exports:
  - `SNOW = { strong: 0.15, severe: 1.5, extreme: 2.5, road: 2 }` (kN/m; `road` is the avalanche's). A plain object, read on each call, so the guard fixtures can change it;
  - `PILE_SECONDS = 6`, `SNOW_SECONDS = 8` (a storm), `SLIDE = { at: 1.5, seconds: 3 }`;
  - `storm(strength, was)`, which returns the snow at each moment of one storm, starting from the snow already there.
  - `Snow` is `{ pile, laid, road, front }`: the load on every piece; the avalanche snow already on the whole road; what this avalanche adds; and how far along the road it has come (0 to 1).
  - `EventCommand` adds `{ type: 'snow'; strength }`. `SimEvents` adds `snow(t): Snow | null`, null until the first snow call.
- **The run** (`DisasterRun`): `disaster` may be `'snow'`, and `choose('snow')`. `look` is also `'snow'` (after Strong or Severe) or `'avalanche'` (after Extreme). `atBreak` adds `early` (AC-S10-05).
- **Replay frames:** `ReplayFrame.event` gains an optional `snow: { since, pile, laid, road, front }`. `since` is seconds since the call while it's snowing, else `null`. The key is there from the first snow call until the bridge is whole again, and never before.
- **Drawing:** a new `src/render/snow.ts` exports `SNOW_COLOURS = { snow: '#ffffff', edge: '#8fa6c8', fold: '#c4d2ea', sky: '#7887a5' }` and a pure `snowLook(snow, reduceMotion)` returning `{ sky, flakes, depth, heap }`: 0 to 1, how many flakes, how deep the caps are (m), and 0 to 1.
- **Test hook:** `getDestroyState()` adds `snow`: `null` when no snow is drawn, else `{ ...snowLook, front }`, with `front` the avalanche's position (m), or `null` with none on the road.
- **Test IDs:** `destroy-pick-snow`. Everything else is as today: the big button is `destroy-shake`, and Survive's sign on the opening screen is `menu-survive`.
- **Words** live in `src/learning/destroy-words.ts` and S3's diagnosis files. `src/game.ts` doesn't change. `destroy-room.ts` gains only the early line (AC-S10-05).

## Fixtures

Each is a `DisasterRun` from the first press to its ending, with one storm. **Car:** the car looping. **Off:** no traffic. **Own:** the level's own vehicle, if a level can choose it.

| ID | Bridge | Strength | Vehicles | Expected |
|---|---|---|---|---|
| F1 | the five ready-made bridges, and every bundled and world level's solution | Strong, 0.15 | car, off, own | nothing breaks |
| F2 | the same | a guard, 0.2 | the same | nothing breaks |
| F3 | the starter | Severe, 1.5 | car, off | falls |
| F4 | the starter | a guard, 1.2 | car, off | falls |
| F5 | the starter | Extreme | car, off | falls |
| F6 | the starter | a guard, 2 and 1.6 on the road | car, off | falls |
| F7 | Marsh's and Heavy river's solutions | Extreme | car, off | nothing breaks |
| F8 | the same | a guard, 2.75 and 2.2 on the road | car, off | nothing breaks |

**How much margin each number has** (*probed 2026-12-29*):

| Strength | Load | The limit that matters | Margin |
|---|---|---|---|
| Strong | 0.15 | The mantis with the car, and level 6's solution with its truck: both hold to 0.22. The starter holds to 0.55 | 1.4 times |
| Severe | 1.5 | The starter falls from 0.55 with the car, 1.13 with traffic off | 2.7 and 1.3 times |
| Extreme | 2.5, and 2 on the road | Marsh with the car holds to 1.18 times this; Heavy river to 1.73. The starter falls from 0.17 times (car) and 0.35 (off) | 18% or more |

- *Not fixtures:* that exactly four level solutions survive. At 0.9 times Extreme it's five, so a small physics change could move it. Nothing here describes levels 9 and 10 beyond F1 and F2.
- *How it was probed:* `npm run probe` can't run disasters. A throwaway build of this whole slice on `main` at `9ccc86c7` ran every fixture through `DisasterRun` and `diagnose()`. The trial's own scripts gave the README's results again first.

## Criteria

### The engine (PR A)

- **AC-S10-01** `[Logic]` **A snow plan; no change for anything else.**
  - `parseEventPlan` accepts a `'snow'` plan at each strength, and it survives a JSON round trip unchanged. A snow plan with an `aim` is refused without throwing. Every other plan parses as before, and `'meteor'` and `'avalanche'` are refused.
  - The five frozen files in `tests/fixtures/determinism/` are unchanged and pass. S3's, S5's and S9's acceptance tests pass, apart from the changes listed below.
  - The new code runs only inside the simulation's existing `if (this.events)` guard, and adds nothing to a run in which no snow has been called. Static analysis never sees snow. No campaign level, save or challenge can hold a plan.
  - `snow.ts` is DOM-free and uses no `Math.random`, `Date`, `Math.hypot` or platform maths beyond S3's rules.

- **AC-S10-02** `[Logic]` **How the snow lands.** From the start of the frame after a snow call:
  - **The pile** grows steadily from nothing to its full load (0.15, 1.5 or 2.5) over 6 s, then stays there.
  - **It pushes straight down on every unbroken piece except cables,** road and structure alike, sheltered or not: the load times the piece's level span at that moment, half at each end. It adds weight, not mass.
  - **At Extreme, the avalanche** reaches the road's left end at 1.5 s and its right end at 4.5 s, at a steady speed on every bridge. Behind its front, each unbroken road piece carries 2 more, in proportion to how much of the piece it has covered. This weight stays.
  - `acting` is true for 8 s from the call. The ground doesn't move, `push(t)` is empty and there are no bodies.
  - Snow uses no seed and doesn't move the seed counter, so later quakes and rocks are the same as without it.
  - **Determinism:** the same plan and commands give the same checkpoints in Node, Chromium and WebKit, from a new `tests/fixtures/determinism/hashes-snow.json`. The build records it once, with the date and commit, and never regenerates it. Cases: the starter at Strong and at Severe with the car; Marsh at Extreme with the car; Marsh at Severe then Extreme, traffic off; the starter at Strong followed by a Strong quake.

- **AC-S10-03** `[Logic]` **The snow stays, and more can come.**
  - **After the storm,** the snow keeps its full weight until the bridge is whole again.
  - **A stronger storm brings the pile up to its own load. The same or a weaker one adds its own load on top.** The avalanche's 2 follows the same rule. In both cases it grows from what's there, over the new storm's 6 s, and never dips.
    - Strong, Strong: 0.15, 0.3. Strong, Severe, Extreme: 0.15, 1.5, then 2.5 and 2 on the road. Extreme, Extreme: 5, and 4 on the road.
    - *Probed 2026-12-29:* the surviving solutions hold Severe then Extreme, and all three in turn, with the car and with traffic off, ending **held-extreme**. A second Extreme brings each down. Strong storms with the car cut the road on the 4th press on the starter, the 2nd on The mantis and the 8th on Two towers.
  - **A piece that breaks drops its snow** and carries none afterwards. The others keep theirs.
  - **Another disaster on a snowy bridge** leaves the snow and its weight as they are. In the engine, one called during a storm stops the snowfall, and the avalanche, where they are. A snow call during another disaster takes over at once.
  - **A whole bridge has no snow:** after Reset, Edit, another bridge, a heavier vehicle (S16), or a call after a collapse.

- **AC-S10-04** `[Logic]` **The strength rule holds** on fixtures F1 to F8, and the numbers in `SNOW` and `SLIDE` are the ones above.
  - *Probed 2026-12-29:* F1 to F8 all came out as the table says. First breaks on the starter: Severe at 2.33 s (car) and 4.53 s (off), 14 and 16 of 24 pieces broken; Extreme at 1.60 s and 2.28 s.

- **AC-S10-05** `[Logic]` **The words say it was the snow.** For a failure whose cause has `kind: 'snow'` *(all check in play-test)*:
  - the figures sentence says "…during the snowstorm, …", "…under the snow left on the bridge, …" or "…before the snow came, …". The rest of it is as today;
  - **why:** "Snow piled up on every piece while the bridge was carrying the car. A bridge that is fine for ordinary traffic can still break when there's this much extra weight." With no vehicle on the bridge, "while the bridge was carrying the car" is left out;
  - **it never mentions the avalanche,** at any strength, because the pile alone often breaks the bridge first;
  - **S13's rule:** when the first piece breaks less than 1 s after the first call since the bridge was whole, the why line is "It broke before much snow had landed." If that was on the first frame, S13's "It broke at once, …" line follows.
  - S13's everyday words hold (AC-S13-02): `whyWords().lines` has no piece numbers, "kN" or "%", and starts with the first break's own sentence. No advice, no static estimate and no "own weight" sentence, as for every event run.
  - Quake, monster, rock-fall and ordinary runs keep today's words exactly, even on a snowy bridge: the words follow the latest call.
  - *Probed 2026-12-29:* the starter at Severe with the car: "The road was stretched too far and snapped.", the why line above, and "Road member M2 failed in tension at 100% of its capacity (120.0 kN against 120.0 kN) during the snowstorm, when the car's front wheels were 50% across." Low rider at Severe: "A soft ground support carried too much and pulled out."
  - *Probed 2026-12-29, the 1 s:* with the monster truck the starter breaks at 0.82 s with no snow at all, and at 0.72 to 0.82 s with it. With the train it's 0.93 s, and 0.80 to 0.93 s. Blaming the snow there would be wrong.

- **AC-S10-06** `[Logic]` **A snowstorm can be replayed.**
  - Each frame from the first snow call on carries `event.snow`. Replay runs no simulation, so the pile, the avalanche, the flakes and the sky come only from it.
  - The first break's frame keeps its cause and its snow, whatever its age (AC-S3-08).
  - In a run in which no snow has been called, frames have no `snow` key and are the same as before this slice.

### Destroy it (PR B)

- **AC-S10-07** `[Logic]` **How a snowstorm run ends.** S4's endings apply (AC-S4-04), with these differences:
  - **While the road holds,** the run lasts at least the 8 s, then waits for the next vehicle to finish crossing, or 1 s with traffic off.
  - **Once the road is cut,** it ends by S4's rule (1.5 s after the last break, at most 5 s after the cut), even if it's still snowing. This differs from the monster and rocks.
  - **held-extreme** comes after an Extreme storm when nothing broke, **with traffic on or off:** snow weighs the same on an empty road.
  - **closest** looks at every frame from the call to the ending, not only the 8 s, because the snow is still there when the car crosses.
  - **No call of any disaster during the 8 s,** unless the run has ended: `ready` is false and the big button shows it. As with S5 and S9, Edit's button always works, because Edit ends the run.
  - No spot: `spot.shown` is false, and a tap on the scene does nothing. Your aim for the monster and rocks is kept for when you switch back.
  - *Probed 2026-12-29:* the starter falls and ends at 5.72 s (Severe, car), 7.33 s (Severe, off), 4.65 s (Extreme, car) and 5.02 s (Extreme, off). Marsh at Extreme ends **held-extreme** at 14.37 s with the car and 9.00 s with traffic off.

- **AC-S10-08** `[Browser]` **The chooser, the dock and the words** *(words: check in play-test)*.
  - **The chooser** lists Earthquake, Monster, Rock fall and **Snowstorm**, in that order. Its icon is a snowflake at every strength. Choosing it fires nothing.
  - **The dock** is the earthquake's: no Aim, Random or slider.
  - **The big button** reads **"Let it snow!"**, then **"More snow"** from the first press until the bridge is whole again.
  - **The strip:** "Ready · Severe snowstorm"; "Severe snowstorm · Snowing"; "Snow settled · Waiting for the car to cross"; "Traffic off." At Extreme it says "Extreme snowstorm": **before the card, nothing mentions an avalanche.**
  - **Fit:** S11's fit check (AC-S11-05) holds with Snowstorm chosen, and the chooser fits with four entries.
    - *Probed 2026-12-29 (DejaVu Sans, Chromium):* with "Let it snow!" the row's buttons span 634 px at 1024 × 768 and 1180 × 820, and 703 px at 1280 × 720, 1280 × 800 and 1366 × 768. It's one row, 60 px tall, as with the earthquake. The four-entry chooser is 460 × 148 px and doesn't scroll.

- **AC-S10-09** `[Logic]` + `[Browser]` **The snow is drawn.**
  - **Caps** lie along the top of every unbroken piece except cables, thinner the steeper the piece is, and none on a nearly upright one. They follow the piece as it bends or falls. The piece's stress color stays visible below its cap.
  - **`[Logic]` depth:** on a flat piece, about 0.2 m after Strong, 0.36 m after Severe and 0.46 m after Extreme (within 0.05 m; *targets, check in play-test*). It grows with the pile, never shrinks as the pile grows, and stops at 0.6 m.
  - **Flakes** fall across the whole view, at most 300. **The sky** turns greyer behind the bridge and vehicle. Both fade in over the first second and out over the last. When it stops snowing, the caps stay.
  - **`[Logic]` the colors** in `SNOW_COLOURS` are each at least ΔE2000 18 from the three stress colors, broken, the highlight and the Where mark. *Probed 2026-12-29:* the closest is 23.6 (the sky and broken). Force Analysis's blues are left out of this check: `edge` is 3.7 from one, but snow is never drawn there.
  - **Order:** snow in front of the bridge and vehicle; the first-break outline over the snow.
  - **Reduce Motion:** no flakes. The caps, the sky and the snow on the road still show.
  - **Not drawn** in Edit or Force Analysis. See it shows the disaster moment without snow, as with the monster and rocks.
  - **`[Browser]` replay:** the same frame shows the same `snow` values each time, live, in a replay and in each Reduce Motion still. Snow still shows during a later disaster on the same bridge.

- **AC-S10-10** `[Browser]` **The avalanche is drawn, at Extreme only** *(check in play-test)*. **The first thing to cut.**
  - **It rolls in from the left edge of the view** along the bank from about 0.5 s, reaches the road at 1.5 s and the far end at 4.5 s. The snow's edge is where the weight is: the hook's `front` matches `event.snow.front` within 0.1 m.
  - **It leaves deep snow lying on the road,** a lumpy white bank about 1.2 m deep, over whatever is there. It may hide the vehicle and the structure. It's never a cloud or a slab in the air.
  - **A heap grows by the goal flag** once it has crossed, up to about 2.9 m, full by 5.5 s. It may hide the flag. It weighs nothing on the bridge.
  - **If the road is cut,** the front stops at the first gap and the snow spills into it. No snow hangs in the air, deep snow lies only on road that's still up, and no heap grows.
    - *Probed 2026-12-29:* the starter with the car breaks at 1.60 s, just as the front arrives. The trial build drew lumps floating over the gap there, so this needs its own test.
  - The deep snow and the heap stay until the bridge is whole again. With Reduce Motion the front still moves, without tumbling lumps.

- **AC-S10-11** `[Browser]` **Cards, confetti, the heavier vehicle and Edit.**
  - **The held line** is "Severe snowstorm · Road open." After Extreme it's **"Extreme avalanche · Road open."** *(check in play-test)*. The other cards keep S4's words.
  - **The face** (`destroy-card-face`) is a snowflake, or a heap of snow after Extreme, hidden from screen readers. The card's name is "Snowstorm result" or "Avalanche result".
  - **"Try Severe" and "Try Extreme"** call a stronger storm on the snowy bridge (AC-S10-03).
  - **"Try a truck"** and the rest (S16) call the same storm on a whole, snow-free bridge, with Traffic on.
  - **Paper confetti** plays once for held-extreme, with traffic on or off, and never with Reduce Motion.
  - **Why did it break?** shows AC-S10-05's words in S13's order.
  - **Edit's button** reads **"Let it snow!"** It takes you back and starts a storm at the chosen strength. It fits AC-M23-79's widest sandbox case at 1366 × 768, 1280 × 720 and 1024 × 768 touch.
    - *Probed 2026-12-29 (DejaVu Sans, the starter):* the button is 104 px wide at 1024 × 768 and 110 px at 1366 × 768, against 88 px for "Shake it!". The toolbar keeps its height and nothing runs off. The widest case is **to be probed**. If it doesn't fit, the button reads "Snow!", with the accessible name "Snow! Let it snow".

- **AC-S10-12** `[Browser]` **For everyone, on iPad and laptop.** AC-S5-12 holds with Snowstorm chosen, and:
  - In the chooser, Tab moves Earthquake, Monster, Rock fall, Snowstorm, Cancel.
  - The canvas's label is "Bridge in the snow" *(check in play-test)*.
  - The strip announces the call, the first break and the ending, once each. The avalanche isn't announced: the card says it.
  - At 1024 × 768 and 1180 × 820 (touch, DPR 2), and 1280 × 720, 1280 × 800 and 1366 × 768, nothing overlaps, is cut off or scrolls sideways. iPad portrait may need panning but mustn't break.

### Size, and you

- **AC-S10-13** `[Build]` **Size.** PR A and PR B together add at most **6,500 bytes**, each measured over its own merge base with `main` (`compare-size.sh`, both byte counts recorded). The file stays within the overall 580,000.
  - *Probed 2026-12-29:* the working trial took `main` from 571,679 to 577,813 bytes: **+6,134**. Without the avalanche it was 2,228 less. The trial has no spill into the gap and no snow lying on the bank, so expect about 6,300.
  - **If it goes over,** cut in this order: the avalanche's lumps and folds; the heap; the whole avalanche drawing (AC-S10-10) with its card name and face. If the avalanche goes, its weight goes too, and Extreme needs a new number, new fixtures and your yes.

- **AC-S10-14** `[Manual]` **You play it,** on a laptop and an iPad in landscape (Safari and the Claude app recorded separately):
  - Strong on the starter: can you see the snow building up? Is 6 s about right?
  - Severe on the starter: does it feel like the weight broke it? Does the card come at the right moment?
  - Extreme on the starter, then on a strong bridge with the car: is the avalanche a good surprise both times? Does it look like snow lying on the road? Does the heap look right by the flag?
  - Watch the car drive through deep snow. Does that look wrong?
  - Press "More snow" until it falls. Is that fun, and do you see the snow get deeper?
  - Call the monster on a snowy bridge. Is it clear why the snow is still there, and how to clear it?
  - Read Why did it break? after Severe and after Extreme.
  - Try Reduce Motion, the keyboard and VoiceOver. Note the frame rate on the iPad while it snows.

## Changes to approved criteria and tests

Each needs your yes and a dated note. IDs don't change.

| Criterion | What changes |
|---|---|
| AC-S3-02, 05, 08 | `kind` may be `'snow'`, with no `aim`; `acting` covers its 8 s; frames gain the optional `snow` |
| AC-S3-06 | The snow words (AC-S10-05) |
| AC-S4-03, 04, 05, 07, 08 | "or a snowstorm" where S9 added rock fall; `closest` runs to the ending for snow |
| AC-S5-05 | No call of any disaster during a storm's 8 s, unless the run has ended; held-extreme without traffic for snow too |
| AC-S5-08, AC-S9-08 | The chooser lists four |
| AC-S5-12, AC-S9-12 | The chooser's Tab order gains Snowstorm |
| AC-S13-03 | The snow's early line |
| AC-S16-02 | "The same disaster" includes a snowstorm |

**Tests that must change** (as patches in `tests/s10-updates/`, applied by PR B): `s05/access.spec.ts` about line 162 and `s09/access.spec.ts` lines 17 to 23 (Tab order), and `s09/room.spec.ts` line 45 (the chooser's list). The test writer checks for others.

**M27 slice B is on `main`** and S10 meets it in two places. The door's line that named the disasters is gone ("Survive · Disasters!"), so no opening-screen words change. The opener in `tests/acceptance/s04/room.ts` already uses its new screens; S10's tests start from it or from `menu-survive`.

## Implementation tests expected

- **Logic:** AC-S10-01 to 07, and the pure parts of 09. F1 to F8 are about 140 runs, about 30 s.
- **Determinism (Chromium and WebKit):** `tests/determinism/determinism-snow.spec.ts`.
- **Browser** (fake clock, `stepDestroy`): AC-S10-08 to 12, about 12 tests, looping over sizes inside a test.
- **Build:** AC-S10-13.

*CI time budget:* about **5 minutes** of new tests. S10 joins **group j** (S9, S14, S16), which took 4.3 minutes on 2026-12-29, so about 9. The failing tests' commit adds `"S10": "planned"` to `tests/milestones.json`, S10 to group j in `ci.yml`, and changes group j's line in `ci-workflow.test.ts`.

**Re-tests:** PR A: `npm test`, `npm run test:determinism`, and `--only M5,M7,M9,S3,S5,S9`. PR B: `--only S4,S5,S9,S11,S13,S16`, M23's toolbar fit, and the size test.
