# Sandbox phase 1: the store change, and step A (the simulation seam)

*Proposal, 2026-12-25. Architect agent. Code read from `origin/main` `3deb568`. Docs only.*

Two questions from the sandbox lane: (1) can "Save a copy" put a temporary copy into Your bridges with a small store change (the user's decision 12)? (2) what does step A, the disasters seam in the simulation, look like, for the main lane's early review?

## Part 1. The store change

### 1.1 What actually stops it today

The report that the store "can't save an in-memory design or a copy of the starter" is only partly true. I checked by running `origin/main`'s store in Node (throw-away script, `npx tsx`, in-memory storage):

| Attempt | Result |
|---|---|
| `create()` with level 2's reference design held in memory, `start: 'last'` | `{"ok":true,"id":"s1"}` |
| `create()` with a made-up starter level (`id: 'starter'`, `packId: 'sandbox'`, in no pack) | `{"ok":true,"id":"s2"}`; it lists as "Starter · Starter bridge" and `open('s2')` works |
| `create()` with `start: 'copy'` | `{"ok":false,"reason":"This save can't be read."}` |

So the store already takes any design and any scenario. `SandboxStore.create` (`src/sandbox/store.ts`) checks no pack, no eligibility and no campaign record; those checks live in `startOptions()` (`src/sandbox/start-options.ts`), which "Save a copy" doesn't need. `readSave` never looks the source pack up, and nothing outside `src/sandbox` reads `source.packId`, `source.levelId` or `levelHash` (grep).

What really stands in the way:

1. **`start` is a closed set.** `Remix['start']` is `'empty' | 'road' | 'best' | 'last'`, and `readSave` (`src/sandbox/save-format.ts`) refuses anything else. `create` runs `readSave` on its own output through `SaveIndex.write`, hence the refusal above. A temporary copy has no honest value: a starter bridge is none of the four. AC-S1-01 says `start` "records how you began"; nothing in `src/` reads it back.
2. **The vehicle you picked is lost.** `newSave` builds `rules` from `rulesFor(level)`, which has no `vehicle`. `create` takes no vehicle, so a copy saved after you switched to the truck reopens with the level's default. A follow-up `edit()` would fix it but is a second write that can fail on its own.
3. **There's no place for an unsaved copy** (session side, not store). `Place` in `src/game.ts` has `level`, `sandbox`, `sandbox-save` and `custom`. A temporary copy needs a kind whose `destinationOf` is `null`, so no edit writes anywhere. That belongs to the Destroy it screen step (C), not to the store.

### 1.2 The smallest change

- `src/sandbox/store.ts`: `start` gains `'copy'`; `Remix` gains optional `vehicle?: VehicleChoice`.
- `src/sandbox/save-format.ts`: `'copy'` joins the list in `readSave`; `newSave` writes `rules.vehicle` only when `vehicle` is given (so today's saves come out byte for byte the same).
- The starter's scenario and design go in a new data file (`src/sandbox/starter.ts`, phase 1 needs it anyway), with `id: 'starter'`, saved as `packId: 'sandbox'`. Check that no pack ever takes the ID `sandbox` (today: `main` and the world pack).
- "Save a copy" calls `store.create({ level, packId, name, start: 'copy', design, vehicle })` and nothing else. For a campaign crossing or bridge, `level` and `packId` come from `packOf(levelId)`, as in `startOptions`. The name check per `{ packId, levelId }` then works unchanged: a copy of level 2 shares names with level 2's remixes.

**Bytes:** about 60 to 120 bytes for the store part (*estimate*: two string literals and one conditional field). The "Save a copy" button and its name prompt, reusing the S2 name dialog, are about 400 to 800 bytes (*estimate*), counted under step C.

**Verdict: small.** Two files, no format version change, no index change.

### 1.3 Risks

| Risk | Assessment |
|---|---|
| Existing saves | None. `readSave` accepts a superset; the index (`sourceLevelId`, `chars`) is unchanged. |
| An older game reading a `copy` save | It says "This save can't be read." and offers Delete (not "newer", read-only). Only matters if someone runs an old cached build. Bumping the save version to avoid it costs far more. Accept. |
| Originals change | Not through the store: `create` writes only `bridge-game.sandbox.*` keys. The guard is in the session: the copy's place must route to `null`, never `campaign` or `legacy-sandbox`. Add a test that saving a copy leaves every campaign progress key untouched. |
| Approved criteria | **AC-S1-01** names the four `start` values: needs a dated revision adding `copy` (the user's agreement). AC-S1-13 and AC-S1-15 (the chooser's four choices) are unchanged; `startOptions` doesn't change. |
| Approved tests | S1's `format.test.ts` and `import.test.ts` loop over the four values and still pass; "an invalid start" uses `'other'`, still refused. `start-options.test.ts` and `usable-starts.test.ts` expect exactly four choices: unchanged. M21 (campaign saves): `src/storage/progress.ts` untouched. M22: only touched by step C's new place. S2: a `copy` save is an ordinary row. |

**Re-test for the store change:** unit and `--only S1,S2`; one new S1-style test for a `copy` start, the vehicle and the starter source. M22 and M21 only with step C's `game.ts` change.

## Part 2. Step A: the simulation seam

### 2.1 Shape

- **`src/core/event-plan.ts`** (new, types and parse only, JSON-safe): `EventKind = 'quake'`; `EventPlan = { version: 1; kind; strength: 'strong' | 'severe' | 'extreme'; startFrame; seed }`; `EventCause = { kind: EventKind; strength; acting: boolean }`; `parseEventPlan(raw)`. A later campaign level's optional `events` field and a sandbox challenge both use this type.
- **`src/physics/events/engine.ts`, `quake.ts`** (new, DOM-free): `createEvents(plan): SimEvents`. Commands from your taps are queued and applied at the next frame boundary, recorded as `{ frame, command }`.
- **`SimEvents`** (in `src/physics/events/engine.ts`, imported as a type by the simulation):
  - `beginFrame(frame)`: applies queued commands;
  - `ground(t): { ax: number; ay: number }`: ground acceleration at substep time `t`;
  - `cause(t): EventCause`: what to stamp on a failure at `t`.
- **`src/physics/dynamic/simulation.ts`:** `SimOptions.events?: SimEvents`. In `step()`, `this.events?.beginFrame(this.frame)`. In `substep(t)`, one guarded block after the modifiers: `if (this.events) { … fx[i] -= mass[i] * ax … }`. The static solver never sees `events`, so Force Analysis stays the ordinary analysis.
- **Tyres** (decision 4: the quake does its damage through traffic): if the prototype pushes on the tyres, `Driver.step` in `src/physics/dynamic/vehicles.ts` gains one optional argument, used only inside `if (groundAx !== 0)`. Never add a zero term on the ordinary path: `-0 + 0` is `+0`, which changes a fingerprint and fails `toStrictEqual`.

### 2.2 "No events" is today's path, proven

1. Every new statement sits behind `if (this.events)` or `this.events?.`; no shared expression changes.
2. `tests/fixtures/determinism/hashes.json` and `hashes-world.json` stay **unchanged and not regenerated**; they're checked in Node and in Chromium and WebKit (`npm run test:determinism`). M18's `stone-physics` and `train` tests read them too.
3. A new Node test: for every determinism case, `createSimulation(level, design)` and `createSimulation(level, design, { events: undefined })` give the same checkpoints.
4. M13 and M14's exact comparisons with older builds pass unchanged.
5. `FailureInfo` gains the key `event` **only** when events are present (`...(this.events ? { event: this.events.cause(t) } : {})`), never `event: undefined`, so ordinary results stay strictly equal.

### 2.3 Determinism with events

- Fixed frames of 1/60 s; `t = (frame + k / substeps) * dt`, as today.
- The seed drives an integer generator (`Math.imul`, `>>> 0`, divide by 2^32: exact everywhere). Shapes use `src/core/trig.ts`; no `Math.hypot`, no `**`, no `Math.random`, no `Date`.
- New fixture file `tests/fixtures/determinism/hashes-events.json`: the starter and one survivor at each strength, fixed seeds, checked in both browsers. It sits apart so the ordinary hashes never move.
- A Destroy it session is plan + seed + command list: Survive it and "repeat after an edit" replay it exactly.

### 2.4 A failure cause of its own

Today `FailureInfo.loadCase` is `'self-weight' | 'vehicle'` (`simulation.ts:79`, set at lines 636 and 659). With traffic on, a quake break would read as an ordinary vehicle failure; with none, `when()` in `src/learning/diagnosis/shared.ts:12` blames "the bridge's own weight".

**Proposal:** keep `loadCase` truthful (where the vehicle was still matters, since the quake works through traffic) and add **`FailureInfo.event?: EventCause`**. `acting` says whether the ground was shaking at the break (`false`: the damaged bridge gave way afterwards). Widening `loadCase` instead would slip silently past string checks such as `context.ts:83` (`f.loadCase !== 'self-weight'`) and lose the vehicle position.

What the readers do with it:

- **Diagnosis** (`src/learning/diagnosis/`, DOM-free, so in step A): `when()` says "during the earthquake, when the car's front wheels were 40% across" (or "after the earthquake"; or "during the earthquake, before the car reached the bridge"). `analysisSentence()` returns `null` when `event` is set: the static estimate at that position leaves the quake out, so comparing it with the test's figure would mislead. Exact words follow the copy rules and go to the user with the criteria.
- **See it:** the target stays `{ kind: 'analysis', … }` with a new optional flag `disaster: true` in `types.ts`; the main lane draws the "disaster moment" label beside "From your test" and "Estimate" in step C. The flag is inert until then.
- **Force Analysis:** unchanged in A; never fed events.
- **Help me fix it** (`src/learning/fix.ts` calls `diagnose`): it sees the new words. Whether it offers fixes for an event failure is the main lane's call, in C.

### 2.5 ESLint

A new block after `BROWSER_FREE` in `eslint.config.js`, `files: ['src/sandbox/**']`, regex `(^|/)(ui|render|physics)(/|$)`. A flat config **replaces** a rule's options rather than merging, so the block must repeat `ui|render`. Today `src/sandbox` imports only `core` and `levels/packs` (grep): it passes as is.

### 2.6 Files touched outside `src/sandbox`

| File | Change |
|---|---|
| `src/core/event-plan.ts` | new |
| `src/physics/events/engine.ts`, `quake.ts` | new |
| `src/physics/dynamic/simulation.ts` | `SimOptions.events`, `FailureInfo.event?`, two guarded blocks, two failure sites |
| `src/physics/dynamic/vehicles.ts` | only if the tyres are shaken: one optional argument |
| `src/learning/diagnosis/shared.ts`, `types.ts` | `when()`, `analysisSentence()`; optional `disaster` flag |
| `eslint.config.js` | the sandbox block |

Plus new tests and the new fixture. Nothing in `src/ui`, `src/render`, `src/replay`, `src/game.ts` or `src/storage`.

### 2.7 What step A re-tests

| Run | Why |
|---|---|
| `npm run lint`, `typecheck`, `npm test` | new modules; the ESLint block |
| `npm run test:determinism` (both browsers) | physics changed (TESTING §7 rule 1); ordinary hashes unchanged, event hashes new |
| `--only M5,M13,M14,M18` | M5: simulation, modifiers, `FailureInfo`; M13 and M14: exact comparisons; M18: reads the hashes |
| `--only M9,M23` | `shared.ts` writes the failure sentences (M9) and feeds Help me fix it (M23) |
| `npm run calibrate-check`, `npm run lessons`, size test | once each |

**Safe to skip:** M6, M7, M10, M15, M19, M20, M21, M22, S1, S2 and e2e, provided the ordinary hashes and M13/M14 pass unchanged: then every ordinary run is bit for bit the same, and no UI, replay or storage file changes.

### 2.8 Step B in one paragraph

Step B (replay and drawing) needs three things from A: a per-frame event record (ground offset and acceleration, `acting`) that the engine can hand out without being run again, since replay runs no simulation; the frame of the break with its `EventCause`, so replay and Force Analysis can mark the disaster moment; and a frame cap for endless Destroy it sessions (keep the last 20 s, 1,200 frames). `ReplayFrame` (`src/replay/frame.ts`) gains an optional `event` field; `src/render` draws from it. B re-tests M7, M14 and M19, not determinism.

## Decisions for the user

1. **Allow "Save a copy" of the starter (decision 12): the change is small.** Add `copy` to `start` and an optional vehicle to `Remix`, with a dated revision of AC-S1-01. Or save copies under an existing value (`last`), which needs no revision but records something untrue, and fails for the starter. **Recommended: add `copy`.**
2. **The event cause:** a new optional `FailureInfo.event`, keeping `loadCase`; or widen `loadCase` with `'event'`. **Recommended: the optional field.**
3. **Diagnosis words for an event in step A** (DOM-free, reviewed by the main lane), with See it's label and Help me fix it in step C. Or move all of it to C. **Recommended: words in A**, so no card blames the bridge's own weight from the first commit.

## Also noticed

- Codex's prototype on `codex/sb-prototype` may choose other names for `SimEvents`; reconcile them before the step A criteria, not after.

## The main lane's review of step A (25 December, against main 3deb568)

The shape is agreed: guarded blocks, ordinary hashes never regenerated, a separate event fixture, and an optional `FailureInfo.event` with `loadCase` left truthful. Four points to settle in the criteria:
1. **A run can fail with no broken piece.** `SimResult.failure` is null when the vehicle leaves the road or the test times out (simulation.ts:91-105). So put the event cause on `SimResult` too (the key exists only when events are present), and give those outcomes their own words in step A.
2. **One rule still uses the ordinary static analysis:** `cable-slack-collapse.ts:10` calls `ctx.stateAtFailure()`, which knows nothing of the quake. Either that rule doesn't match for an event failure, or it reads the test's own forces. Add a test listing which diagnosis rules may speak for an event run.
3. **Event wording says what happened, not what to build.** No piece to change and no amount, as in Help me fix it; "Try this" lists ideas only.
4. **Force Analysis is being rebuilt** (codex/force-analysis-build). "From your test" will show the test's own moment and forces, quake included; "Estimate" won't. A break at the very first instant opens on Estimate (AC-M23-68), so step C's "disaster moment" label must cover that case. That build also changes `src/replay/frame.ts`, so **step B starts from main after Force Analysis merges.** Step A doesn't overlap it.

Re-tests: as listed, plus the forces tests once Force Analysis is in (`--only M23` covers them).

**Size for the one raise:** main plus Force Analysis is about 469,600. The toolbar's proposed share is 11,000 (measured roughly at 8,971; awaiting the user's approval). So 481,000 before the sandbox's share, which comes from the measured prototype.
