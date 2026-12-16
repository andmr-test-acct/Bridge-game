// Revised 2026-12-16 for M16 (AC-M16-05 to 07, "Frozen copies"): the rivers are the frozen level files of tests/fixtures/m16/before/ (one pier slot, P1, as before); nothing else changes. The wrong attempts are today's recipes (tests/fixtures/m16/before-wrong/).
// M14b acceptance, the rules every effect follows (AC-M14-16, the logic half): worked out from the frame shown, never physics, short,
// gentle over a member, in priority order, and gentler still with reduced motion. effectsAt on Heavy river's and other wrong attempts
// and on made-up runs. Logic only; docs/acceptance/M14-visual-polish.md, "M14b: vehicles and effects".
//
// Contract (tests/support/hook-m14b.ts has the full list; tests/acceptance/m14/support/effects-run.ts assembles the `run` and `view`):
//   src/render/effects.ts  effectsAt(run, frame, view): Effect[] in the order break, anchor-puff, splash, dust, flag, confetti, snap, then
//                          by start frame; age = (frame - startFrame) / 60.
// Meanings the tests fix: "over a member" is the effect's `box` on its start frame touching an unbroken member's segment widened by its
// drawn width (memberWidthPx, M14a); the tests use only clear cases. "Box doesn't change with age" under reduced motion is compared per
// effect (kind, source, startFrame). Where reduced motion and these rules meet M13d's play-on: the run's end is read from the frames.
import { describe, expect, it } from 'vitest';
import { LEVELS_FROZEN as LEVELS } from '../../../support/m16-frozen';
import { effectsAt } from '../../../../src/render/effects';
import { Game } from '../../../../src/game';
import { KIND_ORDER, type Effect } from '../../../support/hook-m14b';
import { effectRunOf, playOut, splashAt, synthRun, viewFor, type Played } from '../../../acceptance/m14/support/effects-run';
import { byId } from '../../../support/level-ids';
import { wrongDesign } from '../../../support/wrong-attempts';
import { wrongAttemptBefore as wrongAttempt } from '../../../support/m16-frozen';

const cache = new Map<string, Played>();
function wrong(id: string): Played {
  if (!cache.has(id)) {
    const level = byId(LEVELS, id);
    cache.set(id, playOut(level, wrongDesign(level, wrongAttempt(id))));
  }
  return cache.get(id)!;
}
const hash = (p: Played) => JSON.stringify(p.frames.map((f) => [f.index, [...f.joints], [...f.utilisation], [...f.broken], [...f.released], f.vehicles]));

describe('AC-M14-16: worked out from the frame shown', () => {
  it('AC-M14-16: Heavy river’s wrong attempt gives the same list whatever order the frames are asked in, and asking never changes the run', () => {
    const p = wrong('heavy-river');
    const v = viewFor(p.level);
    const r = effectRunOf(p, v);
    const before = JSON.stringify([hash(p), r.crossings, r.supports, r.members, r.win]);
    const frames = [160, 141, 210, 50, 160, 300, 144, 1, 210, 0, 177, 141];
    const forward = new Map<number, string>();
    for (const f of [...frames].sort((a, b) => a - b)) forward.set(f, JSON.stringify(effectsAt(r, f, v)));
    for (const f of frames) expect(JSON.stringify(effectsAt(r, f, v)), `frame ${f}`).toBe(forward.get(f));
    expect(forward.get(141), 'fixture check: there is something to compare at frame 141').not.toBe('[]');
    expect(forward.get(210), 'fixture check: and at frame 210 (splashes)').not.toBe('[]');
    expect(JSON.stringify([hash(p), r.crossings, r.supports, r.members, r.win]), 'the run is unchanged').toBe(before);
  });

  it('AC-M14-16: a run is bit for bit the same whether effectsAt is called on every frame or never, and with reduced motion on or off', () => {
    const level = byId(LEVELS, 'heavy-river');
    const design = wrongDesign(level, wrongAttempt('heavy-river'));
    const never = playOut(level, design);
    const result = (g: Game) => JSON.stringify(g.test ? g.test.sim.result() : null);
    const a = playOut(level, design);
    const v = viewFor(level);
    const r = effectRunOf(a, v);
    let called = 0;
    for (const reducedMotion of [false, true]) {
      for (let f = 0; f <= a.lastFrame; f += 1) {
        effectsAt(r, f, { ...v, reducedMotion });
        called++;
      }
    }
    expect(called, 'fixture check: effectsAt ran on every frame, twice').toBe(2 * (a.lastFrame + 1));
    expect(hash(a), 'the frames are unchanged').toBe(hash(never));
    expect(result(a.game), 'and so is the SimResult').toBe(result(never.game));
    expect(result(never.game), 'fixture check: there is a result to compare').not.toBe('null');
  }, 30_000);
});

