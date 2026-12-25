// Revised 2026-12-08 for AC-M13-25: the unstable warning's text is the new wording (the warning is also shown first and hides the slider, legend, scale, explainer and toggles; tests/acceptance/m13/unstable-warning.spec.ts checks that).
// Integration: Game (editor + builder) + AnalysisView + arrow geometry.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseLevelSpec } from '../../src/core/level';
import { Game } from '../../src/game';
import { analysisArrows } from '../../src/render/analysis-arrows';
import { Camera } from '../../src/render/camera';
import { REPO_ROOT } from '../support/repo';

const read = (rel: string) => fs.readFileSync(path.join(REPO_ROOT, 'tests/fixtures', rel), 'utf8');
const LEVEL = parseLevelSpec(JSON.parse(read('levels/m4-analysis.json')));

function setup(design = 'm4-king-post') {
  const game = new Game(LEVEL);
  game.analysis.setView('all'); // M23 revision: what was all of Force Analysis
  game.editor.loadDesign(read(`designs/${design}.json`));
  const camera = new Camera({ center: { x: 2, y: 1 }, zoom: 80, viewport: { width: 1000, height: 700 } });
  return { game, camera, view: game.analysis };
}

describe('AnalysisView', () => {
  it('is closed by default and reports nothing', () => {
    const { view } = setup();
    expect(view.info()).toMatchObject({ open: false, stable: null, members: [], reactions: [], fbd: null, message: null });
  });

  it('opening computes members with colours, and revision increments', () => {
    const { view } = setup();
    const r0 = view.info().revision;
    view.toggle();
    const info = view.info();
    expect(info.open).toBe(true);
    expect(info.stable).toBe(true);
    expect(info.members).toHaveLength(5);
    expect(info.members[0].colour).toMatch(/^#[0-9a-f]{6}$/);
    expect(info.revision).toBeGreaterThan(r0);
  });

  it('re-analyses after an edit, and only then', () => {
    const { game, view } = setup();
    view.toggle();
    const r1 = view.info().revision;
    game.builder.setTool('select'); // UI-only change
    expect(view.info().revision).toBe(r1);
    game.editor.deleteMember('M5');
    expect(view.info().revision).toBe(r1 + 1);
    expect(view.info().stable).toBe(false);
    expect(view.info().message).toBe("This bridge isn't stable, so no vehicle or forces are shown. The ringed joints can move freely: join each one to another joint with a new member; triangles are strongest.");
    expect(view.info().freeJoints).toEqual(['J1']);
  });

  it('load case and vehicle position changes re-analyse', () => {
    const { view } = setup();
    view.toggle();
    view.setLoadCase('vehicle');
    view.setPosition(0.3);
    expect(view.info()).toMatchObject({ loadCase: 'vehicle', vehiclePosition: 0.3 });
    const m5 = view.info().members.find((m) => m.id === 'M5')!.force;
    view.setPosition(0.5);
    expect(view.info().members.find((m) => m.id === 'M5')!.force).not.toBeCloseTo(m5, 6);
    view.setPosition(7);
    expect(view.info().vehiclePosition).toBe(1);
  });

  it('free body diagram follows the selected joint and balances', () => {
    const { game, view } = setup();
    view.toggle();
    game.builder.setTool('select');
    game.builder.pointerDown({ world: { x: 2, y: 0 }, pxToWorld: 0.0125 });
    const fbd = view.info().fbd!;
    expect(fbd.joint).toBe('J1');
    expect(fbd.arrows.map((a) => `${a.kind}:${a.id}`).sort()).toEqual(['load:J1', 'member:M1', 'member:M2', 'member:M5']);
    expect(Math.abs(fbd.sumFx)).toBeLessThan(1e-9);
    expect(Math.abs(fbd.sumFy)).toBeLessThan(1e-9);
  });

  it('survives loading a new level and keeps its settings', () => {
    const { game, view } = setup();
    view.toggle();
    view.setLoadCase('envelope');
    game.loadLevel(LEVEL);
    expect(view.info()).toMatchObject({ open: true, loadCase: 'envelope', stable: true, members: [] });
  });
});

describe('analysisArrows', () => {
  it('draws reaction arrows only while open and stable', () => {
    const { view, game, camera } = setup();
    expect(analysisArrows(game, camera)).toEqual([]);
    view.toggle();
    const arrows = analysisArrows(game, camera);
    expect(arrows.filter((a) => a.kind === 'reaction').map((a) => a.id).sort()).toEqual(['A1', 'A2']);
  });

  it('draws FBD arrows at one scale, pointing along their forces, and replaces the selected anchor’s reaction arrow', () => {
    const { view, game, camera } = setup();
    view.toggle();
    game.builder.setTool('select');
    game.builder.pointerDown({ world: { x: 0, y: 0 }, pxToWorld: 0.0125 }); // anchor A1
    const fbd = view.info().fbd!;
    const arrows = analysisArrows(game, camera);
    expect(arrows.filter((a) => a.kind === 'reaction' && a.id === 'A1')).toHaveLength(1);
    const scales = fbd.arrows
      .filter((a) => Math.hypot(a.fx, a.fy) > 0.05)
      .map((a) => {
        const d = arrows.find((x) => x.kind === a.kind && x.id === a.id)!;
        const dx = d.to.x - d.from.x;
        const dy = d.to.y - d.from.y;
        const mag = Math.hypot(a.fx, a.fy);
        expect(dx / Math.hypot(dx, dy)).toBeCloseTo(a.fx / mag, 6);
        expect(dy / Math.hypot(dx, dy)).toBeCloseTo(-a.fy / mag, 6);
        return Math.hypot(dx, dy) / mag;
      });
    for (const s of scales) expect(s).toBeCloseTo(scales[0], 6);
  });

  it('gives tiny non-zero arrows a minimum visible length', () => {
    const { view, game, camera } = setup();
    view.toggle();
    game.builder.setTool('select');
    game.builder.pointerDown({ world: { x: 0, y: 0 }, pxToWorld: 0.0125 });
    for (const a of analysisArrows(game, camera)) expect(Math.hypot(a.to.x - a.from.x, a.to.y - a.from.y)).toBeGreaterThanOrEqual(6 - 1e-9);
  });
});

describe('labels and linked highlighting (AC-M4-23, AC-M4-24)', () => {
  async function atJ2() {
    const { analysisLabels } = await import('../../src/render/analysis-labels');
    const s = setup();
    s.view.toggle();
    s.game.builder.setTool('select');
    s.game.builder.pointerDown({ world: { x: 2, y: 2 }, pxToWorld: 0.0125 }); // J2
    s.game.builder.pointerUp(); // a complete click
    return { ...s, analysisLabels };
  }

  it('labels the selected joint, its members and their other ends', async () => {
    const { game, camera, analysisLabels } = await atJ2();
    const labels = analysisLabels(game, camera);
    expect(labels.filter((l) => l.kind === 'member').map((l) => l.id).sort()).toEqual(['M3', 'M4', 'M5']);
    expect(labels.filter((l) => l.kind === 'joint').map((l) => l.id).sort()).toEqual(['A1', 'A2', 'J1', 'J2']);
    const m5 = labels.find((l) => l.id === 'M5')!.at;
    const mid = camera.worldToScreen({ x: 2, y: 1 });
    expect(Math.hypot(m5.x - mid.x, m5.y - mid.y)).toBeLessThanOrEqual(24);
  });

  it('has no labels without a selected joint, or with the view closed', async () => {
    const { game, camera, view, analysisLabels } = await atJ2();
    view.toggle();
    expect(analysisLabels(game, camera)).toEqual([]);
    view.toggle();
    game.builder.cancel();
    expect(analysisLabels(game, camera)).toEqual([]);
  });

  it('a row highlight wins; otherwise a hovered member in the diagram is highlighted', async () => {
    const { game, camera, view } = await atJ2();
    expect(view.info().highlight).toBeNull();
    view.setHighlight({ kind: 'member', id: 'M5' });
    expect(view.info().highlight).toEqual({ kind: 'member', id: 'M5' });
    expect(analysisArrows(game, camera).filter((a) => a.highlighted).map((a) => a.id)).toEqual(['M5']);
    view.setHighlight(null);
    game.builder.pointerMove({ world: { x: 1, y: 1 }, pxToWorld: 0.0125 }); // on M3
    expect(view.info().highlight).toEqual({ kind: 'member', id: 'M3' });
    game.builder.pointerMove({ world: { x: 1, y: 0.05 }, pxToWorld: 0.0125 }); // on the deck M1, not in J2's diagram
    expect(view.info().highlight).toBeNull();
  });
});

describe('free body diagram load parts (AC-M5-26) and opening on Worst case (AC-M5-27)', () => {
  it('opens on the worst case; parts are self-weight plus the wheels on the joint, adding up to the applied load', async () => {
    const fs = await import('node:fs');
    const path = await import('node:path');
    const { Game } = await import('../../src/game');
    const { parseLevelSpec } = await import('../../src/core/level');
    const { REPO_ROOT } = await import('../support/repo');
    const read = (rel: string) => fs.readFileSync(path.join(REPO_ROOT, 'tests/fixtures', rel), 'utf8');
    const game = new Game(parseLevelSpec(JSON.parse(read('levels/m4-analysis.json'))));
    game.editor.loadDesign(read('designs/m4-king-post.json'));
    game.analysis.setOpen(true);
    expect(game.analysis.loadCase).toBe('envelope');

    game.analysis.setLoadCase('vehicle');
    game.analysis.setPosition(0.3); // car front axle at 0.3 × (4 + 2.5) = 1.95 m: on M1, mostly at J1
    for (const joint of ['J1', 'A1', 'J2']) {
      const fbd = game.analysis.freeBody(joint)!;
      const load = fbd.arrows.find((a) => a.kind === 'load');
      const total = fbd.loadParts.reduce((s, p) => s + p.fy, 0);
      expect(total, joint).toBeCloseTo(load?.fy ?? 0, 9);
    }
    const j1 = game.analysis.freeBody('J1')!;
    expect(j1.loadParts.map((p) => p.label)).toEqual(['Self-weight', 'Car, front axle']);
    expect(j1.loadTitle).toBe('Applied load (self-weight + Car)');
    expect(game.analysis.freeBody('J2')!.loadTitle).toBe('Applied load (self-weight)');

    game.analysis.setLoadCase('self-weight');
    expect(game.analysis.freeBody('J1')!.loadParts.map((p) => p.kind)).toEqual(['self-weight']);
  });
});
