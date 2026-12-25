// From your test or Estimate: Force Analysis shows what the test recorded, never a worked-out version of it, until the bridge changes (AC-M23-65, 67).
// Logic only. Contract: support/forces.ts, slice B. Whether a piece was pulled isn't kept today: how to keep it is the build's choice. Here the
// truth comes from running the same test again, frame by frame.
// "AC-M23-67, revised" and the like: the five gaps found while writing these tests, which the user agreed on 2026-12-25.
import { describe, expect, it } from 'vitest';
import type { LevelSpec } from '../../../src/core/level';
import { choiceVehicles, vehicleWord } from '../../../src/core/vehicles';
import { createSimulation } from '../../../src/physics/dynamic/simulation';
import { analyseDesign } from '../../../src/physics/static/analyse';
import { analysisColour } from '../../../src/render/analysis-colours';
import { STRESS_COLOURS, stressBand } from '../../../src/render/stress-colours';
import { drawnVehicles } from '../../../src/render/vehicle-looks';
import type { DesignJson } from '../m17/support/engineer';
import { triangles } from './support/fix';
import { at, camera, drawn, fill, HOW, leave, levelOf, openFromTest, pick, pieceOf, said, STEEL, W, wood, wrong, type ForcesGame } from './support/forces';
import { run } from './support/game';

const forces = (g: ForcesGame) => g.analysis.forces()!;
const close = (a: number, b: number) => Math.abs(a - b) < 1e-9;
interface Case {
  name: string;
  id: string;
  design: DesignJson;
  /** On a custom copy of the level, with these vehicles. */
  convoy?: true;
}
const CABLES = 'cable-stays';
const CASES: Case[] = [
  { name: 'wood, squeezed', id: STEEL, design: wood },
  { name: 'level 3’s wrong attempt', id: STEEL, design: wrong(STEEL) },
  { name: 'steel road, pulled', id: 'river-crossing', design: triangles(levelOf('river-crossing'), 1.5, 'steel') },
  { name: 'level 5’s wrong attempt', id: 'river-crossing', design: wrong('river-crossing') },
  { name: 'a heavy truck', id: 'heavy-river', design: wrong('heavy-river') },
  { name: 'a train', id: 'railway-truss', design: wrong('railway-truss') },
  { name: 'a support', id: 'soft-ground', design: triangles(levelOf('soft-ground'), 1, 'wood') },
  { name: 'a support, with pieces near their limit', id: 'marsh', design: triangles(levelOf('marsh'), 1.5, 'wood') },
  { name: 'two trucks and cables', id: CABLES, design: levelOf(CABLES).reference as unknown as DesignJson, convoy: true },
];
const vehiclesOf = (c: Case) => (c.convoy ? choiceVehicles('truck-convoy') : levelOf(c.id).vehicles!);
/** Open the case's level, fail it, note what Where shows, then Open Force Analysis. */
function play(c: Case) {
  const { game } = at(c.id);
  const level = c.convoy ? ({ ...levelOf(c.id), id: 'm23-convoy', vehicles: vehiclesOf(c) } as LevelSpec) : levelOf(c.id);
  if (c.convoy) game.openCustom(level);
  const result = run(game, c.design);
  game.resultScene!.work();
  game.showFix('where');
  const frame = game.resultScene!.player!.frame;
  const where = { members: drawn(game), vehicles: drawnVehicles(game, camera(), 'test').filter((v) => v.look === 'test') };
  game.fixMore();
  // The same test again, to that frame.
  const sim = createSimulation(level, c.design as never);
  for (let i = 0; i < frame; i++) sim.step();
  return { game, level, result, frame, where, truth: (id: string) => sim.member(id) };
}
const played = new Map(CASES.map((c) => [c.name, () => play(c)]));

