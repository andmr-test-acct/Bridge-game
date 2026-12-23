// Replay fix revision, 2026-12-23 (review R1; AC-M7-01 and 02 as revised, AC-M19-24): the replay shows the frames the test kept and runs
// no simulation. Restarts are gone; AC-M7-02 compares with a separate fresh run as well as the run itself.
// M7 acceptance: the replay shows the test's own frames and never re-runs it (AC-M7-01), it matches the run bit for bit
// Revised 2026-11-30 for AC-M13-12: the play-on is 60 frames (1 s) after a win and 120 (2 s) after a loss; it was 180.
// however a frame is reached (AC-M7-02), and the marks (AC-M7-08).
//
// Contract (docs/acceptance/M07-replay.md, Conventions; decision 1 as revised 2026-12-23: the test's kept frames):
//   Frames: frame 0 is the state when Test is pressed (after the static start); frame k is the state after k calls
//   to sim.step(), at simulated time k/60 s. The replay covers every frame from 0 to the frame on which the run
//   stops: resultFrame + 60 after a win, resultFrame + 120 after a loss, where resultFrame = round(SimResult.duration × 60).
//   src/replay/frame.ts exports
//     ReplayFrame = { index: number; time: number; joints: Float64Array (x, y interleaved, in sim.nodes order);
//                     utilisation: Float64Array; broken: Uint8Array (both in sim.members order);
//                     released: Uint8Array (in sim.supportIds order); vehicles: { wheels: Vec2[]; state: VehicleState }[] }
//     frameOf(sim: Simulation): ReplayFrame       reads the frame the simulation is on
//   src/replay/run-log.ts exports
//     class RunLog {
//       constructor(sim: Simulation)
//       capture(): void                  notes new breaks and the result; called after every sim.step()
//       readonly frameCount: number      frames seen so far, frame 0 included
//       readonly resultFrame: number | null   null until the result
//       readonly marks: ReplayMark[]
//     }   It keeps nothing per frame.
//     ReplayMark = { kind: 'failure' | 'break' | 'result'; frame: number; member: string | null; anchor: string | null }
//   src/replay/player.ts exports
//     ReplaySource = { make(): Simulation; sim: Simulation (the run's own, for its IDs and dt); frames: readonly ReplayFrame[];
//                      frameCount: number; resultFrame: number; marks: readonly ReplayMark[] }
//     class ReplayPlayer {
//       constructor(source: ReplaySource)
//       readonly frame: number; readonly sim (the frame shown, read as a simulation is; no result(), breaks or step())
//       current(): ReplayFrame; seek(frame): void; step(1 | -1): void; play(); pause(); advance(realSeconds) ...
//     }   Seeking either way only changes which kept frame is shown.
//   Simulation gains read-only `nodes` (node IDs in model order), `supportIds`, `frameIndex` and `breaks` (every
//   BreakEvent so far, including those after the result). Nothing else in the simulation changes.
//   TestSession keeps a RunLog from the moment the test starts and exposes `session.replaySource`.
//   Break frame: the first frame that shows the member broken or the anchor loose (the frame whose step contained
//   the BreakEvent). The tests find it by stepping a fresh simulation and looking, not from the event's time.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { parseDesign, serializeDesign, type Design } from '../../../src/core/design';
import { parseLevelSpec } from '../../../src/core/level';
import { MATERIALS } from '../../../src/core/materials';
import { VEHICLES, type VehicleId } from '../../../src/core/vehicles';
import { Game } from '../../../src/game';
import { createSimulation, Simulation, type SimModel } from '../../../src/physics/dynamic/simulation';
import { frameOf, type ReplayFrame } from '../../../src/replay/frame';
import { ReplayPlayer, type ReplaySource } from '../../../src/replay/player';
import { RunLog, type ReplayMark } from '../../../src/replay/run-log';
import { TestSession } from '../../../src/ui/test-session';
import { REPO_ROOT } from '../../support/repo';
import { loadTruss } from '../../support/trusses';

