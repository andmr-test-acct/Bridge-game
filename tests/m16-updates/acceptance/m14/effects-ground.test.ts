// Revised 2026-12-16 for M16 (AC-M16-05 to 07, "Frozen copies"): the rivers are the frozen level files of tests/fixtures/m16/before/ (one pier slot, P1, as before); nothing else changes. The wrong attempts are today's recipes (tests/fixtures/m16/before-wrong/).
// M14b acceptance, the splash and dust where wreckage reaches the floor line or the frame's bottom edge (AC-M14-14, the logic half):
// effectsAt on made-up crossings (so each rule is exercised on its own) and on every wrong attempt. Logic only;
// docs/acceptance/M14-visual-polish.md, "M14b: vehicles and effects".
//
// Contract (tests/support/hook-m14b.ts has the full list; tests/acceptance/m14/support/effects-run.ts assembles the `run` and `view`):
//   src/render/effects.ts  effectsAt(run, frame, view). `run.crossings` are M14c's (frame, what, at, edge, kind) in M14c's order.
// Meanings the tests fix: a splash or dust's `source` is the first crossing's joint ('J1') or vehicle ('vehicle 0'); `merged` holds the
// joints or vehicles merged into it (the tests accept it with or without the source repeated); its `startFrame` is the crossing's frame;
// `at` is the crossing's `at` for a line effect and lies on the free rectangle's bottom edge for a frame-edge one; the droplets are
// `particles` (8 to 12 for a splash, 5 to 8 for dust); an effect over no member lasts 0.6 s.
// Merging: fewer than 15 frames and less than 1 m from the first splash or dust still alive; the cap: 12 alive at once.
import { describe, expect, it } from 'vitest';
import { LEVELS_FROZEN as LEVELS } from '../../../support/m16-frozen';
import { effectsAt } from '../../../../src/render/effects';
import type { Effect } from '../../../support/hook-m14b';
import { effectRunOf, playOut, splashAt, synthRun, viewFor } from '../../../acceptance/m14/support/effects-run';
import { byId } from '../../../support/level-ids';
import { wrongDesign } from '../../../support/wrong-attempts';
import { wrongAttemptBefore as wrongAttempt } from '../../../support/m16-frozen';

const FOAM = '#ffd2b8';
const BED = '#c8b88a';
const level = byId(LEVELS, 'first-crossing');
const view = viewFor(level);
const ground = (es: Effect[]) => es.filter((e) => e.kind === 'splash' || e.kind === 'dust');
const lower = (cs: string[]) => cs.map((c) => c.toLowerCase());
const water: { foam: string | null; bed: string } = { foam: FOAM, bed: BED };
const dry: { foam: string | null; bed: string } = { foam: null, bed: BED };
/** A run with nothing but crossings (no members, so nothing is "over a member"). */
const run = (crossings: ReturnType<typeof splashAt>[], mood = water) => synthRun({ frameCount: 400, nodes: { J1: { x: 0, y: 0 } }, crossings, mood });
const sources = (es: Effect[]) => ground(es).map((e) => e.source).sort();