describe('AC-M23-67: From your test', () => {
  for (const c of CASES)
    it(`AC-M23-67: ${c.name}: every piece as it was on Where, pulled or squeezed as the test had it, and every vehicle where it was`, () => {
      const { game, level, result, frame, where, truth } = played.get(c.name)!();
      const f = result.failure!;
      expect(frame, 'fixture check: some way into the test').toBeGreaterThan(10);
      expect(game.analysis.open, 'fixture check').toBe(true);
      expect(forces(game)).toMatchObject({ view: 'hard', source: 'test', moving: false, picked: { kind: f.memberId ? 'member' : 'anchor', id: f.memberId ?? f.anchorId } });

      const estimate = analyseDesign(level, c.design as never, { loadCase: 'envelope' }).members;
      let [colours, ways] = [0, 0];
      for (const w of where.members) {
        const { utilisation, state } = truth(w.id!);
        const [hard, name] = [pieceOf(game, w.id!), `${c.name}, ${w.id}`];
        expect(state, `${name}: fixture check, none loose`).not.toBe('slack');
        expect(w.fill, `${name}: fixture check, the same moment`).toBe(STRESS_COLOURS[stressBand(utilisation)]);
        expect([hard.fill, hard.nearLimit], name).toEqual([w.fill, w.nearLimit]);
        colours += +(stressBand(estimate[w.id!].utilisation) !== stressBand(utilisation));
        ways += +(estimate[w.id!].state !== state);
      }
      const now = drawnVehicles(game, camera(), 'fa');
      expect(now.map((v) => v.type), 'every vehicle').toEqual(where.vehicles.map((v) => v.type));
      expect(now, 'fixture check').toHaveLength(vehiclesOf(c).length);
      now.forEach((v, i) => v.box.forEach((p, k) => expect(close(p.x, where.vehicles[i].box[k].x) && close(p.y, where.vehicles[i].box[k].y), `${c.name}: vehicle ${i}`).toBe(true)));

      game.analysis.setView('pull');
      for (const w of where.members) {
        const { utilisation, state } = truth(w.id!);
        expect([pieceOf(game, w.id!).fill, pieceOf(game, w.id!).nearLimit], `${c.name}, ${w.id}`).toEqual([analysisColour(state, utilisation), w.nearLimit]);
      }
      expect(forces(game)).toMatchObject({ source: 'test', picked: { id: f.memberId ?? f.anchorId } });
      if (c.id !== 'soft-ground' && !c.convoy) expect(colours, 'fixture check: the estimate has other colours').toBeGreaterThan(1);
      if (c.id === 'heavy-river') expect(ways, 'fixture check: and other ways').toBeGreaterThan(3);
    });

  it('AC-M23-67: the test’s own numbers, to the last digit, not the same moment worked out, nor the frame after the break', () => {
    let [bands, shares, after] = [0, 0, 0];
    for (const c of CASES.slice(0, 6)) {
      const { game, result, frame, truth } = played.get(c.name)!();
      const next = createSimulation(levelOf(c.id), c.design as never);
      for (let i = 0; i <= frame; i++) next.step();
      // All the forces is at the same moment, worked out: its slider is where the vehicle was.
      game.analysis.setView('all');
      const { vehiclePosition: s, loadCase } = game.analysis;
      expect(loadCase, 'fixture check').toBe('vehicle');
      const worked = analyseDesign(levelOf(c.id), c.design as never, { loadCase, s }).members;
      game.analysis.setView('hard');
      for (const m of c.design.members) {
        const u = truth(m.id).utilisation;
        bands += +(stressBand(worked[m.id].utilisation) !== stressBand(u));
        shares += +(Math.abs(worked[m.id].utilisation - u) > 0.01);
        after += +(stressBand(next.member(m.id).utilisation) !== stressBand(u));
        if (m.id === result.failure!.memberId) continue;
        pick(game, m.id);
        leave(game);
        expect(forces(game).share, `${c.name}, ${m.id}`).toBeCloseTo(u, 9);
      }
    }
    expect([bands > 0, shares > 3, after > 5], `fixture check: worked out, ${bands} with another colour and ${shares} more than 1% apart; a frame later, ${after} with another colour`).toEqual([true, true, true]);
  });
});