const read = (rel: string) => fs.readFileSync(path.join(REPO_ROOT, 'tests/fixtures', rel), 'utf8');
/** The play-on after the result (AC-M13-12): 60 frames after a win, 120 after a loss. */
const playOnFrames = (sim: Simulation) => (sim.result().outcome === 'win' ? 60 : 120);
/** The longest possible run: the default 60 s time limit plus the play-on, with some slack. */
const MAX_FRAMES = 63 * 60 + 60;

/** The 12 m balancing gap: rock pin A1 at x = 0, rock roller A2 at x = 12. */
const level = (vehicles: VehicleId[]) => parseLevelSpec({ ...JSON.parse(read('levels/balance-12m.json')), vehicles });
const WARREN_JSON = read('designs/balance-warren.json');
const wood: Design = parseDesign(WARREN_JSON, { anchorIds: ['A1', 'A2'] });
const steel: Design = { ...wood, members: wood.members.map((m) => (m.material === 'wood' ? { ...m, material: 'steel' as const } : m)) };

/** flat-deck (an 8 m road deck pinned at every joint) without one deck member. */
const flatDeckWithout = (id: string): SimModel => {
  const m = loadTruss('flat-deck').model;
  return { ...m, members: m.members.filter((x) => x.id !== id) };
};
const FLAT_ROAD = { start: { x: 0, y: 0 }, end: { x: 8, y: 0 } };

/** A 1 m steel bar hanging from P (a soil anchor holding up to 20 kN), pulled down at Q by 21 kN over 1 s. */
const soilPullOut = (): SimModel => ({
  nodes: [
    { id: 'P', x: 0, y: 1 },
    { id: 'Q', x: 0, y: 0 },
  ],
  members: [{ id: 'bar', a: 'P', b: 'Q', material: 'steel' }],
  supports: [{ node: 'P', x: true, y: true, type: 'soil', capacity: 20 }],
  loads: [{ node: 'Q', fx: 0, fy: -21, ramp: 1 }],
});

/** Step to the end of the play-on, logging every frame and calling `each` on every frame (0 included). Returns the result frame. */
function playOut(sim: Simulation, log?: RunLog, each?: (sim: Simulation) => void): number {
  let resultFrame: number | null = null;
  each?.(sim);
  while (resultFrame === null || sim.frameIndex < resultFrame + playOnFrames(sim)) {
    if (sim.frameIndex >= MAX_FRAMES) throw new Error('the run never reached a result');
    sim.step();
    log?.capture();
    each?.(sim);
    if (resultFrame === null && sim.outcome) resultFrame = Math.round(sim.result().duration * 60);
  }
  return resultFrame;
}

/** A replay source for a played-out run and the frames read from it, as TestSession builds one. */
const sourceOf = (make: () => Simulation, log: RunLog, sim: Simulation, frames: readonly ReplayFrame[]): ReplaySource => ({ make, sim, frames, frameCount: log.frameCount, resultFrame: log.resultFrame!, marks: log.marks });

/** The first difference between two frames, or null (Object.is on every number). */
function framesDiffer(a: ReplayFrame, b: ReplayFrame): string | null {
  if (a.index !== b.index || !Object.is(a.time, b.time)) return `index/time ${a.index}/${a.time} vs ${b.index}/${b.time}`;
  const arrays = ['joints', 'utilisation', 'broken', 'released'] as const;
  for (const key of arrays) {
    const x = a[key];
    const y = b[key];
    if (x.length !== y.length) return `${key} has ${x.length} values vs ${y.length}`;
    for (let i = 0; i < x.length; i++) if (!Object.is(x[i], y[i])) return `${key}[${i}]: ${x[i]} vs ${y[i]}`;
  }
  if (a.vehicles.length !== b.vehicles.length) return `${a.vehicles.length} vehicles vs ${b.vehicles.length}`;
  for (let v = 0; v < a.vehicles.length; v++) {
    if (a.vehicles[v].state !== b.vehicles[v].state) return `vehicle ${v} state ${a.vehicles[v].state} vs ${b.vehicles[v].state}`;
    const w = a.vehicles[v].wheels;
    const u = b.vehicles[v].wheels;
    if (w.length !== u.length) return `vehicle ${v}: ${w.length} wheels vs ${u.length}`;
    for (let j = 0; j < w.length; j++) if (!Object.is(w[j].x, u[j].x) || !Object.is(w[j].y, u[j].y)) return `vehicle ${v} wheel ${j}`;
  }
  return null;
}

