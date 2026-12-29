import heavy from '../../../src/levels/heavy-river.json';
import soil from '../../../src/levels/l02.json';
import missing from './support-instant.json';
import { expect, it } from 'vitest';
import { designCost, emptyDesign, parseDesign } from '../../../src/core/design';
import type { EventCause, EventStrength } from '../../../src/core/event-plan';
import { loadLevel } from '../../../src/core/level-schema';
import stone from '../../../src/levels/world/stone-arch.json';
import { frameOf } from '../../../src/replay/frame';
import { STARTER } from '../../../src/sandbox/starter';
import { DisasterRun } from '../../../src/ui/sandbox/disaster-run';
import { eventRun, firstCrossing, plan, SITE, starter, starterJson, STRENGTHS } from '../s03/support';
import damaged from './damaged.json';
import instant from './instant.json';

const original = () => ({ level: SITE, design: starter() });
const arch = (raw: unknown) => ({
  level: loadLevel(stone),
  design: parseDesign(JSON.stringify(raw), { anchorIds: stone.anchors.map(a => a.id) }),
});
const make = ({ level, design } = original(), traffic = true) => new DisasterRun(level, design, { traffic, vehicle: 'car' });
function advance(run: DisasterRun, count: number) {
  for (let i = 0; i < count; i++) run.step();
}
function finish(run: DisasterRun, strength: EventStrength) {
  run.shake(strength);
  for (let i = 0; i < 2200 && !run.ending; i++) run.step();
  expect(run.phase, 'ended within 2,200 frames').toBe('ended');
  return run;
}

it('AC-S4-03: Starter bridge is the approved 24-piece car design on the 12 m site', () => {
  // Revised 2026-12-29 (S14): the starter's site has Stone; its ground and the bridge don't change
  // Revised 2026-12-29 (the user agreed: the first site is Ravine, and there are six sites).
  const level = { ...SITE, name: 'Ravine', materials: expect.arrayContaining([...SITE.materials]) };
  expect(STARTER).toMatchObject({ id: 'starter', packId: 'sandbox', name: 'Starter bridge', level, vehicle: 'car', design: starterJson().design });
  expect(starter().members).toHaveLength(24);
  expect(designCost(starter(), SITE.anchors)).toBe(5396);
});

it('AC-S4-03: stepping while ready leaves the initial car and frame untouched', () => {
  const run = make();
  const start = frameOf(eventRun(SITE, starter(), plan('severe')).sim);
  advance(run, 100);
  expect(run).toMatchObject({ phase: 'ready', frame: 0 });
  expect(run.history.frames).toEqual([start]);
});

it('AC-S4-03: switching traffic removes and restores the waiting vehicle', () => {
  const run = make();
  run.setTraffic(false);
  expect(run.history.frames.at(-1)?.vehicles).toEqual([]);
  run.setTraffic(true);
  expect(run.traffic).toBe(true);
  expect(run.history.frames.at(-1)?.vehicles).toHaveLength(1);
});

for (const [phase, count] of [['shaking', 45], ['settling', 400], ['ended', 750]] as const) {
  it(`AC-S4-03: traffic cannot change while ${phase}`, () => {
    const run = make();
    run.shake('strong');
    advance(run, count);
    expect(run.phase).toBe(phase);
    run.setTraffic(false);
    expect(run.traffic).toBe(true);
    run.putBack();
    run.setTraffic(false);
    expect(run.traffic).toBe(false);
  });
}

for (const strength of STRENGTHS) {
  it(`AC-S4-03: ${strength} starts at zero with seed 1 and matches S3 frame by frame`, () => {
    const run = make();
    const { sim } = eventRun(SITE, starter(), plan(strength), { repeat: true });
    run.shake(strength);
    for (let i = 1; i <= 240; i++) {
      sim.step();
      run.step();
      expect(run.frame, 'one step advances one frame').toBe(i);
      expect(run.history.frames.at(-1)).toEqual(frameOf(sim));
    }
    if (strength === 'strong') expect(run.firstBreak).toBeNull();
    else {
      expect(run.firstBreak).toMatchObject(strength === 'severe' ? { piece: 'M5', frame: 215 } : { piece: 'M2', frame: 87 });
      const cause: EventCause = { kind: 'quake', strength, acting: true };
      expect(run.history.firstBreak?.cause).toEqual(cause);
      expect(sim.result().failure).toMatchObject({ event: cause });
    }
  }, 15000);
}