describe('AC-M14-16: short, gentle, in order', () => {
  it('AC-M14-16: on every wrong attempt each effect lasts at most 0.8 s, has the age its frame gives, and is alive only while age is under its duration; ground effects stay at most 60% alpha', () => {
    let n = 0;
    for (const level of LEVELS) {
      const p = wrong(level.id);
      const v = viewFor(level);
      const r = effectRunOf(p, v);
      for (let f = 0; f <= p.lastFrame; f += 3) {
        for (const e of effectsAt(r, f, v)) {
          n++;
          expect(e.duration, `${level.id} frame ${f}: ${e.kind} duration`).toBeLessThanOrEqual(0.8);
          expect(e.age, `${level.id}: ${e.kind} is alive`).toBeLessThan(e.duration);
          expect(e.age).toBeGreaterThanOrEqual(0);
          expect(Math.abs(e.age - (f - e.startFrame!) / 60), `${level.id}: age is (frame - startFrame) / 60`).toBeLessThan(1e-9);
          if (e.kind === 'anchor-puff' || e.kind === 'splash' || e.kind === 'dust') {
            expect(e.alpha, `${level.id}: ${e.kind} alpha`).toBeLessThanOrEqual(0.6);
            expect([0.3, 0.6].some((d) => Math.abs(e.duration - d) < 1e-9), `${level.id}: ${e.kind} lasts 0.6 s, or 0.3 s over a member`).toBe(true);
          }
          if (e.kind === 'break') expect(e.duration).toBeCloseTo(0.6, 9);
        }
      }
    }
    expect(n, 'fixture check: many effects were looked at').toBeGreaterThan(300);
  }, 30_000);

  it('AC-M14-16: over an unbroken member a puff, splash or dust lasts 0.3 s; clear of members it lasts 0.6 s', () => {
    const nodes = { A: { x: 0, y: -5.5 }, B: { x: 10, y: -5.5 }, S: { x: 20, y: 0 } };
    const v = viewFor(byId(LEVELS, 'first-crossing'));
    const over = synthRun({
      frameCount: 80,
      nodes,
      members: [{ id: 'M1', a: 'A', b: 'B', material: 'steel' }],
      supports: [{ id: 'S', soil: true, fill: '#b08a5a', releasedAt: 10 }],
      crossings: [splashAt(10, 'JOVER', { x: 5, y: -5.5 }), splashAt(10, 'JCLEAR', { x: 15, y: -5.5 })],
    });
    const es = effectsAt(over, 10, v);
    expect(es.find((e) => e.source === 'JOVER')!.duration, 'a splash right on the member').toBeCloseTo(0.3, 9);
    expect(es.find((e) => e.source === 'JCLEAR')!.duration, 'a splash well clear of it').toBeCloseTo(0.6, 9);
    expect(es.find((e) => e.source === 'S')!.duration, 'an anchor puff 10 m from the member').toBeCloseTo(0.6, 9);
    expect(effectsAt(over, 10 + 18, v).some((e) => e.source === 'JOVER'), 'the one over the member is gone at 0.3 s').toBe(false);
    expect(effectsAt(over, 10 + 17, v).some((e) => e.source === 'JOVER'), 'and alive just before').toBe(true);
    expect(effectsAt(over, 10 + 35, v).some((e) => e.source === 'JCLEAR')).toBe(true);
    // A broken member is not "over a member": the same splash on a member that has broken keeps its 0.6 s.
    const broke = synthRun({ frameCount: 80, nodes, members: [{ id: 'M1', a: 'A', b: 'B', material: 'steel', brokenAt: 2 }], crossings: [splashAt(10, 'JOVER', { x: 5, y: -5.5 })] });
    expect(effectsAt(broke, 10, v).find((e) => e.source === 'JOVER')!.duration).toBeCloseTo(0.6, 9);
  });

  it('AC-M14-16: effects are listed in the order break, anchor-puff, splash, dust, flag, confetti, then by start frame', () => {
    const v = viewFor(byId(LEVELS, 'first-crossing'));
    const nodes = { A: { x: 0, y: 0 }, B: { x: 2, y: 0 }, C: { x: 4, y: 0 }, D: { x: 6, y: 0 }, S1: { x: 8, y: 0 }, S2: { x: 9, y: 0 } };
    const run = synthRun({
      frameCount: 60,
      nodes,
      members: [{ id: 'M2', a: 'C', b: 'D', brokenAt: 12 }, { id: 'M1', a: 'A', b: 'B', brokenAt: 10 }],
      supports: [{ id: 'S1', soil: true, fill: '#b08a5a', releasedAt: 11 }, { id: 'S2', soil: true, fill: '#b08a5a', releasedAt: 10 }],
      crossings: [splashAt(10, 'J1', { x: -10, y: -5.5 }), splashAt(11, 'J2', { x: 12, y: -5.5 }, 'line', 'dust')],
      win: { frame: 10, passed: true },
      flag: { x: 9, y: 0 },
    });
    const es = effectsAt(run, 13, v);
    expect(es.map((e) => e.kind), 'fixture check: one of each kind but snap is alive').toEqual(expect.arrayContaining(['break', 'anchor-puff', 'splash', 'dust', 'flag', 'confetti']));
    const rank = (e: Effect) => KIND_ORDER.indexOf(e.kind);
    for (let i = 1; i < es.length; i++) {
      const a = es[i - 1];
      const b = es[i];
      expect(rank(a) < rank(b) || (rank(a) === rank(b) && a.startFrame! <= b.startFrame!), `${a.kind} (${a.startFrame}) before ${b.kind} (${b.startFrame})`).toBe(true);
    }
    expect(es.filter((e) => e.kind === 'break').map((e) => e.source), 'breaks by start frame: M1 (10) then M2 (12)').toEqual(['M1', 'M2']);
    expect(es.filter((e) => e.kind === 'anchor-puff').map((e) => e.source), 'puffs by start frame: S2 (10) then S1 (11)').toEqual(['S2', 'S1']);
  });
});