/** How many numbers and array entries an object holds, not counting any Simulation it refers to. */
function sizeOf(value: unknown, seen = new Set<unknown>()): number {
  if (value === null || typeof value !== 'object' || seen.has(value) || value instanceof Simulation) return 1;
  seen.add(value);
  if (ArrayBuffer.isView(value)) return (value as unknown as ArrayLike<number>).length;
  let n = 0;
  for (const v of Object.values(value)) n += sizeOf(v, seen);
  return n + 1;
}

/** The first difference between frameOf()'s frame and a simulation's own getters, or null (Object.is on every number). */
function frameDifference(f: ReplayFrame, sim: Simulation | ReplayPlayer['sim']): string | null { // Replay fix revision
  if (!Object.is(f.time, sim.frameIndex / 60)) return `time ${f.time} on frame ${sim.frameIndex}`;
  const same = (a: number, b: number) => Object.is(a, b);
  if (f.index !== sim.frameIndex) return `index ${f.index} vs frame ${sim.frameIndex}`;
  const nodes = sim.nodes;
  if (f.joints.length !== 2 * nodes.length) return `joints holds ${f.joints.length} numbers for ${nodes.length} nodes`;
  for (let i = 0; i < nodes.length; i++) {
    const p = sim.position(nodes[i]);
    if (!same(f.joints[2 * i], p.x) || !same(f.joints[2 * i + 1], p.y)) return `joint ${nodes[i]}: (${f.joints[2 * i]}, ${f.joints[2 * i + 1]}) vs (${p.x}, ${p.y})`;
  }
  const members = sim.members;
  for (let i = 0; i < members.length; i++) {
    const m = sim.member(members[i]);
    if (!same(f.utilisation[i], m.utilisation)) return `member ${members[i]} utilisation ${f.utilisation[i]} vs ${m.utilisation}`;
    if (!!f.broken[i] !== m.broken) return `member ${members[i]} broken ${f.broken[i]} vs ${m.broken}`;
  }
  const supports = sim.supportIds;
  if (f.released.length !== supports.length) return `released holds ${f.released.length} flags for ${supports.length} supports`;
  for (let i = 0; i < supports.length; i++) {
    if (!!f.released[i] !== sim.released(supports[i])) return `support ${supports[i]} released ${f.released[i]} vs ${sim.released(supports[i])}`;
  }
  const vehicles = sim.vehicles;
  if (f.vehicles.length !== vehicles.length) return `${f.vehicles.length} vehicles vs ${vehicles.length}`;
  for (let v = 0; v < vehicles.length; v++) {
    if (f.vehicles[v].state !== vehicles[v].state) return `vehicle ${v} state ${f.vehicles[v].state} vs ${vehicles[v].state}`;
    const w = vehicles[v].wheels;
    if (f.vehicles[v].wheels.length !== w.length) return `vehicle ${v}: ${f.vehicles[v].wheels.length} wheels vs ${w.length}`;
    for (let j = 0; j < w.length; j++) {
      if (!same(f.vehicles[v].wheels[j].x, w[j].x) || !same(f.vehicles[v].wheels[j].y, w[j].y)) return `vehicle ${v} wheel ${j}`;
    }
  }
  return null;
}

// ---- AC-M7-01 ----

