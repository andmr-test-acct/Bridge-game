// S9 PR A: rocks hit the first piece they meet (AC-S9-03), and a rock-fall run touches nothing else.
import { describe, expect, it } from 'vitest';
import type { EventStrength } from '../../../src/core/event-plan';
import { createSimulation, Simulation } from '../../../src/physics/dynamic/simulation';
import { createEvents } from '../../../src/physics/events/engine';
import * as ENGINE_ROCK from '../../../src/physics/events/rock';
import { positions, SITE, starter, stepFrames, STRENGTHS } from '../s03/support';
import { original, rocksPlan, watchContact, type Body, type Push, type RockEvents, type Top } from './fixtures';

const launch = ENGINE_ROCK.launch as unknown as (s: EventStrength, aim: number, seed: number) => Body[];
const stepBodies = ENGINE_ROCK.stepBodies as unknown as (b: Body[], since: number, h: number, top: Top) => Push[];
const H = 1 / 600;
const flat = (y: number, segment = 0): Top => (_x, below) => (y <= below ? { segment, u: 0.3, y } : null);

/**
 * A road from bank to bank, a wood piece above it from 5 to 9 m, and a nearly upright one (0.02 m across) at 7 m that
 * reaches higher than both. Every joint is a fixed bearing, so nothing moves.
 */
function hand() {
  const nodes = [
    { id: 'A', x: 0, y: 0 }, { id: 'B', x: 12, y: 0 }, { id: 'C', x: 5, y: 1.5 }, { id: 'D', x: 9, y: 1.5 },
    { id: 'E', x: 6.99, y: 0.5 }, { id: 'F', x: 7.01, y: 4 },
  ];
  const events = createEvents(rocksPlan('strong', 7));
  const sim = new Simulation({
    nodes,
    loads: [],
    members: [{ id: 'M1', a: 'A', b: 'B', material: 'road' }, { id: 'M2', a: 'C', b: 'D', material: 'wood' }, { id: 'M3', a: 'E', b: 'F', material: 'wood' }],
    supports: nodes.map((n) => ({ node: n.id, x: true, y: true, type: 'rock' as const })),
  }, { events });
  return { sim, events: events as unknown as RockEvents, nodes };
}