describe('AC-M23-65: the words, from your test', () => {
  it('AC-M23-65: the piece that broke, then every other piece: what it was doing "when the first piece broke"', () => {
    const seen = new Set<string>();
    for (const c of CASES.filter((x) => !x.name.startsWith('a support'))) {
      const { game, result, truth } = played.get(c.name)!();
      const broke = result.failure!.memberId!;
      const vehicle = vehicleWord(vehiclesOf(c)[0]);
      const [title, text] = W.hard.broke;
      const how = result.failure!.mode === 'tension' ? HOW.tension : HOW.compression;
      expect(said(game), c.name).toEqual([title, fill(text, { how, vehicle })]);
      seen.add(how);
      for (const m of c.design.members.filter((x) => x.id !== broke)) {
        const { utilisation, state } = truth(m.id);
        pick(game, m.id);
        leave(game);
        expect(said(game), `${c.name}, ${m.id}`).toEqual([fill(W.hard.piece, { n: Math.round(100 * utilisation) }), fill(W.hard.test, { how: HOW[state as 'tension'] })]);
      }
      pick(game, broke);
      leave(game);
      expect(said(game)[0], `${c.name}: back to it`).toBe(title);
      game.analysis.setView('pull');
      expect(said(game), c.name).toEqual(W.pull[how === 'pulled' ? 'tension' : 'compression']);
    }
    expect([...seen].sort(), 'fixture check').toEqual(['pulled', 'squeezed']);
  });

  it('AC-M23-65: the support that gave way, and every piece: what it was doing "when the support gave way"', () => {
    for (const c of CASES.filter((x) => x.name.startsWith('a support'))) {
      const { game, truth } = played.get(c.name)!();
      const words = [W.hard.support[0], fill(W.hard.support[1], { vehicle: 'truck' })];
      expect(said(game), c.name).toEqual(words);
      expect(forces(game).picked!.kind).toBe('anchor');
      game.analysis.setView('pull');
      expect(forces(game), 'the same in the other view').toMatchObject({ source: 'test', picked: { kind: 'anchor' }, share: null });
      game.analysis.setView('hard');
      expect(said(game), c.name).toEqual(words);
      for (const m of c.design.members) {
        const { utilisation, state } = truth(m.id);
        pick(game, m.id);
        leave(game);
        expect(said(game), `${c.name}, ${m.id}`).toEqual([fill(W.hard.piece, { n: Math.round(100 * utilisation) }), fill(W.hard.testSupport, { how: HOW[state as 'tension'] })]);
      }
    }
  });

  it('AC-M23-65: two trucks: on an estimate "the trucks drive across"; from the test, the leading one', () => {
    const c = CASES.find((x) => x.convoy)!;
    const { game, level } = played.get(c.name)!();
    expect(said(game)[1]).toMatch(/ The truck is where it was at that moment\.$/);
    game.analysis.toggle();
    game.analysis.toggle();
    const { members } = analyseDesign(level, c.design as never, { loadCase: 'envelope' });
    const seen = [0, 0];
    for (const m of c.design.members) {
      pick(game, m.id);
      leave(game);
      const { utilisation: u, state } = members[m.id];
      seen[+(u > 1)]++;
      expect(said(game)[1], m.id).toBe(fill(W.hard.trucks[+(u > 1)], { how: HOW[state as 'tension'] }));
    }
    expect(seen.every((n) => n > 0), `fixture check: ${seen}`).toBe(true);
  });
});