describe('AC-M7-01: the replay shows the frames the test kept; it never re-runs the test', () => { // Replay fix revision
  it('AC-M7-01: a test logs frames 0 to resultFrame + 120 (a loss); nothing while paused or after the run stops; the replay shows frame k at k/60 s', () => {
    const session = new TestSession(level(['truck']), wood);
    const source = session.replaySource;
    expect(source.frameCount, 'frame 0 counts from the moment Test is pressed').toBe(1);
    expect(source.resultFrame).toBeNull();

    for (let i = 0; i < 8; i++) session.advance(0.25);
    const before = session.replaySource.frameCount;
    expect(before).toBe(session.sim.frameIndex + 1);
    session.pause();
    for (let i = 0; i < 4; i++) session.advance(0.25);
    expect(session.replaySource.frameCount, 'nothing is logged while paused').toBe(before);
    session.play();

    while (!session.ended) {
      if (session.sim.frameIndex >= MAX_FRAMES) throw new Error('the run never ended');
      session.advance(0.25);
    }
    const result = session.sim.result();
    const resultFrame = Math.round(result.duration * 60);
    expect(result.outcome, 'fixture check: the wood truss loses under the truck').toBe('lose');
    expect(session.replaySource.resultFrame).toBe(resultFrame);
    expect(session.sim.frameIndex, 'the run stops 120 frames after a loss’s result').toBe(resultFrame + 120);
    expect(session.replaySource.frameCount).toBe(resultFrame + 121);

    const player = new ReplayPlayer(session.replaySource);
    for (const k of [0, 1, 59, 60, resultFrame, resultFrame + 120]) {
      player.seek(k);
      expect(player.current().index).toBe(k);
      expect(player.current().time).toBe(k / 60);
    }

    for (let i = 0; i < 8; i++) session.advance(0.25);
    expect(session.replaySource.frameCount, 'nothing is logged after the run stops').toBe(resultFrame + 121);
  });

  it('AC-M7-01: nothing is logged in Build mode; each test starts its own log at frame 0', () => {
    const game = new Game(level(['truck']));
    game.editor.loadDesign(serializeDesign(wood));
    expect(game.test, 'no run, so no replay, while building').toBeNull();
    game.startTest();
    const first = game.test!.replaySource;
    expect(first.frameCount).toBe(1);
    for (let i = 0; i < 4; i++) game.test!.advance(0.25);
    expect(game.test!.replaySource.frameCount).toBeGreaterThan(1);
    game.resetTest();
    expect(game.test).toBeNull();
    game.editor.loadDesign(serializeDesign(steel)); // editing in Build logs nothing
    game.startTest();
    expect(game.test!.replaySource.frameCount).toBe(1);
  });

  it("AC-M7-01: the run log's size doesn't grow with the length of the run", () => {
    // The same run logged for 300 frames and for 3,000 frames: only the frame count differs.
    const shortSim = createSimulation(level(['car']), steel);
    const shortLog = new RunLog(shortSim);
    const longSim = createSimulation(level(['car']), steel);
    const longLog = new RunLog(longSim);
    for (let i = 0; i < 3000; i++) {
      if (i < 300) {
        shortSim.step();
        shortLog.capture();
      }
      longSim.step();
      longLog.capture();
    }
    expect(longSim.result().outcome, 'fixture check: the car crosses').toBe('win');
    expect(longLog.frameCount).toBe(3001);
    expect(sizeOf(longLog), 'one mark (the result) more than the short log, and nothing per frame').toBeLessThanOrEqual(sizeOf(shortLog) + 10);
    expect(sizeOf(longLog)).toBeLessThan(200);
  });

  // Replay fix revision: was "seeking forward steps on; seeking backward re-runs from frame 0 (one restart)".
  it('AC-M7-01: seeking, stepping and playing, forward or backward, show the kept frames themselves, and build and step no simulation', () => {
    const make = () => createSimulation(level(['truck']), wood);
    const live = make();
    const runLog = new RunLog(live);
    const frames: ReplayFrame[] = [];
    playOut(live, runLog, (sim) => frames.push(frameOf(sim)));
    let built = 0;
    const player = new ReplayPlayer({ ...sourceOf(make, runLog, live, frames), make: () => (built++, make()) });
    const step = vi.spyOn(Simulation.prototype, 'step');
    const at = (k: number) => {
      expect(player.frame).toBe(k);
      expect(player.sim.frameIndex, 'what the drawing reads is the frame shown').toBe(k);
      expect(player.current(), 'the kept frame itself, not a copy').toBe(frames[k]);
    };
    player.seek(100);
    at(100);
    player.seek(250);
    at(250);
    player.step(1);
    at(251);
    player.play();
    player.advance(0.25);
    at(266);
    player.pause();
    player.seek(50);
    at(50);
    player.step(-1);
    at(49);
    player.play();
    player.advance(0.25);
    at(64);
    expect(step, 'no simulation step').not.toHaveBeenCalled();
    step.mockRestore();
    expect(built, 'no simulation built').toBe(0);
  });
});

