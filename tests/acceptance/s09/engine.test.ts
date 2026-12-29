// S9 PR A: the guards (AC-S9-01), and what falls, where and when (AC-S9-02). The body tests step the public
// launch() and stepBodies() over a flat, rigid, made-up piece, so no bridge gets in the way.
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { EventStrength } from '../../../src/core/event-plan';
import { createEvents } from '../../../src/physics/events/engine';
import * as ENGINE_ROCK from '../../../src/physics/events/rock';
import { eventRun, plan, SITE, starter, stepFrames, STRENGTHS } from '../s03/support';
import { visit } from '../s05/fixtures';
import { rocks, rocksPlan, watchContact, type Body, type Push, type RockEvents, type Top } from './fixtures';

const { CONTACT, LANDINGS, METEOR, METEOR_LANDS, ROCK, ROCK_SECONDS, SCATTER } = ENGINE_ROCK;
const launch = ENGINE_ROCK.launch as unknown as (s: EventStrength, aim: number, seed: number) => Body[];
const stepBodies = ENGINE_ROCK.stepBodies as unknown as (b: Body[], since: number, h: number, top: Top) => Push[];

const H = 1 / 600;
const G = 9.81;
const FALL = Math.sqrt((2 * 5) / G);
/** A level piece at height y, as wide as you like. */
const flat = (y: number): Top => (_x, below) => (y <= below ? { segment: 0, u: 0.5, y } : null);

/** One body stepped alone: its state after every step, and what it pushed on that step. */
function trace(strength: EventStrength, k: number, top: Top = flat(0), seed = 1, aim = 7, seconds = 7) {
  const body = launch(strength, aim, seed)[k];
  const startX = body.x;
  const steps: (Body & { since: number; pushes: Push[] })[] = [];
  for (let i = 1; i <= seconds / H; i++) {
    const since = i * H;
    const pushes = stepBodies([body], since, H, top);
    steps.push({ x: body.x, y: body.y, vx: body.vx, vy: body.vy, mass: body.mass, r: body.r, since, pushes });
  }
  const setOff = steps.findIndex((s) => Math.abs(s.x - startX) > 1e-9);
  const hit = steps.findIndex((s) => s.pushes.length > 0);
  return { steps, setOff, hit };
}

describe('AC-S9-01: nothing changes for the ordinary path, quakes or monsters', () => {
  it('AC-S9-01: ordinary, world, quake and monster checkpoint files are not regenerated', () => {
    const frozen: Record<string, string> = {
      hashes: '2a7d0a52ee640ba3ce0b7c0429a4cb6b310862c2f3b4687a45a41ab1dd5740f4',
      'hashes-world': '8eab9e0959cb9519e888aa0b4dde3f645042efe86828dabd4e7412943b15551c', // M18d1 revision
      'hashes-events': 'f511790fbaa009f967366cb33b2556670530804d34c4c3ca6b9f6804f649ddf0',
      'hashes-monster': '54dac3495c583af9f8a4551f6161f29179ada410b8a17a51908b43b6ee4a644b',
    };
    for (const [file, hash] of Object.entries(frozen))
      expect(createHash('sha256').update(readFileSync(`tests/fixtures/determinism/${file}.json`)).digest('hex'), file).toBe(hash);
  });

  it('AC-S9-01: the events code and the plan use no DOM, host clock, chance or inexact maths', () => {
    const files = ['src/core/event-plan.ts', ...readdirSync('src/physics/events').map((f) => `src/physics/events/${f}`)];
    expect(files).toContain('src/physics/events/rock.ts');
    for (const file of files) {
      const code = readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, '');
      expect(code, file).not.toMatch(/Math\.(random|hypot|cbrt|sin|cos|pow)|\b(Date|window|document)\b|\*\*/);
    }
    expect(readFileSync('src/physics/events/rock.ts', 'utf8')).toContain('core/trig');
  });

  it('AC-S9-01: every contact call sits inside if (this.events)', async () => {
    const ts = await import('typescript');
    const path = 'src/physics/dynamic/simulation.ts';
    const file = ts.createSourceFile(path, readFileSync(path, 'utf8'), ts.ScriptTarget.Latest, true);
    const guarded: boolean[] = [];
    function walk(node: import('typescript').Node) {
      if (ts.isCallExpression(node) && node.expression.getText(file) === 'this.events.contact') {
        let parent = node.parent;
        while (parent && !(ts.isIfStatement(parent) && parent.expression.getText(file) === 'this.events')) parent = parent.parent;
        guarded.push(Boolean(parent));
      }
      ts.forEachChild(node, walk);
    }
    walk(file);
    expect(guarded, 'at least one call, all guarded').toContain(true);
    expect(guarded).not.toContain(false);
  }, 10000);

  it.each([['quake', plan('severe')], ['monster', visit('severe')]] as const)('AC-S9-01: in a %s run the contact call returns no pushes and there are no bodies', (_name, p) => {
    const { sim, events } = eventRun(SITE, starter(), p);
    let calls = 0;
    let pushes = 0;
    watchContact(events, (got) => {
      calls++;
      pushes += got.length;
    });
    stepFrames(sim, 400);
    expect(calls, 'the simulation asks').toBeGreaterThanOrEqual(400);
    expect(pushes).toBe(0);
    expect((events as unknown as RockEvents).bodies).toEqual([]);
  }, 20000);
});

