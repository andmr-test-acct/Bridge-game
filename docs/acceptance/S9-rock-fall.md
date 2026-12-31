# S9: rock fall, with a meteor at Extreme (before the play-test)

**Approved by the user · 2026-12-26 (all eight questions as recommended).** Design: [rockfall/README.md](../design/sandbox-disasters/rockfall/README.md), with its evidence in [rockfall/src/](../design/sandbox-disasters/rockfall/src/). Decisions: [decisions.md](../sandbox/decisions.md), the row dated 2026-12-26 "Rock fall and meteor (S9) design, all nine as recommended". Builds on [S3-disaster-engine.md](S3-disaster-engine.md) (done), [S4-destroy-it.md](S4-destroy-it.md) (built on `claude/s3-build-a`) and [S5-monster.md](S5-monster.md) (approved; its build is under way). **S9 is written as an extension of S5:** everything S5 says about the chooser, the spot, the ring, Aim, New spot, Put it back, Try Severe and Try Extreme, "no call during a visit", the minimum run length and confetti with traffic off applies to rock fall, unless this file says otherwise.

In Destroy it you open the **Disaster** chooser and pick **Rock fall**. When you press **Drop the rocks!**, a ring marks the spot, and three brown rocks come down on it one after another, each from a random side at a random slant. At Extreme a pink-trailed meteor comes instead, as a surprise. Nothing is scored.

