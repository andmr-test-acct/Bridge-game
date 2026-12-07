// M14b acceptance, the win (AC-M14-15, the logic half): a win waves the flag; a pass adds confetti. effectsAt on First crossing's
// reference (a pass), on its over-budget copy (a win that is not a pass) and on made-up views. Logic only;
// docs/acceptance/M14-visual-polish.md, "M14b: vehicles and effects".
//
// Contract (tests/support/hook-m14b.ts has the full list; tests/acceptance/m14/support/effects-run.ts assembles the `run` and `view`):
//   src/render/effects.ts  effectsAt(run, frame, view). run.win = { frame, passed } (the replay's result frame, passed = within budget).
//   Fixture tests/fixtures/levels/m14b-over-budget.json: First crossing with a budget of $1,500 (stars $1,200 and $900).
// Meanings the tests fix: `flag` effect: at = the pole's top (metres), from the win frame for 0.8 s; `confetti`: 40 pieces at the start,
// the six confetti colours, `at` = the burst's origin (the cloth at the pole's top; or 24 px inside the rectangle's top-right corner when
// the pole's top is outside the free rectangle), `box` always inside the free rectangle (to 0.5 px). The pole is 1.6 m tall (AC-M14-07).
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { loadLevel } from '../../../src/core/level-schema';
import { LEVELS } from '../../../src/levels';
import { effectsAt } from '../../../src/render/effects';
import { CONFETTI_COLOURS } from '../../support/hook-m14b';
import { effectRunOf, playOut, viewFor } from './support/effects-run';
import { byId } from '../../support/level-ids';
import { REPO_ROOT } from '../../support/repo';

const first = byId(LEVELS, 'first-crossing');
const overBudget = loadLevel(JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'tests/fixtures/levels/m14b-over-budget.json'), 'utf8')));
const POLE_M = 1.6;
const of = (es: ReturnType<typeof effectsAt>, kind: string) => es.filter((e) => e.kind === kind);
const lower = (cs: string[]) => cs.map((c) => c.toLowerCase());
const inside = (r: { x: number; y: number; width: number; height: number }, b: { minX: number; minY: number; maxX: number; maxY: number }, tol = 0.5) =>
  b.minX >= r.x - tol && b.minY >= r.y - tol && b.maxX <= r.x + r.width + tol && b.maxY <= r.y + r.height + tol;

