// PR A. The load oracles are independent of the checkpoint fixture.
import { expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { parseEventPlan, type EventStrength } from '../../../src/core/event-plan';
import { createSimulation, Simulation } from '../../../src/physics/dynamic/simulation';
import { createEvents, type SimEvents, type EventCommand } from '../../../src/physics/events/engine';
import { MONSTER_SECONDS, THUMP, THUMP_SECONDS, THUMP_TIMES, thumpLoads } from '../../../src/physics/events/monster';
import { EventHistory } from '../../../src/replay/event-history';
import { frameOf } from '../../../src/replay/frame';
import { fingerprintAll } from '../s03/fingerprint';
import { eventRun, plan, positions, SITE, starter, stepFrames, STRENGTHS } from '../s03/support';
import stored from '../../fixtures/determinism/hashes-monster.json';
import { cases, visit } from './fixtures';

for (const s of STRENGTHS) {
  it(`AC-S5-01: ${s} monster and quake plans round trip without adding keys`, () => {
    for (const input of [plan(s), visit(s, 0), visit(s, 7.5)]) {
      const parsed = parseEventPlan(JSON.parse(JSON.stringify(input)));
      expect(parsed).toStrictEqual({ ok: true, plan: input });
      if (parsed.ok) expect(parseEventPlan(JSON.parse(JSON.stringify(parsed.plan)))).toStrictEqual(parsed);
    }
  });
}
it('AC-S5-01: Monster rejects absent and non-finite aims without throwing', () => {
  const input = { ...plan('strong'), kind: 'monster' };
  expect(parseEventPlan(input).ok).toBe(false);
  for (const aim of [undefined, null, '7', NaN, Infinity, -Infinity]) expect(parseEventPlan({ ...input, aim }).ok).toBe(false);
});
it('AC-S5-01: even an undefined aim key is invalid on a quake', () => {
  for (const aim of [undefined, 0, 7]) expect(parseEventPlan({ ...plan('strong'), aim }).ok).toBe(false);
});
it('AC-S5-01: ordinary, world and quake checkpoints remain byte-identical', () => {
  const frozen = {
    'tests/fixtures/determinism/hashes.json': '2a7d0a52ee640ba3ce0b7c0429a4cb6b310862c2f3b4687a45a41ab1dd5740f4',
    'tests/fixtures/determinism/hashes-world.json': '8eab9e0959cb9519e888aa0b4dde3f645042efe86828dabd4e7412943b15551c', // M18d1 revision
    'tests/fixtures/determinism/hashes-events.json': 'f511790fbaa009f967366cb33b2556670530804d34c4c3ca6b9f6804f649ddf0',
  };
  for (const [file, hash] of Object.entries(frozen)) expect(createHash('sha256').update(readFileSync(file)).digest('hex')).toBe(hash);
});
it('AC-S5-01: deterministic event maths uses core trig and no host clock or DOM', () => {
  for (const file of ['core/event-plan', 'physics/events/engine', 'physics/events/quake', 'physics/events/monster']) {
    const code = readFileSync('src/' + file + '.ts', 'utf8').replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, '');
    expect(code).not.toMatch(/Math\.(random|hypot|sin)|\b(Date|window|document)\b|\*\*/);
    if (file.endsWith('monster')) expect(code).toContain('core/trig');
  }
});

