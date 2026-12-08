// M13 acceptance: the rings round an unstable design's free joints stand out (AC-M13-25, "The rings stand out").
// Integration test on a recording canvas. Contract: drawDesign(ctx, camera, game) with Force Analysis open on an
// unstable design draws, round each getAnalysis().freeJoints joint, a red ring (stroke) at least 4 px wide with radius at
// least 14 px, over a white halo (same centre and radius, drawn first) at least 4 px wider than the ring (2 px each
// side). "Red" is any strongly red colour: M14a changes it to #e53935 (AC-M14-05's "radius + 3" minimum still holds).
// Fixture: tests/fixtures/m13/first-crossing-unstable.json (J2 is the only free joint).
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { Game } from '../../../src/game';
import { LEVELS } from '../../../src/levels';
import { Camera } from '../../../src/render/camera';
import { drawDesign } from '../../../src/render/design-renderer';
import { recordingContext, type Call } from '../../support/fake-canvas';
import { byId, FIRST_CROSSING } from '../../support/level-ids';
import { REPO_ROOT } from '../../support/repo';

interface Ring {
  x: number;
  y: number;
  r: number;
  stroke: string;
  width: number;
  order: number;
}

/** Every arc that was stroked, with the stroke colour and line width in force, in drawing order. */
function strokedArcs(calls: Call[]): Ring[] {
  const out: Ring[] = [];
  let stroke = '';
  let width = 1;
  let pending: { x: number; y: number; r: number }[] = [];
  for (const c of calls) {
    if (c.op === 'set:strokeStyle') stroke = String(c.args[0]).toLowerCase();
    else if (c.op === 'set:lineWidth') width = Number(c.args[0]);
    else if (c.op === 'beginPath') pending = [];
    else if (c.op === 'arc') pending.push({ x: c.args[0] as number, y: c.args[1] as number, r: c.args[2] as number });
    else if (c.op === 'stroke') {
      for (const p of pending) out.push({ ...p, stroke, width, order: out.length });
      pending = [];
    }
  }
  return out;
}

const rgb = (css: string): [number, number, number] | null => {
  const hex = /^#([0-9a-f]{6})$/.exec(css);
  if (hex) return [0, 2, 4].map((i) => parseInt(hex[1].slice(i, i + 2), 16)) as [number, number, number];
  const short = /^#([0-9a-f]{3})$/.exec(css);
  if (short) return [0, 1, 2].map((i) => parseInt(short[1][i] + short[1][i], 16)) as [number, number, number];
  const fn = /^rgba?\((\d+)\s*,\s*(\d+)\s*,\s*(\d+)/.exec(css);
  return fn ? [Number(fn[1]), Number(fn[2]), Number(fn[3])] : null;
};
const isRed = (css: string) => {
  const c = rgb(css);
  return !!c && c[0] >= 170 && c[0] - c[1] >= 80 && c[0] - c[2] >= 80;
};
const isWhite = (css: string) => css === 'white' || (rgb(css)?.every((v) => v >= 245) ?? false);

describe('AC-M13-25: the free joints are ringed so they show against the road and the ground', () => {
  const level = byId(LEVELS, FIRST_CROSSING);
  const game = new Game(level);
  game.editor.loadDesign(fs.readFileSync(path.join(REPO_ROOT, 'tests/fixtures/m13/first-crossing-unstable.json'), 'utf8'));
  game.analysis.setOpen(true);
  const info = game.analysis.info();
  const cam = new Camera({ center: { x: 4, y: 0 }, zoom: 80, viewport: { width: 1000, height: 600 } });
  const rec = recordingContext();
  drawDesign(rec.ctx, cam, game);
  const arcs = strokedArcs(rec.calls);

  it('fixture check: the design is unstable with J2 its only free joint, and the arcs were recorded', () => {
    expect(info.stable).toBe(false);
    expect(info.freeJoints).toEqual(['J2']);
    expect(arcs.length, 'the drawing stroked some arcs (joints, anchors)').toBeGreaterThan(0);
  });

  it('AC-M13-25: each free joint has a red ring at least 4 px wide, radius at least 14 px, over a white halo at least 4 px wider', () => {
    const at = cam.worldToScreen(game.editor.positions().get('J2')!);
    const here = arcs.filter((a) => Math.hypot(a.x - at.x, a.y - at.y) <= 0.01);
    const rings = here.filter((a) => isRed(a.stroke) && a.width >= 4 && a.r >= 14);
    expect(rings.length, `a red ring (>= 4 px wide, radius >= 14) round J2; arcs there: ${JSON.stringify(here)}`).toBeGreaterThanOrEqual(1);
    const ring = rings[0];
    const halos = here.filter((a) => isWhite(a.stroke) && a.order < ring.order && Math.abs(a.r - ring.r) <= 1 && a.width >= ring.width + 4);
    expect(halos.length, `a white halo at least 4 px wider than the ring (${ring.width}), drawn first; arcs there: ${JSON.stringify(here)}`).toBeGreaterThanOrEqual(1);
  });
});
