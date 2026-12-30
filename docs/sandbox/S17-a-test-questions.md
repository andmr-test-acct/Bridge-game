# S17 PR A — test questions (work in progress, 2026-12-30)

For the sandbox coordinator's review before the user approves any test change. The implementation being measured is `8c9c45872872d083d1b8b09e1b3595dee91a59d0`, after the approved test import `1559adea33b39059f696a0bef3da976b47d5e868`, based on main `c3bab246`. No acceptance test, fixture, criterion or shared test helper has been changed after the import. These are proposals only.

Original command, from the repository root:

```sh
npx vitest run tests/acceptance/s17/{engine,takes,endings,replay,words}.test.ts
```

Output: 131 passed, 8 failed. Four failures below appear to be test setup/expectation errors; four other failures remain implementation work. Separately, the 90-test strength suite (F1–F8 and repeated calls) and the 12-test plan suite passed.

## 1. AC-S17-05 — waiting for a vehicle too heavy to take

- File: `tests/acceptance/s17/endings.test.ts:69–74` (setup line 70, failed assertion line 72).
- Test: “AC-S17-05: with a vehicle too heavy to take, it waits for it to cross”.
- Expects no vehicles taken, all vehicles finished, and more than 480 frames.
- Actual: the train is not taken, but the bridge falls and the train does not finish. Output:

```text
AssertionError: expected false to be true // Object.is equality
 ❯ tests/acceptance/s17/endings.test.ts:72:55
```

The direct probe below confirms the train breaks Heavy river even without a tornado (four broken, loses at 6.5167 s). The approved S17 criteria's Fixtures section already excludes Heavy river with the train for precisely that reason. A Heavy river heavy truck is also too heavy for Severe, but actually crosses: held at frame 550, nothing taken or broken.

**Proposed exact change:** line 70, replace `withVehicle('train')` with `withVehicle('heavy-truck')`. Keep all assertions unchanged.

## 2. AC-S17-05 — closest call during the eight seconds only

- File: `tests/acceptance/s17/endings.test.ts:76–90` (setup line 77, failed assertion line 88).
- Test: “AC-S17-05: the closest call comes from the 8 s only”.
- Expects a run that continues after 8 s and the closest surviving piece's peak/time to match the maximum recorded over the first 480 frames.
- Actual:

```text
AssertionError: expected 0.9097376727327441 to be close to 0.9998028040474107, received difference is 0.09006513131466665, but expected 5e-7
 ❯ tests/acceptance/s17/endings.test.ts:88:32
```

The same train breaks the bridge. The test measures every piece's peak, but `DisasterRun.closest` explicitly excludes broken pieces (the existing S4 contract). Thus these are not comparable in this fixture. The heavy truck retains a whole bridge and runs beyond frame 480. The direct probe gives equal peak/closest (0.8598246446472853) at frame 340 and a later peak of 0.5280663962626094.

**Proposed exact change:** line 77, replace `withVehicle('train')` with `withVehicle('heavy-truck')`. Keep all assertions unchanged.

## 3. AC-S17-03 — no automatic new traffic after pickup

- File: `tests/acceptance/s17/takes.test.ts:105–117` (setup line 109, failed assertion line 112).
- Test: “AC-S17-03: once one is taken no new vehicles set off, until the next call of any disaster”.
- Expects a taken vehicle after 2400 frames, then a new driving vehicle starting from the left after a quake.
- Actual:

```text
AssertionError: expected [ 'driving' ] to deeply equal [ 'taken' ]
 ❯ tests/acceptance/s17/takes.test.ts:112:46
```

The fixture uses `createSimulation(b.level, b.design, { events })`, inheriting Heavy river's own heavy truck. Severe explicitly does not take it (AC-S17-03). The direct probe shows the default is `["heavy-truck"]`; with an explicit car the state is `taken` at 2400 frames, and after 30 frames of quake it is `driving` with frontX 0.5 m, as the assertions require.

**Proposed exact change:** line 109, replace the call with `createSimulation(b.level, b.design, { events, vehicles: [{ vehicle: VEHICLES.car }] })`. `VEHICLES` is already imported. Keep all assertions unchanged.

## 4. AC-S17-05 — a car that leaves the road before 1.5 s

