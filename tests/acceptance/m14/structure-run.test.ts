// Revised 2026-12-16 for M16 (AC-M16-05 to 07, "Frozen copies"): the rivers are the frozen level files of tests/fixtures/m16/before/ (one pier slot, P1, as before); nothing else changes. The wrong attempts are today's recipes (tests/fixtures/m16/before-wrong/).
// M14a acceptance, what Test mode, the replay and Force Analysis draw (AC-M14-04, with AC-M14-05 and 07 in those looks),
// checked as data through drawnStructure(game, camera). Contract: see structure-build.test.ts and tests/support/hook-m14.ts.
//
// Meanings the tests fix (the criteria leave them open):
//   - Test look: fill = the member's stress colour from the live run (game.test.info().members) or, in the replay, the
//     frame shown (game.replay.info().members); the neutral overlay replaces the material's detail colours.
//   - A broken member: look 'broken', fill #8d6e63, two `pieces`, each from one end joint to 22% of the way to the other
//     (screen positions of the simulation's joints on that frame).
//   - Joints and anchors are drawn where the simulation has them on the frame shown (a loose anchor moves).
//   - Last crossing's wrong attempt: A1 and A2 are released and M8 is broken on replay frame 1 (probed here; at frame 0,
//     before the first step, nothing has happened yet; AC-M14-04 says "from frame 0", see the report).
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseLevelSpec } from '../../../src/core/level';
import { Game } from '../../../src/game';
import { LEVELS_FROZEN as LEVELS } from '../../support/m16-frozen';
import { Camera } from '../../../src/render/camera';
import { drawDesign } from '../../../src/render/design-renderer';
import { deltaE2000, jointRadiusPx, MATERIAL_LOOKS, memberWidthPx } from '../../../src/render/looks';
import { drawnStructure } from '../../../src/render/structure';
import { BROKEN_COLOUR, STRESS_COLOURS } from '../../../src/render/stress-colours';
import { recordingContext, type Call } from '../../support/fake-canvas';
import type { DrawnMember, DrawnStructure } from '../../support/hook-m14';
import { byId } from '../../support/level-ids';
import { REPO_ROOT } from '../../support/repo';
import { wrongDesign } from '../../support/wrong-attempts';
import { wrongAttemptBefore as wrongAttempt } from '../../support/m16-frozen';

const INK_HEX = '#1e1b2e';
const camera = (zoom: number) => new Camera({ center: { x: 10, y: 0 }, zoom, viewport: { width: 1000, height: 600 } });
const structure = (game: Game, cam: Camera): DrawnStructure => drawnStructure(game, cam) as DrawnStructure;
const close = (a: { x: number; y: number }, b: { x: number; y: number }, tol = 1e-6) => Math.hypot(a.x - b.x, a.y - b.y) <= tol;
const member = (s: DrawnStructure, id: string): DrawnMember => {
  const m = s.members.find((q) => q.id === id);
  if (!m) throw new Error(`no drawn member ${id}`);
  return m;
};
const read = (rel: string) => fs.readFileSync(path.join(REPO_ROOT, 'tests/fixtures', rel), 'utf8');

/** The neutral overlay of the test and fa looks (AC-M14-04), as "colour alpha" strings, sorted. */
const OVERLAY: Record<string, string[]> = {
  road: ['#ffffff 0.18', '#ffffff 0.5'],
  wood: ['#000000 0.25', '#ffffff 0.18'],
  steel: ['#000000 0.25', '#ffffff 0.18'],
  cable: ['#000000 0.3'],
};
const overlayOf = (m: DrawnMember) => m.detail.map((d) => `${d.colour.toLowerCase()} ${d.alpha}`).sort();

/** A level's reference, in Test mode for `frames` frames. */
function testing(levelId: string, frames: number): Game {
  const level = byId(LEVELS, levelId);
  const game = new Game(level);
  game.editor.loadDesign(JSON.stringify(level.reference));
  game.startTest();
  for (let i = 0; i < frames; i++) game.test!.advance(1 / 60);
  expect(game.test!.sim.frameIndex, `${levelId}: the run really ran ${frames} frames`).toBe(frames);
  return game;
}

/** A wrong attempt, played out and opened in the replay. */
function replayOf(levelId: string): Game {
  const level = byId(LEVELS, levelId);
  const game = new Game(level);
  game.editor.loadDesign(JSON.stringify(wrongDesign(level, wrongAttempt(levelId))));
  game.startTest();
  for (let i = 0; i < 6000 && !game.test!.ended; i++) game.test!.advance(1 / 60);
  game.finishTest();
  game.openReplay();
  return game;
}