type Push = (t: number) => { x: number; fy: number }[];
const withPaw = (e: SimEvents) => e as SimEvents & { push: Push };
const command = (strength: EventStrength, aim: number) => ({ type: 'thump', strength, aim } as unknown as EventCommand);
it('AC-S5-02: visit duration, starts and strengths are fixed', () => {
  expect(MONSTER_SECONDS).toBe(5.5);
  expect(THUMP_TIMES).toEqual([1.6, 2.6, 3.6]);
  expect(THUMP_SECONDS).toBe(0.3);
  expect(THUMP).toEqual({ strong: 6, severe: 20, extreme: 48 });
});
for (const [s, peak] of [['strong', 6], ['severe', 20], ['extreme', 48]] as const) {
  it(`AC-S5-02: three ${s} half sines share ${peak} kN equally across one metre`, () => {
    for (const start of [1.6, 2.6, 3.6]) {
      for (const [dt, fraction] of [[0.05, 0.5], [0.15, 1], [0.25, 0.5]]) {
        const loads = thumpLoads(s, 7, start + dt);
        expect(loads.map(l => l.x).sort()).toEqual([6.5, 7, 7.5]);
        for (const l of loads) expect(l.fy).toBeCloseTo(-peak * fraction / 3, 6);
      }
    }
  });
}
it('AC-S5-02: no force between or outside thumps and no ground motion', () => {
  const e = withPaw(createEvents(visit('extreme')));
  e.beginFrame(0);
  expect(e.ground(1.75)).toEqual({ ax: 0, ay: 0 });
  expect(e).toHaveProperty('push');
  for (const t of [-1, 0, 1.599, 1.901, 2.599, 2.901, 3.599, 3.901, 5.5, 20]) expect(e.push(t)).toEqual([]);
});
it('AC-S5-02: a queued thump starts on the next frame and replaces a quake for 330 frames', () => {
  const e = withPaw(createEvents(plan('strong')));
  e.beginFrame(0);
  e.command(command('extreme', 8));
  expect(e.cause(0.99).kind).toBe('quake');
  e.beginFrame(60);
  expect(e.commands).toEqual([{ frame: 60, command: command('extreme', 8) }]);
  for (const t of [1, 6.499]) expect(e.cause(t)).toEqual({ kind: 'monster', acting: true, strength: 'extreme' });
  expect(e.cause(6.5)).toEqual({ kind: 'monster', acting: false, strength: 'extreme' });
  expect(e.push(2.75)).toContainEqual({ x: 8, fy: expect.closeTo(-16, 6) });
});
it('AC-S5-02: a second visit supersedes the first, then a quake cancels all pushes', () => {
  const e = withPaw(createEvents(visit('strong')));
  e.beginFrame(0);
  e.command(command('severe', 4));
  e.beginFrame(30);
  expect(e).toHaveProperty('push');
  expect(e.cause(0.5)).toMatchObject({ kind: 'monster', strength: 'severe' });
  expect(e.push(1.75)).toEqual([]);
  expect(e.push(2.25)).toContainEqual({ x: 4, fy: expect.closeTo(-20 / 3, 6) });
  e.command({ type: 'shake', strength: 'strong' });
  e.beginFrame(150);
  expect(e.cause(3)).toEqual({ kind: 'quake', strength: 'strong', acting: true });
  expect(e.push(3.25)).toEqual([]);
  expect(e.ground(3.25)).not.toEqual({ ax: 0, ay: 0 });
});