it('AC-S4-03: frame 59 is ignored, frame 60 starts another six seconds with seed 2', () => {
  const run = make(firstCrossing());
  const { level, design } = firstCrossing();
  const { sim, events } = eventRun(level, design, plan('strong'), { repeat: true });
  run.shake('strong');
  for (let i = 0; i < 422; i++) {
    if (i === 59) run.shake('severe');
    if (i === 60) {
      events.command({ type: 'shake', strength: 'extreme' });
      run.shake('extreme');
    }
    run.step();
    sim.step();
    expect(run.frame).toBe(i + 1);
    expect(run.history.frames.at(-1)).toEqual(frameOf(sim));
    if (i === 418) expect(run.phase).toBe('shaking');
  }
  expect(run.phase).toBe('settling');
}, 15000);

it('AC-S4-03: Shake again retains earlier damage and first break', () => {
  const run = make(arch(damaged));
  run.shake('severe');
  advance(run, 150);
  expect(run.firstBreak?.piece).toBe('M26');
  const before = structuredClone(run.firstBreak);
  run.shake('strong');
  run.step();
  expect(run.strength).toBe('strong');
  expect(run.firstBreak).toEqual(before);
  expect(run.history.frames.at(-1)?.broken).toContain(1);
});

it('AC-S4-03: Put it back retains edits and strength, clears the run and repeats seed 1', () => {
  const run = finish(make(arch(damaged)), 'extreme');
  const frames = structuredClone(run.history.frames);
  run.putBack();
  expect(run).toMatchObject({ phase: 'ready', frame: 0, strength: 'extreme', firstBreak: null, closest: null, ending: null,
    tally: { broken: 0, loose: 0, pieces: damaged.members.length } });
  expect(run.history.frames).toEqual([frames[0]]);
  expect(finish(run, 'extreme').history.frames).toEqual(frames);
}, 15000);

it('AC-S4-03: repeating a fixed two-press sequence reproduces all frames and the ending', () => {
  function play() {
    const run = make(firstCrossing());
    run.shake('strong');
    advance(run, 121);
    return finish(run, 'extreme');
  }
  const a = play(), b = play();
  expect(a.ending).toBe('held-extreme');
  expect(b.ending).toBe(a.ending);
  expect(b.history.frames).toEqual(a.history.frames);
}, 15000);

for (const [label, bridge, strength, traffic, ending, target] of [
  ['starter', original, 'severe', true, 'fell', 460],
  ['starter', original, 'strong', true, 'held', 704],
  ['empty starter road', original, 'extreme', false, 'held', 420],
  ['First crossing', firstCrossing, 'strong', true, 'held', 542],
  ['First crossing', firstCrossing, 'severe', true, 'held', 542],
  ['First crossing', firstCrossing, 'extreme', true, 'held-extreme', 542],
  ['damaged arch', () => arch(damaged), 'severe', true, 'damaged', 704],
  ['empty damaged arch', () => arch(damaged), 'extreme', false, 'damaged', 420],
  ['disconnected banks', () => ({ level: SITE, design: emptyDesign() }), 'strong', false, 'cut', 90],
] as const) {
  it(`AC-S4-04: ${label} at ${strength} ends ${ending} near frame ${target} and stays stopped`, () => {
    const input = bridge();
    const run = finish(make(input, traffic), strength);
    expect(run.ending).toBe(ending);
    expect(Math.abs(run.frame - target)).toBeLessThanOrEqual(ending === 'fell' || ending === 'cut' ? 6 : 2);
    const last = run.history.frames.at(-1)!;
    expect(run.tally).toEqual({ pieces: input.design.members.length, broken: [...last.broken].filter(Boolean).length,
      loose: [...last.released].filter(Boolean).length });
    const snapshot = () => ({ frame: run.frame, ending: run.ending, tally: run.tally, last: run.history.frames.at(-1) });
    const before = structuredClone(snapshot());
    advance(run, 120);
    expect(snapshot()).toEqual(before);
  }, 15000);
}