- **One set of criteria, two PRs** (as S5):
  - **PR A (the engine, the strength rule and the words):** AC-S9-01 to 06. It starts on `main` once S5 PR A has merged (it extends S5's `EventKind`, `aim` and event words). The main lane reviews it (physics, diagnosis, replay).
  - **PR B (Destroy it: screen and drawing):** AC-S9-07 to 12. It starts once S5 PR B has merged (it extends S5's chooser, spot, dock, cards and toolbar label).
  - AC-S9-13 (size) covers both. AC-S9-14 is your play-test.
- **No raise needed:** S9's 6,500 is counted within today's 531,000 (529,458 at the caps, every phase 1 slice included, 1,542 spare). *Corrected 2026-12-26 by the coordinator: the main lane's count of 529,458 at the caps already includes S9's 6,500, so the 1,542 spare is what's left after S9. S9 fits under 531,000 and doesn't wait for the raise; the raise is for the snowstorm, S7b and M17b.*

**In:** rock fall as an S3 event (three rocks at Strong and Severe, one meteor at Extreme); rock bodies that hit the first piece they meet; the strength rule with fixed fixtures; the words, diagnosis and replay; the third chooser entry; the warning (ring, shadow and dashed path); the rocks, meteor, trail and flash drawn in canvas code; the card face; "Drop it!" in Edit's toolbar; keyboard, touch and screen reader; iPad landscape and laptop; the two weak spots seen in the design pictures.

**Out (later):** tuning every disaster's strengths (backlog); rocks that hit vehicles; rocks that stay on the bridge; "removes what it touches" (decision 1); event support in `npm run probe` (question 6); rock fall on campaign levels or in Survive it; any change to the quake or the monster.

## The user's decisions this rests on (2026-12-26, all nine as recommended)

1. **The meteor is a hard push** (35 kg at 30 m/s), not "removes what it touches". It still breaks and flings what it hits.
2. **Strong uses 2 kg rocks and Severe 45 kg**, for now; tuned later with every disaster.
3. **Rocks are drawn bigger than their mass** (the player never sees kilograms).
4. **Three rocks at Strong and Severe**, landing 1.3, 2.2 and 3.1 s after the press, on the spot and 0.5 m to each side, each from a random side and slant set by the seed. **One meteor at Extreme**, landing at 1.6 s.
5. **The warning** (the ring, a shadow and a dashed path) shows as soon as you press.
6. **The meteor stays a surprise:** the chooser and the big button never mention it; the card shows it after Extreme.
7. **Rocks hit the first piece they meet**, so a truss over the road shields it.
8. **The words:** "Rock fall", "Drop the rocks!", "More rocks", "Look out above", and "Drop it!" in Edit's toolbar *(check in play-test)*.
9. **Size: a 6,500-byte share**, within today's 531,000 (the main lane's count, 2026-12-26).

**The strength rule** (decisions.md, 2026-12-26, for every disaster): Strong breaks no starter or level solution; the starter falls at Severe; only the strongest bridges survive Extreme.

## Conventions (the interfaces the tests rely on)

- **The plan** (`src/core/event-plan.ts`): `EventKind` becomes `'quake' | 'monster' | 'rock'`. `aim` is **required for `'rock'`**, as for `'monster'`, and absent for `'quake'`. A meteor is a `'rock'` plan or command at `'extreme'`; there is no `'meteor'` kind (S3's test that refuses `kind: 'meteor'` stays valid). `EventCause.kind` is `'rock'` for both.
- **The engine** (`src/physics/events/`): a new `rock.ts` exports:
  - `ROCK_SECONDS = 5.5` (a visit), `LANDINGS = [1.3, 2.2, 3.1]`, `METEOR_LANDS = 1.6`, `SCATTER = [0, 0.5, -0.5]` (m from the spot, in landing order);
  - `ROCK = { strong: 2, severe: 45, drop: 5 }` (kg, kg, m), `METEOR = { mass: 35, speed: 30 }` (kg, m/s), `CONTACT = { stiffness: 200, rebound: 0.25, grip: 0.4 }` (kN per metre of overlap; the share of stiffness while it springs back; the most sideways drag as a share of the push);
  - `launch(strength, aim, seed)` (the bodies of one call) and `stepBodies(bodies, since, h, top)` (steps them and returns their pushes). The trial's [s3-rock.patch](../design/sandbox-disasters/rockfall/src/s3-rock.patch) is the model, without its `'remove'` mode and `Blast`.
  - `EventCommand` adds `{ type: 'rocks'; strength; aim }`. `SimEvents` adds `contact(t, h, top)` (pushes as `{ segment, u, fx, fy }` in kN) and a read-only `bodies` (for recording and drawing). The simulation supplies `top(x, below)`: the highest unbroken piece at `x` no higher than `below`.
- **The spot** is S5's (`src/sandbox/monster-spot.ts`, unchanged and not renamed). Rock fall and the monster share one `spot` in the run.
- **The run** (`DisasterRun`, as S5 left it) gains:
  - `disaster` may be `'rock'`, and `choose('rock')`; `call(strength)` fires it;
  - `look` is also `'rocks'` (after a Strong or Severe rock fall) or `'meteor'` (after an Extreme one).
- **Test IDs:** `destroy-pick-rock` (the chooser's third entry). Everything else is S4's and S5's: `destroy-disaster`, `destroy-disasters`, `destroy-aim`, `destroy-aim-slider`, `destroy-new-spot`, `destroy-card-face`, and **the big button keeps `destroy-shake`**.
- **Test hook:** `getDestroyState()` adds `rocks`: `null` when nothing of rock fall is drawn, else `{ meteor, ring: { x, y }, warning, bodies }`. `ring` is where the ring is drawn (m); `warning` is whether a shadow or path shows; `bodies` is one entry per rock or meteor, `{ x, y, size, shown, hit }`: centre (m), drawn size across (m), whether it is drawn, and seconds since it first touched a piece (`null` before).
- **Replay frames:** S3's `ReplayFrame.event` gains an optional `rocks: { since, aim, meteor, bodies: { x, y, spin, hit }[] }`, **present only while rock fall is drawn**. Quake, monster and ordinary frames are unchanged, byte for byte.
- **Drawing** (`src/render/rocks.ts`): exports `ROCK_COLOURS = { rock: '#5e4222', meteor: '#8a76a0', trail: '#ff74c8', glow: '#fff0fa' }` (outlines are the ink `#1e1b2e`), `ROCK_SIZE = { strong: 0.4, severe: 0.6, extreme: 0.7 }` (m across, drawn), and a pure `strikeLook(sinceHit, reduceMotion)` returning `{ meteor, flash }` (each 0 to 1: how much of the meteor and of the flash shows). The ring is S5's `RING`.
- **Words** live in `src/learning/destroy-words.ts` and S3's diagnosis files. Player-facing wording is marked *(check in play-test)*; its tests check that the words exist and fit, except where this file quotes a decided line.
- **Shared files left alone:** `src/render/celebration.ts` and `src/ui/celebration.ts` (as S5). `src/core/vehicles.ts` and the vehicle drawings are not changed by S9.
- **When you open Destroy it, Earthquake is chosen** (S5). So S4's and S5's tests stay valid as written, apart from the chooser's tab order (see "Approved criteria this touches").

## Fixtures (one list, used by AC-S9-02 to 07)

All on S3's engine with the design's spot rule: `aim = monsterSpot(road, s)` and the plan's `seed = s`, so seed `s` is the s-th spot and slants of the evidence. **Waiting:** the call at frame 0, the car waiting at the left (as S4 starts). **Midway:** the call when the first vehicle's front reaches the middle of the road (the starter: frame 140). **Traffic off:** no vehicle. Traffic loops (S4).

| ID | Bridge | Seeds (spots) | Strength | Cases | Expected |
|---|---|---|---|---|---|
| F1 | the starter | 1 to 3 (7, 8, 7.5 m) | Strong, 2 kg | waiting, midway, traffic off | nothing breaks |
| F2 | every bundled and world level's reference | 1 to 3 | Strong, 2 kg | waiting, midway, traffic off | nothing breaks |
| F3 | the starter | 1 to 20 | Strong at 3 kg (a guard, 1.5 times) | waiting, midway, traffic off | nothing breaks |
| F4 | the starter | 1 to 6 (7, 8, 7.5, 9, 7.5, 6 m) | Severe, 45 kg | waiting, midway, traffic off | the road is cut |
| F5 | the starter | 1 to 6 | Severe at 30 kg (a guard, two thirds) | waiting, midway, traffic off | the road is cut |
| F6 | the starter | 1 to 6 | Extreme (meteor) | waiting, midway, traffic off | the road is cut |
| F7 | Railway truss's reference | 1 to 3 (14, 15.5, 15 m) | Extreme | waiting, traffic off | nothing breaks |
| F8 | Heavy river's reference | 1 (11.5 m) | Extreme | traffic off | damaged: some pieces break, the road still joins the banks |

**Why these seeds, so the tests check the rule without being fragile** (probes below):
- **F4 and F5:** seeds 1 to 6 are cut even at 30 kg in all three cases, so a physics change of up to a third either way can't flip them. Seed 7 (traffic off) and seed 21 (midway) are **left out on purpose**: they are the only seeds of 1 to 100 that stand at 40.5 kg (10% lighter).
- **F3:** 1.5 times Strong still breaks nothing on the starter at any of 20 seeds, so F1 has a wide margin.
- **F2 keeps Marsh at seed 1, waiting, the one thin case** (question 1): it holds at 2 kg and is cut at 2.2 kg. It stays because seed 1 is the first spot anyone sees on a Marsh remix. If the build's engine cuts it at 2 kg, the fix is a lighter Strong rock (with your yes and a dated note), not dropping the seed.
- **F7:** the meteor leaves Railway truss untouched at all 20 seeds waiting and with traffic off. With the train half way over it falls at 19 of 20, so midway is not a fixture.
- **Not fixtures:** Heavy river holding at Extreme (9 of 20 waiting), and anything about levels 9 and 10 beyond "nothing breaks at Strong".

## Criteria

### The engine (PR A)

- **AC-S9-01** `[Logic]` **A rock-fall plan; no change for quakes, monsters or the campaign.**
  - `parseEventPlan` accepts a `'rock'` plan with a finite `aim`, at each strength, and it survives a JSON round trip unchanged. It refuses, without throwing, a `'rock'` plan with a missing or non-finite `aim`. Every quake and monster plan parses exactly as before, and `kind: 'meteor'` is still refused.
  - `tests/fixtures/determinism/hashes.json`, `hashes-world.json`, `hashes-events.json` and `hashes-monster.json` are unchanged, not regenerated, and pass in Node, Chromium and WebKit. S3's and S5's acceptance tests pass unchanged (apart from the one revision listed below).
  - **Every path is guarded:** the contact code sits inside the existing `if (this.events)` guard and adds no term to any expression on the ordinary path (AC-S3-07). It costs nothing in a quake or monster run beyond one call that returns no pushes. No campaign level, saved bridge or challenge can hold a plan (nothing outside Destroy it builds one), so campaign results can't change.
  - `src/physics/events/` and `src/core/event-plan.ts` stay DOM-free. The engine uses no `Math.random`, `Date`, `Math.hypot`, `Math.cbrt` or `**`; lengths use `src/core/trig.ts`; any cube root is the code's own or a stored constant.
  - *Checked 2026-12-26:* the design's note (README §3) says S3's 116 acceptance tests passed with [s3-rock.patch](../design/sandbox-disasters/rockfall/src/s3-rock.patch), including the bans on `Math.hypot` and platform maths. It applied cleanly to `main` at `706284f` again for these criteria' probes.

- **AC-S9-02** `[Logic]` **What falls, where and when, the same every time.** After a `rocks` command takes effect (at the start of the next 1/60 s frame, recorded with its frame number, as AC-S3-03):
  - **Strong and Severe:** three rocks (2 kg or 45 kg). Rock *k* is aimed at the spot plus `SCATTER[k]` (0, +0.5 and -0.5 m). Each starts at rest vertically, 5 m (plus its radius) above the highest unbroken piece at its landing point at the moment it sets off, and drifts sideways at a steady speed. Its slant is 0.3 to 1.0 m sideways for each metre down, from the left or the right, both from the seed.
  - **Extreme:** one meteor (35 kg) along a straight line at 30 m/s, with a slant from the seed in the same range, aimed at the spot. Gravity is ignored for it.
  - **Landings:** on a bridge whose pieces at the landing points haven't moved, the first contacts come at 1.30, 2.20 and 3.10 s after the call, within 0.02 s, and the meteor's at 1.58 to 1.60 s.
    - *Probed 2026-12-26* ([s9-criteria-probe.txt](../design/sandbox-disasters/rockfall/src/s9-criteria-probe.txt)): starter seeds 1 to 3 at Strong, Marsh seeds 1 to 3 at Strong: contacts at 1.30 / 2.20 / 3.10 s every time. The meteor: 1.58 or 1.59 s on the starter, Heavy river and Railway truss.
  - A rock whose landing point has no piece under it, or whose piece has gone, falls on into the gap and touches nothing. Nothing touches the banks, the ground or the water.
  - The ground doesn't move (`ground(t)` is still), and no thump is pushed (`push(t)` is empty).
  - `acting` is true from the call until 5.5 s after it, at every strength. **In the engine**, a command during a visit starts a new visit at once and removes the old bodies; a quake or monster called during a rock visit takes over, and the other way round (S3's and S5's rule: the latest command replaces). `cause(t).kind` follows the latest call. Destroy it doesn't send a call during a visit (AC-S9-07).
  - **Seeds:** each call's bodies use `plan.seed` plus the number of calls before it in the run, the same counter as the quake's (AC-S3-03). The same plan and commands give the same bodies, and seeds 1 to 1,000 give slants all within 0.3 to 1.0, from both sides.
    - *Revised 2026-12-27 (on `main` only quakes move that counter; monster visits use no seed; the user agreed):* earlier quakes and rock falls count, monster visits don't, so a quake behaves as it does today.
  - **Determinism:** the same plan and commands give identical checkpoints in Node, Chromium and WebKit, from a new fixture, `tests/fixtures/determinism/hashes-rocks.json`. **The build records it once** (the user's rule from S5), with a dated note of the date and the implementation's commit, and never regenerates it afterwards. Cases: the starter at seed 1 (7 m) at Strong, Severe and Extreme with the car waiting; F7's Railway truss at seed 1, Extreme, waiting; F8's Heavy river, Extreme, traffic off.
  - **WebKit:** `tests/determinism/determinism-rocks.spec.ts` compares those cases with the fixture in Chromium and WebKit, as `determinism-events.spec.ts` does for the quake, so the determinism workflow checks Safari's engine.

- **AC-S9-03** `[Logic]` **Rocks hit the first piece they meet.**
  - Each body pushes on the **highest unbroken piece directly under it** whose top it has reached, whatever the piece is: road, truss, arch or cable. A piece that is nearly vertical (less than 0.05 m across) is never hit. So a piece above the road is hit before the road under it.
  - **The push:** a spring of 200 kN for each metre of overlap while the body presses in, a quarter of that while it springs back, so it loses most of its bounce. A slanting hit also drags the piece sideways by up to 0.4 times the push. Each push is shared between the piece's two ends by distance, as the monster's paw.
  - **After the hit,** a rock rolls on the way it was going and drops off. It is no longer stepped 2 s after its first contact, or once it is 30 m below the road. **A meteor that is stopped shatters** (it never bounces back up); one that breaks through carries on into the gap.
  - **Vehicles:** no rock or meteor touches a vehicle (car, trucks, the monster truck or the train); a vehicle feels a rock only through the bridge (question 8). Frames before the first contact are identical to a run with no call, vehicle positions included.
  - A body that hits a piece as it breaks goes on to the next piece under it, or into the gap.
  - *Probed 2026-12-26* (a throwaway probe, the trial patch on `706284f`): on the starter at 7 m the first pieces touched are above the road, not the road (assuming the simulation's piece order is the design's). The test uses a small hand-made fixture: a road with one piece above it at the spot; the first push goes to the upper piece.

- **AC-S9-04** `[Logic]` **The strength rule holds**, on the fixtures above (F1 to F7), each run for 8 s (480 frames) after the call, "cut" meaning the road no longer joins the banks:
  - **Strong breaks nothing:** F1, F2 and the guard F3, nothing broken in any case.
  - **The starter falls at Severe:** F4 and the guard F5, the road cut in every case.
  - **Extreme is no kinder to the starter than Severe:** F6, the road cut in every case.
  - **A survivor for Extreme:** F7, nothing broken.
  - A small physics change that stopped the starter falling, or made Strong break it, fails here (the guards F3 and F5).
  - *Probed 2026-12-26* ([s9-criteria-fixtures.txt](../design/sandbox-disasters/rockfall/src/s9-criteria-fixtures.txt), the trial patch on `706284f`):
    - F1 and F2 at 2 kg: nothing broken on any of the 14 bridges at seeds 1 to 3, waiting, midway and traffic off. At 3 kg, only Marsh at seed 1 waiting is cut; everything else is untouched.
    - F3: the starter untouched at 3 kg, seeds 1 to 20, all three cases.
    - F4: cut at seeds 1 to 20 in all three cases. Starter seed 1 waiting: the road (M2) snapped at 1.35 s, cut at once, 11 broken by 8 s. Traffic off: M5 at 1.38 s, 17 broken.
    - F5 at 30 kg: seeds 1 to 6 cut in all three cases (midway stands at seeds 7, 14 and 18; traffic off at 7, 13, 14, 18 and 19).
    - At 40.5 kg (10% lighter): waiting cut at 1 to 20; midway cut at 1 to 20 (seed 21 stands, from the design's 100-seed run); **traffic off stands at seed 7**. This is why seed 7 is not in F4.
    - F6: the meteor cuts the starter at seeds 1 to 20 in all three cases; seed 1 waiting: first break 1.62 s, cut 2.22 s, 16 broken.
    - F7: Railway truss untouched by the meteor at seeds 1 to 20 waiting and traffic off; midway it stands only at seed 7.
  - *From the design* ([evidence-rocks.txt](../design/sandbox-disasters/rockfall/src/evidence-rocks.txt), [evidence-margins.txt](../design/sandbox-disasters/rockfall/src/evidence-margins.txt), [evidence-starter-100-seeds.txt](../design/sandbox-disasters/rockfall/src/evidence-starter-100-seeds.txt)): Strong left all 560 runs untouched (14 bridges, 20 seeds, waiting and midway). Severe cut the starter at 100 of 100 seeds, both ways. 2.2 kg cut Marsh at seed 1 waiting (a support came loose at 5.05 s, the road was cut at 7.28 s, from this round's probe).

- **AC-S9-05** `[Logic]` **The words say it was rock fall or a meteor.** For a failure whose cause has `kind: 'rock'`, S3's "What happened" sentence (AC-S3-06 with fixes A to C, as S5 extended it) uses *(check in play-test)*:
  - Strong or Severe: "…during the rock fall, …", "…after the rock fall ended, …" and "…before the rocks came.";
  - Extreme: "…during the meteor strike, …", "…after the meteor strike, …" and "…before the meteor came." (question 3);
  - the vehicle's part ("when the car's front wheels were 40% across", "before the car reached the bridge", "with no vehicle on the bridge") is unchanged.
  - **The one event explanation** reads "Falling rocks hit the bridge while it was carrying the car. A bridge that is fine for ordinary traffic can still break when it's hit this hard." After an Extreme call: "A meteor hit the bridge while it was carrying the car. …", with the same second sentence. Without a vehicle on the bridge, the clause "while it was carrying the car" is left out, as in AC-S3-06 *(check in play-test)*.
  - Every other rule for event runs is unchanged: no "own weight" sentence, no static estimate, no piece or amount to change, no advice. The list of rules that may speak for an event run covers rock-fall runs too.
  - Quake, monster and ordinary runs keep exactly today's words.

- **AC-S9-06** `[Logic]` **A rock-fall run can be replayed.** For a run with a rock-fall visit:
  - Each frame recorded while rock fall is drawn carries `event.rocks` (`since`, `aim`, `meteor`, and each body's `x`, `y`, `spin` and `hit`); the ground offset and acceleration are zero. Replay runs no simulation, so the bodies come only from these fields.
  - `meteor` is true for an Extreme call and false otherwise.
  - The first break's frame keeps its cause and its rock fields, whatever its age (AC-S3-08's rule).
  - Quake, monster and ordinary frames have no `rocks` key, and are identical to before this slice.

### Destroy it (PR B)

- **AC-S9-07** `[Logic]` **The run, the spot and how a rock-fall run ends.** With `DisasterRun`:
  - **The spot follows S5's table** (AC-S5-04), with "call it" meaning a rock-fall press, and **one addition, the warning:** from a rock-fall press until its visit ends (5.5 s), `spot.shown` is true and `moves` false. After that, S5's table applies (so after a held run with Aim off, the ring hides and the next press moves on).
  - **One spot for both aimed disasters** (question 4): switching between the monster and rock fall keeps `at`, `moves` and Aim. Choosing Earthquake hides the ring, as in S5.
  - **The first press after opening** hits seed 1's spot with seed 1's slants, so it is the fixtures' seed-1 run. Put it back returns the call counter to its start, so the same rocks fall again (S4's "the same shake plays").
  - **Endings** are S4's and S5's (AC-S4-04, AC-S5-05), with "or rock fall" added:
    - the run never ends before the visit is over, 5.5 s after the last call, at every strength (question 2);
    - **held-extreme** after an Extreme rock fall when nothing broke, **with traffic on or off**;
    - **closest** looks at the frames of the visit's 5.5 s;
    - **no call during a visit**: from a rock-fall press until 5.5 s later, the big button and Edit's "Drop it!" take no call of any disaster, `ready` is false and the button shows it isn't ready (S5's look). You can still open the chooser, change strength, aim or press New spot. *Revised 2026-12-27 (to match S5's rule of 2026-12-26 for "Call it!"; the user agreed): in Edit, "Drop it!" always takes a call, even during a visit, because going to Edit ends the visit's run. The big button keeps the rule above.*
    - During a quake, S4's rule stays: a rock-fall call after 1 s replaces the shake.
  - **Checks** (each with the run's own vehicles):
    - the starter, the car waiting, first press at Strong: contacts at 1.30, 2.20 and 3.10 s, nothing broken, ending **held**, not before 5.5 s;
    - the starter at Severe: the road cut at about 1.35 s, ending fell or cut, not before 5.5 s;
    - Railway truss's reference at Extreme, traffic on and off: **held-extreme**;
    - Heavy river's reference at Extreme, traffic off: **damaged** (F8).
    - *Probed 2026-12-26* (as AC-S9-04, engine runs to 8 s): Railway truss seed 1 untouched, traffic on and off. Heavy river seed 1, traffic off: 2 pieces broken by 1.62 s, the road still joined at 8 s. The run's endings themselves are not probed (no build yet).
  - The same bridge, disaster, strength, spot, traffic and presses give identical frames and the same ending, every time.

- **AC-S9-08** `[Browser]` **The chooser, the dock and the words.**
  - **The chooser** lists Earthquake, Monster and **Rock fall** (`destroy-pick-rock`), in that order, each a button with an icon and a name. Rock fall's icon is three brown rocks, **never the meteor**, at every strength and after you've seen one. Choosing it closes the dialog, changes the Disaster button to "Disaster: Rock fall" and fires nothing.
  - **The dock** with rock fall chosen is S5's: Disaster, Aim, the slider or New spot, the strengths, the big button, Traffic, Edit, Put it back.
  - **The big button** (`destroy-shake`) reads **"Drop the rocks!"**, then **"More rocks"** from the first press until Put it back, at every strength *(check in play-test)*. It never mentions the meteor.
  - **The status strip** *(check in play-test)*: "Ready · Severe rock fall"; "Severe rock fall · Look out above" (and "Extreme rock fall · Look out above": the live strip never says "meteor"); "Now: Severe · Next: Extreme"; "Rock fall over · Waiting for the car to cross"; with traffic off, "Traffic off." alone; "First break: " with its name, as S4.
  - **Fit:** S5's fit check (AC-S5-08) holds with rock fall chosen: one row, every target at least 44 × 44 px, at 1024 × 768 (touch, DPR 2) and 1280 × 720, with S1's wide test font, Aim off and on, New spot showing, and "Drop the rocks!" and "More rocks".
    - *Not measured:* the design pictured the dock at 1024 × 768 with "More rocks" and Aim off ([04-rock-landing-ipad.jpg](../design/sandbox-disasters/rockfall/04-rock-landing-ipad.jpg)); "Drop the rocks!" is shorter than "Call the monster!" and "Rock fall" a little longer than "Monster", against S5's 18 px spare. **Fallback** as S5's: below 1100 px wide the big button reads "Drop it!", with the accessible name "Drop it! Drop the rocks".
  - *Revised 2026-12-27 (play-test; [S11-destroy-buttons.md](S11-destroy-buttons.md); the user agreed; applies from the S11 build):* rock fall uses S11's dock: its order, groups, look, down arrow, Aim and Random, and "Reset" for "Put it back".
  - *Revised 2026-12-30 (S10, the snowstorm; agreed by the user)*: the chooser lists four disasters, with Snowstorm last ([AC-S10-08](S10-snowstorm.md)).
  - *Revised 2026-12-30 (S17, the tornado; agreed by the user)*: from the S17 build, the chooser lists five disasters, with Tornado last, and is 620 px wide ([AC-S17-07](S17-tornado.md)).

- **AC-S9-09** `[Browser]` **The warning, the ring and Aim** *(check in play-test)*.
  - **As soon as you press**, the ring (S5's `RING`) marks the spot, and each coming rock has a **shadow** on the piece it will hit, darkening as it falls, and a **dashed path** up its line (pink, the trail colour, for the meteor). The hook's `rocks.warning` is true from the press until the last body has landed (1.6 s or 3.1 s after the press).
  - **The ring stays at the road's height** at the spot, as built: it doesn't follow pieces down into the gap after a fall, nor sit on a truss above the road (weak spot 1). The hook's `rocks.ring.y` equals the road's built height at `ring.x`, within 0.01 m, before and after the road is cut.
  - **Aim and New spot** are S5's (AC-S5-09), with rock fall chosen too. The slider is named **"Where the rocks fall"** and read as, for example, "7 of 12 metres along the road".
  - **A tap during a visit** sets the next press: the ring moves to your aim, while the shadows and paths stay with the rocks already falling.
  - With Earthquake chosen, Aim, the slider, New spot, the ring and the warning are hidden (as S5).

- **AC-S9-10** `[Logic]` + `[Browser]` **The rocks and the meteor are drawn.**
  - **`[Logic]` sizes:** drawn 0.4 m across at Strong, 0.6 m at Severe and 0.7 m for the meteor (`ROCK_SIZE`), whatever the physics radius, with the drawn rock's bottom where the physics puts the body's bottom, so it rests on a piece, not inside it.
  - **`[Logic]` the strike** (weak spot 2): `strikeLook(sinceHit, false)` shows the meteor or its pieces (`meteor` at least 0.5) for at least 0.25 s after its first contact, and the flash never fully hides it; the flash is gone by 0.5 s *(targets, check in play-test)*. The hook keeps the meteor `shown` for at least 15 frames after its first contact.
  - **`[Logic]` the colours:** `ROCK_COLOURS` holds exactly the four values above. Each is at least ΔE2000 18 from every physics colour in the brief's §1.1 table (the three stress colours, broken, slack, highlight, the old selection amber `#ffb300`, both ramps at 101 steps), the grape `#5a2d82` and the Where mark `#b34f00`.
    - *Checked 2026-12-26* (README §2): rock 18.8 (closest the load arrows), meteor 19.5, trail 24.3, glow 19.0.
    - *Probed 2026-12-26* (`deltaE2000`, for information; no rule covers vehicles): the trail is 4.3 from the car's dots `#f27fb8` and 10.6 from its body `#ec4899`; the rock is 11.7 from the train's body and 16.2 from the heavy truck's (question 7).
    - *Revised 2026-12-27 (the user: the rocks are brown, not slate green):* `rock` is `#5e4222`, was `#5c7a7a`; the rocks, the icon and the end card's face use it. *Probed 2026-12-27* (`deltaE2000`): 19.0 from the nearest physics colour of the list above; for information, 27.5 from the train's body, 43.4 from the heavy truck's and 24.2 from the banks' brown `#b8733f`. The two figures above for `rock` (18.8, and the vehicle ones) were the slate's.
  - **Reduce Motion:** no trail, speed lines, dashed path or moving flash; the rocks, shadows and ring still show. Rocks still fall where the physics puts them.
  - **Not drawn** in Edit or Force Analysis. "See it" shows the disaster moment with no rocks drawn (as S5's fist).
  - **Drawing order:** the rocks and meteor in front of the bridge and vehicle; the ring and the first-break outline over everything *(check in play-test)*.
  - **`[Browser]` in the game:** after a press, the hook shows the bodies appearing, landing and gone, and `rocks` back to `null` by 5.5 s after the press. The replay of the first break shows the same `rocks` values for the same frame, each time, and in each of the three Reduce Motion stills.

- **AC-S9-11** `[Browser]` **Cards, confetti and Edit.**
  - **The cards** are S4's and S5's, with *(check in play-test)*:
    - the held line "Strong rock fall · Road open", and after Extreme **"Extreme meteor · Road open"**;
    - **the face** (`destroy-card-face`): three rocks after Strong or Severe, the meteor after Extreme, hidden from screen readers;
    - the card's name "Rock fall result", or "Meteor result" after Extreme;
    - "Try Severe" and "Try Extreme" drop rocks again at the next strength, at the same spot (AC-S5-04). The button never says "meteor".
  - **Paper confetti** plays for held-extreme after an Extreme rock fall with traffic off, as with traffic on, once, and never with Reduce Motion. The celebration files are unchanged (as S5).
  - **Why did it break?** shows AC-S9-05's words. See it opens Force Analysis on the disaster moment, as for the quake.
    - *Revised 2026-12-28 ([S13-plain-words.md](S13-plain-words.md); the user agreed; applies from the S13 build):* the card's order is AC-S13-01's, and before anything lands its line is AC-S13-03's.
  - **Edit's toolbar:** with rock fall chosen, the Test button reads **"Drop it!"**, with the accessible name **"Drop it! Drop the rocks"** *(check in play-test)*. It takes you back to Destroy it and drops rocks at the chosen strength, at the kept spot or your aim. It is the same button, in the same place and size, and fits AC-M23-79's widest sandbox case at 1366 × 768, 1280 × 720 and 1024 × 768 touch, with the wide font.
  - *Revised 2026-12-30 (S19; the user agreed; applies from the S19 build):* Why did it break? shows the disasters and the tally, not the sentence with "during the rock fall" ([S19](S19-stacked-disasters.md)).

- **AC-S9-12** `[Browser]` **For everyone, on iPad and laptop.** S5's AC-S5-12 holds with rock fall chosen, and:
  - *Revised 2026-12-30 (S20, [Help elsewhere](S20-help-elsewhere.md); the user agreed):* Help is in the Tab order, just before Menu.
  - In the chooser, Tab moves Earthquake, Monster, Rock fall, Cancel.
  - The canvas's label is "Bridge and the rock fall" with rock fall chosen *(check in play-test)*.
  - The status strip announces the press, the first break and the ending once each; the rocks aren't announced one by one.
  - **Layouts:** iPad landscape 1024 × 768 and 1180 × 820 at DPR 2, laptop 1280 × 800, 1366 × 768 and 1280 × 720, with the wide font: nothing overlaps, is clipped or scrolls sideways, and a falling rock's path from 5 m above the highest piece stays in view on the starter (the top band may cut the dashed path's start, not the rock once it is within 2 m of landing). iPad portrait may need panning but mustn't break.
  - *Revised 2026-12-30 (S10, the snowstorm; agreed by the user)*: in the chooser, Tab moves Earthquake, Monster, Rock fall, Snowstorm, Cancel ([AC-S10-12](S10-snowstorm.md)).
  - *Revised 2026-12-30 (S17, the tornado; agreed by the user)*: from the S17 build, in the chooser Tab moves Earthquake, Monster, Rock fall, Snowstorm, Tornado, Cancel ([AC-S17-11](S17-tornado.md)).

### Size, and you

- **AC-S9-13** `[Build]` **Small.** PR A and PR B together add at most **6,500 bytes** to the single file, each measured over its own merge base, as in AC-S3-10 (same Node, `npm ci`, `npm run build:single`, both SHAs recorded). *Revised 2026-12-27 (the built slice measured +7,273 with nothing cut; the user agreed): **at most 7,500 bytes**. The overall limit in force is 550,000.*
  - The file stays within the overall limit in force when each PR merges. Today that is 531,000. S9's 6,500 is already counted within it (529,458 at the caps, with 1,542 spare after S9), so no raise is needed first. *Corrected 2026-12-26 by the coordinator: the main lane's count of 529,458 at the caps already includes S9's 6,500, so the 1,542 spare is what's left after S9. S9 fits under 531,000 and doesn't wait for the raise; the raise is for the snowstorm, S7b and M17b.*
  - **The first cuts** (question 5): no speed lines (205), no debris squares in the flash (123), no shine on the rocks (102), and no "removes what it touches" code (30): about 460. **The dashed path stays** (decision 5), although the design listed it as a cut.
  - *Measured (trial, 2026-12-26):* +6,656 over the monster round 3 trial (README §5): physics about 1,700, drawings, icon and flash about 3,000, engine, simulation, run, dock, card and words about 1,950. With the four cuts, about 6,200 (an estimate). PR A (physics, engine, simulation and words) is estimated at about 2,500.

- **AC-S9-14** `[Manual]` **You play it,** on a laptop and a real iPad in landscape (Safari and the Claude app recorded separately):
  - Find Rock fall in the chooser without help. Does "Drop the rocks!" make it clear what happens?
  - Drop Strong rocks on the starter: does the warning (ring, shadow, path) tell you where to look before they land? Do the rocks read as rocks at 0.4 m?
  - Severe on the starter: does the fall on the first rock feel right? After the fall, does the ring stay on the road line, not in the gap?
  - Put it back, strengthen the spot in Edit, and press "Drop it!". Does a truss above the road shield it?
  - Extreme on a strong bridge (a saved Railway truss remix): is the meteor a good surprise? At the strike, do you see the meteor, not just a flash? Does the pink trail get confused with the pink car? Does the confetti feel earned with traffic off?
  - Watch rocks roll through the car without touching it. Does that look wrong?
  - Switch between the monster and rock fall: does keeping the same spot feel right?
  - Read "Why did it break?" after a rock fall and after a meteor.
  - Try Reduce Motion, keyboard only and VoiceOver (the chooser and the slider). Note the frame rate while rocks fall on the iPad.

## Approved criteria this touches (each needs your yes, dated)

| Criterion | Change | Kept |
|---|---|---|
| AC-S3-02 (as S5 revised it) | `kind` may be `'rock'`, with a required `aim` | Every quake and monster plan and refusal, including `'meteor'` |
| AC-S3-05 | `acting` covers rock fall's 5.5 s; `cause.kind` may be `'rock'` | `loadCase`, `before`, the cause on `SimResult` |
| AC-S3-06 (as S5 revised it) | The rock-fall and meteor words and explanations (AC-S9-05) | Every quake, monster and ordinary sentence |
| AC-S3-08 (as S5 revised it) | `ReplayFrame.event` gains the optional `rocks` fields | Quake, monster and ordinary frames, byte for byte |
| AC-S4-03, 04, 05, 07, 08, 09 (as S5 revised them) | "or rock fall" wherever S5 added the monster | Every quake rule and word |
| AC-S5-01 | `EventKind` adds `'rock'`; `hashes-monster.json` also unchanged | Everything else |
| AC-S5-02 | A rock command during a monster visit takes over in the engine, and the other way round | The thumps |
| AC-S5-04 | The warning rows; one spot shared with rock fall | Every other row |
| AC-S5-05 | No call of **any** disaster during a monster or rock-fall visit; held-extreme without traffic and the 5.5 s minimum for rock fall too | The monster's rules |
| AC-S5-08 | The chooser lists three; "Disaster: Rock fall" | The monster's words and icon |
| AC-S5-09 | Aim, the slider and New spot for rock fall; the slider's name follows the disaster | The ring's colour and rules |
| AC-S5-11 | Edit reads "Drop it!" with rock fall chosen | "Call it!" and "Shake it!" |
| AC-S5-12 | The chooser's Tab order gains Rock fall; the canvas's label follows the disaster | Everything else |
| AC-S5-10 | Its "nothing drawn as picked in Destroy it outside Edit" check covers rock fall | The monster's drawing |

**Tests:** the revised tests wait as patches in `tests/s9-updates/` (written by the test writer, applied by each build, so `main` never goes red), with a README as S5's:
- `s5.patch` (PR B): AC-S5-12's chooser Tab order in `tests/acceptance/s05/access.spec.ts` (Monster, then Rock fall, then Cancel), with a dated note. The one S5 test known to break.
- `s3.patch` and `s4.patch`: expected to be empty. S3's plan test still refuses `'meteor'`, and S4's and S5's other tests open with Earthquake or the monster chosen. The test writer confirms with `git apply --check` against the merged S5 tests and lists any others.
- `tests/unit/tools/ci-workflow.test.ts` changes with the new CI group (below).

## Implementation tests expected

- **Logic (Vitest):**
  - AC-S9-01 the plan, guards and frozen fixtures; AC-S9-02 the bodies, landings, seeds, `acting`, take-over, and the new `hashes-rocks.json` (Node); AC-S9-03 contact on a hand-made fixture, no vehicle contact, misses.
  - AC-S9-04 F1 to F7: about 300 runs of up to 480 frames (under a minute; the probe ran about 670 such runs in 52 s).
  - AC-S9-05 words; AC-S9-06 replay frames; AC-S9-07 the spot table additions and endings on `DisasterRun`; AC-S9-10's sizes, strike and colours.
- **Determinism (Playwright, Chromium and WebKit):** `tests/determinism/determinism-rocks.spec.ts`, in the determinism workflow (ready PRs that touch the physics).
- **Browser (Playwright, fake clock, `stepDestroy`):** AC-S9-08 chooser, dock, words and fit; AC-S9-09 warning, ring height, slider name, tap during a visit; AC-S9-10 bodies in the hook and the replay; AC-S9-11 cards, face, confetti and "Drop it!"; AC-S9-12 Tab order, label and five layouts. About 14 tests.
- **Build:** AC-S9-13, the size script.

*CI time budget:* about **6 minutes** of new tests: about 14 browser tests at 15–30 s, and about a minute of logic (the strength fixtures). **S9 gets its own acceptance group, i**: S5's group h is about 7 minutes, so sharing it would make about 13. When S9's failing tests land, `tests/milestones.json` gains `"S9": "planned"` and `ci.yml` gains `{ group: i, milestones: 'S9' }` in the same commit, with `ci-workflow.test.ts` checking nine groups and i as `['S9']`. PR A's merge marks AC-S9-01 to 06 built; PR B's adds 07 to 13.

*Revised 2026-12-27 (S8 took group i; the user agreed):* S9's group is **j**: `ci.yml` gains `{ group: j, milestones: 'S9' }`, and `ci-workflow.test.ts` checks ten groups and j as `['S9']`.

## Re-tests

- **PR A:** lint, typecheck, `npm test`, `npm run test:determinism` (Chromium and WebKit), `--only M5,M7,M9,M13,M14,M23,S3,S5`, plus `calibrate-check` and the size test once each.
- **PR B:** `--only S4,S5,M7,M14,M19,M20,M23`, S1 and S2's zero-writes checks (Destroy it still writes nothing new), S8's picker checks, and the size test.

## Questions for you (answered 2026-12-26: all eight as recommended)

Recommendations first. "All as recommended" is enough.

1. **Marsh at seed 1 in the Strong check** (F2)? *Recommend keeping it:* it's the first spot anyone sees on a Marsh remix, and it holds at 2 kg. If the build's engine cuts it, the build lowers Strong (for example to 1.8 kg) with your yes and a dated note. The other choice is to leave it out, so the test can't fail on a 10% change, and keep it only as evidence.
2. **The shortest run is 5.5 s for rock fall too** (S5's rule, and no call for 5.5 s)? *Recommend yes:* one number for every aimed disaster, and the rocks have rolled off by then. The other choice is the trial's 3.6 s for rocks and 2.4 s for the meteor, which means a quicker card after a meteor but a second rule.
3. **The meteor's "What happened" words:** "during the meteor strike", "after the meteor strike", "before the meteor came"? *Recommend yes:* true for any break in the 5.5 s visit. The design's "when the meteor hit" reads better but is untrue for a break a few seconds later.
4. **One spot for the monster and rock fall** when you switch between them? *Recommend yes:* switching keeps your aim and the ring where you put them. The other choice is a separate spot for each disaster (more state, and a switch can move the ring).
5. **Size cuts:** keep the dashed path (decision 5) and make the other four cuts (speed lines, flash debris, rock shine, removal code), for about 6,200 of the 6,500? *Recommend yes.* *Corrected 2026-12-26 by the coordinator: the main lane's count of 529,458 at the caps already includes S9's 6,500, so the 1,542 spare is what's left after S9. S9 fits under 531,000 and doesn't wait for the raise; the raise is for the snowstorm, S7b and M17b.*
6. **`npm run probe` and rocks:** leave event support to the later tuning slice, which needs it for the quake, the monster and rock fall alike? *Recommend yes:* S9's fixtures live in its own logic test, which is the same evidence. The other choice is a small `--rocks <strength> --seed N` option in S9 (no bundle bytes, but more build time).
7. **The meteor's pink trail** is close to the car's pink (4.3 from its dots). Keep it and judge in play-test? *Recommend yes:* the trail is high above the road and gone in 1.6 s. The other choice is another trail colour now (needs its own colour checks).
8. **Rocks pass through vehicles** and hit only bridge pieces, as the monster's paw does? *Recommend yes,* checked in play-test. Hitting vehicles too would add physics, size and a new failure ("the car was knocked off") that the diagnosis doesn't have.