describe('AC-M14-15: a win waves the flag; a pass adds confetti', () => {
  const pass = playOut(first, first.reference);
  const over = playOut(overBudget, overBudget.reference);

  it('AC-M14-15: fixture check: First crossing’s reference wins within its budget and its over-budget copy wins over it ($1,821; probed)', () => {
    expect([pass.won, pass.passed, pass.cost]).toEqual([true, true, 1821]);
    expect([over.won, over.passed, over.cost]).toEqual([true, false, 1821]);
    expect(over.resultFrame, 'the same run: the same win frame').toBe(pass.resultFrame);
    expect(pass.lastFrame - pass.resultFrame, 'the run plays on for at least 0.8 s after the win, so the effects end before it stops').toBeGreaterThanOrEqual(48);
  });

  it('AC-M14-15: on a pass, from the win frame for 0.8 s, a flag wave and 40 confetti pieces in the six colours, all inside the free rectangle, bursting from the cloth', () => {
    const v = viewFor(first);
    const r = effectRunOf(pass, v);
    const w = pass.resultFrame;
    expect(effectsAt(r, w - 1, v).filter((e) => e.kind === 'flag' || e.kind === 'confetti'), 'nothing before the win').toEqual([]);
    const top = { x: first.goal!.x, y: first.road!.end.y + POLE_M };
    const topPx = v.camera.worldToScreen(top);
    expect(inside(v.freeRect, { minX: topPx.x, minY: topPx.y, maxX: topPx.x, maxY: topPx.y }), 'fixture check: the pole’s top is in the free rectangle').toBe(true);
    for (let f = w; f < w + 48; f += 3) {
      const es = effectsAt(r, f, v);
      const flag = of(es, 'flag');
      const conf = of(es, 'confetti');
      expect(flag.length, `frame ${f}: one flag effect`).toBe(1);
      expect(conf.length, `frame ${f}: one confetti effect`).toBe(1);
      expect([flag[0].startFrame, flag[0].duration, conf[0].startFrame, conf[0].duration], `frame ${f}`).toEqual([w, 0.8, w, 0.8]);
      expect(inside(v.freeRect, conf[0].box), `frame ${f}: the confetti stays inside the free rectangle (${JSON.stringify(conf[0].box)})`).toBe(true);
      expect(conf[0].particles, `frame ${f}: at most 40 pieces`).toBeLessThanOrEqual(40);
      if (f === w) {
        expect(conf[0].particles, 'forty pieces at the start').toBe(40);
        expect(lower(conf[0].colours).sort()).toEqual([...CONFETTI_COLOURS].sort());
        expect(Math.hypot(conf[0].at.x - top.x, conf[0].at.y - top.y), 'the burst starts at the cloth (within 1 m of the pole’s top)').toBeLessThanOrEqual(1);
        expect(Math.hypot(flag[0].at.x - top.x, flag[0].at.y - top.y), 'the flag effect is at the pole’s top').toBeLessThanOrEqual(1);
      }
    }
    expect(of(effectsAt(r, w + 47, v), 'confetti').length, 'alive at 0.78 s').toBe(1);
    expect(effectsAt(r, w + 48, v).filter((e) => e.kind === 'flag' || e.kind === 'confetti'), 'both gone 0.8 s after the win').toEqual([]);
    expect(effectsAt(r, w, v).map((e) => e.kind).filter((k) => k === 'break' || k === 'anchor-puff'), 'nothing breaks').toEqual([]);
  });

  it('AC-M14-15: an over-budget win waves the flag but has no confetti', () => {
    const v = viewFor(overBudget);
    const r = effectRunOf(over, v);
    expect(r.win).toEqual({ frame: over.resultFrame, passed: false });
    const es = effectsAt(r, over.resultFrame + 10, v);
    expect(of(es, 'flag').length, 'the flag waves').toBe(1);
    expect(of(es, 'confetti'), 'no cheer on "Not passed"').toEqual([]);
  });

  it('AC-M14-15: with reduced motion there is no flag wave and no confetti, on a pass or not', () => {
    for (const [p, level] of [[pass, first], [over, overBudget]] as const) {
      const v = viewFor(level, { reducedMotion: true });
      const r = effectRunOf(p, v);
      for (const f of [p.resultFrame, p.resultFrame + 10, p.resultFrame + 40]) {
        expect(effectsAt(r, f, v).filter((e) => e.kind === 'flag' || e.kind === 'confetti'), `${level.id} frame ${f}`).toEqual([]);
      }
    }
  });

  it('AC-M14-15: a loss has neither', () => {
    const lose = playOut(first, { schemaVersion: 1, joints: [], members: [] });
    expect(lose.won, 'fixture check: an empty design loses').toBe(false);
    const v = viewFor(first);
    const r = effectRunOf(lose, v);
    for (let f = 0; f <= lose.lastFrame; f += 10) expect(effectsAt(r, f, v).filter((e) => e.kind === 'flag' || e.kind === 'confetti'), `frame ${f}`).toEqual([]);
  });

  it('AC-M14-15: when the pole’s top is outside the free rectangle the confetti bursts from 24 px inside its top-right corner, and still stays inside', () => {
    const v0 = viewFor(first);
    const topPx = v0.camera.worldToScreen({ x: first.goal!.x, y: first.road!.end.y + POLE_M });
    const narrow = { ...v0, freeRect: { x: 0, y: 60, width: Math.max(100, topPx.x - 200), height: 700 } };
    expect(topPx.x, 'fixture check: the pole’s top is right of the narrowed rectangle').toBeGreaterThan(narrow.freeRect.width);
    const r = effectRunOf(pass, v0);
    const w = pass.resultFrame;
    const conf = of(effectsAt(r, w, narrow), 'confetti');
    expect(conf.length, 'confetti from the corner').toBe(1);
    const origin = v0.camera.worldToScreen(conf[0].at);
    expect(Math.abs(origin.x - (narrow.freeRect.x + narrow.freeRect.width - 24)), 'x: 24 px inside the right edge').toBeLessThanOrEqual(2);
    expect(Math.abs(origin.y - (narrow.freeRect.y + 24)), 'y: 24 px inside the top edge').toBeLessThanOrEqual(2);
    for (let f = w; f < w + 48; f += 4) {
      for (const c of of(effectsAt(r, f, narrow), 'confetti')) expect(inside(narrow.freeRect, c.box), `frame ${f}`).toBe(true);
    }
  });
});