describe('AC-M23-67: when the test’s moment isn’t the whole story', () => {
  it('AC-M23-67: it breaks the instant the test starts, with no forces from before: Estimate, with the piece that broke picked', () => {
    for (const [id, design] of [['wider-gap', wrong('wider-gap')], ['stone-arch', wrong('stone-arch')], ['stone-viaduct', wrong('stone-viaduct')], [STEEL, triangles(levelOf(STEEL), 0.5, 'wood')]] as const) {
      const { game } = at(id);
      const { failure } = openFromTest(game, design);
      expect(failure!.memberId, `${id}: fixture check`).toBeTruthy();
      expect(forces(game), id).toMatchObject({ view: 'hard', source: 'estimate', picked: { kind: 'member', id: failure!.memberId } });
      const { utilisation: u, state } = analyseDesign(levelOf(id), design as never, { loadCase: 'envelope' }).members[failure!.memberId!];
      expect(u, `${id}: fixture check`).toBeGreaterThan(1);
      expect(said(game), id).toEqual([fill(W.hard.piece, { n: Math.round(100 * u) }), fill(W.hard.over, { how: HOW[state as 'tension'], vehicle: 'car' })]);
      expect(drawn(game).some((m) => m.nearLimit), `${id}: the estimate’s own stripes`).toBe(true);
    }
  });

  it('AC-M23-67: the same when a support gave way at once: Estimate, with nothing picked', () => {
    const { game } = at('last-crossing');
    const { failure } = openFromTest(game, wrong('last-crossing'));
    expect([failure!.memberId, failure!.anchorId], 'fixture check').toEqual([null, 'A1']);
    expect(forces(game)).toMatchObject({ view: 'hard', source: 'estimate', picked: null });
    expect(said(game)[0]).toBe(W.hard.none.title);
  });

  it('AC-M23-70: a real moment, of a bridge the estimate finds can move: From your test first; the message at the first change, and at once under All the forces', () => {
    const { game } = at(CABLES);
    const { failure } = openFromTest(game, wrong(CABLES));
    expect(analyseDesign(levelOf(CABLES), wrong(CABLES) as never, { loadCase: 'envelope' }).stable, 'fixture check').toBe(false);
    expect(forces(game)).toMatchObject({ view: 'hard', source: 'test', moving: false, picked: { kind: 'member', id: failure!.memberId } });
    expect(said(game)).toEqual([W.hard.broke[0], fill(W.hard.broke[1], { how: 'pulled', vehicle: 'truck' })]);
    const colours = drawn(game).map((m) => m.fill);
    for (const [colour, n] of [[STRESS_COLOURS.warn, 8], ['#9e9e9e', 4]] as const) expect(colours.filter((c) => c === colour), colour).toHaveLength(n);
    expect(drawnVehicles(game, camera(), 'fa')).toHaveLength(1);
    const slack = drawn(game).find((m) => m.dash.length)!;
    pick(game, slack.id!);
    leave(game);
    expect([slack.material, slack.nearLimit, ...said(game)], 'a cable that went slack').toEqual(['cable', null, ...W.loose]);
    game.analysis.setView('all');
    expect([forces(game).moving, said(game)[0]]).toEqual([true, W.moving.title]);
    game.analysis.setView('pull');
    expect(forces(game), 'and back').toMatchObject({ source: 'test', moving: false });
    game.editor.setMemberMaterial('M9', 'steel');
    expect([forces(game).moving, forces(game).source, said(game)[0]], 'the first change').toEqual([true, null, W.moving.title]);
  });

  it('AC-M23-68: a support that’s picked is let go at the first change', () => {
    const { game } = played.get('a support')!();
    expect(forces(game).picked!.kind, 'fixture check').toBe('anchor');
    expect(game.editor.setMemberMaterial('M15', 'steel').ok || game.editor.deleteMember('M15').ok, 'fixture check: a change').toBe(true);
    expect(forces(game).picked).toBeNull();
    if (!forces(game).moving) expect([forces(game).source, said(game)[0]]).toEqual(['estimate', W.hard.none.title]);
    game.builder.undo();
    expect(forces(game), 'nor back with Undo').toMatchObject({ source: 'estimate', picked: null });
    expect(said(game)[0]).toBe(W.hard.none.title);
  });
});