// ---- AC-M7-02 ----

describe('AC-M7-02: the replay matches the run bit for bit', () => {
  const scenarios: { name: string; make: () => Simulation; check: (sim: Simulation) => void }[] = [
    {
      name: 'a wood truss that breaks under the truck',
      make: () => createSimulation(level(['truck']), wood),
      check: (sim) => expect(sim.result().failure?.memberId, 'fixture check: a member breaks').toBeTruthy(),
    },
    {
      name: 'a steel truss that the car crosses',
      make: () => createSimulation(level(['car']), steel),
      check: (sim) => expect(sim.result()).toMatchObject({ outcome: 'win', broken: [] }),
    },
    {
      name: 'the two-truck convoy',
      make: () => createSimulation(level(['truck', 'truck']), steel),
      check: (sim) => {
        expect(sim.vehicles.map((v) => v.id)).toEqual(['truck', 'truck']);
        expect(sim.result().outcome).toBe('win');
      },
    },
    {
      name: 'a vehicle left hanging off the edge',
      make: () => new Simulation(flatDeckWithout('d1'), { vehicles: [{ vehicle: VEHICLES.car }], road: FLAT_ROAD }),
      check: (sim) => expect(sim.vehicles[0].state, 'fixture check: the car hangs off the edge').toBe('hanging'),
    },
    {
      name: 'a soil anchor pulling out',
      make: () => new Simulation(soilPullOut(), { timeLimit: 3 }),
      check: (sim) => expect(sim.result().broken[0], 'fixture check: the anchor pulls out').toMatchObject({ anchor: 'P', mode: 'anchor_pullout' }),
    },
    {
      name: 'a roller that runs off its bearing',
      make: () => createSimulation(level(['heavy-truck']), wood),
      check: (sim) => {
        expect(sim.released('A2'), 'fixture check: the roller A2 runs off its bearing').toBe(true);
        expect(sim.breaks.some((b) => b.anchor === 'A2'), 'which is not a break').toBe(false);
      },
    },
  ];

  for (const s of scenarios) {
    it(`AC-M7-02: ${s.name}: every frame, reached by stepping, by seeking forward and by seeking back, equals the live run's`, () => {
      const live = s.make();
      const log = new RunLog(live);
      const liveFrames: ReplayFrame[] = [];
      const resultFrame = playOut(live, log, (sim) => {
        const f = frameOf(sim);
        const d = frameDifference(f, sim);
        if (d) throw new Error(`frameOf on live frame ${sim.frameIndex}: ${d}`);
        liveFrames.push(f);
      });
      s.check(live);
      expect(log.frameCount).toBe(resultFrame + 1 + playOnFrames(live));
      expect(liveFrames).toHaveLength(log.frameCount);

      // Replay fix revision: a separate fresh run of the same test, so the kept frames aren't only compared with themselves.
      const freshSim = s.make();
      const freshLog = new RunLog(freshSim);
      const fresh: ReplayFrame[] = [];
      playOut(freshSim, freshLog, (sim) => fresh.push(frameOf(sim)));
      expect(freshSim.result(), 'the fresh run’s SimResult').toStrictEqual(live.result());
      expect(freshSim.breaks).toStrictEqual(live.breaks);
      expect(freshLog.marks, 'and its marks').toEqual(log.marks);
      expect(fresh).toHaveLength(liveFrames.length);
      const kept = structuredClone(liveFrames);

      const player = new ReplayPlayer(sourceOf(s.make, log, live, liveFrames));
      const check = (how: string, k: number) => {
        expect(player.frame, how).toBe(k);
        const d = framesDiffer(player.current(), kept[k]) ?? framesDiffer(player.current(), fresh[k]);
        if (d) throw new Error(`${how}, frame ${k}: ${d}`);
        // What the drawing reads must be that frame too.
        const shown = frameDifference(fresh[k], player.sim);
        if (shown) throw new Error(`${how}, frame ${k}, as drawn: ${shown}`);
      };
      // Every frame, stepping forward, then stepping back.
      const last = log.frameCount - 1;
      for (let k = 0; k <= last; k++) {
        if (k > 0) player.step(1);
        check('stepping forward', k);
      }
      for (let k = last; k >= 0; k--) {
        if (k < last) player.step(-1);
        check('stepping back', k);
      }
      // Seeking to frames in a mixed order, forward and back.
      const order = [Math.floor(last / 2), last, 0, Math.floor(last / 3), Math.floor(last / 3) + 1, resultFrame, Math.floor(last / 4), last];
      for (const k of order) {
        player.seek(k);
        check('seeking', k);
      }

      // A run with a RunLog attached and one without end identically.
      const plain = s.make();
      playOut(plain);
      expect(plain.result()).toStrictEqual(live.result());
      expect(plain.breaks).toStrictEqual(live.breaks);
      // Logging the same run again gives the same marks and frame count.
      const again = s.make();
      const againLog = new RunLog(again);
      playOut(again, againLog);
      expect(againLog.marks).toEqual(log.marks);
      expect(againLog.frameCount).toBe(log.frameCount);
    });
  }
});