describe('AC-M14-14: one effect for each crossing', () => {
  it('AC-M14-14: a crossing at the water line is a splash (8 to 12 droplets in the foam colour, at most 60% alpha, 0.6 s) at the crossing, nothing below clipY', () => {
    const r = run([splashAt(100, 'J1', { x: 3, y: -5.5 })]);
    expect(ground(effectsAt(r, 99, view)), 'nothing before the crossing').toEqual([]);
    const es = ground(effectsAt(r, 100, view));
    expect(es.length).toBe(1);
    const e = es[0];
    expect([e.kind, e.source, e.edge, e.startFrame]).toEqual(['splash', 'J1', 'line', 100]);
    expect(e.particles).toBeGreaterThanOrEqual(8);
    expect(e.particles).toBeLessThanOrEqual(12);
    expect(lower(e.colours)).toContain(FOAM);
    expect(e.alpha).toBeLessThanOrEqual(0.6);
    expect(Math.hypot(e.at.x - 3, e.at.y + 5.5), 'at the crossing').toBeLessThanOrEqual(0.5);
    expect(e.duration, 'over no member: 0.6 s').toBeCloseTo(0.6, 9);
    for (let f = 100; f < 136; f += 5) {
      for (const q of ground(effectsAt(r, f, view))) expect(q.box.maxY, `frame ${f}: nothing drawn below the line (clipY ${view.clipY})`).toBeLessThanOrEqual(view.clipY + 0.5);
    }
    expect(ground(effectsAt(r, 135, view)).length, 'alive at 0.58 s').toBe(1);
    expect(ground(effectsAt(r, 136, view)).length, 'gone at 0.6 s').toBe(0);
  });

  it('AC-M14-14: a crossing at a dry floor is dust (5 to 8 blobs in the bed colour)', () => {
    const es = ground(effectsAt(run([splashAt(50, 'J1', { x: 3, y: -5.5 }, 'line', 'dust')], dry), 50, view));
    expect(es.length).toBe(1);
    expect([es[0].kind, es[0].edge]).toEqual(['dust', 'line']);
    expect(es[0].particles).toBeGreaterThanOrEqual(5);
    expect(es[0].particles).toBeLessThanOrEqual(8);
    expect(lower(es[0].colours)).toContain(BED);
    expect(es[0].alpha).toBeLessThanOrEqual(0.6);
  });

  it('AC-M14-14: a crossing at the frame’s bottom edge on a water level is the same kind: droplets rise from the free rectangle’s bottom edge at the crossing’s x', () => {
    const bottom = view.freeRect.y + view.freeRect.height;
    const x = 4;
    const edgeAt = { x, y: view.camera.screenToWorld({ x: 0, y: bottom }).y };
    const es = ground(effectsAt(run([splashAt(80, 'J1', edgeAt, 'frame')]), 80, view));
    expect(es.length).toBe(1);
    expect([es[0].kind, es[0].edge]).toEqual(['splash', 'frame']);
    expect(es[0].particles, 'droplets (no ripple is counted)').toBeGreaterThanOrEqual(8);
    expect(lower(es[0].colours)).toContain(FOAM);
    const s = view.camera.worldToScreen(es[0].at);
    expect(Math.abs(s.x - view.camera.worldToScreen({ x, y: 0 }).x), 'at the crossing’s x').toBeLessThanOrEqual(2);
    expect(Math.abs(s.y - bottom), 'on the bottom edge').toBeLessThanOrEqual(2);
    expect(es[0].box.maxY, 'inside the free rectangle').toBeLessThanOrEqual(bottom + 0.5);
    const dust = ground(effectsAt(run([splashAt(80, 'J1', edgeAt, 'frame', 'dust')], dry), 80, view));
    expect([dust[0].kind, dust[0].edge]).toEqual(['dust', 'frame']);
  });
});

describe('AC-M14-14: merging and the cap', () => {
  it('AC-M14-14: a crossing fewer than 15 frames and less than 1 m from a live splash joins it; at 15 frames or 1 m it starts its own', () => {
    const r = run([
      splashAt(100, 'J1', { x: 3, y: -5.5 }),
      splashAt(110, 'J2', { x: 3.5, y: -5.5 }), // 10 frames, 0.5 m: merged
      splashAt(114, 'J3', { x: 3.9, y: -5.5 }), // 14 frames, 0.9 m from the first: merged
      splashAt(115, 'J4', { x: 3.1, y: -5.5 }), // 15 frames: its own
      splashAt(105, 'J5', { x: 5, y: -5.5 }), // 2 m away: its own
      splashAt(106, 'J6', { x: 1.9, y: -5.5 }), // 1.1 m from the first: its own
    ].sort((a, b) => a.frame - b.frame));
    const es = ground(effectsAt(r, 120, view));
    const first = es.find((e) => e.source === 'J1')!;
    expect(first, 'the first splash is alive at 0.33 s').toBeDefined();
    expect(first.merged.filter((m) => m !== 'J1').sort(), 'J2 and J3 are merged into it').toEqual(['J2', 'J3']);
    expect(sources(es), 'the others each start one (merged crossings have none of their own)').toEqual(['J1', 'J4', 'J5', 'J6']);
    expect(es.find((e) => e.source === 'J4')!.merged.filter((m) => m !== 'J4'), 'a lone splash merges nothing').toEqual([]);
  });

  it('AC-M14-14: a vehicle crossing merges like a joint and is named "vehicle N"', () => {
    const r = run([splashAt(100, 'J1', { x: 3, y: -5.5 }), { frame: 104, what: { vehicle: 0 }, at: { x: 3.4, y: -5.5 }, edge: 'line', kind: 'splash' }]);
    const es = ground(effectsAt(r, 110, view));
    expect(es.length).toBe(1);
    expect(es[0].merged).toContain('vehicle 0');
  });

  it('AC-M14-14: at most 12 splashes and dust are alive at once: the 13th is skipped, later ones start once room is made, and the same input gives the same list', () => {
    const wide = Array.from({ length: 13 }, (_, i) => splashAt(100, `K${i + 1}`, { x: -8 + i * 2, y: -5.5 }));
    const later = [splashAt(105, 'LATE', { x: 20, y: -5.5 })];
    const r = run([...wide, ...later]);
    const es = ground(effectsAt(r, 105, view));
    expect(es.length, '12 alive; the 13th crossing and the later one are skipped').toBe(12);
    expect(sources(es), 'the first 12 in M14c’s order are drawn').toEqual(wide.slice(0, 12).map((c) => (c.what as { joint: string }).joint).sort());
    expect(JSON.stringify(effectsAt(r, 105, view)), 'deterministic').toBe(JSON.stringify(effectsAt(r, 105, view)));
    const after = run([...wide, splashAt(140, 'AFTER', { x: 20, y: -5.5 })]);
    expect(sources(ground(effectsAt(after, 140, view))), 'after 0.6 s there is room again').toEqual(['AFTER']);
  });
});