- File: `tests/acceptance/s17/endings.test.ts:174–180` (failed assertion line 179).
- Test: “AC-S17-05: a car that falls before 1.5 s falls as today”.
- Expects the vehicle to be off the road, no vehicle taken and the ending to be `fell`.
- Actual:

```text
AssertionError: expected 'cut' to be 'fell' // Object.is equality
Expected: "fell"
Received: "cut"
 ❯ tests/acceptance/s17/endings.test.ts:179:26
```

`gap(0)` leaves the car hanging from the near bank, not falling into the gap (no-wind probe: frame 21, state hanging). The `fallen` boolean is true for either state, but S4 distinguishes the ending: the inherited `DisasterRun.fell()` only counts a vehicle in state `falling` or a road dropped over 1 m. The road is pinned here. The tornado correctly does not take it.

**Proposed exact change:** make the final expectation at line 179 `expect(run.ending).toBe(from === 0 ? 'cut' : 'fell');`. Also rename the fixture row from “a car that falls before 1.5 s” to “a car that leaves the road before 1.5 s” for clarity, if approved. Preserve the other two rows and all other assertions.

## Shared diagnosis test helper — type only

- File: `tests/support/diagnosis.ts:90`, error at line 97.
- Command: `npm run typecheck`.
- Output:

```text
tests/support/diagnosis.ts(97,20): error TS2322: Type '{ id: string; state: VehicleState; }[]' is not assignable to type '{ id: string; state: "driving" | "finished" | "hanging" | "falling"; }[]'.
  Type '{ id: string; state: VehicleState; }' is not assignable to type '{ id: string; state: "driving" | "finished" | "hanging" | "falling"; }'.
    Types of property 'state' are incompatible.
      Type 'VehicleState' is not assignable to type '"driving" | "finished" | "hanging" | "falling"'.
        Type '"taken"' is not assignable to type '"driving" | "finished" | "hanging" | "falling"'.
```

AC-S17-03 explicitly adds the state `taken`. The helper is a separate literal union, narrower than the simulator's return value. **Proposed exact change:** import `type { VehicleState }` from `../../src/physics/dynamic/vehicles` and change line 90 to `vehicles: { id: string; state: VehicleState }[];`. No test behavior changes.

## Reproduce the direct probes

Run the following in the repository root (a temporary script, not a test change):

