// S15 contract: starter.ts exports READY and readyOf(id?). Namespace lookup keeps the tests loadable before the build.
import { expect, it, vi } from 'vitest';
import { designCost } from '../../../src/core/design';
import type { EventKind, EventStrength } from '../../../src/core/event-plan';
import { anchorsWithPiers, pierCost, type LevelSpec } from '../../../src/core/level';
import { THUMP } from '../../../src/physics/events/monster';
import * as quakeModule from '../../../src/physics/events/quake';
import { ROCK } from '../../../src/physics/events/rock';
import { checkImport } from '../../../src/sandbox/import-check';
import { siteOf } from '../../../src/sandbox/sites';
import * as registry from '../../../src/sandbox/starter';
import { DisasterRun } from '../../../src/ui/sandbox/disaster-run';
import { sourceOf } from '../s14/support';
import { additions, bridges, type Bridge } from './table';

type Ready = Omit<typeof registry.STARTER, 'level'> & { level: LevelSpec };
const api = registry as typeof registry & { READY?: readonly Ready[]; readyOf?: (id?: string) => Ready };

function get(b: Bridge) {
  const found = api.READY?.find(r => r.id === b.id);
  expect(found, 'READY contains ' + b.name).toBeDefined();
  return found!;
}

it('AC-S15-01: the five in site order, with the original starter as fallback', () => {
  expect(api.READY?.map(r => r.id)).toEqual(bridges.map(b => b.id));
  expect(api.READY![0]).toEqual(registry.STARTER);
  for (const b of bridges) expect(api.readyOf?.(b.id)).toEqual(get(b));
  for (const missing of [undefined, 'unknown']) expect(api.readyOf?.(missing)).toEqual(registry.STARTER);
});

function check({ design }: Ready, level: LevelSpec) {
  return checkImport(design, level, { materials: level.materials, spending: 'unlimited', vehicles: 'choice' }, 's1', JSON.stringify(design));
}

function run({ level, design }: Ready, traffic: boolean, kind: EventKind, strength: EventStrength, aim?: number) {
  const r = new DisasterRun(level, design, { vehicle: 'car', traffic });
  r.choose(kind);
  if (aim !== undefined) r.aim(aim);
  r.call(strength);
  for (let i = 0; i < 2200 && !r.ending; i++) r.step();
  return r;
}

// Increase the real loads for this sweep only. Quake's peak is private, so scale its ground acceleration.
function guard() {
  const quake = quakeModule.quake, thump = THUMP.strong, rock = ROCK.strong;
  const spy = vi.spyOn(quakeModule, 'quake').mockImplementation((strength, seed) => {
    const wave = quake(strength, seed);
    return { ...wave, ground(t) {
      const { ax, ay } = wave.ground(t);
      return { ax: ax * 1.1, ay: ay * 1.1 };
    } };
  });
  THUMP.strong *= 1.1;
  ROCK.strong *= 1.1;
  return () => {
    spy.mockRestore();
    THUMP.strong = thump;
    ROCK.strong = rock;
  };
}

for (const b of additions) {
  it(`AC-S15-01: ${b.name} matches its fixture, price and site rules`, () => {
    const ready = get(b);
    const { level } = siteOf(b.site.id);
    expect(ready).toEqual({ id: b.id, name: b.name, design: b.design, level, packId: 'sandbox', vehicle: 'car' });
    expect(check(ready, level)).toMatchObject({ ok: true });
    const { design } = ready;
    expect(designCost(design, anchorsWithPiers(level, design.piers)) + pierCost(level, design.piers)).toBe(b.cost);
  });

  it(`AC-S15-01: ${b.name} carries repeating traffic for 150 seconds`, () => {
    const { level, design } = get(b);
    const { sim } = new DisasterRun(level, design, { traffic: true, vehicle: 'car' });
    let crossings = 0, home = false;
    for (let frame = 0; frame < 9000; frame++) {
      sim.step();
      const now = sim.vehicles[0]?.finished ?? false;
      if (now && !home) crossings++;
      home = now;
    }
    expect(crossings).toBeGreaterThan(1);
    expect(sim.breaks).toEqual([]);
  }, 30000);

  it(`AC-S15-06: a heavy truck alone can break ${b.name}`, () => {
    const { level, design } = get(b);
    const { sim } = new DisasterRun(level, design, { traffic: true, vehicle: 'heavy-truck' });
    for (let i = 0; i < 1000; i++) sim.step();
    expect(sim.breaks.length).toBeGreaterThan(0);
  }, 10000);

  for (const extra of [false, true]) {
    it(`AC-S15-01: ${b.name} holds at Strong${extra ? ' +10%' : ''} at every spot with and without traffic`, () => {
      const ready = get(b);
      const restore = extra ? guard() : undefined;
      try {
        for (const traffic of [true, false]) {
          const holds = (kind: EventKind, aim?: number) => {
            const r = run(ready, traffic, kind, 'strong', aim);
            const label = `${kind} at ${aim}, traffic ${traffic}`;
            if (aim !== undefined) expect(r.spot.at, label).toBe(aim);
            expect(r.sim.breaks, label).toEqual([]);
            expect(r.ending, label).toBe('held');
          };
          holds('quake');
          for (let x = Math.ceil(b.site.width * 0.4); x <= Math.floor(b.site.width * 1.6); x++) {
            holds('monster', x / 2);
            holds('rock', x / 2);
          }
        }
      } finally {
        restore?.();
      }
    }, 90000);
  }

  for (const strength of ['severe', 'extreme'] as const) {
    it(`AC-S15-02: ${b.name} falls on the first call of each disaster at ${strength}`, () => {
      for (const kind of ['quake', 'monster', 'rock'] as const) {
        const r = run(get(b), true, kind, strength);
        if (kind !== 'quake') expect(r.spot.at).toBe(b.spot);
        expect(r.ending, kind).toBe('fell');
      }
    }, 15000);
  }

  it(`AC-S15-03: ${b.name} is refused for material on its source level`, () => {
    const ready = get(b), source = sourceOf(b.site);
    expect(ready.design.members.some(m => !source.materials.includes(m.material))).toBe(true);
    expect(check(ready, source)).toMatchObject({ ok: false, reason: expect.stringMatching(/isn't available/) });
  });
}