it('AC-S4-04: closest call on Strong is the intact road M5 at 94 percent during shaking', () => {
  const run = finish(make(), 'strong');
  expect(run.closest).toMatchObject({ piece: 'M5', frame: 217 });
  expect(run.closest!.share).toBeCloseTo(0.93734, 4);
});

it('AC-S4-04: the weight failure on the first step is a quake break, with no earlier loaded frame', () => {
  const run = make(arch(instant));
  run.shake('severe');
  run.step();
  expect(run.firstBreak).toMatchObject({ frame: 1, piece: 'M3' });
  expect(run.history.firstBreak?.cause).toMatchObject({ kind: 'quake', strength: 'severe', acting: true });
  advance(run, 305);
  expect(['cut', 'fell']).toContain(run.ending);
});

it('AC-S4-04: an intact road with no finishing vehicle times out 30 seconds after shaking', () => {
  // Put the flag beyond a car's 36-second travel distance. S3 still has it driving at x=107.
  const { level, design } = firstCrossing();
  const run = make({ level: { ...level, goal: { x: 1000 } }, design });
  run.shake('strong');
  advance(run, 2159);
  expect(run.phase).toBe('settling');
  expect(run.ending).toBeNull();
  advance(run, 3);
  expect(run.ending).toBe('cut');
  expect(run.tally.broken).toBe(0);
});

it('AC-S4-04: the last strength controls the reward when the second press lowers Extreme', () => {
  const run = make(firstCrossing());
  run.shake('extreme');
  advance(run, 120);
  expect(finish(run, 'strong').ending).toBe('held');
});

it('AC-S4-04: a loose soil support counts separately and a cut never runs past five more seconds', () => {
  const level = loadLevel(soil);
  const design = parseDesign(JSON.stringify(missing), { anchorIds: level.anchors.map(a => a.id) });
  const run = finish(make({ level, design }, false), 'extreme');
  expect(run.firstBreak).toMatchObject({ anchor: 'A3', frame: 1 });
  expect(run.tally.loose).toBeGreaterThan(0);
  const last = run.history.frames.at(-1)!;
  expect(run.tally.loose).toBe([...last.released].filter(Boolean).length);
  expect(run.tally.broken).toBe([...last.broken].filter(Boolean).length);
  // Removing M3 disconnected the deck before the quake.
  expect(run.frame).toBeLessThanOrEqual(302);
  expect(['fell', 'cut']).toContain(run.ending);
});

// Revised 2026-12-26 (S5: both disasters share readiness; the user agreed)
it('AC-S4-03: both calls share the guard and a visit blocks restarts', () => {
  const r = make() as DisasterRun & { choose(k: string): void; call(s: EventStrength): void; ready: boolean };
  expect(r.ready).toBe(true);
  r.shake('strong');
  r.choose('monster');
  advance(r, 59);
  expect(r.ready).toBe(false);
  advance(r, 1);
  r.call('severe');
  advance(r, 61);
  expect(r.ready).toBe(false);
  r.shake('strong');
  expect(r.strength).toBe('severe');
});

// Revised 2026-12-26 (S5: monster duration and traffic exception; the user agreed)
it('AC-S4-04: Extreme monster rewards a survivor without traffic', () => {
  const level = loadLevel(heavy);
  const r = make({ level, design: level.reference as ReturnType<typeof starter> }, false) as DisasterRun & { choose(k: string): void; call(s: EventStrength): void };
  expect(r).toHaveProperty('choose');
  r.choose('monster');
  r.call('extreme');
  advance(r, 329);
  expect(r.ending).toBeNull();
  advance(r, 100);
  expect(r.ending).toBe('held-extreme');
  expect(r.closest!.frame).toBeLessThan(330);
});