```sh
cat > .s17-coordinator-probe.ts <<'TS'
import { loadLevel } from './src/core/level-schema';
import { BUNDLED_LEVEL_JSON } from './src/levels';
import { WORLD_LEVEL_JSON } from './src/levels/world';
import { DEFAULT_LEVEL } from './src/core/level';
import { STARTER } from './src/sandbox/starter-bridge';
import { choiceVehicles, VEHICLES } from './src/core/vehicles';
import { createSimulation } from './src/physics/dynamic/simulation';
import { createEvents } from './src/physics/events/engine';
import { DisasterRun } from './src/ui/sandbox/disaster-run';

const level = loadLevel([...BUNDLED_LEVEL_JSON, ...WORLD_LEVEL_JSON].find(r => (r as { id: string }).id === 'heavy-river')!);
const design = level.reference!;
const sim = createSimulation(level, design, { vehicles: choiceVehicles('train').map(id => ({ vehicle: VEHICLES[id] })) });
sim.runUntilDone();
console.log('no wind train', JSON.stringify({ time: sim.time, outcome: sim.result().outcome, reason: sim.result().reason, states: sim.vehicles.map(v => v.state), broken: sim.breaks.length }));
for (const vehicle of ['train', 'heavy-truck'] as const) {
  const run = new DisasterRun(level, design, { traffic: true, vehicle });
  run.choose('tornado'); run.call('severe');
  let peak = 0, when = 0, later = 0;
  while (!run.ending && run.frame < 4000) {
    run.step();
    const most = Math.max(...run.history.frames.at(-1)!.utilisation);
    if (run.frame <= 480 && most > peak) [peak, when] = [most, run.frame];
    if (run.frame > 481) later = Math.max(later, most);
  }
  console.log('Severe ' + vehicle, JSON.stringify({ ending: run.ending, frame: run.frame, states: run.sim.vehicles.map(v => v.state), broken: run.tally.broken, taken: run.taken.length, peak, when, later, closest: run.closest?.share, closestFrame: run.closest?.frame }));
}
console.log('default vehicles', JSON.stringify(level.vehicles));
for (const explicit of [false, true]) {
  const events = createEvents({ version: 1, kind: 'quake', strength: 'strong', startFrame: 10000000, seed: 1 });
  events.traffic.repeat = true;
  const s = createSimulation(level, design, { events, ...(explicit ? { vehicles: [{ vehicle: VEHICLES.car }] } : {}) });
  events.command({ type: 'tornado', strength: 'severe' });
  for (let i = 0; i < 2400; i++) s.step();
  console.log('traffic explicit car=' + explicit, JSON.stringify(s.vehicles.map(v => ({ id: v.id, state: v.state }))));
  events.command({ type: 'shake', strength: 'strong' });
  for (let i = 0; i < 30; i++) s.step();
  console.log('after quake', JSON.stringify(s.vehicles.map(v => ({ state: v.state, frontX: v.frontX }))));
}
const xs = [0, 2, 4, 6, 8, 10, 12];
const [first, last] = [DEFAULT_LEVEL.anchors[0], DEFAULT_LEVEL.anchors.at(-1)!];
const anchors = xs.map(x => x === 0 ? first : x === 12 ? last : { ...first, id: 'G' + x, x });
const id = (x: number) => anchors[xs.indexOf(x)].id;
const members = xs.slice(0, -1).filter(x => x >= 4).map((x, i) => ({ id: 'M' + (i + 1), a: id(x), b: id(x + 2), material: 'road' as const }));
const gapLevel = { ...DEFAULT_LEVEL, anchors }, gapDesign = { ...STARTER.design, joints: [], members };
const g = createSimulation(gapLevel, gapDesign); g.runUntilDone();
console.log('no wind gap at 0', JSON.stringify({ state: g.vehicles[0].state, reason: g.result().reason, frame: g.frameIndex }));
const r = new DisasterRun(gapLevel, gapDesign, { traffic: true, vehicle: 'car' });
r.choose('tornado'); r.call('severe');
while (!r.ending && r.frame < 2000) r.step();
console.log('tornado gap at 0', JSON.stringify({ state: r.sim.vehicles[0].state, ending: r.ending, taken: r.taken.length }));
TS
npx tsx .s17-coordinator-probe.ts
rm .s17-coordinator-probe.ts
```

Observed output:

```text
no wind train {"time":6.516666666666667,"outcome":"lose","reason":"vehicle_fell","states":["driving","falling","driving"],"broken":4}
Severe train {"ending":"fell","frame":511,"states":["falling","falling","driving"],"broken":8,"taken":0,"peak":0.9998028040474107,"when":389,"later":0.20651638956037388,"closest":0.9097376727327441,"closestFrame":370}
Severe heavy-truck {"ending":"held","frame":550,"states":["finished"],"broken":0,"taken":0,"peak":0.8598246446472853,"when":340,"later":0.5280663962626094,"closest":0.8598246446472853,"closestFrame":340}
default vehicles ["heavy-truck"]
traffic explicit car=false [{"id":"heavy-truck","state":"driving"}]
after quake [{"state":"driving","frontX":2.0999999999999326}]
traffic explicit car=true [{"id":"car","state":"taken"}]
after quake [{"state":"driving","frontX":0.4999999999999823}]
no wind gap at 0 {"state":"hanging","reason":"vehicle_fell","frame":21}
tornado gap at 0 {"state":"hanging","ending":"cut","taken":0}
```

## Other failures, not proposed test changes

- AC-S17-02: free-piece maximum up speed 15.3137 m/s vs 12.5 m/s bound.
- AC-S17-03: starter cut differs by 0.0367 s vs tolerance 0.03 s; pickup time passes.
- AC-S17-05: starter Severe ending 9.12 s vs measured 8.80 s.
- AC-S17-06: Low rider first break differs by 0.4033 s vs tolerance 0.05 s.

The build will continue on those implementation issues separately. The approved strength numbers remain unchanged, and the tornado determinism file has not yet been recorded. The full regression remains pending a working build. No PR.