describe('AC-S9-02: what falls, where and when', () => {
  it('AC-S9-02: the fixed times, spread, masses and contact', () => {
    expect(ROCK_SECONDS).toBe(5.5);
    expect(LANDINGS).toEqual([1.3, 2.2, 3.1]);
    expect(METEOR_LANDS).toBe(1.6);
    expect(SCATTER).toEqual([0, 0.5, -0.5]);
    expect(ROCK).toEqual({ strong: 2, severe: 45, drop: 5 });
    expect(METEOR).toEqual({ mass: 35, speed: 30 });
    expect(CONTACT).toEqual({ stiffness: 200, rebound: 0.25, grip: 0.4 });
  });

  it.each([['strong', 2], ['severe', 45]] as const)('AC-S9-02: %s is three rocks of %d kg, 5 m above the piece they are aimed at, at rest vertically', (strength, mass) => {
    expect(launch(strength, 7, 1).map((b) => b.mass)).toEqual([mass, mass, mass]);
    for (const [k, land] of LANDINGS.entries()) {
      const top = 1.5;
      const { steps, setOff, hit } = trace(strength, k, flat(top));
      const first = steps[setOff];
      expect(first.r).toBeGreaterThan(0);
      expect(first.r).toBeLessThan(0.5);
      expect(first.y - first.r - top, `rock ${k} drop`).toBeCloseTo(5, 2);
      expect(Math.abs(first.vy), 'at rest vertically').toBeLessThan(0.05);
      expect(steps[setOff].since, 'sets off a free fall before it lands').toBeCloseTo(land - FALL, 1);
      expect(Math.abs(steps[hit].since - land), `rock ${k} lands`).toBeLessThanOrEqual(0.02);
      expect(Math.abs(steps[hit].x - (7 + SCATTER[k])), `rock ${k} spot`).toBeLessThan(0.05);
      // A steady drift of 0.3 to 1.0 m sideways for each metre down.
      for (let i = setOff + 1; i < hit; i += 50) expect(steps[i].vx).toBeCloseTo(first.vx, 9);
      const slant = Math.abs(steps[hit].x - first.x) / 5;
      expect(slant).toBeGreaterThanOrEqual(0.29);
      expect(slant).toBeLessThanOrEqual(1.01);
    }
  });

  it('AC-S9-02: Extreme is one 35 kg meteor, straight at 30 m/s with no gravity, aimed at the spot, landing at 1.58 to 1.60 s', () => {
    expect(launch('extreme', 7, 1).map((b) => b.mass)).toEqual([35]);
    for (const seed of [1, 2, 3]) {
      const top = 1.5;
      const { steps, hit } = trace('extreme', 0, flat(top), seed);
      const first = steps[0];
      expect(Math.sqrt(first.vx * first.vx + first.vy * first.vy)).toBeCloseTo(30, 6);
      for (let i = 0; i < hit; i += 50) {
        expect(steps[i].vx).toBeCloseTo(first.vx, 9);
        expect(steps[i].vy).toBeCloseTo(first.vy, 9);
      }
      const slant = Math.abs(first.vx / first.vy);
      expect(slant).toBeGreaterThanOrEqual(0.3);
      expect(slant).toBeLessThanOrEqual(1);
      expect(Math.abs(first.x + (first.vx * (top - first.y)) / first.vy - 7), 'the line meets the piece at the spot').toBeLessThanOrEqual(0.5);
      expect(steps[hit].since).toBeGreaterThanOrEqual(1.575);
      expect(steps[hit].since).toBeLessThanOrEqual(1.605);
    }
  });

  it('AC-S9-02: nothing under it, it falls on and touches nothing, and stops being stepped 30 m down', () => {
    const none: Top = () => null;
    for (const k of [0, 1, 2]) {
      const { steps, hit, setOff } = trace('severe', k, none);
      expect(setOff, 'it did set off').toBeGreaterThanOrEqual(0);
      expect(hit).toBe(-1);
      const last = steps.at(-1)!;
      expect(last.y).toBeLessThan(-20);
      expect(last.y).toBeGreaterThan(-32);
      expect(steps.at(-200)!.y, 'no longer stepped').toBe(last.y);
    }
  });

  it('AC-S9-02: seeds 1 to 1,000 give slants from 0.3 to 1.0, from both sides', () => {
    const sides = new Set<number>();
    for (let seed = 1; seed <= 1000; seed++) {
      for (const strength of ['severe', 'extreme'] as const) {
        const bodies = launch(strength, 7, seed);
        stepBodies(bodies, 2.5, 0.001, () => null);
        for (const b of bodies) {
          const slant = strength === 'extreme' ? b.vx / -b.vy : (b.vx * FALL) / 5;
          // vy has one gravity step for a rock, none for the meteor; the rock's slant comes from its drift.
          expect(Math.abs(slant), `seed ${seed}`).toBeGreaterThanOrEqual(0.3 - 1e-9);
          expect(Math.abs(slant), `seed ${seed}`).toBeLessThanOrEqual(1 + 1e-9);
          sides.add(Math.sign(slant));
        }
      }
    }
    expect([...sides].sort()).toEqual([-1, 1]);
  }, 10000);

  /** Step a run's events and a fresh launch side by side over the same flat piece; they must move alike. */
  function sameBodies(events: RockEvents, startFrame: number, strength: EventStrength, aim: number, seed: number) {
    const fresh = launch(strength, aim, seed);
    expect(events.bodies).toHaveLength(fresh.length);
    for (let i = 1; i <= 360; i++) {
      const since = i / 100;
      events.contact(startFrame / 60 + since, 0.01, flat(0));
      stepBodies(fresh, since, 0.01, flat(0));
      for (const [k, b] of fresh.entries()) {
        expect(events.bodies[k].x, `body ${k} at ${since}`).toBeCloseTo(b.x, 6);
        expect(events.bodies[k].y, `body ${k} at ${since}`).toBeCloseTo(b.y, 6);
      }
    }
  }
  it('AC-S9-02: each call takes the plan seed plus the calls before it, counted with the quakes', () => {
    const events = createEvents(rocksPlan('severe', 7, 5, 100000)) as unknown as RockEvents;
    events.command(rocks('severe', 7));
    events.beginFrame(0);
    sameBodies(events, 0, 'severe', 7, 5);
    events.command({ type: 'shake', strength: 'strong' });
    events.beginFrame(600);
    events.command(rocks('strong', 4));
    events.beginFrame(1200);
    sameBodies(events, 1200, 'strong', 4, 7);
  });
  it('AC-S9-02: a plan that starts rock fall by itself uses the plan seed and aim', () => {
    const events = createEvents(rocksPlan('extreme', 8, 9)) as unknown as RockEvents;
    events.beginFrame(0);
    sameBodies(events, 0, 'extreme', 8, 9);
  });

  it.each(STRENGTHS)('AC-S9-02: %s starts on the next frame and is acting for 5.5 s, with the ground still and no thump', (strength) => {
    const events = createEvents(rocksPlan('strong', 7, 1, 100000)) as unknown as RockEvents;
    events.beginFrame(0);
    expect(events.bodies).toEqual([]);
    events.command(rocks(strength, 7));
    expect(events.bodies, 'not before the next frame').toEqual([]);
    events.beginFrame(60);
    expect(events.commands).toEqual([{ frame: 60, command: rocks(strength, 7) }]);
    for (const t of [1, 4, 6.49]) {
      expect(events.cause(t)).toEqual({ kind: 'rock', strength, acting: true });
      expect(events.moment(t).acting).toBe(true);
    }
    for (const t of [6.5, 8]) expect(events.cause(t)).toEqual({ kind: 'rock', strength, acting: false });
    for (let i = 0; i <= 120; i++) {
      const t = 1 + i / 20;
      expect(events.ground(t)).toEqual({ ax: 0, ay: 0 });
      expect(events.moment(t).offset).toEqual({ x: 0, y: 0 });
      expect(events.push(t)).toEqual([]);
    }
  });

  it('AC-S9-02: the latest call replaces the one before, whichever kind, and removes the rocks', () => {
    const events = createEvents(rocksPlan('strong')) as unknown as RockEvents;
    events.beginFrame(0);
    expect(events.bodies).toHaveLength(3);
    events.command({ type: 'shake', strength: 'severe' });
    events.beginFrame(60);
    expect(events.cause(1)).toEqual({ kind: 'quake', strength: 'severe', acting: true });
    expect(events.bodies).toEqual([]);
    events.command(rocks('extreme', 7));
    events.beginFrame(120);
    expect(events.cause(2)).toEqual({ kind: 'rock', strength: 'extreme', acting: true });
    expect(events.bodies).toHaveLength(1);
    expect(events.ground(2.25), 'the shake has gone').toEqual({ ax: 0, ay: 0 });
    events.command({ type: 'thump', strength: 'strong', aim: 7 });
    events.beginFrame(180);
    expect(events.cause(3).kind).toBe('monster');
    expect(events.bodies).toEqual([]);
    expect(events.contact(4.6, 0.001, flat(0))).toEqual([]);
    events.command(rocks('severe', 7));
    events.beginFrame(240);
    expect(events.cause(4).kind).toBe('rock');
    expect(events.push(4.6), 'the thump has gone').toEqual([]);
    expect(events.bodies).toHaveLength(3);
    events.command(rocks('severe', 4));
    events.beginFrame(270);
    expect(events.bodies, 'a new visit at once, the old bodies removed').toHaveLength(3);
  });
});