describe('AC-M14-14: on the bundled levels', () => {
  const cache = new Map<string, ReturnType<typeof playOut>>();
  const wrong = (id: string) => {
    if (!cache.has(id)) {
      const l = byId(LEVELS, id);
      cache.set(id, playOut(l, wrongDesign(l, wrongAttempt(id))));
    }
    return cache.get(id)!;
  };

  it('AC-M14-14: on every wrong attempt, whatever is alive: at most 12 splashes and dust, none drawn below clipY, each at most 60% alpha, of the mood’s kind', () => {
    let seen = 0;
    for (const l of LEVELS) {
      const p = wrong(l.id);
      const v = viewFor(l);
      const r = effectRunOf(p, v);
      expect(r.crossings.length, `${l.id}: fixture check: wreckage reaches the floor`).toBeGreaterThan(0);
      for (let f = p.resultFrame; f <= p.lastFrame; f += 2) {
        const es = ground(effectsAt(r, f, v));
        expect(es.length, `${l.id} frame ${f}: at most 12 alive`).toBeLessThanOrEqual(12);
        for (const e of es) {
          seen++;
          expect(e.box.maxY, `${l.id} frame ${f}: nothing below clipY`).toBeLessThanOrEqual(v.clipY + 0.5);
          expect(e.alpha, `${l.id} frame ${f}: alpha`).toBeLessThanOrEqual(0.6);
          expect(e.kind, `${l.id}: the crossing's kind`).toBe(r.crossings[0].kind);
        }
      }
      for (const c of r.crossings) expect(c.frame, `${l.id}: wreckage reaches the floor after the result`).toBeGreaterThan(p.resultFrame);
    }
    expect(seen, 'fixture check: splashes or dust are drawn on the wrong attempts').toBeGreaterThan(20);
  }, 30_000);

  it('AC-M14-14: Heavy river’s wrong attempt reaches the water line with a splash in the foam colour, and the references drop nothing', () => {
    const p = wrong('heavy-river');
    const v = viewFor(p.level);
    const r = effectRunOf(p, v);
    expect(r.crossings.length, 'fixture check: wreckage reaches the line').toBeGreaterThan(3);
    const last = r.crossings[r.crossings.length - 1].frame;
    const es = ground(effectsAt(r, Math.min(p.lastFrame, last + 1), v));
    const splash = es.find((e) => e.kind === 'splash' && e.edge === 'line');
    expect(splash, 'a splash on the line').toBeDefined();
    expect(lower(splash!.colours)).toContain(r.mood.foam!.toLowerCase());
    const ref = playOut(p.level, p.level.reference);
    const rr = effectRunOf(ref, v);
    expect(rr.crossings, 'fixture check: nothing falls on the reference').toEqual([]);
    expect(ground(effectsAt(rr, ref.lastFrame, v))).toEqual([]);
  });
});