describe('AC-M14-16: reduced motion', () => {
  it('AC-M14-16: Heavy river’s wrong attempt: nothing is dropped, every effect lasts at most 0.3 s, its box doesn’t change with age, and a splash is only its ripple (no droplets)', () => {
    const p = wrong('heavy-river');
    const v = viewFor(p.level, { reducedMotion: true });
    const r = effectRunOf(p, v);
    const boxes = new Map<string, Set<string>>();
    const kinds = new Set<string>();
    for (let f = 0; f <= p.lastFrame; f++) {
      for (const e of effectsAt(r, f, v)) {
        kinds.add(e.kind);
        expect(e.duration, `frame ${f}: ${e.kind}`).toBeLessThanOrEqual(0.3 + 1e-9);
        expect(['flag', 'confetti', 'snap']).not.toContain(e.kind);
        const key = `${e.kind}/${e.source}/${e.startFrame}`;
        if (!boxes.has(key)) boxes.set(key, new Set());
        boxes.get(key)!.add(JSON.stringify(e.box));
        if (e.kind === 'splash') expect(e.particles, `frame ${f}: a splash is just its ripple`).toBe(0);
      }
    }
    expect([...boxes.entries()].filter(([, set]) => set.size > 1).map(([k]) => k), 'every effect keeps one box for its whole life').toEqual([]);
    expect([...kinds], 'fixture check: breaks and splashes are still drawn').toEqual(expect.arrayContaining(['break', 'splash']));
    expect(effectsAt(r, 141, v).some((e) => e.kind === 'break' && e.source === 'M18'), 'the break at frame 141 is still there').toBe(true);
    expect(effectsAt(r, 141 + 17, v).some((e) => e.source === 'M18' && e.kind === 'break'), 'M18’s break is drawn until 0.3 s').toBe(true);
    expect(effectsAt(r, 141 + 18, v).some((e) => e.source === 'M18' && e.kind === 'break'), 'and gone at 0.3 s').toBe(false);
  });
});