/** Arcs followed by a stroke, with the stroke colour in force (as in structure-build.test.ts). */
function ringArcs(calls: Call[]): { x: number; y: number; r: number; stroke: string }[] {
  const out: { x: number; y: number; r: number; stroke: string }[] = [];
  let style = '';
  let pending: { x: number; y: number; r: number }[] = [];
  for (const c of calls) {
    if (c.op === 'set:strokeStyle') style = String(c.args[0]).toLowerCase();
    else if (c.op === 'beginPath') pending = [];
    else if (c.op === 'arc') pending.push({ x: c.args[0] as number, y: c.args[1] as number, r: c.args[2] as number });
    else if (c.op === 'stroke') {
      for (const p of pending) out.push({ ...p, stroke: style });
      pending = [];
    }
  }
  return out;
}

// ---- Test mode ----

describe('AC-M14-04: Test mode — the physics colours fill the same shapes', () => {
  it('AC-M14-04: every member is look "test" with its stress colour as fill, the Build width, an ink outline, its pattern and the neutral overlay (all ten levels, 1 s into the run)', () => {
    const materialsSeen = new Set<string>();
    for (const level of LEVELS) {
      const game = testing(level.id, 60);
      const cam = camera(50);
      const s = structure(game, cam);
      const info = game.test!.info().members;
      expect(s.members.length, `${level.id}: one per member`).toBe(game.editor.design.members.length);
      for (const dm of game.editor.design.members) {
        const m = member(s, dm.id);
        materialsSeen.add(dm.material);
        const sim = info.find((q) => q.id === dm.id)!;
        expect(m.look, `${level.id} ${dm.id}`).toBe('test');
        expect(m.fill.toLowerCase(), `${level.id} ${dm.id}: the stress colour`).toBe(sim.colour.toLowerCase());
        expect(Math.abs(m.width - memberWidthPx(dm.material, 50))).toBeLessThan(0.01);
        expect(m.outline).toEqual({ colour: INK_HEX, width: 2.5 });
        expect(m.pattern).toBe(MATERIAL_LOOKS[dm.material].pattern);
        expect(overlayOf(m), `${level.id} ${dm.id} (${dm.material}): the neutral overlay`).toEqual(OVERLAY[dm.material]);
        expect(m.dash).toEqual([]);
        expect(m.underlay).toBeNull();
        expect(m.alpha).toBe(1);
        // The halo is for unbroken members in the danger band only (rule C7).
        expect(m.dangerHalo === null, `${level.id} ${dm.id} halo iff in danger`).toBe(sim.band !== 'danger' || sim.broken);
      }
    }
    expect([...materialsSeen].sort(), 'fixture check: the references use all four materials').toEqual(['cable', 'road', 'steel', 'wood']);
  });

  it('AC-M14-04: a cable’s fill is at least 3 px wide at every zoom, in Test mode too', () => {
    const game = testing('the-canyon', 5);
    for (const zoom of [5, 17.8, 50, 100, 400]) {
      const cables = structure(game, camera(zoom)).members.filter((m) => m.material === 'cable');
      expect(cables.length, `fixture check: the canyon’s reference has cables (zoom ${zoom})`).toBeGreaterThan(0);
      for (const c of cables) expect(c.width, `cable ${c.id} at ${zoom}`).toBeGreaterThanOrEqual(3);
    }
  });

  it('AC-M14-04: First crossing’s reference stays green with no halo for the whole run; Heavy river’s never shows a danger halo (probed 2026-12-01: highest 0.356 and 0.831)', () => {
    for (const id of ['first-crossing', 'heavy-river']) {
      const game = testing(id, 1);
      let frames = 0;
      let warnSeen = 0;
      while (!game.test!.ended && frames < 3000) {
        game.test!.advance(1 / 60);
        frames++;
        if (frames % 5) continue;
        const s = structure(game, camera(50));
        const info = game.test!.info().members;
        for (const m of s.members) {
          expect(m.dangerHalo, `${id} frame ${frames} ${m.id}`).toBeNull();
          if (id === 'first-crossing') expect(m.fill.toLowerCase(), `${id} ${m.id}`).toBe(STRESS_COLOURS.ok);
          else if (info.find((q) => q.id === m.id)!.band === 'warn') warnSeen++;
        }
      }
      expect(frames, `${id}: the whole run was walked`).toBeGreaterThan(100);
      if (id === 'heavy-river') expect(warnSeen, 'Heavy river does show warn, but never danger').toBeGreaterThan(0);
    }
  });

  it('AC-M14-04: joints are drawn the same in Test mode, where the simulation has them', () => {
    const game = testing('first-crossing', 60);
    const cam = camera(50);
    const s = structure(game, cam);
    expect(s.joints.length).toBe(game.editor.design.joints.length);
    for (const j of s.joints) {
      expect(j.radius).toBeCloseTo(jointRadiusPx(50), 9);
      expect(j.fill.toLowerCase()).toBe('#ffffff');
      expect(j.ring).toEqual({ colour: INK_HEX, width: 2 });
      expect(close(j.at, cam.worldToScreen(game.test!.sim.position(j.id)))).toBe(true);
    }
    const goal = s.goal!;
    expect([...goal.colours].map((c) => c.toLowerCase()).sort(), 'the flag is drawn in Test mode, chequered').toEqual(['#1e1b2e', '#222222', '#ffffff']);
    for (const c of goal.colours) expect(deltaE2000(c, '#e53935')).toBeGreaterThan(15);
    expect(close(goal.at, cam.worldToScreen({ x: game.level.goal!.x, y: game.level.road!.end.y }))).toBe(true);
  });
});

