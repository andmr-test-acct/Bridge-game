# S5: the monster (phase 1, slice D)

**Draft for the user's approval · 2026-12-26.** Nothing here is approved yet. Design: [monster/README.md](../design/sandbox-disasters/monster/README.md) (round 1, "Round 2" and "Round 3: the look"); the look handoff on `codex/monster-look-handoff` (`05df3d9`, `docs/design/sandbox-disasters/monster/shortlist/README.md`). Decisions: [decisions.md](../sandbox/decisions.md), the rows dated 2026-12-26 about the monster. Builds on [S3-disaster-engine.md](S3-disaster-engine.md) (done) and [S4-destroy-it.md](S4-destroy-it.md) (approved, not yet built).

In Destroy it you open the **Disaster** chooser, pick the monster, and call it. Rumble, a friendly purple ape, rises out of the gap behind your bridge and thumps the road three times. At Extreme a sterner reptile, Rift, comes instead, as a surprise. Nothing is scored.

- **One set of criteria, two PRs** (as S3):
  - **PR A (the engine and its words):** AC-S5-01, 02, 03, 06 and 07. It needs only S3 (both PRs). It can be built now on top of S3 PR B. The main lane reviews it (physics, diagnosis, replay).
  - **PR B (Destroy it):** AC-S5-04, 05 and 08 to 12. It starts after S4 merges, because it changes S4's run, dock, cards and toolbar label.
  - AC-S5-13 (size) covers both. AC-S5-14 is your play-test.
- **Merges only when the overall size limit has room** (see AC-S5-13 and question 3).

**In:** the monster as an S3 event (three thumps, a 1 m paw, three strengths); a random spot from the seed, the ring, Aim (tap plus slider) and New spot; the Disaster chooser in S4's dock; the monster's endings, words, replay and end-card face; Rumble and Rift drawn in canvas code; "Call it!" in Edit's toolbar; keyboard, touch and screen reader; iPad landscape and laptop.

**Out (later):** tuning each disaster's strengths (backlog); other disasters in the chooser (rock fall, tornado and the rest); steering the paw between thumps; a build-up of softer thumps; naming Rumble or Rift in words; the monster on campaign levels or in Survive it.

## The user's decisions this rests on (2026-12-26)

