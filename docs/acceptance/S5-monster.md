# S5: the monster (between phase 1 slices C and D)

**Approved by the user · 2026-12-26 (all five questions answered; question 5 as recommended).** *Revised 2026-12-26 after the main lane's review (8 points, of `fd556ae`).* The user's answers are recorded at the end. Design: [monster/README.md](https://github.com/andmr-test-acct/Bridge-game/blob/claude/modest-babbage-mbzc29/docs/design/sandbox-disasters/monster/README.md) (round 1, "Round 2" and "Round 3: the look"); the look handoff on `codex/monster-look-handoff` (`05df3d9`, `docs/design/sandbox-disasters/monster/shortlist/README.md`). Decisions: [decisions.md](../sandbox/decisions.md), the rows dated 2026-12-26 about the monster. Builds on [S3-disaster-engine.md](S3-disaster-engine.md) (done) and [S4-destroy-it.md](S4-destroy-it.md) (approved, not yet built).

In Destroy it you open the **Disaster** chooser, pick the monster, and call it. Rumble, a friendly purple ape, rises out of the gap behind your bridge and thumps the road three times. At Extreme a sterner reptile, Rift, comes instead, as a surprise. Nothing is scored.

- **One set of criteria, two PRs** (as S3):
  - **PR A (the engine and its words):** AC-S5-01, 02, 03, 06 and 07. It needs only S3 (both PRs). It can be built now on top of S3 PR B. The main lane reviews it (physics, diagnosis, replay).
  - **PR B (Destroy it):** AC-S5-04, 05 and 08 to 12. It starts after S4 merges, because it changes S4's run, dock, cards and toolbar label.
  - AC-S5-13 (size) covers both. AC-S5-14 is your play-test.
- **No longer waits for a size review:** with M18c, M18d and M18e paused, everything planned fits within 531,000 (see AC-S5-13). *Revised 2026-12-26 (M18c, M18d and M18e now wait, the user's decision in the main coordinator's chat, so S5 no longer waits for a size review; everything planned stays about 11,000 under 531,000).*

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
- **The look:** Rumble at Strong and Severe; Rift 3.1 at Extreme, as an Easter egg. The chooser always shows Rumble. The end card shows the face of the monster that came. A stern brow is allowed for Rift only. The handoff's hex colours. Keep every detail. True scale on long bridges (judged in play-test). One polish pass: broader shoulders, and an arm that rises smoothly with the body instead of appearing. *Revised 2026-12-27 (play-test: the drawings didn't do the mock-ups justice; the user chose new ones): Rumble is drawn as Rumble A and Rift as Rift B2, from `codex/monster-redraw-pictures` (`7e3f6ed`, `redraw/shortlist.md`). Rift B2 replaces the Rift 3.1 look. The stern brow is still for Rift only.*
- **Size:** the monster and the chooser together are locked at **8,500 bytes** (measured 8,135). 5,400 of it was agreed earlier (4,000 for the monster plus 1,400 from phase 1's 30,000); the other 3,100 fits within 531,000 now that M18c, M18d and M18e wait; the review happens when those bridges come back.

## Conventions (the interfaces the tests rely on)

- **The plan** (`src/core/event-plan.ts`): `EventKind` becomes `'quake' | 'monster'`. `EventPlan` gains `aim?: number`, the spot in world metres along x, **required for `'monster'` and absent for `'quake'`**. `EventCause.kind` says which disaster was acting (or last acted) at that moment.
- **The engine** (`src/physics/events/`): a new `monster.ts` exports `MONSTER_SECONDS = 5.5`, `THUMP_TIMES = [1.6, 2.6, 3.6]`, `THUMP_SECONDS = 0.3`, `THUMP = { strong: 6, severe: 20, extreme: 48 }` (kN) and `thumpLoads(strength, aim, t)`. `EventCommand` adds `{ type: 'thump'; strength; aim }`. `SimEvents` adds `push(t)`: the pushes on the road at time `t`, as `{ x, fy }` in kN. The trial's [s3-monster.patch](https://github.com/andmr-test-acct/Bridge-game/blob/claude/modest-babbage-mbzc29/docs/design/sandbox-disasters/monster/src/s3-monster.patch) is the model.
- **The spot** (`src/sandbox/monster-spot.ts`, DOM-free, no `physics` import): `monsterSpot(road, seed)` returns a spot in world metres; `nextSpot(road, seed)` returns `{ seed, at }` for the next seed whose spot differs from this one. `road` is `{ start: { x }, end: { x } }`, as `levelRoad` gives.
- **The run** (`src/ui/sandbox/disaster-run.ts`, S4's `DisasterRun`) gains:
  - `disaster` (`'quake' | 'monster'`, read-only) and `choose(kind)`;
  - `call(strength)`, which fires the chosen disaster. S4's `shake(strength)` stays, and means `choose('quake')` then `call(strength)`;
  - `spot` (read-only): `{ at, moves, shown, seed, aiming }`, in world metres. `at` is the spot of the last hit, or, before any hit, the spot the first call will hit. `moves` is true when the next call will first move to the next different spot (AC-S5-04). `shown` is whether the ring shows `at`; it's never true while `moves` is. `seed` is `null` while aiming;
  - `ready` (read-only): whether a call now would be taken (AC-S5-05);
  - `aim(x)` (turns Aim on, at `x` clamped to the road and rounded to the half metre), `aimOff()` and `newSpot()`;
  - `look` (read-only): `'rumble' | 'rift' | null`, the monster of the last call.
- **Test IDs** (prefix `destroy-`, added to S4's): `destroy-disaster` (the dock's Disaster button), `destroy-disasters` (the chooser dialog), `destroy-pick-quake`, `destroy-pick-monster`, `destroy-aim`, `destroy-aim-slider`, `destroy-new-spot`, `destroy-card-face`. **The big button keeps `destroy-shake`** whatever its words, so S4's tests still find it.
- **Test hook:** `getDestroyState()` adds `{ disaster, spot, look, monster }`. `monster` is `null` when nothing is drawn, else `{ look, x, up, lift, facing }`: `x` the fist's spot (m), `up` how far it has risen (0 to 1), `lift` how high the fist is above the road (0 on the road, 1 fully raised), `facing` `'left' | 'right'`. S4's `stepDestroy(frames)` drives the visit.
- **Replay frames:** S3's `ReplayFrame.event` (`EventMoment`) gains an optional `monster: { since, aim, look }` (seconds since the call, metres, the look), **present only while the monster is drawn**. Quake frames and ordinary frames are unchanged, byte for byte.
- **Drawing** (`src/render/monster.ts`): exports `MONSTER_COLOURS` (below), `RING = { colour: '#1e1b2e', edge: '#ffffff' }` (the ink, with a white edge), and a pure `monsterPose(since, aim, road, reduceMotion)` returning the hook's `{ x, up, lift, facing }`. It's drawn in two layers: the body and resting arm before the bridge, and the striking arm after the bridge and vehicle. The first-break outline and the ring are drawn over both.
- **Words** live in `src/learning/destroy-words.ts` (S4's file) and S3's diagnosis files. Player-facing wording is marked *(check in play-test)*; its tests check that the words exist and fit, except where this file quotes a decided line.
- **Shared files left alone:** `src/render/celebration.ts` and `src/ui/celebration.ts` are not changed by S5. Whether confetti plays is decided by `DisasterRun.ending` (`'held-extreme'`), and S4's sandbox code passes that in, as it does for the quake.
- **The toolbar:** PR B starts from `toolbar.ts` as merged with S4 and the toolbar H+ Light slice, not from an older copy.
- **When you open Destroy it, Earthquake is chosen,** as in S4 *(check in play-test)*. Your choice stays when you change bridge, edit or Put it back, and resets when you leave. So S4's tests stay valid as written.

## Criteria

### The engine (PR A)

- **AC-S5-01** `[Logic]` **A monster plan, and no change for quakes.**
  - `parseEventPlan` accepts a monster plan with a finite `aim`, and survives a JSON round trip unchanged. It refuses, without throwing, a monster plan with a missing or non-finite `aim`, and a quake plan that has an `aim` key.
  - Every quake plan parses exactly as before.
  - `tests/fixtures/determinism/hashes.json`, `hashes-world.json` and `hashes-events.json` are unchanged, not regenerated, and pass in Node, Chromium and WebKit. S3's acceptance tests pass unchanged.
  - The push code sits behind the existing `if (this.events)` guard, and adds no term to any expression on the ordinary path (AC-S3-07). `src/physics/events/` and `src/core/event-plan.ts` stay DOM-free.
  - The engine uses no `Math.random`, `Date`, `Math.hypot` or `**`; the thump's shape uses `src/core/trig.ts`.
  - *Probed 2026-12-26:* the round 1 note in the README §4 says S3's 7 engine tests still passed with [s3-monster.patch](https://github.com/andmr-test-acct/Bridge-game/blob/claude/modest-babbage-mbzc29/docs/design/sandbox-disasters/monster/src/s3-monster.patch); it applied cleanly to `main` at `97d4178` for this probe.
  - *Revised 2026-12-27 (rock fall, [S9-rock-fall.md](S9-rock-fall.md), approved by the user; from the S9 PR A build):* `EventKind` adds `'rock'`; `hashes-monster.json` is also unchanged.

- **AC-S5-02** `[Logic]` **Three thumps, the same every time.** After a `thump` command takes effect (at the start of the next 1/60 s frame, recorded with its frame number, as AC-S3-03):
  - Each thump starts at 1.6, 2.6 and 3.6 s and lasts 0.3 s. Its push rises and falls as a half sine, peaking at the strength's kN (6, 20 or 48). There's no push outside those three windows.
  - The push is shared equally between three points, 0.5 m left of the spot, the spot and 0.5 m right (a 1 m paw). Each share goes to the highest road piece under that point, split between its two ends by distance. With no road piece under a point, that share misses. With no road under any of them, nothing is pushed.
  - The ground doesn't move (`ground(t)` is still). The vehicle doesn't collide with the paw.
  - `acting` is true from the call until 5.5 s after it. **In the engine,** a command during a visit starts a new visit at once, at the new strength and spot, and a quake called during a visit takes over, and the other way round (as S3's engine, where the latest command replaces a shake). `cause(t).kind` follows the latest call. Destroy it doesn't send a call during a visit (AC-S5-05); the engine rule stays general for later plans, such as Survive it.
  - The same plan and commands give identical checkpoints in Node, Chromium and WebKit, from a new fixture, `tests/fixtures/determinism/hashes-monster.json` (*Revised 2026-12-26 (the tests' values came from a throwaway probe; the user agreed): the build records this fixture once, with a dated note, as earlier builds did*): the starter at its seed-1 spot (7 m) at each strength, and Heavy river's reference at its seed-1 spot (11.5 m) at Extreme.
  - *Probed 2026-12-26* ([s5-probe.test.ts](https://github.com/andmr-test-acct/Bridge-game/blob/claude/modest-babbage-mbzc29/docs/design/sandbox-disasters/monster/src/s5-probe.test.ts), output [s5-probe.txt](https://github.com/andmr-test-acct/Bridge-game/blob/claude/modest-babbage-mbzc29/docs/design/sandbox-disasters/monster/src/s5-probe.txt); `npm run probe` can't model events): the starter's first break is during the first thump, at 1.66 to 1.71 s, at every probed strength and spot that breaks it.
  - *Revised 2026-12-27 (rock fall, [S9-rock-fall.md](S9-rock-fall.md), approved by the user; from the S9 PR A build):* a rock command during a monster visit takes over in the engine, and the other way round. The thumps are unchanged.

- **AC-S5-03** `[Logic]` **The strength rule holds.** With the car waiting at the left and the call at frame 0, traffic looping:
  - **The starter:** Strong breaks nothing, with traffic on or off, at every half metre from 2.5 to 9.5 m. Severe and Extreme cut its road at every one of those spots.
  - **Strong breaks no level solution:** every bundled and world level's reference design, at its seed-1, 2 and 3 spots, with its own vehicles: nothing breaks.
  - **A survivor for Extreme:** Heavy river's reference holds at Extreme at its seed-1 spot (11.5 m), with traffic on and off, nothing broken.
  - **A guard on the thin margin:** the starter still breaks nothing at 6.6 kN, and is still cut at 18 kN, at every spot from 2.5 to 9.5 m. A small physics change that stopped the starter falling, or made Strong break it, fails here.
  - *Probed 2026-12-26* (s5-probe, S3's engine on `main` with the monster at 48 kN):
    - starter at 7, 8 and 7.5 m (seeds 1 to 3): Strong, nothing broken, traffic on and off. Severe at 7 m: the road (M2) snapped at 1.69 s, cut at 1.70 s, 15 of 24 broken, last break 3.79 s. Severe, traffic off: M5 at 1.71 s, 13 broken. Extreme: M5 at 1.66 s, 14 broken;
    - Heavy river at 11.5 m, the canyon at 14 m and Railway truss at 14 m: nothing broken at any strength, traffic on and off;
    - First crossing at 4.5 m: holds at Strong and Severe, **cut at Extreme** (M14 buckled at 1.68 s). It held at Extreme against the quake (AC-S4-04), so it isn't a held-extreme fixture here.
  - *From round 2* ([round2-evidence.txt](https://github.com/andmr-test-acct/Bridge-game/blob/claude/modest-babbage-mbzc29/docs/design/sandbox-disasters/monster/src/round2-evidence.txt), every half metre of the middle 60%, the car waiting and half way over): at 6 kN every level solution stands at every spot. Only an old stored Soft ground design (which falls with no monster) and a cheap stored Cable stays design break. At 20 kN the starter is cut at every spot.
  - *From round 1* ([evidence.txt](https://github.com/andmr-test-acct/Bridge-game/blob/claude/modest-babbage-mbzc29/docs/design/sandbox-disasters/monster/src/evidence.txt), aims every 0.5 m, 10% weaker and stronger): the starter at Strong ×1.1 breaks nothing anywhere, and at Severe ×0.9 is cut from 1.5 to 10.5 m.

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
  - **The rules.** `at` is the last hit, until a call or a button moves it. `moves` says whether the next call moves it first. The ring shows `at` when `shown` is true.
  - *Revised 2026-12-30 ([S18-keep-disaster.md](S18-keep-disaster.md); the user agreed; applies from the S18 build)*: "come back from Edit" in the table means after a change, or with an unfinished run. Otherwise the run is as the card left it.

    | You | `at` | `moves` | Ring |
    |---|---|---|---|
    | open a bridge, or choose another from the shelf | seed 1's spot | false | hidden (a surprise) |
    | call it with `moves` false | hit at `at` | (see the next two rows) | |
    | call it with `moves` true | the next different spot, then hit there | | |
    | after a hit, while the road still joins the banks, Aim off | the last hit | true | hidden: the next spot is a surprise |
    | after a hit, once the road is cut | the last hit | false | shown |
    | Put it back, or come back from Edit | kept | false | shown |
    | Try Severe or Try Extreme on a card | kept: the call hits `at`, whatever `moves` says | then as after a hit | |
    | New spot | the next different spot | false | shown |
    | turn Aim on, or tap the scene | your aim (Aim starts at `at`) | false | shown |
    | turn Aim off | the next different spot | false | hidden (a surprise again) |
    | choose Earthquake, and later the monster again | unchanged | unchanged | hidden while Earthquake is chosen |

  - **What Put it back keeps:** `at`, the chosen disaster and strength, Traffic, and your aim if Aim is on. It returns the whole bridge (with any edits) and the waiting car, as AC-S4-03. **What Try Severe and Try Extreme keep:** `at`, and the bridge as it is (any damage stays), as S4's "from where you are".
  - **Checks** on the starter, the car waiting, traffic on:
    - **Hold, then Try Severe:** call at Strong; it hits 7 m and the run ends held, with `moves` true and the ring hidden. Try Severe hits 7 m again and cuts the road; then `at` is 7, `moves` false, and the ring shows.
    - **Hold, then Put it back, then call:** call at Strong (held at 7 m), Put it back: `at` 7, `moves` false, ring at 7 m. Call at Strong: it hits 7 m, not 8.
    - **Hold, then call again:** call at Strong (held), close the card with Back, call again: it moves to 8 m (seed 2) and hits there.
    - **Cut, then call again:** call at Severe (cut at 7 m), close the card, call again: it hits 7 m.
    - *Probed 2026-12-26* (s5-probe): at 7 m the starter breaks nothing at Strong and is cut at Severe from the waiting car. For Severe with the car part way over, round 2's "midway" row at 20 kN is cut at every spot.
  - "Next different spot" skips any seed that gives the same half metre: seeds 8 and 9 both give 3.5 m on the starter, so a new spot never looks like the old one.
  - The quake's own seeds (AC-S4-03) are untouched by any of this.
  - *Probed 2026-12-26:* round 2's `surprise(seed)` from [round2-trial.patch](https://github.com/andmr-test-acct/Bridge-game/blob/claude/modest-babbage-mbzc29/docs/design/sandbox-disasters/monster/src/round2-trial.patch), run in Node: starter seeds 1 to 10 give 7, 8, 7.5, 9, 7.5, 6, 2.5, 3.5, 3.5 and 6 m; an 8 m road gives 4.5 m for seed 1. The build uses the same function, so these hold.
  - *Revised 2026-12-27 (play-test; [S11-destroy-buttons.md](S11-destroy-buttons.md); the user agreed; applies from the S11 build):* "New spot" is pressing Random while it is chosen (AC-S11-02); the rules in the table are unchanged.
  - *Revised 2026-12-30 (S19; the user agreed; applies from the S19 build):* a stronger press on a bridge with nothing broken keeps the spot, from the main button too, and starts fresh ([S19](S19-stacked-disasters.md)).

- **AC-S5-05** `[Logic]` **How a monster run ends.** S4's endings (AC-S4-04) apply, with these changes:
  - **The run never ends before the monster has gone,** 5.5 s after the last call. S4's "1.5 s after the last break" and "at most 5 s after the cut" still apply, but not before then. So the second and third thumps are always seen.
  - **held-extreme** for the monster: nothing broke and the last call was an Extreme monster, **with traffic on or off**. The quake still needs traffic on.
  - **closest** looks at the frames while the last disaster was acting (the visit's 5.5 s for the monster).
  - **Switching disaster** (`choose`) works in every phase and keeps the damage. The next call hits the bridge as it is.
  - **No call during a visit** (question 5, as recommended; *check in play-test*): from a monster call until it has gone (5.5 s), the big button and Edit's "Call it!" take no call of either disaster. `ready` is false. The big button shows it isn't ready: `aria-disabled="true"` and the disabled look (AC-M14's 40%), still focusable, with its words unchanged. You can still open the chooser, change strength, aim or press New spot; they apply to the next call. So Rumble never turns into Rift half risen, and every visit shows its three thumps.
  - *Revised 2026-12-26 (the main lane found that a visit only moves on while the live view shows, so Edit's "Call it!" stayed not ready for good if you opened Edit during a visit; the user agreed the fix):* **in Edit, "Call it!" always takes a call,** even during a visit. Coming back from Edit rebuilds the bridge whole and starts a new run, so no visit is cut short halfway: the new call gives a full new visit. Edit's "Call it!" is never shown as not ready. **The big button in the dock keeps the rule above.** The approved test "Edit cannot start another call while a visit is in progress" changes to match.
  - **During a quake**, S4's rules stay: a call after 1 s replaces the shake (AC-S4-03), including a monster call, which stops the ground and starts a visit. A quake has no shape to cut short, so the restart does no harm there.
  - S4's 1 s guard (60 frames) still applies to every call.
  - The same bridge, disaster, strength, spot, traffic and presses give identical frames and the same ending, every time, in Node, Chromium and WebKit.
  - *Probed 2026-12-26* (s5-probe): S4's rule alone would end Wider gap's reference at Extreme (cut at 1.67 s, last break 2.10 s) at about 3.6 s, before the third thump (3.6 to 3.9 s). The starter at Severe ends at about 5.3 s by S4's rule, so 5.5 s here. Heavy river at Extreme, traffic off, breaks nothing: **held-extreme**.
  - *Not probed:* **damaged.** Round 2 marked some Marsh spots "damaged", but the road was cut later (s5-probe: a support came loose at 1.7 to 3.7 s, and the road was cut at 4.9 to 8.4 s, after round 2's 8 s window ended or close to it). The test writer finds a fixture; if none exists, that sub-check is a risk to raise, as in AC-S4-04.
  - *Revised 2026-12-30 (S10, the snowstorm; agreed by the user)*: no disaster can be called during a storm's 8 s, unless the run has ended. Held-extreme counts with traffic off for snow too ([AC-S10-07](S10-snowstorm.md)).
  - *Revised 2026-12-30 (S17, the tornado; agreed by the user)*: from the S17 build, no disaster can be called during a tornado's 8 s either, and held-extreme counts with traffic off for a tornado too ([AC-S17-05](S17-tornado.md)). Edit's button still always takes a call.
  - *Revised 2026-12-30 ([S18-keep-disaster.md](S18-keep-disaster.md); the user agreed; applies from the S18 build)*: coming back from Edit starts a new run only for an unfinished or changed one.

- **AC-S5-08** `[Browser]` **The chooser and the dock.**
  - **The dock:** S4's label "Earthquake" becomes the **Disaster** button (`destroy-disaster`): the chosen disaster's icon and name, with the accessible name "Disaster: Earthquake" or "Disaster: Monster". Then, for the monster only, **Aim** and either the slider or **New spot** (AC-S5-09). Then Strong, Severe and Extreme, the big button, Traffic, Edit and Put it back.
  - **The chooser** (`destroy-disasters`) is a dialog named "Choose a disaster". It lists Earthquake (`destroy-pick-quake`) and Monster (`destroy-pick-monster`), each a button with an icon and a name, the current one marked pressed. Icons are hidden from screen readers. Focus starts on the current one.
  - Choosing one closes the dialog, changes the Disaster button and **fires nothing**. Cancel and Escape close it, keep your choice and return focus to the Disaster button, without leaving Destroy it. Back closes it first (S4's one-layer rule).
  - **The monster's icon is always Rumble**, at every strength and after you've seen Rift.
  - **The big button** (`destroy-shake`) reads "Call the monster!", then "Call it again" from the first call until Put it back *(check in play-test)*. With Earthquake chosen it reads as in S4. It stays the only purple action.
  - **The status strip** for the monster *(check in play-test)*: "Ready · Severe monster"; "Severe monster · Thumping"; "Now: Severe · Next: Extreme" (as S4); "Monster gone · Waiting for the car to cross"; with traffic off, "Traffic off." alone (S4's "A quake does much less to an empty road" is for the earthquake only); and "First break: " with its name, as S4.
  - The chooser can be opened whenever the dock shows, in any phase. The dock is hidden during the replay, a card and Edit, as in S4.
  - **Fit:** the dock is one row, with every target at least 44 × 44 px, at 1024 × 768 (touch, DPR 2) and 1280 × 720, with S1's wide test font, with Aim off and on, with New spot showing, and with "Call the monster!" and "Call it again".
    - *Measured 2026-12-26* (the round 3 trial on `codex/sb-prototype`, DejaVu Sans confirmed through Chromium's font report; script [s5-dock-fit.cjs](https://github.com/andmr-test-acct/Bridge-game/blob/claude/modest-babbage-mbzc29/docs/design/sandbox-disasters/monster/src/s5-dock-fit.cjs)): at 1024 × 768 with Aim on and "Call the monster!", one row; the last button ends at 1,006 px, so **18 px spare**. Every target is at least 44 px high and 49 px wide. With Aim off it ends at 935 px. At 1180, 1280 and 1366 there's 96 px or more spare. New spot wasn't in the trial; it takes the slider's place (130 px), so it should fit.
    - **Fallback** if the build's dock is wider than the trial's: below 1100 px wide, the big button reads "Call it!" (as in Edit's toolbar), with the accessible name "Call it! Call the monster", which saves about 70 px. If that isn't enough, the slider narrows to no less than 96 px.
  - *Revised 2026-12-27 (play-test; [S11-destroy-buttons.md](S11-destroy-buttons.md); the user agreed; applies from the S11 build):* the dock's order is AC-S11-01's, and the Aim and Random pair replaces "Aim, then the slider or New spot".
  - *Revised 2026-12-30 (S10, the snowstorm; agreed by the user)*: the chooser lists four disasters, with Snowstorm last ([AC-S10-08](S10-snowstorm.md)).
  - *Revised 2026-12-30 (S17, the tornado; agreed by the user)*: from the S17 build, the chooser lists five disasters, with Tornado last, and is 620 px wide ([AC-S17-07](S17-tornado.md)).

- **AC-S5-09** `[Browser]` **Aim, the ring and New spot** *(check in play-test)*.
  - **The ring** (a ring and a cross) marks `spot.at` on the road whenever `spot.shown` is true (AC-S5-04's rules). It's never shown before the first call on a bridge.
  - **Its colour** is `RING`: the ink `#1e1b2e` with a white edge. It's never purple (picked), dark orange (where it went wrong), red, green or amber. `[Logic]`: `RING.colour` is the ink, and at least ΔE2000 18 from the grape `#5a2d82`, the Where mark's `#b34f00` and the three stress colours.
    - *Probed 2026-12-26:* the ink is 20.0 from the grape, 43.3 from `#b34f00`, and 45.2 or more from the stress colours.
  - **Aim** (`destroy-aim`, `aria-pressed`) turns aiming on and off. With Aim on, a native slider (`destroy-aim-slider`) shows in its place in the dock: steps of 0.5 m from one road end to the other; named "Where the monster thumps"; read as, for example, "7 of 12 metres along the road". Arrow keys move it 0.5 m; Home and End go to the road ends.
  - **Tapping or clicking the scene** while the monster is chosen and the dock shows turns Aim on and moves the aim to that point along the road, to the half metre. During a visit, it sets the next call; the thumps already under way don't move. During the replay or a card, a tap does nothing (AC-S4-06).
  - **New spot** (`destroy-new-spot`) shows with the ring when Aim is off, in the slider's place. It moves the ring to the next different spot, and fires nothing.
  - With Earthquake chosen, Aim, the slider, New spot and the ring are hidden, and taps on the scene do nothing (as S4).
  - *Revised 2026-12-27 (play-test; [S11-destroy-buttons.md](S11-destroy-buttons.md); the user agreed; applies from the S11 build):* pressing Aim again no longer turns aiming off (Random does); Random is always shown with the monster and takes New spot's place and test ID; the slider sits above the pair (AC-S11-02).

- **AC-S5-10** `[Logic]` + `[Browser]` **Rumble and Rift are drawn.**
  - **Which one:** Rumble for Strong and Severe; Rift for Extreme. The hook's `look` and `monster.look` say which.
  - **`[Logic]` the pose** (`monsterPose`): it rises over the first 1.1 s and sinks over the last 0.8 s of its 5.5 s. The fist is raised before each thump, on the road during it (`lift` 0 from 1.6 to 1.9 s, and so on), and fully raised again 0.75 s after each thump starts. The body stays over the gap, between the road ends, and faces the spot from either side. *Revised 2026-12-27 (the bigger drawings; the user agreed): below the road, the body shows only in the gap, so near a bank it stands behind it. Above the road it may reach over a bank.* With Reduce Motion, `up` is 1 from the start to the end, and only `lift` changes.
  - **`[Logic]` the colours:** `MONSTER_COLOURS` holds exactly the handoff's values: Rumble body `#724D80`, muzzle and knuckles `#D6A9E8`; Rift body `#444249`, throat `#724D80`, plates `#C496D7`, eye `#D8EDB0`; ink `#1E1B2E` and white for eye details. Each fill is at least ΔE2000 18 from every physics colour in the brief's §1.1 table (the three stress colours, broken, slack, highlight, the old selection amber `#ffb300`, and both ramps at 101 steps).
    - *Probed 2026-12-26* (`deltaE2000` from `src/render/looks.ts`): the closest is `#D6A9E8` at 19.79 from a tension-ramp step; the others are 20.2 to 22.2. Three colours are closer, and are **exempt because they never show with the monster** (it isn't drawn in Edit or in Force Analysis):
      - the member arrows `#6a1b9a`: 14.1 from `#724D80`;
      - the load arrows `#37474f`: 9.4 from `#444249`;
      - **the picked-piece purple** of the toolbar slice (AC-M23-81, the grape `#5a2d82`): 11.1 from `#724D80`.
    - Tests check that the monster is drawn neither in Edit nor in Force Analysis, and that **nothing is drawn as picked in Destroy it outside Edit** (no picked piece while the run, the replay or a card shows).
  - **`[Browser]` in the game:** after a call, the hook shows the monster rising, the fist at the spot on each thump, and `monster` back to `null` by 5.5 s after the call. The replay of the first break shows the same `monster` values for the same frame, each time, and in each of the three Reduce Motion stills.
  - **Scale:** above the road, Rumble is about 6 m tall and Rift about 6.2 m with its crest. Rumble's fist is about 2.4 m across and Rift's about 2.8 m. All in world metres, on every bridge (no scaling up on long bridges). The hit stays 1 m wide. *Revised 2026-12-27 (play-test; the user agreed; it was about 4 m, with a fist about 1.1 m).*

- **AC-S5-11** `[Browser]` **Cards, confetti and Edit.**
  - **The cards** are S4's (AC-S4-07), with these changes *(check in play-test)*:
    - the held line reads "Severe monster · Road open" (with the strength);
    - **the face of the monster that came** (`destroy-card-face`) sits by the heading: Rumble after Strong or Severe, Rift after Extreme. It's hidden from screen readers. A quake's card has no face;
    - "Try Severe" and "Try Extreme" call the monster again at the next strength, **at the same spot** (AC-S5-04).
  - **Paper confetti** plays for held-extreme after an Extreme monster with traffic off, as with traffic on. It still plays once, and never with Reduce Motion (AC-S4-07).
    - Whether it counts is decided by the run's ending (AC-S5-05) and passed in by S4's sandbox code; the confetti code knows nothing of monsters. `src/render/celebration.ts` and `src/ui/celebration.ts` are unchanged, so the flag's confetti stays byte for byte the same: M14's flag-confetti tests and AC-M23-26's tests pass untouched.
  - **Why did it break?** shows AC-S5-06's words. See it opens Force Analysis on the disaster moment, as for the quake (AC-S4-08).
    - *Revised 2026-12-28 ([S13-plain-words.md](S13-plain-words.md); the user agreed; applies from the S13 build):* the card's order is AC-S13-01's, and before the first thump its line is AC-S13-03's.
  - **Edit's toolbar:** with the monster chosen, the Test button reads **"Call it!"**, with the accessible name **"Call it! Call the monster"** (the visible words first). It takes you back to Destroy it and calls the monster at the chosen strength, at the kept spot or your aim. With Earthquake chosen it reads "Shake it!", as in S4. It is the same button, in the same place and size, and fits AC-M23-79's widest sandbox case at 1366 × 768, 1280 × 720 and 1024 × 768 touch, with the wide font.
  - *Revised 2026-12-30 (S19; the user agreed; applies from the S19 build):* Why did it break? shows the disasters and the tally, not the sentence with "during the monster's visit" ([S19](S19-stacked-disasters.md)).

- **AC-S5-12** `[Browser]` **For everyone, on iPad and laptop.** S4's AC-S4-09 holds with the monster chosen, and:
  - *Revised 2026-12-30 (S20, [Help elsewhere](S20-help-elsewhere.md); the user agreed):* Help is in the Tab order, just before Menu.
  - Tab and Shift+Tab follow the visible order: top bar, Disaster, Aim, the slider or New spot when shown, the strengths, the big button, Traffic, Edit, Put it back. In the chooser, Tab moves between its buttons and Cancel.
  - The canvas's label follows the disaster: "Bridge and the monster" with the monster chosen *(check in play-test)*.
  - The status strip announces the call, the first break and the ending once each, not every frame. The thumps aren't announced one by one.
  - **Layouts:** iPad landscape 1024 × 768 and 1180 × 820 at DPR 2, and laptop 1280 × 800, 1366 × 768 and 1280 × 720, with the wide font: the chooser fits without scrolling, and nothing overlaps, is clipped or scrolls sideways. The bridge, its supports and the vehicle stay in view between the strip and the dock, for the starter and a saved Wider gap remix. iPad portrait may need panning but mustn't break.
  - *Revised 2026-12-26 (S7a: in the keyboard order Save a copy comes between the bridge’s name and Menu; applies from the S7a build, whose tests are in `tests/s7a-updates/`; the user agreed)*
  - *Revised 2026-12-27 (play-test; [S11-destroy-buttons.md](S11-destroy-buttons.md); the user agreed; applies from the S11 build):* the keyboard order follows the dock's new visible order (AC-S11-05).
  - *Revised 2026-12-30 (S10, the snowstorm; agreed by the user)*: the chooser's Tab order gains Snowstorm, just before Cancel ([AC-S10-12](S10-snowstorm.md)).
  - *Revised 2026-12-30 (S17, the tornado; agreed by the user)*: from the S17 build, the chooser's Tab order gains Tornado, just before Cancel ([AC-S17-11](S17-tornado.md)).
  - *Revised 2026-12-30 (S17, the tornado; agreed by the user)*: from the S17 build, the strip also announces, once, that the tornado took a vehicle ([AC-S17-11](S17-tornado.md)).

### Size, and you

- **AC-S5-13** `[Build]` **Small.** PR A and PR B together add at most **8,500 bytes** to the single file, each measured over its own merge base, as in AC-S3-10 (same Node, `npm ci`, `npm run build:single`, both SHAs recorded).
  - *Revised 2026-12-26 (PR B measured +9,578 after slices 1 and 2, so the monster is about 11,100 with slice 4; the trial's dock and spot rules were much thinner than the approved ones; under the user's rule of no shrinking until after S9 or S10, the user chose to raise the share with nothing cut, and the main lane agreed):* PR A and PR B together add at most **11,500 bytes**, not 8,500. Everything else here stands. The check in `tests/acceptance/s05/compare-size.sh` changes from 8500 to 11500. On the main lane's count, everything up to S8 still fits within 531,000; only S9 needs the overall raise, which the main lane puts to the user with measured trials of S9 and S10.
  - The file stays within the overall limit (AC-M14-27), 531,000 today. No raise is needed first. *Revised 2026-12-26 (M18c, M18d and M18e now wait, the user's decision in the main coordinator's chat, so S5 no longer waits for a size review; everything planned stays about 11,000 under 531,000).*
  - ~~Phase 1's total across S3 to S7, excluding the monster's 8,500, stays within **28,600** over 459,356.~~ *Revised 2026-12-26 (S4 was accepted at 20,349 bytes, so phase 1 outgrows 28,600; the user agreed to drop the phase 1 limit, and the overall limit governs): no separate phase 1 limit.*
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
| AC-S3-10 | ~~"Excluding the monster" phase 1 total becomes 28,600~~ *Revised 2026-12-26 (the user): the phase 1 total is dropped; the overall limit governs* | Everything else |
| AC-S4-03 | `DisasterRun` gains `choose`, `call`, `spot`, `ready`, `aim`, `aimOff`, `newSpot` and `look`; the 1 s guard covers both disasters; no call is taken during a monster visit (question 5) | `shake`, `putBack`, the quake's seeds |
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

*CI time budget:* about **7 minutes** of new tests: about 19 browser tests at 15–30 s, and logic runs of up to 900 frames each (the strength sweep, about 135 runs, under a minute).

**CI group and gating** (`.github/workflows/ci.yml`, `tests/milestones.json`):
- **S5 gets its own acceptance group, h.** S4 alone (group g) is about 9 minutes, already past the workflow's "about 7 minutes, then rebalance" note, so adding S5's 7 minutes to g would make about 16.
- **When S5's failing tests land:** `tests/milestones.json` gains `"S5": "planned"`, and `ci.yml` gains `{ group: h, milestones: 'S5' }` in the same commit. `tests/unit/tools/ci-workflow.test.ts` changes with it: seven groups become eight, with a check that h is `['S5']`. Its check that g is `['S4']` stays. (Sharing g instead would change that check to `['S4', 'S5']`.)
- **When PR A merges:** S5 becomes `"in-progress"`, with a `"built"` list of AC-S5-01, 02, 03, 06 and 07, so their tests run in CI and the rest stay skipped.
- **When PR B merges:** the list gains AC-S5-04, 05 and 08 to 13, and S5 becomes `"done"` after your play-test.

## Re-tests

- **PR A:** lint, typecheck, `npm test`, `npm run test:determinism`, `--only M5,M7,M9,M13,M14,M23,S3`, plus `calibrate-check` and the size test once each.
- **PR B:** `--only S4,M7,M14,M19,M20,M23`, S1 and S2's zero-writes checks, and the size test.

## Questions for the user (open)

5. **Calling during a visit** (AC-S5-05; the main lane's review). Today a call during a visit would start a new one, so pressing every 1.1 to 1.5 s never shows a thump, and Rumble could turn into Rift half risen. *Recommend: take no call until the monster has gone (5.5 s),* with the button looking not ready. It's the simplest, and it adds no drawing rules. It matches your answer 1 (a run never ends before the monster has gone). The quake keeps S4's restart, because a shake has no shape to cut short. The other choices:
   - (b) take calls once the last thump has landed (3.9 s), the main lane's first suggestion. The new visit would start while the monster is still up, so the build needs rules for it: stay up and skip the rise, or sink and rise again, and what to do when Rumble gives way to Rift.
   - (c) take calls once the first thump has landed (1.9 s). The same drawing rules as (b), and later thumps can still be cut off.

## The user's answers (2026-12-26)

1. **A monster run never ends before the monster has gone,** 5.5 s after the call (AC-S5-05). Later breaks still extend it as usual.
2. **New spot goes in the dock,** in the slider's place, shown with the ring when Aim is off (AC-S5-09).
3. **The size sums as proposed:** 4,000 of the monster's own, 1,400 from phase 1 (leaving 28,600 for phase 1's other slices) and 3,100 at the review before M18c. *Superseded 2026-12-26:* M18c, M18d and M18e now wait, so S5 merges within today's 531,000, without waiting for that review.
4. **One file, two PRs:** the engine first, then Destroy it.
5. **No call during a visit:** the run takes no call until the monster has gone (5.5 s), with the button shown as not ready (AC-S5-05).