// ---- The replay: the danger halo and broken members ----

describe('AC-M14-04: the replay of Heavy river’s wrong attempt', () => {
  it('AC-M14-04: on the frame before the first break, exactly M17 and M18 (in danger) have the red halo; the other 36 have none (probed: frame 140)', () => {
    const game = replayOf('heavy-river');
    const view = game.replay!;
    const b = view.player.failureMark!.frame;
    expect([b, view.player.failureMark!.member], 'fixture check: M18 breaks on frame 141').toEqual([141, 'M18']);
    view.player.seek(b - 1);
    const cam = camera(50);
    const s = structure(game, cam);
    const info = view.info().members;
    const count = (band: string) => info.filter((m) => m.band === band && !m.broken).length;
    expect([count('danger'), count('warn'), count('ok')], 'fixture check: 2 in danger, 2 in warn, 34 ok (probed)').toEqual([2, 2, 34]);
    expect(info.filter((m) => m.band === 'danger').map((m) => m.id).sort()).toEqual(['M17', 'M18']);
    for (const dm of game.editor.design.members) {
      const m = member(s, dm.id);
      const sim = info.find((q) => q.id === dm.id)!;
      expect(m.look).toBe('test');
      expect(m.fill.toLowerCase(), dm.id).toBe(sim.colour.toLowerCase());
      if (sim.band === 'danger') {
        expect(m.dangerHalo, `${dm.id} is in danger`).toEqual({ colour: '#e53935', alpha: 0.35, width: m.width + 5 + 10 });
      } else {
        expect(m.dangerHalo, `${dm.id} is not in danger`).toBeNull();
      }
    }
    expect(s.members.filter((m) => m.dangerHalo).length).toBe(2);
    // The frame's replay ring (AC-M7-10, the first failure's end joints) is at least radius + 3.
    const rec = recordingContext();
    drawDesign(rec.ctx, cam, game);
    const rings = ringArcs(rec.calls).filter((a) => a.stroke === '#ffd54f');
    const ringed = view.highlight!.joints.map((id) => cam.worldToScreen(view.player.sim.position(id)));
    expect(ringed.length, 'fixture check: the failed member’s two joints are ringed').toBe(2);
    for (const p of ringed) {
      const at = rings.filter((a) => close(a, p, 0.01));
      expect(at.length, 'a ring round the joint').toBeGreaterThanOrEqual(1);
      for (const a of at) expect(a.r).toBeGreaterThanOrEqual(jointRadiusPx(50) + 3);
    }
  });

  it('AC-M14-04: M18, once broken, is look "broken": #8d6e63 with its outline, as two pieces of 22% from its ends, and no danger halo', () => {
    const game = replayOf('heavy-river');
    const view = game.replay!;
    view.player.seek(141);
    const cam = camera(50);
    const s = structure(game, cam);
    const dm = game.editor.design.members.find((m) => m.id === 'M18')!;
    const m = member(s, 'M18');
    expect(view.info().members.find((q) => q.id === 'M18')!.broken, 'fixture check').toBe(true);
    expect(m.look).toBe('broken');
    expect(m.fill.toLowerCase()).toBe(BROKEN_COLOUR);
    expect(m.outline).toEqual({ colour: INK_HEX, width: 2.5 });
    expect(m.dangerHalo).toBeNull();
    expect(Math.abs(m.width - memberWidthPx(dm.material, 50))).toBeLessThan(0.01);
    expect(m.pieces.length).toBe(2);
    const a = cam.worldToScreen(view.player.sim.position(dm.a));
    const bb = cam.worldToScreen(view.player.sim.position(dm.b));
    const toward = (p: { x: number; y: number }, q: { x: number; y: number }) => ({ x: p.x + (q.x - p.x) * 0.22, y: p.y + (q.y - p.y) * 0.22 });
    const want = [
      { from: a, to: toward(a, bb) },
      { from: bb, to: toward(bb, a) },
    ];
    for (const w of want) {
      expect(m.pieces.some((p) => close(p.from, w.from, 0.01) && close(p.to, w.to, 0.01)), `a piece from ${JSON.stringify(w.from)} to ${JSON.stringify(w.to)}`).toBe(true);
    }
    // Everything unbroken on that frame is still look "test" and one piece.
    for (const other of s.members.filter((q) => q.id !== 'M18' && !view.info().members.find((i) => i.id === q.id)!.broken)) {
      expect(other.look).toBe('test');
      expect(other.pieces.length).toBe(1);
    }
  });

  it('AC-M14-04: the flag is drawn in the replay at the same place as in Build', () => {
    const game = replayOf('heavy-river');
    game.replay!.player.seek(10);
    const cam = camera(50);
    const inReplay = structure(game, cam).goal!;
    const inBuild = structure(new Game(byId(LEVELS, 'heavy-river')), cam).goal!;
    expect(close(inReplay.at, inBuild.at)).toBe(true);
    expect([...inReplay.colours].sort()).toEqual([...inBuild.colours].sort());
  });
});