// ---- AC-M7-08 ----

/** The break frames, found by stepping a fresh simulation to the end of the play-on and watching each flag. */
function observedBreaks(make: () => Simulation, soilAnchors: string[]): { member: string | null; anchor: string | null; frame: number }[] {
  const sim = make();
  const out: { member: string | null; anchor: string | null; frame: number }[] = [];
  const seen = new Set<string>();
  let resultFrame: number | null = null;
  while (resultFrame === null || sim.frameIndex < resultFrame + playOnFrames(sim)) {
    sim.step();
    for (const id of sim.members) {
      if (!seen.has(id) && sim.member(id).broken) {
        seen.add(id);
        out.push({ member: id, anchor: null, frame: sim.frameIndex });
      }
    }
    for (const id of soilAnchors) {
      if (!seen.has(id) && sim.released(id)) {
        seen.add(id);
        out.push({ member: null, anchor: id, frame: sim.frameIndex });
      }
    }
    if (resultFrame === null && sim.outcome) resultFrame = Math.round(sim.result().duration * 60);
  }
  return out;
}

const sortMarks = (ms: ReplayMark[]) => [...ms].sort((a, b) => a.frame - b.frame || `${a.kind}${a.member}${a.anchor}`.localeCompare(`${b.kind}${b.member}${b.anchor}`));