describe('AC-S9-03: the highest piece under a rock', () => {
  it('AC-S9-03: the simulation gives the upper piece before the road under it, and never a nearly upright one', () => {
    const { sim, events } = hand();
    let top: Top | null = null;
    watchContact(events, (_p, _t, got) => void (top = got));
    sim.step();
    expect(top, 'the simulation asked').not.toBeNull();
    const ask = top as unknown as Top;
    expect(ask(7, 10)).toMatchObject({ segment: 1, u: expect.closeTo(0.5, 9), y: expect.closeTo(1.5, 9) });
    expect(ask(7, 1)).toMatchObject({ segment: 0, u: expect.closeTo(7 / 12, 9), y: expect.closeTo(0, 9) });
    expect(ask(4, 10)).toMatchObject({ segment: 0 });
    expect(ask(7, -1)).toBeNull();
    expect(ask(13, 10)).toBeNull();
  });

  it('AC-S9-03: the first push of a run goes to the piece above the road', () => {
    const { sim, events } = hand();
    const pushes: Push[] = [];
    watchContact(events, (p) => void pushes.push(...p));
    stepFrames(sim, 84);
    expect(pushes.length, 'the first rock landed').toBeGreaterThan(0);
    expect(pushes[0].segment).toBe(1);
    expect(pushes[0].fy).toBeLessThan(0);
  });

  it('AC-S9-03: each push is shared between the ends of its piece by distance', () => {
    const run = (push: Push | null) => {
      const { sim, events, nodes } = hand();
      watchContact(events, () => (push ? [push] : []));
      sim.step();
      return nodes.slice(0, 4).map((n) => sim.reaction(n.id));
    };
    const base = run(null);
    const got = run({ segment: 1, u: 0.25, fx: 2, fy: -3 });
    for (const [i, [fx, fy]] of [[0, 0], [0, 0], [-1.5, 2.25], [-0.5, 0.75]].entries()) {
      expect(got[i].fx - base[i].fx, `joint ${i} across`).toBeCloseTo(fx, 6);
      expect(got[i].fy - base[i].fy, `joint ${i} down`).toBeCloseTo(fy, 6);
    }
  });

  it('AC-S9-03: over a falling starter it is always the highest unbroken piece that is not nearly upright', () => {
    const bridge = original();
    const events = createEvents(rocksPlan('severe'));
    events.traffic.repeat = true;
    const sim = createSimulation(bridge.level, bridge.design, { events });
    const oracle = (x: number, below: number) => {
      let best: number | null = null;
      for (const id of sim.members) {
        if (sim.member(id).broken) continue;
        const m = bridge.design.members.find((q) => q.id === id)!;
        const a = sim.position(m.a);
        const b = sim.position(m.b);
        if (Math.abs(b.x - a.x) < 0.05) continue;
        const u = (x - a.x) / (b.x - a.x);
        if (u < 0 || u > 1) continue;
        const y = a.y + u * (b.y - a.y);
        if (y <= below && (best === null || y > best)) best = y;
      }
      return best;
    };
    const wrong: string[] = [];
    let asked = 0;
    let pushed = 0;
    watchContact(events, (pushes, t, top) => {
      pushed += pushes.length;
      for (const p of pushes) if (sim.member(sim.members[p.segment]).broken) wrong.push(`${t}: push on broken ${sim.members[p.segment]}`);
      if (Math.round(t * 6000) % 97) return;
      for (let x = 1; x <= 11; x += 0.5) {
        asked++;
        const got = top(x, 30);
        const want = oracle(x, 30);
        if ((got === null) !== (want === null) || (got && Math.abs(got.y - want!) > 1e-9)) wrong.push(`${t} at ${x}: ${got?.y} not ${want}`);
      }
    });
    stepFrames(sim, 200);
    expect(asked).toBeGreaterThan(50);
    expect(pushed, 'a rock hit').toBeGreaterThan(0);
    expect(sim.breaks.length, 'fixture check: pieces broke under it').toBeGreaterThan(0);
    expect(wrong.slice(0, 5)).toEqual([]);
  }, 30000);
});