// ---- Loose anchors and a break on frame 1 ----

describe('AC-M14-05 and AC-M14-04: loose anchors', () => {
  it('AC-M14-05: on Soft ground’s wrong attempt A1 is loose from frame 100 (t = 1.67 s; revised 2026-12-16, M15) and A2 never; the tag and ground stay', () => {
    const game = replayOf('soft-ground');
    const view = game.replay!;
    const cam = camera(50);
    // Revised 2026-12-16 (M15): the wrong attempt is now the two-anchor wood truss on 32 kN soil; A1 pulls out on frame 100.
    expect(view.player.failureMark!.frame, 'fixture check: A1 pulls out on frame 100').toBe(100);
    view.player.seek(99);
    expect(structure(game, cam).anchors.map((a) => a.loose)).toEqual([false, false, false, false]);
    view.player.seek(100);
    const s = structure(game, cam);
    const a1 = s.anchors.find((a) => a.id === 'A1')!;
    const a2 = s.anchors.find((a) => a.id === 'A2')!;
    expect([a1.loose, a2.loose]).toEqual([true, false]);
    expect([a1.ground, a1.tag]).toEqual(['soil', '32 kN']);
    expect(close(a1.at, cam.worldToScreen(view.player.sim.position('A1')))).toBe(true);
  });

  it('AC-M14-04: Last crossing’s wrong attempt, from the first step: A1 and A2 loose, M8 broken, nothing in danger on frame 0, and no error on any early frame', () => {
    const game = replayOf('last-crossing');
    const view = game.replay!;
    const cam = camera(50);
    const levelA1 = cam.worldToScreen({ x: game.level.anchors.find((a) => a.id === 'A1')!.x, y: game.level.anchors.find((a) => a.id === 'A1')!.y });
    for (const k of [0, 1, 2, 3, 30]) {
      view.player.seek(k);
      const s = structure(game, cam);
      const info = view.info().members;
      expect(s.anchors.map((a) => [a.id, a.loose]), `frame ${k}: loose follows the simulation`).toEqual(
        game.editor.anchors().map((a) => [a.id, view.player.sim.released(a.id)]),
      );
      for (const a of s.anchors) expect(close(a.at, cam.worldToScreen(view.player.sim.position(a.id))), `frame ${k} ${a.id} where the simulation has it`).toBe(true);
      for (const m of s.members) expect(m.look === 'broken', `frame ${k} ${m.id}`).toBe(info.find((q) => q.id === m.id)!.broken);
      if (k === 0) expect(s.members.filter((m) => m.dangerHalo).length, 'nothing in danger on frame 0').toBe(0);
    }
    view.player.seek(1);
    const s1 = structure(game, cam);
    expect(s1.anchors.filter((a) => a.loose).map((a) => a.id), 'A1 and A2 are loose').toEqual(['A1', 'A2']);
    expect(member(s1, 'M8').look, 'M8 is broken on frame 1').toBe('broken');
    expect(member(s1, 'M8').pieces.length).toBe(2);
    view.player.seek(30);
    const a1 = structure(game, cam).anchors.find((a) => a.id === 'A1')!;
    expect(Math.hypot(a1.at.x - levelA1.x, a1.at.y - levelA1.y), 'the freed joint (and its plate, stakes and tag) has moved away').toBeGreaterThan(20);
  });
});