// Two decks on fixed bearings. The higher one starts at x=1. A constant
// 3 kN point force isolates the simulation's distribution from the waveform.
function bearings(xs: number[]) {
  const nodes = [{ id: 'A', x: 0, y: 0 }, { id: 'B', x: 2, y: 0 }, { id: 'C', x: 1, y: 1 }, { id: 'D', x: 3, y: 1 }];
  const events = withPaw(createEvents(plan('strong', { startFrame: 999 })));
  events.push = () => xs.map(x => ({ x, fy: -3 }));
  const sim = new Simulation({ nodes, loads: [],
    members: [{ id: 'M1', a: 'A', b: 'B', material: 'road' }, { id: 'M2', a: 'C', b: 'D', material: 'road' }],
    supports: nodes.map(n => ({ node: n.id, x: true, y: true, type: 'rock' as const })),
  }, { events });
  sim.step();
  return nodes.map(n => sim.reaction(n.id).fy);
}
for (const [label, xs, expected] of [
  ['highest segment only, split 3:1', [1.5], [0, 0, 2.25, 0.75]],
  ['one share misses without redistribution', [-0.25, 0.25, 0.75], [4.5, 1.5, 0, 0]],
  ['all three shares miss', [4, 4.5, 5], [0, 0, 0, 0]],
] as const) it(`AC-S5-02: paw reactions, ${label}`, () => {
  const base = bearings([]);
  expect(bearings([...xs]).map((v, i) => v - base[i])).toEqual(expected.map(v => expect.closeTo(v, 6)));
});
it('AC-S5-02: a paw without road pressure never collides with the car', () => {
  const { sim, events } = eventRun(SITE, starter(), visit('extreme', 4));
  const control = eventRun(SITE, starter(), plan('strong', { startFrame: 999 })).sim;
  withPaw(events).push = () => [];
  for (let i = 0; i < 330; i++) {
    sim.step(); control.step();
    expect(sim.vehicles[0].wheels).toEqual(control.vehicles[0].wheels);
  }
  expect(positions(sim)).toEqual(positions(control));
});
// Revised 2026-12-26 (S5: the user agreed). The S5 build replaces the probe values in
// hashes-monster.json once from the real implementation, with a dated note.
// Node, Chromium and WebKit all check that same fixture.
it('AC-S5-02: Node matches four fixed monster checkpoint sequences', () => {
  expect(fingerprintAll(cases())).toEqual(stored.runs);
}, 15000);
for (const strength of STRENGTHS) {
  it(`AC-S5-07: ${strength} records the correct visit and still ground only while visible`, () => {
    const { sim } = eventRun(SITE, starter(), visit(strength), { repeat: true });
    const h = new EventHistory(sim);
    for (let i = 1; i <= 335; i++) {
      sim.step(); h.capture();
      const e = h.frames.at(-1)!.event;
      expect(e).toMatchObject({ offset: { x: 0, y: 0 }, acceleration: { x: 0, y: 0 } });
      if (i < 330) expect(e).toMatchObject({ monster: { since: expect.closeTo(i / 60, 8), aim: 7, look: strength === 'extreme' ? 'rift' : 'rumble' } });
      else expect(e).not.toHaveProperty('monster');
    }
  });
}
it('AC-S5-07: first break keeps its cause and visit beyond the rolling history', () => {
  const { sim } = eventRun(SITE, starter(), visit('severe'), { repeat: true });
  const h = new EventHistory(sim);
  for (let i = 0; i < 1500; i++) { stepFrames(sim, 1); h.capture(); }
  const cause = { kind: 'monster', strength: 'severe', acting: true };
  expect(sim.result().failure?.event).toEqual(cause);
  expect(h.firstBreak?.cause).toEqual(cause);
  const frame = h.firstBreak!.frame;
  expect(frame.time).toBeCloseTo(1.7, 1);
  expect(frame.event).toMatchObject({ monster: { aim: 7, since: expect.closeTo(frame.time, 8), look: 'rumble' } });
  expect(h.frames[0]).toEqual(frame);
});

// Frozen at 706284f8. Include every field of every frame across a full quake.
for (const [kind, hash] of [
  ['ordinary', '2d9c0359f439eb42a1975528af93d1b586c076aceedcfffcea298ff5a64d9500'],
  ['quake', 'c89364321e9679a212c14e69cd45e2387729055ab205130625ac4e2b23ec225a'],
] as const) it(`AC-S5-07: ${kind} frames stay byte-identical without a monster key`, () => {
  const sim = kind === 'quake' ? eventRun(SITE, starter(), plan('strong')).sim : createSimulation(SITE, starter());
  const digest = createHash('sha256');
  for (let n = 0; n < 380; n++) {
    sim.step();
    const frame = frameOf(sim);
    expect(frame).not.toHaveProperty('event.monster');
    digest.update(JSON.stringify(frame));
  }
  expect(digest.digest('hex')).toBe(hash);
});

it('AC-S5-01: every road push is guarded by the presence of events', async () => {
  const ts = await import('typescript');
  const path = 'src/physics/dynamic/simulation.ts';
  const file = ts.createSourceFile(path, readFileSync(path, 'utf8'), ts.ScriptTarget.Latest, true);
  const guarded: boolean[] = [];
  function walk(node: import('typescript').Node) {
    if (ts.isCallExpression(node) && node.expression.getText(file) === 'this.events.push') {
      let parent = node.parent;
      while (parent && !(ts.isIfStatement(parent) && parent.expression.getText(file) === 'this.events')) parent = parent.parent;
      guarded.push(Boolean(parent));
    }
    ts.forEachChild(node, walk);
  }
  walk(file);
  expect(guarded, 'at least one push, all inside if (this.events)').toContain(true);
  expect(guarded).not.toContain(false);
}, 10000);