- **Choosing:** one "Disaster" button in the dock opens a small chooser (an icon and a name for each disaster). Choosing fires nothing; the one big button sets it off. The dock never grows as disasters are added.
- **The spot:** random in the middle 60% of the road, from the seed. The same first spot each time a bridge is opened. Put it back keeps the spot and shows the ring. "Call it again" on a standing bridge picks a new spot. Try Severe and Try Extreme keep the spot. A "New spot" button after a fall. An optional Aim: tap the scene, plus a slider.
- **Strengths:** Strong 6, Severe 20, Extreme 48 kN, for now. The rule: the starter falls at Severe, and Strong breaks no starter or level solution. Fine-tuning comes later.
- **Timing:** three thumps at 1.6, 2.6 and 3.6 s after the call; gone by 5.5 s. The starter may fall on the first thump.
- **Extreme confetti counts with traffic off** for the monster (unlike the quake: it hits an empty road just as hard).
- **Switching disaster needs no Put it back,** and the damage stays.
- **Edit's toolbar** reads "Call it!" when the monster is chosen.
- **The look:** Rumble at Strong and Severe; Rift 3.1 at Extreme, as an Easter egg. The chooser always shows Rumble. The end card shows the face of the monster that came. A stern brow is allowed for Rift only. The handoff's hex colours. Keep every detail. True scale on long bridges (judged in play-test). One polish pass: broader shoulders, and an arm that rises smoothly with the body instead of appearing.
- **Size:** the monster and the chooser together are locked at **8,500 bytes** (measured 8,135). 5,400 of it was agreed earlier (4,000 for the monster plus 1,400 from phase 1's 30,000); the other 3,100 is counted at your size review before M18c.

## Conventions (the interfaces the tests rely on)

- **The plan** (`src/core/event-plan.ts`): `EventKind` becomes `'quake' | 'monster'`. `EventPlan` gains `aim?: number`, the spot in world metres along x, **required for `'monster'` and absent for `'quake'`**. `EventCause.kind` says which disaster was acting (or last acted) at that moment.
- **The engine** (`src/physics/events/`): a new `monster.ts` exports `MONSTER_SECONDS = 5.5`, `THUMP_TIMES = [1.6, 2.6, 3.6]`, `THUMP_SECONDS = 0.3`, `THUMP = { strong: 6, severe: 20, extreme: 48 }` (kN) and `thumpLoads(strength, aim, t)`. `EventCommand` adds `{ type: 'thump'; strength; aim }`. `SimEvents` adds `push(t)`: the pushes on the road at time `t`, as `{ x, fy }` in kN. The trial's [s3-monster.patch](../design/sandbox-disasters/monster/src/s3-monster.patch) is the model.
- **The spot** (`src/sandbox/monster-spot.ts`, DOM-free, no `physics` import): `monsterSpot(road, seed)` returns a spot in world metres; `nextSpot(road, seed)` returns `{ seed, at }` for the next seed whose spot differs from this one. `road` is `{ start: { x }, end: { x } }`, as `levelRoad` gives.
- **The run** (`src/ui/sandbox/disaster-run.ts`, S4's `DisasterRun`) gains:
  - `disaster` (`'quake' | 'monster'`, read-only) and `choose(kind)`;
  - `call(strength)`, which fires the chosen disaster. S4's `shake(strength)` stays, and means `choose('quake')` then `call(strength)`;
  - `spot` (read-only): `{ at, seed, shown, aiming }`. `at` is where the next call will hit, in world metres; `shown` is whether the ring shows it; `seed` is `null` while aiming;
  - `aim(x)` (turns Aim on, at `x` clamped to the road and rounded to the half metre), `aimOff()` and `newSpot()`;
  - `look` (read-only): `'rumble' | 'rift' | null`, the monster of the last call.
- **Test IDs** (prefix `destroy-`, added to S4's): `destroy-disaster` (the dock's Disaster button), `destroy-disasters` (the chooser dialog), `destroy-pick-quake`, `destroy-pick-monster`, `destroy-aim`, `destroy-aim-slider`, `destroy-new-spot`, `destroy-card-face`. **The big button keeps `destroy-shake`** whatever its words, so S4's tests still find it.
- **Test hook:** `getDestroyState()` adds `{ disaster, spot, look, monster }`. `monster` is `null` when nothing is drawn, else `{ look, x, up, lift, facing }`: `x` the fist's spot (m), `up` how far it has risen (0 to 1), `lift` how high the fist is above the road (0 on the road, 1 fully raised), `facing` `'left' | 'right'`. S4's `stepDestroy(frames)` drives the visit.
- **Replay frames:** S3's `ReplayFrame.event` (`EventMoment`) gains an optional `monster: { since, aim, look }` (seconds since the call, metres, the look), **present only while the monster is drawn**. Quake frames and ordinary frames are unchanged, byte for byte.
- **Drawing** (`src/render/monster.ts`): exports `MONSTER_COLOURS` (below) and a pure `monsterPose(since, aim, road, reduceMotion)` returning the hook's `{ x, up, lift, facing }`. It's drawn in two layers: the body and resting arm before the bridge, and the striking arm after the bridge and vehicle. The first-break outline and the ring are drawn over both.
- **Words** live in `src/learning/destroy-words.ts` (S4's file) and S3's diagnosis files. Player-facing wording is marked *(check in play-test)*; its tests check that the words exist and fit, except where this file quotes a decided line.
- **When you open Destroy it, Earthquake is chosen,** as in S4 *(check in play-test)*. Your choice stays when you change bridge, edit or Put it back, and resets when you leave. So S4's tests stay valid as written.

## Criteria

### The engine (PR A)

- **AC-S5-01** `[Logic]` **A monster plan, and no change for quakes.**
  - `parseEventPlan` accepts a monster plan with a finite `aim`, and survives a JSON round trip unchanged. It refuses, without throwing, a monster plan with a missing or non-finite `aim`, and a quake plan that has an `aim` key.
  - Every quake plan parses exactly as before.
  - `tests/fixtures/determinism/hashes.json`, `hashes-world.json` and `hashes-events.json` are unchanged, not regenerated, and pass in Node, Chromium and WebKit. S3's acceptance tests pass unchanged.
  - The push code sits behind the existing `if (this.events)` guard, and adds no term to any expression on the ordinary path (AC-S3-07). `src/physics/events/` and `src/core/event-plan.ts` stay DOM-free.
  - The engine uses no `Math.random`, `Date`, `Math.hypot` or `**`; the thump's shape uses `src/core/trig.ts`.
  - *Probed 2026-12-26:* the round 1 note in the README §4 says S3's 7 engine tests still passed with [s3-monster.patch](../design/sandbox-disasters/monster/src/s3-monster.patch); it applied cleanly to `main` at `97d4178` for this probe.

- **AC-S5-02** `[Logic]` **Three thumps, the same every time.** After a `thump` command takes effect (at the start of the next 1/60 s frame, recorded with its frame number, as AC-S3-03):
  - Each thump starts at 1.6, 2.6 and 3.6 s and lasts 0.3 s. Its push rises and falls as a half sine, peaking at the strength's kN (6, 20 or 48). There's no push outside those three windows.
  - The push is shared equally between three points, 0.5 m left of the spot, the spot and 0.5 m right (a 1 m paw). Each share goes to the highest road piece under that point, split between its two ends by distance. With no road piece under a point, that share misses. With no road under any of them, nothing is pushed.
  - The ground doesn't move (`ground(t)` is still). The vehicle doesn't collide with the paw.
  - `acting` is true from the call until 5.5 s after it. A call during a visit starts a new visit at once, at the new strength and spot. A quake called during a visit takes over, and the other way round. `cause(t).kind` follows the latest call.
  - The same plan and commands give identical checkpoints in Node, Chromium and WebKit, from a new fixture, `tests/fixtures/determinism/hashes-monster.json`: the starter at its seed-1 spot (7 m) at each strength, and Heavy river's reference at its seed-1 spot (11.5 m) at Extreme.
  - *Probed 2026-12-26* ([s5-probe.test.ts](../design/sandbox-disasters/monster/src/s5-probe.test.ts), output [s5-probe.txt](../design/sandbox-disasters/monster/src/s5-probe.txt); `npm run probe` can't model events): the starter's first break is during the first thump, at 1.66 to 1.71 s, at every probed strength and spot that breaks it.

- **AC-S5-03** `[Logic]` **The strength rule holds.** With the car waiting at the left and the call at frame 0, traffic looping:
  - **The starter:** Strong breaks nothing, with traffic on or off, at every half metre from 2.5 to 9.5 m. Severe and Extreme cut its road at every one of those spots.
  - **Strong breaks no level solution:** every bundled and world level's reference design, at its seed-1, 2 and 3 spots, with its own vehicles: nothing breaks.
  - **A survivor for Extreme:** Heavy river's reference holds at Extreme at its seed-1 spot (11.5 m), with traffic on and off, nothing broken.
  - **A guard on the thin margin:** the starter still breaks nothing at 6.6 kN, and is still cut at 18 kN, at every spot from 2.5 to 9.5 m. A small physics change that stopped the starter falling, or made Strong break it, fails here.
  - *Probed 2026-12-26* (s5-probe, S3's engine on `main` with the monster at 48 kN):
    - starter at 7, 8 and 7.5 m (seeds 1 to 3): Strong, nothing broken, traffic on and off. Severe at 7 m: the road (M2) snapped at 1.69 s, cut at 1.70 s, 15 of 24 broken, last break 3.79 s. Severe, traffic off: M5 at 1.71 s, 13 broken. Extreme: M5 at 1.66 s, 14 broken;
    - Heavy river at 11.5 m, the canyon at 14 m and Railway truss at 14 m: nothing broken at any strength, traffic on and off;
    - First crossing at 4.5 m: holds at Strong and Severe, **cut at Extreme** (M14 buckled at 1.68 s). It held at Extreme against the quake (AC-S4-04), so it isn't a held-extreme fixture here.
  - *From round 2* ([round2-evidence.txt](../design/sandbox-disasters/monster/src/round2-evidence.txt), every half metre of the middle 60%, the car waiting and half way over): at 6 kN every level solution stands at every spot. Only an old stored Soft ground design (which falls with no monster) and a cheap stored Cable stays design break. At 20 kN the starter is cut at every spot.
  - *From round 1* ([evidence.txt](../design/sandbox-disasters/monster/src/evidence.txt), aims every 0.5 m, 10% weaker and stronger): the starter at Strong ×1.1 breaks nothing anywhere, and at Severe ×0.9 is cut from 1.5 to 10.5 m.

- **AC-S5-06** `[Logic]` **The words say it was the monster.** For a failure whose cause has `kind: 'monster'`, S3's "What happened" sentence (AC-S3-06, with fixes A to C) uses:
  - "…during the monster's visit, …" where it says "during the earthquake";
  - "…after the monster left, …" where it says "after the earthquake stopped";
  - "…before the monster came." where it says "before the earthquake began";
  - the vehicle's part ("when the car's front wheels were 40% across", "before the car reached the bridge", "with no vehicle on the bridge") is unchanged.
  - **The one event explanation** reads: "The monster thumped the road while the bridge was carrying the car. A bridge that is fine for ordinary traffic can still break when it's hit this hard." Without a vehicle on the bridge, the clause "while the bridge was carrying the car" is left out, as in AC-S3-06 *(check in play-test)*.
  - Every other rule for event runs is unchanged: no "own weight" sentence, no static estimate, no piece or amount to change, no advice. The list of rules that may speak for an event run covers monster runs too.
  - Quake runs and ordinary runs keep exactly today's words.

- **AC-S5-07** `[Logic]` **A monster run can be replayed.** For a run with a monster visit:
  - Each frame recorded while the monster is drawn carries `event.monster` (`since`, `aim`, `look`); the ground offset and acceleration are zero.
  - `look` is `'rift'` for an Extreme call and `'rumble'` otherwise.
  - The first break's frame keeps its cause and its monster fields, whatever its age (AC-S3-08's rule).
  - Quake runs' and ordinary runs' frames have no `monster` key, and are identical to before this slice.

### Destroy it (PR B)

- **AC-S5-04** `[Logic]` **Where it hits.** With `DisasterRun`:
  - `monsterSpot` picks a half metre in the middle 60% of the road, rounded inwards (2.5 to 9.5 m on the starter's 12 m). For seeds 1 to 1,000, every spot is in range, and the same road and seed always give the same spot.
  - **The same first spot:** on the starter, seed 1 hits 7 m (seeds 2 and 3: 8 and 7.5 m). On First crossing, seed 1 hits 4.5 m.
  - **The rules.** `spot.at` is always where the next call will hit; the ring shows it only when `spot.shown` is true.
    - **Opening a bridge,** or choosing another from the shelf: seed 1's spot, ring hidden (a surprise).
    - **The first call** after opening, Put it back, Edit, New spot or turning Aim off hits `spot.at` as it is.
    - **Calling again while the road still joins the banks,** with Aim off, first moves to the next different spot. So during and after a visit to a standing bridge, the ring is hidden: the next spot is a surprise.
    - **Once the road is cut,** the spot stays: the next call hits the same place, and the ring shows it.
    - **Put it back** and **coming back from Edit** keep the spot, and the ring shows it.
    - **Try Severe** and **Try Extreme** on a card call again at the same spot (they don't move it).
    - **New spot** moves to the next different spot, and the ring shows it.
    - **Turning Aim on, or tapping the scene,** puts the spot at your aim, with the ring. Aim starts at the spot the ring shows, or else the last hit, or else the road's middle. Every call then hits your aim, and nothing moves it but you.
    - **Turning Aim off** moves to the next different spot, ring hidden (a surprise again).
    - **Switching to Earthquake and back** changes nothing.
  - "Next different spot" skips any seed that gives the same half metre: seeds 8 and 9 both give 3.5 m on the starter, so a new spot never looks like the old one.
  - The quake's own seeds (AC-S4-03) are untouched by any of this.
  - *Probed 2026-12-26:* round 2's `surprise(seed)` from [round2-trial.patch](../design/sandbox-disasters/monster/src/round2-trial.patch), run in Node: starter seeds 1 to 10 give 7, 8, 7.5, 9, 7.5, 6, 2.5, 3.5, 3.5 and 6 m; an 8 m road gives 4.5 m for seed 1. The build uses the same function, so these hold.

- **AC-S5-05** `[Logic]` **How a monster run ends.** S4's endings (AC-S4-04) apply, with these changes:
  - **The run never ends before the monster has gone,** 5.5 s after the last call. S4's "1.5 s after the last break" and "at most 5 s after the cut" still apply, but not before then. So the second and third thumps are always seen.
  - **held-extreme** for the monster: nothing broke and the last call was an Extreme monster, **with traffic on or off**. The quake still needs traffic on.
  - **closest** looks at the frames while the last disaster was acting (the visit's 5.5 s for the monster).
  - **Switching disaster** (`choose`) works in every phase and keeps the damage. The next call hits the bridge as it is.
  - A second call within 60 frames (1 s) of the last, of either disaster, is ignored (S4's guard).
  - The same bridge, disaster, strength, spot, traffic and presses give identical frames and the same ending, every time, in Node, Chromium and WebKit.
  - *Probed 2026-12-26* (s5-probe): S4's rule alone would end Wider gap's reference at Extreme (cut at 1.67 s, last break 2.10 s) at about 3.6 s, before the third thump (3.6 to 3.9 s). The starter at Severe ends at about 5.3 s by S4's rule, so 5.5 s here. Heavy river at Extreme, traffic off, breaks nothing: **held-extreme**.
  - *Not probed:* **damaged.** Round 2 marked some Marsh spots "damaged", but the road was cut later (s5-probe: a support came loose at 1.7 to 3.7 s, and the road was cut at 4.9 to 8.4 s, after round 2's 8 s window ended or close to it). The test writer finds a fixture; if none exists, that sub-check is a risk to raise, as in AC-S4-04.

- **AC-S5-08** `[Browser]` **The chooser and the dock.**
  - **The dock:** S4's label "Earthquake" becomes the **Disaster** button (`destroy-disaster`): the chosen disaster's icon and name, with the accessible name "Disaster: Earthquake" or "Disaster: Monster". Then, for the monster only, **Aim** and either the slider or **New spot** (AC-S5-09). Then Strong, Severe and Extreme, the big button, Traffic, Edit and Put it back.
  - **The chooser** (`destroy-disasters`) is a dialog named "Choose a disaster". It lists Earthquake (`destroy-pick-quake`) and Monster (`destroy-pick-monster`), each a button with an icon and a name, the current one marked pressed. Icons are hidden from screen readers. Focus starts on the current one.
  - Choosing one closes the dialog, changes the Disaster button and **fires nothing**. Cancel and Escape close it, keep your choice and return focus to the Disaster button, without leaving Destroy it. Back closes it first (S4's one-layer rule).
  - **The monster's icon is always Rumble**, at every strength and after you've seen Rift.
  - **The big button** (`destroy-shake`) reads "Call the monster!", then "Call it again" from the first call until Put it back *(check in play-test)*. With Earthquake chosen it reads as in S4. It stays the only purple action.
  - **The status strip** for the monster *(check in play-test)*: "Ready · Severe monster"; "Severe monster · Thumping"; "Now: Severe · Next: Extreme" (as S4); "Monster gone · Waiting for the car to cross"; with traffic off, "Traffic off." alone (S4's "A quake does much less to an empty road" is for the earthquake only); and "First break: " with its name, as S4.
  - The chooser can be opened whenever the dock shows, in any phase. The dock is hidden during the replay, a card and Edit, as in S4.
  - **Fit:** the dock is one row, with every target at least 44 × 44 px, at 1024 × 768 (touch, DPR 2) and 1280 × 720, with S1's wide test font, with Aim off and on and with New spot showing.

- **AC-S5-09** `[Browser]` **Aim, the ring and New spot** *(check in play-test)*.
  - **The ring** marks where the next call will hit, on the road, whenever `spot.shown` is true (AC-S5-04's rules). It's never shown before the first call on a bridge.
  - **Aim** (`destroy-aim`, `aria-pressed`) turns aiming on and off. With Aim on, a native slider (`destroy-aim-slider`) shows in its place in the dock: steps of 0.5 m from one road end to the other; named "Where the monster thumps"; read as, for example, "7 of 12 metres along the road". Arrow keys move it 0.5 m; Home and End go to the road ends.
  - **Tapping or clicking the scene** while the monster is chosen and the dock shows turns Aim on and moves the aim to that point along the road, to the half metre. During a visit, it sets the next call; the thumps already under way don't move. During the replay or a card, a tap does nothing (AC-S4-06).
  - **New spot** (`destroy-new-spot`) shows with the ring when Aim is off, in the slider's place. It moves the ring to the next different spot, and fires nothing.
  - With Earthquake chosen, Aim, the slider, New spot and the ring are hidden, and taps on the scene do nothing (as S4).

- **AC-S5-10** `[Logic]` + `[Browser]` **Rumble and Rift are drawn.**
  - **Which one:** Rumble for Strong and Severe; Rift for Extreme. The hook's `look` and `monster.look` say which.
  - **`[Logic]` the pose** (`monsterPose`): it rises over the first 1.1 s and sinks over the last 0.8 s of its 5.5 s. The fist is raised before each thump, on the road during it (`lift` 0 from 1.6 to 1.9 s, and so on), and fully raised again 0.75 s after each thump starts. The body stays over the gap, between the road ends, and faces the spot from either side. With Reduce Motion, `up` is 1 from the start to the end, and only `lift` changes.
  - **`[Logic]` the colours:** `MONSTER_COLOURS` holds exactly the handoff's values: Rumble body `#724D80`, muzzle and knuckles `#D6A9E8`; Rift body `#444249`, throat `#724D80`, plates `#C496D7`, eye `#D8EDB0`; ink `#1E1B2E` and white for eye details. Each fill is at least ΔE2000 18 from every physics colour in the brief's §1.1 table (the three stress colours, broken, slack, highlight, selection, and both ramps at 101 steps).
    - *Probed 2026-12-26* (`deltaE2000` from `src/render/looks.ts`): the closest is `#D6A9E8` at 19.79 from a tension-ramp step; the others are 20.2 to 22.2. Two of §1.1's **building-feedback** colours are closer: `#724D80` is 14.1 from the member arrows (`#6a1b9a`) and `#444249` 9.4 from the load arrows (`#37474f`). They're exempt because they never show with the monster: it isn't drawn in Edit or in Force Analysis. A test checks that the monster is drawn in neither.
  - **`[Browser]` in the game:** after a call, the hook shows the monster rising, the fist at the spot on each thump, and `monster` back to `null` by 5.5 s after the call. The replay of the first break shows the same `monster` values for the same frame, each time, and in each of the three Reduce Motion stills.
  - **Scale:** about 4 m tall above the road, with a fist about 1.1 m across, in world metres, on every bridge (no scaling up on long bridges).

- **AC-S5-11** `[Browser]` **Cards, confetti and Edit.**
  - **The cards** are S4's (AC-S4-07), with these changes *(check in play-test)*:
    - the held line reads "Severe monster · Road open" (with the strength);
    - **the face of the monster that came** (`destroy-card-face`) sits by the heading: Rumble after Strong or Severe, Rift after Extreme. It's hidden from screen readers. A quake's card has no face;
    - "Try Severe" and "Try Extreme" call the monster again at the next strength, **at the same spot** (AC-S5-04).
  - **Paper confetti** plays for held-extreme after an Extreme monster with traffic off, as with traffic on. It still plays once, and never with Reduce Motion (AC-S4-07).
  - **Why did it break?** shows AC-S5-06's words. See it opens Force Analysis on the disaster moment, as for the quake (AC-S4-08).
  - **Edit's toolbar:** with the monster chosen, the Test button reads **"Call it!"**. It takes you back to Destroy it and calls the monster at the chosen strength, at the kept spot or your aim. With Earthquake chosen it reads "Shake it!", as in S4. It is the same button, in the same place and size, and fits AC-M23-79's widest sandbox case at 1366 × 768, 1280 × 720 and 1024 × 768 touch, with the wide font.

- **AC-S5-12** `[Browser]` **For everyone, on iPad and laptop.** S4's AC-S4-09 holds with the monster chosen, and:
  - Tab and Shift+Tab follow the visible order: top bar, Disaster, Aim, the slider or New spot when shown, the strengths, the big button, Traffic, Edit, Put it back. In the chooser, Tab moves between its buttons and Cancel.
  - The canvas's label follows the disaster: "Bridge and the monster" with the monster chosen *(check in play-test)*.
  - The status strip announces the call, the first break and the ending once each, not every frame. The thumps aren't announced one by one.
  - **Layouts:** iPad landscape 1024 × 768 and 1180 × 820 at DPR 2, and laptop 1280 × 800, 1366 × 768 and 1280 × 720, with the wide font: the chooser fits without scrolling, and nothing overlaps, is clipped or scrolls sideways. The bridge, its supports and the vehicle stay in view between the strip and the dock, for the starter and a saved Wider gap remix. iPad portrait may need panning but mustn't break.

### Size, and you

- **AC-S5-13** `[Build]` **Small.** PR A and PR B together add at most **8,500 bytes** to the single file, each measured over its own merge base, as in AC-S3-10 (same Node, `npm ci`, `npm run build:single`, both SHAs recorded).
  - The file stays within the overall limit (AC-M14-27).
  - Phase 1's total across S3 to S7, excluding the monster's 8,500, stays within **28,600** over 459,356 (30,000, less the 1,400 that moved to the monster).
  - *Measured (trial, 2026-12-26):* both looks with the chooser, 8,135 over `codex/sb-prototype` (README L3). A build on S3 and S4 will differ a little.

- **AC-S5-14** `[Manual]` **You play it,** on a laptop and a real iPad in landscape (Safari and the Claude app recorded separately):
  - Find the monster in the chooser without help.
  - Call it on the starter at Severe. Does the fall on the first thump feel right, or too quick?
  - Put it back; does the ring help you strengthen the right place? Edit, and call it again.
  - Try Aim by tapping and by the slider; try New spot.
  - Call Extreme on a strong saved bridge (Heavy river's, for example). Is Rift a good surprise? Is the stern brow all right? Does the confetti feel earned with traffic off?
  - Look at the drawing: the body behind the bridge, only the striking arm in front; the car, ring and first-break outline still visible; the arm rising with the body; the gaze following the strike near both ends; at day, dusk and sunset; on a long bridge (to scale).
  - In "Why did it break?", See it shows the disaster moment with no fist drawn. Does that confuse?
  - Try Reduce Motion, keyboard only and VoiceOver (the chooser and the slider). Note the frame rate during the thumps on the iPad.

## Approved criteria this touches (each needs the user's yes, dated)

| Criterion | Change | Kept |
|---|---|---|
| AC-S3-02 | `kind` may be `'monster'`, with a required `aim` | Every quake plan and refusal |
| AC-S3-05 | `event.kind` follows the latest call, not the plan; `acting` covers the monster's 5.5 s | `loadCase`, `before`, the cause on `SimResult` |
| AC-S3-06 | The "during / after / before" words and the one event explanation depend on the kind (AC-S5-06) | Every quake and ordinary sentence |
| AC-S3-08 | `ReplayFrame.event` gains the optional `monster` fields | Quake and ordinary frames, byte for byte |
| AC-S3-10 | "Excluding the monster" phase 1 total becomes 28,600 | Everything else |
| AC-S4-03 | `DisasterRun` gains `choose`, `call`, `spot`, `aim`, `aimOff`, `newSpot` and `look`; the 1 s guard covers both disasters | `shake`, `putBack`, the quake's seeds |
| AC-S4-04 | A monster run doesn't end before 5.5 s after the call; held-extreme without traffic for the monster; closest over the acting time | Every quake ending |
| AC-S4-05 | The "Earthquake" label becomes the Disaster button; Aim, slider and New spot for the monster; the big button's and strip's monster words | Every quake word and the dock's order otherwise |
| AC-S4-07 | The monster's held line, the face by the heading, Try Severe and Try Extreme keep the spot, confetti with traffic off | The quake's cards and confetti |
| AC-S4-08 | Test reads "Call it!" with the monster chosen | "Shake it!" for the quake, the fit test |
| AC-S4-09 | Tab order gains Disaster, Aim, slider and New spot; the canvas's label follows the disaster | Everything else |
| AC-S4-10 | As AC-S3-10's last line | Its 13,000 |

S4's tests stay valid unchanged, because Earthquake is chosen when you open Destroy it and the big button keeps `destroy-shake`. Only the dock-order test (AC-S4-05) needs the Disaster button where the label was, with a dated note. M13's and M14's exact comparisons and the determinism fixtures are unchanged.

## Implementation tests expected

- **Logic (Vitest):**
  - AC-S5-01 the plan; AC-S5-02 the thump shape, the paw sharing and misses, `acting`, a quake taking over; the new determinism fixture.
  - AC-S5-03 the starter sweep (15 spots × 5 strengths), the level solutions at 3 spots each at Strong, Heavy river at Extreme.
  - AC-S5-04 `monsterSpot` and the spot table on `DisasterRun`; AC-S5-05 the endings; AC-S5-06 the words; AC-S5-07 replay frames; AC-S5-10 the pose and colours.
- **Browser (Playwright, fake clock, `stepDestroy`):** AC-S5-08 chooser, dock and words; AC-S5-09 ring, Aim, tap, slider and New spot; AC-S5-10 the monster in the hook and the replay; AC-S5-11 cards, face, confetti and "Call it!"; AC-S5-12 keyboard, names and five layouts.
- **Build:** AC-S5-13, the size script.

*CI time budget:* about **7 minutes** of new tests: about 18 browser tests at 15–30 s, and logic runs of up to 900 frames each (the strength sweep, about 135 runs, under a minute). With S4's 9 minutes in its own group, that's about 16: still under 20, so S5 can share S4's group.

## Re-tests

- **PR A:** lint, typecheck, `npm test`, `npm run test:determinism`, `--only M5,M7,M9,M13,M14,M23,S3`, plus `calibrate-check` and the size test once each.
- **PR B:** `--only S4,M7,M14,M19,M20,M23`, S1 and S2's zero-writes checks, and the size test.

## Questions for the user

Recommendations first. You can answer in one line, such as "all as recommended".

1. **When does a monster run end?** *Recommend: never before it has gone, 5.5 s after the call* (AC-S5-05). You see all three thumps and it leaving, and the replay never starts with it half way down. The other choice is the README's 4.2 s, just after the third thump, which starts the replay about 1 s sooner.
2. **Where does New spot go?** *Recommend: in the dock, in the slider's place, shown with the ring when Aim is off* (AC-S5-09). It never shows with the slider, so the dock stays one row. The other choice is a button on the fell and cut cards, which you'd lose once you press Put it back.
3. **The size arithmetic:** the monster's 8,500 counts as 4,000 of its own, 1,400 from phase 1 (so phase 1's other slices have 28,600), and 3,100 at your review before M18c? *Recommend yes.* Note that all shares are already about 1,400 over 531,000, so **S5 can't merge until that review raises the limit**, or something else gets smaller.
4. **One file, two PRs** (engine first, then Destroy it), as S3 was? *Recommend yes.* PR A can be built now and reviewed by the main lane while S4 waits; splitting into S5a and S5b files would repeat the decisions and conventions.