// ---- Force Analysis ----

describe('AC-M14-04: Force Analysis (look "fa")', () => {
  it('AC-M14-04: members take the analysis colours, overloaded ones are 4 px wider, and the outline and overlay are the same', () => {
    const level = byId(LEVELS, 'heavy-river');
    const game = new Game(level);
    game.editor.loadDesign(JSON.stringify(wrongDesign(level, wrongAttempt('heavy-river'))));
    game.analysis.setView('all'); // M23 revision: what was all of Force Analysis
    game.analysis.setOpen(true);
    game.analysis.setLoadCase('envelope');
    expect(game.analysis.info().stable, 'fixture check: a stable design').toBe(true);
    const s = structure(game, camera(50));
    const over = game.analysis.info().members.filter((m) => m.utilisation > 1).map((m) => m.id);
    for (const id of ['M17', 'M18', 'M16']) expect(over, 'probed: M17 153%, M18 146%, M16 109% overloaded').toContain(id);
    for (const dm of game.editor.design.members) {
      const info = game.analysis.memberInfo(dm.id)!;
      const m = member(s, dm.id);
      const base = memberWidthPx(dm.material, 50);
      expect(m.look).toBe('fa');
      expect(m.fill.toLowerCase(), dm.id).toBe(info.colour.toLowerCase());
      expect(Math.abs(m.width - (info.utilisation > 1 ? base + 4 : base)), `${dm.id} at ${info.utilisation}`).toBeLessThan(0.01);
      expect(m.outline).toEqual({ colour: INK_HEX, width: 2.5 });
      // M23 revision (AC-M23-66; the user agreed): near its limit, stripes take the place of the material's marks.
      const near = info.utilisation > 0.9;
      expect(m.pattern).toBe(near ? null : MATERIAL_LOOKS[dm.material].pattern);
      expect(overlayOf(m), dm.id).toEqual(near ? [] : OVERLAY[dm.material]);
    }
    expect(s.goal, 'the flag is drawn in Force Analysis').not.toBeNull();
  });

  it('AC-M14-04: a slack cable keeps its ink outline, with a white underlay, fill #9e9e9e and dash [7, 6]', () => {
    const game = new Game(parseLevelSpec(JSON.parse(read('levels/m4-analysis.json'))));
    game.editor.loadDesign(read('designs/m4-pratt-cables.json'));
    game.analysis.setOpen(true);
    const slack = game.analysis.info().members.filter((m) => m.state === 'slack').map((m) => m.id);
    expect(slack.sort(), 'fixture check: K1 and K2 are slack').toEqual(['K1', 'K2']);
    const s = structure(game, camera(80));
    for (const dm of game.editor.design.members) {
      const m = member(s, dm.id);
      if (slack.includes(dm.id)) {
        expect([m.look, m.fill.toLowerCase(), m.dash, m.underlay?.toLowerCase(), m.outline]).toEqual(['fa', '#9e9e9e', [7, 6], '#ffffff', { colour: INK_HEX, width: 2.5 }]);
      } else {
        expect([m.dash, m.underlay], dm.id).toEqual([[], null]);
      }
    }
  });

  it('AC-M14-04: an unstable design is drawn in the Build look, with its free joints ringed in red at least radius + 3 px', () => {
    const game = new Game(parseLevelSpec(JSON.parse(read('levels/m4-analysis.json'))));
    game.editor.loadDesign(read('designs/m4-square.json'));
    game.analysis.setOpen(true);
    const info = game.analysis.info();
    expect(info.stable, 'fixture check: the square is unstable').toBe(false);
    expect(info.freeJoints.length, 'fixture check: it has free joints').toBeGreaterThan(0);
    const cam = camera(80);
    const s = structure(game, cam);
    for (const dm of game.editor.design.members) {
      const m = member(s, dm.id);
      expect(m.look, dm.id).toBe('build');
      expect(m.fill.toLowerCase()).toBe(MATERIAL_LOOKS[dm.material].fill);
    }
    const rec = recordingContext();
    drawDesign(rec.ctx, cam, game);
    const rings = ringArcs(rec.calls).filter((a) => a.stroke === '#d32f2f');
    const pos = game.editor.positions();
    for (const id of info.freeJoints) {
      const at = rings.filter((a) => close(a, cam.worldToScreen(pos.get(id)!), 0.01));
      expect(at.length, `a red ring round free joint ${id}`).toBeGreaterThanOrEqual(1);
      for (const a of at) expect(a.r).toBeGreaterThanOrEqual(jointRadiusPx(80) + 3);
    }
  });
});