describe('AC-M23-67: any change makes it an estimate', () => {
  const worst = (g: ForcesGame) => analyseDesign(levelOf(STEEL), g.editor.design, { loadCase: 'envelope' });
  const expectEstimate = (g: ForcesGame, where: string) => {
    expect(forces(g).source, where).toBe('estimate');
    const { members } = worst(g);
    for (const m of drawn(g)) expect(m.fill, `${where}, ${m.id}`).toBe(STRESS_COLOURS[stressBand(members[m.id!].utilisation)]);
    expect(said(g).join(' '), where).not.toMatch(/was|broke/);
  };
  const CHANGES: Record<string, (g: ForcesGame) => void> = {
    'another material': (g) => g.builder.setMaterial('steel'),
    'a joint moved': (g) => void g.editor.moveJoint(wood.joints.find((j) => j.x === 1 && j.y === 1)!.id, { x: 1.5, y: 1 }),
    'a piece more': (g) => void g.editor.addMember({ x: 0, y: 0 }, { x: 0, y: 1 }, 'wood', []),
    'Undo of what you did before the test': (g) => g.builder.undo(),
  };

  it('AC-M23-67: a material, a joint, a piece, or an Undo: Estimate at once, in both views; undoing it, or looking at another view, doesn’t bring the test back', () => {
    for (const [name, change] of Object.entries(CHANGES)) {
      const { game } = at();
      // Something to undo that leaves a bridge that stands: one piece was steel.
      const first = structuredClone(wood);
      first.members.find((m) => m.id === 'M18')!.material = 'steel';
      game.editor.restore(first as never);
      expect(game.editor.setMemberMaterial('M18', 'wood').ok).toBe(true);
      game.startTest();
      for (let i = 0; i < 1000 && !game.test!.ended; i++) game.test!.advance(0.25);
      game.finishTest();
      game.showFix('where');
      game.fixMore();
      expect(forces(game).source, `${name}: fixture check`).toBe('test');
      change(game);
      if (!worst(game).stable) {
        expect(forces(game).source, name).not.toBe('test');
      } else expectEstimate(game, name);
      if (name !== 'Undo of what you did before the test') {
        game.builder.undo();
        expect(game.editor.design, `${name}: fixture check, as it was tested`).toEqual(wood);
        expectEstimate(game, `${name}, undone`);
      } else {
        game.builder.redo();
        expectEstimate(game, `${name}, redone`);
      }
      for (const view of ['pull', 'all', 'hard'] as const) {
        game.analysis.setView(view);
        expect(forces(game).source, `${name}, ${view}`).toBe('estimate');
      }
      openFromTest(game, wood);
      expect(forces(game).source, `${name}: after the next test`).toBe('test');
    }
  });

  it('AC-M23-67: looking, picking, changing view and the grid aren’t changes: it stays From your test', () => {
    const { game } = at();
    openFromTest(game, wood);
    for (const go of [() => pick(game, 'M3'), () => leave(game), () => game.analysis.setView('pull'), () => game.builder.cycleGrid(), () => game.builder.toggleMirror(), () => game.analysis.setView('hard'), () => game.builder.setTool('build')]) {
      go();
      expect(forces(game).source).toBe('test');
    }
  });

  it('AC-M23-67: closed and opened from the toolbar, or Back to build and then the toolbar: Estimate, with nothing picked', () => {
    const { game } = at();
    openFromTest(game, wood);
    game.analysis.toggle();
    expect(game.analysis.forces()).toBeNull();
    game.analysis.toggle();
    expect(forces(game)).toMatchObject({ source: 'estimate', picked: null });
    expect(said(game)[0]).toBe(W.hard.none.title);
    game.analysis.toggle();
    run(game, wood);
    game.showFix('where');
    game.fixBack();
    expect(game.analysis.open, 'fixture check').toBe(false);
    game.analysis.toggle();
    expect(forces(game)).toMatchObject({ source: 'estimate', picked: null });
  });

  it('AC-M23-67: open before the test, it comes back as it was: an estimate', () => {
    const { game } = at();
    game.editor.restore(structuredClone(wood) as never);
    game.analysis.toggle();
    game.analysis.setView('pull');
    run(game, wood);
    game.leaveResult('back');
    expect(forces(game)).toMatchObject({ view: 'pull', source: 'estimate' });
    // From the test again, and tested once more without a change.
    openFromTest(game, wood);
    expect(forces(game).source).toBe('test');
    game.startTest();
    game.resetTest();
    expect(game.analysis.forces()?.source ?? 'estimate', 'a test stopped half way').toBe('estimate');
  });

  it('AC-M23-67: All the forces is always worked out: Estimate there, and From your test again when you go back; same piece', () => {
    const { game } = at();
    const { failure } = openFromTest(game, wood);
    for (let i = 0; i < 2; i++) {
      game.analysis.setView('all');
      expect(forces(game).source).toBe('estimate');
      game.analysis.setView(i ? 'pull' : 'hard');
      expect(forces(game)).toMatchObject({ source: 'test', picked: { kind: 'member', id: failure!.memberId } });
    }
  });

  it('AC-M23-67: when nothing broke, over budget: Estimate, with nothing picked', () => {
    const { game } = at();
    const r = openFromTest(game, triangles(levelOf(STEEL), 1, 'steel'));
    expect([r.outcome, r.failure], 'fixture check: it held').toEqual(['win', null]);
    expect(forces(game)).toMatchObject({ view: 'hard', source: 'estimate', picked: null });
    expect(said(game)).toEqual([W.hard.none.title, W.hard.none.mouse]);
  });

  it('AC-M23-67: out of time: Estimate, with nothing picked', () => {
    const { game } = at('first-crossing');
    const l = levelOf('first-crossing');
    game.openCustom({ ...l, id: 'm23-late', timeLimit: 2 } as LevelSpec);
    const r = openFromTest(game, l.reference);
    expect([r.reason, r.failure?.memberId ?? null], 'fixture check').toEqual(['timeout', null]);
    expect(forces(game)).toMatchObject({ source: 'estimate', picked: null });
  });
});

describe('AC-M23-75: nothing else changes', () => {
  it('AC-M23-75: the test itself is bit for bit the same: its frames hold what the simulation gives', () => {
    const { game } = at();
    run(game, wood);
    const sim = createSimulation(levelOf(STEEL), wood as never);
    for (const f of game.test!.frames.slice(0, 200)) {
      expect([...f.utilisation]).toEqual(sim.members.map((m) => sim.member(m).utilisation));
      expect([...f.joints]).toEqual(sim.nodes.flatMap((n) => [sim.position(n).x, sim.position(n).y]));
      sim.step();
    }
  });
});