describe('AC-M7-08: the marks', () => {
  it('AC-M7-08: wood truss under the truck: one failure mark, a break mark for every later break (play-on too, several in one frame), one result mark; the roller is not marked', () => {
    const make = () => createSimulation(level(['truck']), wood);
    const sim = make();
    const rec = new RunLog(sim);
    const resultFrame = playOut(sim, rec);
    const failure = sim.result().failure!;
    const breaks = observedBreaks(make, []);

    // Fixture checks: the run has what this test is about.
    expect(failure.memberId).toBeTruthy();
    expect(breaks.some((b) => b.frame > resultFrame), 'a member breaks during the play-on').toBe(true);
    expect(breaks.some((b, i) => breaks.findIndex((c) => c.frame === b.frame) !== i), 'two members break in the same frame').toBe(true);
    expect(sim.released('A2'), 'the roller runs off its bearing').toBe(true);
    expect(sim.breaks.length).toBe(breaks.length);

    const expected: ReplayMark[] = [
      ...breaks.map((b) => ({ kind: b.member === failure.memberId ? ('failure' as const) : ('break' as const), frame: b.frame, member: b.member, anchor: b.anchor })),
      { kind: 'result', frame: resultFrame, member: null, anchor: null },
    ];
    expect(sortMarks(rec.marks)).toEqual(sortMarks(expected));
    expect(rec.marks.filter((m) => m.kind === 'failure')).toHaveLength(1);
    expect(rec.marks.some((m) => m.anchor === 'A2'), 'a roller off its bearing is not a failure').toBe(false);
  });

  it('AC-M7-08: a soil anchor that pulls out is the failure mark, at the first frame that shows it loose', () => {
    const make = () => new Simulation(soilPullOut(), { timeLimit: 3 });
    const sim = make();
    const rec = new RunLog(sim);
    const frames: ReplayFrame[] = []; // Replay fix revision
    const resultFrame = playOut(sim, rec, (s) => frames.push(frameOf(s))); // Replay fix revision
    const [loose] = observedBreaks(make, ['P']);
    expect(loose, 'fixture check: the anchor comes loose').toMatchObject({ anchor: 'P' });
    expect(sortMarks(rec.marks)).toEqual(
      sortMarks([
        { kind: 'failure', frame: loose.frame, member: null, anchor: 'P' },
        { kind: 'result', frame: resultFrame, member: null, anchor: null },
      ]),
    );
    const player = new ReplayPlayer(sourceOf(make, rec, sim, frames));
    player.seek(loose.frame - 1);
    expect(player.current().released[sim.supportIds.indexOf('P')]).toBe(0);
    player.seek(loose.frame);
    expect(player.current().released[sim.supportIds.indexOf('P')]).toBe(1);
  });

  it('AC-M7-08: a break at the very first substep of a frame is marked on the next frame, the first that shows it broken', () => {
    // A steel bar hanging from P and held sideways at Q, loaded at once to 1.5× its capacity: the static start puts it
    // past capacity, so it breaks in the very first substep, at t = 0. Frame 0 still shows it whole; frame 1 broken.
    const make = () =>
      new Simulation(
        {
          nodes: [
            { id: 'P', x: 0, y: 1 },
            { id: 'Q', x: 0, y: 0 },
          ],
          members: [{ id: 'bar', a: 'P', b: 'Q', material: 'steel' }],
          supports: [
            { node: 'P', x: true, y: true },
            { node: 'Q', x: true, y: false },
          ],
          loads: [{ node: 'Q', fx: 0, fy: -1.5 * MATERIALS.steel.tensionCapacity }],
        },
        { timeLimit: 1 },
      );
    const sim = make();
    const rec = new RunLog(sim);
    const frames: ReplayFrame[] = []; // Replay fix revision
    playOut(sim, rec, (s) => frames.push(frameOf(s))); // Replay fix revision
    expect(sim.breaks[0], 'fixture check: it breaks in the first substep').toMatchObject({ member: 'bar', time: 0 });
    const player = new ReplayPlayer(sourceOf(make, rec, sim, frames));
    expect(player.current().broken[0], 'frame 0 still shows it whole').toBe(0);
    player.step(1);
    expect(player.current().broken[0], 'frame 1 shows it broken').toBe(1);
    expect(rec.marks.find((m) => m.member === 'bar')).toEqual({ kind: 'failure', frame: 1, member: 'bar', anchor: null });
  });

  it('AC-M7-08: a win has only the result mark', () => {
    const sim = createSimulation(level(['car']), steel);
    const rec = new RunLog(sim);
    expect(rec.marks).toEqual([]);
    const resultFrame = playOut(sim, rec);
    expect(sim.result().outcome).toBe('win');
    expect(rec.marks).toEqual([{ kind: 'result', frame: resultFrame, member: null, anchor: null }]);
  });

  it('AC-M7-08: a deck that stops short, so the car falls with nothing broken, has no failure mark', () => {
    const sim = new Simulation(flatDeckWithout('d4'), { vehicles: [{ vehicle: VEHICLES.car }], road: FLAT_ROAD });
    const rec = new RunLog(sim);
    const resultFrame = playOut(sim, rec);
    expect(sim.result(), 'fixture check: the car falls and nothing breaks').toMatchObject({ outcome: 'lose', reason: 'vehicle_fell', broken: [] });
    expect(rec.marks).toEqual([{ kind: 'result', frame: resultFrame, member: null, anchor: null }]);
  });
});