describe('AC-S9-03: the push and what follows it', () => {
  /** A body over a flat piece at height 0: every step with a push, with the overlap and whether it was springing back. */
  function contacts(strength: EventStrength, k: number) {
    const body = launch(strength, 7, 1)[k];
    const drift = () => body.vx;
    let dir = 0;
    let hit: { since: number; x: number } | null = null;
    let rise = 0;
    const out: { pen: number; rising: boolean; push: Push }[] = [];
    const path: Body[] = [];
    for (let i = 1; i <= 6 / H; i++) {
      const since = i * H;
      const before = body.vy;
      const pushes = stepBodies([body], since, H, flat(0));
      if (pushes.length) {
        hit ??= { since, x: body.x };
        dir ||= Math.sign(drift());
        out.push({ pen: -(body.y - body.r), rising: before - (strength === 'extreme' ? 0 : 9.81 * H) > 0, push: pushes[0] });
      }
      if (hit) rise = Math.max(rise, body.y - body.r);
      path.push({ ...body });
    }
    return { out, path, hit: hit!, rise, dir };
  }

  it.each(['strong', 'severe'] as const)('AC-S9-03: a %s rock presses with 200 kN a metre, a quarter as it springs back, dragging up to 0.4 times that', (strength) => {
    for (const k of [0, 1, 2]) {
      const { out, rise, dir } = contacts(strength, k);
      expect(out.length, 'it touched').toBeGreaterThan(0);
      const stiffness = new Set<number>();
      for (const { pen, rising, push } of out) {
        expect(pen).toBeGreaterThan(0);
        expect(push.u).toBe(0.3);
        expect(-push.fy / pen).toBeCloseTo(rising ? 50 : 200, 6);
        stiffness.add(rising ? 50 : 200);
        expect(Math.abs(push.fx)).toBeLessThanOrEqual(0.4 * -push.fy + 1e-9);
        expect(Math.sign(push.fx), 'drags the way it was going').toBe(dir);
      }
      expect(stiffness.size, 'it pressed in and sprang back').toBe(2);
      expect(rise, 'most of the bounce is lost').toBeLessThan(2);
    }
  });

  it('AC-S9-03: a rock rolls on the way it was going, and is no longer stepped 2 s after its first contact', () => {
    for (const k of [0, 1, 2]) {
      const { path, hit, dir } = contacts('severe', k);
      const at = (since: number) => path[Math.round(since / H) - 1];
      expect(Math.sign(at(hit.since + 1).x - hit.x)).toBe(dir);
      const stopped = at(hit.since + 2.05);
      const later = path.at(-1)!;
      expect([later.x, later.y]).toEqual([stopped.x, stopped.y]);
      expect([at(hit.since + 1.9).x, at(hit.since + 1.9).y], 'still stepped just before').not.toEqual([stopped.x, stopped.y]);
    }
  });

  it('AC-S9-03: a meteor that is stopped shatters and never bounces back up', () => {
    const { out, path, hit } = contacts('extreme', 0);
    const from = Math.round(hit.since / H) - 1;
    for (let i = from + 1; i < path.length; i++) expect(path[i].y).toBeLessThanOrEqual(path[i - 1].y + 1e-9);
    expect(out.length * H, 'it pushes only while it is being stopped').toBeLessThan(0.3);
  });

  it('AC-S9-03: a meteor or rock whose piece breaks as it hits goes on, to the next piece or into the gap', () => {
    for (const strength of ['severe', 'extreme'] as const) {
      const body = launch(strength, 7, 1)[0];
      let gone = false;
      const seen: number[] = [];
      const two: Top = (x, below) => (gone ? flat(0, 0)(x, below) : flat(1.5, 1)(x, below) ?? flat(0, 0)(x, below));
      for (let i = 1; i <= 3 / H; i++) {
        const pushes = stepBodies([body], i * H, H, two);
        for (const p of pushes) seen.push(p.segment);
        if (pushes.length) gone = true;
      }
      expect(seen[0], `${strength} hits the upper piece`).toBe(1);
      expect(seen.slice(1), `${strength} then the lower one`).toContain(0);
    }
    const body = launch('extreme', 7, 1)[0];
    let gone = false;
    for (let i = 1; i <= 2 / H; i++) if (stepBodies([body], i * H, H, gone ? () => null : flat(0)).length) gone = true;
    expect(gone, 'it hit').toBe(true);
    expect(body.y, 'and carried on down').toBeLessThan(-3);
  });
});

describe('AC-S9-03: no rock touches a vehicle', () => {
  it.each(STRENGTHS)('AC-S9-03: before the first contact a %s run is identical to one with no call, the car included', (strength) => {
    const events = createEvents(rocksPlan(strength));
    let first: number | null = null;
    watchContact(events, (p, t) => void (p.length && (first ??= t)));
    const sim = createSimulation(SITE, starter(), { events });
    const control = createSimulation(SITE, starter());
    let checked = 0;
    for (let i = 0; i < 120; i++) {
      sim.step();
      control.step();
      if (first !== null) break;
      expect(positions(sim)).toEqual(positions(control));
      expect(sim.vehicles[0].wheels).toEqual(control.vehicles[0].wheels);
      checked++;
    }
    expect(first, 'a rock did touch').not.toBeNull();
    expect(checked).toBeGreaterThan(70);
  });

  it.each(STRENGTHS)('AC-S9-03: with its pushes on the bridge taken away, %s rocks do nothing to the car', (strength) => {
    const events = createEvents(rocksPlan(strength));
    let touched = 0;
    watchContact(events, (p) => {
      touched += p.length;
      return [];
    });
    const sim = createSimulation(SITE, starter(), { events });
    const control = createSimulation(SITE, starter());
    for (let i = 0; i < 330; i++) {
      sim.step();
      control.step();
      expect(sim.vehicles[0].wheels).toEqual(control.vehicles[0].wheels);
    }
    expect(positions(sim)).toEqual(positions(control));
    expect((events as unknown as RockEvents).bodies.length).toBeGreaterThan(0);
    expect(touched, 'the rocks were stepped onto the bridge').toBeGreaterThan(0);
  }, 20000);
});
