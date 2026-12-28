// Force Analysis's first two views, How hard? and Stretched or squeezed?, on an estimate: what they say about each piece, and its colours; the view that's
// remembered; staying on your piece; a bridge that can move (AC-M23-64, 65, 68, 69, 70). Logic only. From your test is forces-moment.test.ts.
// Contract: support/forces.ts, slice B.
import { describe, expect, it } from 'vitest';
import { vehicleWord } from '../../../src/core/vehicles';
import { analyseDesign } from '../../../src/physics/static/analyse';
import { analysisArrows } from '../../../src/render/analysis-arrows';
import { analysisColour } from '../../../src/render/analysis-colours';
import { analysisLabels } from '../../../src/render/analysis-labels';
import { STRESS_COLOURS, stressBand } from '../../../src/render/stress-colours';
import { drawnVehicles } from '../../../src/render/vehicle-looks';
import { loadLevel } from '../../../src/core/level-schema';
import { roadOnly, type DesignJson } from '../m17/support/engineer';
import { triangles } from './support/fix';
import { at, camera, drawn, fill, FORCES_KEY, HOW, HUNG, HUNG_LEVEL, leave, LEVELS, levelOf, middle, opened, pick, pieceOf, point, said, STEEL, W, wood, wrong, type ForcesGame, type ForcesView } from './support/forces';

const VIEWS = ['hard', 'pull', 'all'] as const;
const SIMPLE = ['hard', 'pull'] as const;
const forces = (g: ForcesGame) => g.analysis.forces()!;
const FIRST = 'first-crossing';
/** Level 1 with a cable down to a lower support: the road pushes it, so it's loose. */
const withLoose = () => {
  const l = loadLevel({ ...HUNG_LEVEL, id: 'm23-loose', anchors: [...HUNG_LEVEL.anchors, { id: 'L1', x: 0, y: -2, type: 'rock', support: 'pin' }] });
  const { game } = at();
  game.openCustom(l);
  game.editor.restore({ ...structuredClone(HUNG), members: [...HUNG.members, { id: 'M5', a: 'L1', b: 'J1', material: 'cable' }] } as never);
  game.analysis.toggle();
  return game;
};

describe('AC-M23-64: the view you used last', () => {
  it('AC-M23-64: How hard? the first time, then the last one used: on any level, in the sandbox, and after a reload', () => {
    const g = at();
    expect(g.game.analysis.forces(), 'closed').toBeNull();
    for (const view of ['hard', 'pull', 'all', 'hard', 'all', 'pull'] as const) {
      if (view !== g.game.analysis.view) g.game.analysis.setView(view);
      g.game.openLevel(LEVELS.findIndex((l) => l.id === FIRST));
      expect(g.game.analysis.open, 'fixture check: a level opens in the normal view').toBe(false);
      g.game.analysis.toggle();
      expect(forces(g.game).view, 'another level').toBe(view);
      g.game.openSandbox();
      g.game.analysis.toggle();
      expect(forces(g.game).view, 'the sandbox').toBe(view);
      if (g.data.has(FORCES_KEY)) expect(g.data.get(FORCES_KEY)).toBe(view);
      const again = g.reload().game as unknown as ForcesGame;
      again.openLevel(0);
      again.analysis.toggle();
      expect(forces(again).view, 'after a reload').toBe(view);
      g.game.openLevel(LEVELS.findIndex((l) => l.id === STEEL));
    }
  });

  it('AC-M23-64: when it can’t be saved it’s remembered until the page closes; a saved view that can’t be read is How hard?', () => {
    const g = opened(STEEL, wood, 'pull', { refuses: true });
    g.game.analysis.toggle();
    g.game.openLevel(0);
    g.game.analysis.toggle();
    expect(forces(g.game).view, 'storage refuses').toBe('pull');
    expect(((g.reload().game as unknown as ForcesGame).analysis).view, 'a new page').toBe('hard');
    for (const text of ['', 'everything', '{"view":"all"}', 'HARD', '2']) {
      const { game } = opened(STEEL, wood, 'hard', { stored: { [FORCES_KEY]: text } });
      expect(forces(game).view, `"${text}"`).toBe('hard');
      expect(said(game)[0]).toBe(W.hard.none.title);
    }
  });
});

describe('AC-M23-65: How hard?', () => {
  it('AC-M23-65: opened from the toolbar, nothing is picked, whatever was selected in Build; "Tap" by touch and "Point at" by mouse', () => {
    for (const touch of [false, true]) {
      const { game } = at();
      game.editor.restore(structuredClone(wood) as never);
      game.builder.pointerType = touch ? 'touch' : 'mouse';
      pick(game, 'M18');
      leave(game);
      expect(game.builder.selection, 'fixture check: selected in Build').toEqual({ kind: 'member', id: 'M18' });
      game.analysis.toggle();
      expect(forces(game)).toMatchObject({ view: 'hard', source: 'estimate', picked: null, share: null, moving: false });
      expect(said(game)).toEqual([W.hard.none.title, W.hard.none[touch ? 'touch' : 'mouse']]);
      pick(game, 'M18');
      expect(forces(game).picked, 'and pressing that same piece picks it').toEqual({ kind: 'member', id: 'M18' });
    }
  });

  it('AC-M23-65: every piece of a strong, a weak and a stone bridge: its share, stretched or squeezed, and more than it can take or not, as the solver has them', () => {
    const seen = { most: 0, more: 0 };
    for (const [id, design] of [[STEEL, wood], [STEEL, levelOf(STEEL).reference], ['stone-arch', wrong('stone-arch')], ['railway-truss', wrong('railway-truss')], ['soft-ground', triangles(levelOf('soft-ground'), 1, 'wood')], ['heavy-river', levelOf('heavy-river').reference]] as const) {
      const { game } = opened(id, design);
      const truth = analyseDesign(levelOf(id), design as never, { loadCase: 'envelope' }).members;
      const vehicle = vehicleWord(levelOf(id).vehicles![0]);
      for (const [m, { utilisation: u, state }] of Object.entries(truth)) {
        expect(state, 'fixture check').not.toBe('slack');
        pick(game, m);
        leave(game);
        const f = forces(game);
        expect(f, `${id} ${m}`).toMatchObject({ picked: { kind: 'member', id: m }, source: 'estimate' });
        expect(f.share, `${id} ${m}`).toBeCloseTo(u, 9);
        expect(said(game), `${id} ${m}`).toEqual([fill(W.hard.piece, { n: Math.round(100 * u) }), fill(u > 1 ? W.hard.over : W.hard.estimate, { how: HOW[state as 'tension'], vehicle })]);
        seen[u > 1 ? 'more' : 'most']++;
      }
    }
    expect([seen.most > 100, seen.more > 20], 'fixture check: both').toEqual([true, true]);
  });

  it('AC-M23-65: exactly 100% is the most it has to take, not more than it can', () => {
    const { game } = opened(STEEL, wood);
    pick(game, 'M18');
    leave(game);
    for (const [u, n, text] of [[1, 100, 'estimate'], [1.006, 101, 'over'], [0.6, 60, 'estimate'], [0.9, 90, 'estimate']] as const) {
      game.analysis.result!.members.M18.utilisation = u;
      expect(said(game), `${u}`).toEqual([fill(W.hard.piece, { n }), fill(W.hard[text], { how: 'squeezed', vehicle: 'car' })]);
      expect(pieceOf(game, 'M18').fill, `${u}`).toBe(STRESS_COLOURS[stressBand(u)]);
      expect(pieceOf(game, 'M18').nearLimit !== null, `${u}`).toBe(u > 0.9);
    }
  });

  it('AC-M23-65: the test’s green, amber and red for the whole crossing, whatever All the forces is set to; a loose piece grey and dashed', () => {
    for (const id of ['wider-gap', STEEL, 'heavy-river']) {
      const { game } = opened(id, wrong(id), 'all');
      game.analysis.setLoadCase('self-weight');
      game.analysis.setColourMode('scaled');
      game.analysis.setView('hard');
      const truth = analyseDesign(levelOf(id), wrong(id) as never, { loadCase: 'envelope' }).members;
      const bands = new Set<string>();
      for (const m of drawn(game)) {
        const band = stressBand(truth[m.id!].utilisation);
        bands.add(band);
        expect([m.look, m.fill, m.dash, m.nearLimit !== null], `${id} ${m.id}`).toEqual(['fa', STRESS_COLOURS[band], [], band === 'danger']);
      }
      expect(bands.size, `${id}: fixture check`).toBeGreaterThan(1);
      game.analysis.setView('all');
      expect(game.analysis.info(), 'and All the forces keeps its own').toMatchObject({ loadCase: 'self-weight', colourMode: 'scaled' });
    }
    const game = withLoose();
    for (const view of VIEWS) {
      game.analysis.setView(view);
      const [m, taut] = [pieceOf(game, 'M5'), pieceOf(game, 'M3')];
      expect([m.fill, m.dash.length > 0, m.nearLimit], view).toEqual(['#9e9e9e', true, null]);
      expect([taut.dash, taut.nearLimit?.kind], `${view}: a taut one over its limit`).toEqual([[], 'dashes']);
    }
  });

  it('AC-M23-65: a loose piece picked, in either view: "This piece is loose"', () => {
    const game = withLoose();
    for (const view of SIMPLE) {
      game.analysis.setView(view);
      pick(game, 'M5');
      leave(game);
      expect(said(game), view).toEqual(W.loose);
    }
  });

  it('AC-M23-65: by mouse, pointing at a piece shows it and leaving goes back to the one you picked; a finger only picks', () => {
    const { game } = opened(STEEL, wood);
    const title = (id: string) => fill(W.hard.piece, { n: Math.round(100 * game.analysis.result!.members[id].utilisation) });
    expect(title('M18') !== title('M3'), 'fixture check').toBe(true);
    point(game, middle(game, 'M3'));
    expect([said(game)[0], forces(game).picked]).toEqual([title('M3'), null]);
    leave(game);
    expect(said(game)[0]).toBe(W.hard.none.title);
    pick(game, 'M18');
    point(game, middle(game, 'M3'));
    expect([said(game)[0], forces(game).picked], 'pointing at another').toEqual([title('M3'), { kind: 'member', id: 'M18' }]);
    point(game, { x: 7, y: 5 });
    expect(said(game)[0], 'back to yours').toBe(title('M18'));
    game.builder.pointerType = 'touch';
    pick(game, 'M3');
    expect([said(game)[0], forces(game).picked]).toEqual([title('M3'), { kind: 'member', id: 'M3' }]);
  });

  it('AC-M23-65: no arrows, names, kN or free body diagram, also with a joint pressed; All the forces has them all', () => {
    const { game } = opened('soft-ground', triangles(levelOf('soft-ground'), 1, 'wood'));
    const j = game.editor.design.joints[0];
    game.builder.setTool('select');
    game.builder.selection = { kind: 'joint', id: j.id };
    const counts = () => [analysisArrows(game, camera()).length, analysisLabels(game, camera()).length].map((n) => n > 0);
    for (const view of SIMPLE) {
      game.analysis.setView(view);
      expect(counts(), view).toEqual([false, false]);
      expect(said(game).join(' '), view).not.toMatch(/kN|\b[MJA]\d/);
    }
    game.analysis.setView('all');
    expect(counts(), 'fixture check').toEqual([true, true]);
    expect(game.analysis.info().fbd?.joint).toBe(j.id);
  });
});

describe('AC-M23-69: Stretched or squeezed?', () => {
  it('AC-M23-69: today’s blue and red against 100%, also with Scaled on in All the forces; the words for each piece, and for stone that’s stretched', () => {
    const seen = new Set<string>();
    for (const [id, design] of [[STEEL, wood], ['stone-arch', wrong('stone-arch')], ['stone-arch', levelOf('stone-arch').reference]] as const) {
      const { game } = opened(id, design, 'all');
      game.analysis.setColourMode('scaled');
      game.analysis.setView('pull');
      expect(said(game), 'nothing picked').toEqual(W.pull.none);
      const truth = analyseDesign(levelOf(id), design as never, { loadCase: 'envelope' }).members;
      for (const m of drawn(game)) {
        const { utilisation, state } = truth[m.id!] as { utilisation: number; state: 'tension' | 'compression' };
        expect([m.fill, m.nearLimit !== null], `${id} ${m.id}`).toEqual([analysisColour(state, utilisation), utilisation > 0.9]);
        pick(game, m.id!);
        leave(game);
        const [title, text] = W.pull[state];
        const stone = m.material === 'masonry' && state === 'tension';
        expect(said(game), `${id} ${m.id}`).toEqual([title, stone ? `${text} ${W.pull.stone}` : text]);
        expect(forces(game).share, 'the scale is How hard?’s').toBeNull();
        seen.add(`${m.material === 'masonry'} ${state}`);
      }
    }
    expect(seen.size, 'fixture check: stone and not, stretched and squeezed').toBe(4);
  });

  it('AC-M23-69: changing view never changes the piece, the tag or the vehicle', () => {
    const { game } = opened(STEEL, wood);
    pick(game, 'M20');
    leave(game);
    const now = () => [forces(game).source, forces(game).picked, drawnVehicles(game, camera(), 'fa').map((v) => v.box)];
    const before = now();
    for (const view of ['pull', 'hard', 'pull', 'all', 'hard'] as const) {
      game.analysis.setView(view);
      if (view !== 'all') expect(now(), view).toEqual(before);
    }
  });
});

describe('AC-M23-68: it stays on your piece', () => {
  /** The first piece of the top, from (1, 1) to (3, 1): its left joint has room to move. */
  const M = wood.members.find((m) => [m.a, m.b].every((id) => wood.joints.some((j) => j.id === id && j.y === 1 && j.x <= 3)))!.id;
  const picked = (g: ForcesGame) => forces(g).picked;
  const start = (view: ForcesView = 'hard') => {
    const { game } = opened(STEEL, wood, view);
    pick(game, M);
    leave(game);
    expect(picked(game), 'fixture check').toEqual({ kind: 'member', id: M });
    return game;
  };
  const share = (g: ForcesGame, id = M) => analyseDesign(levelOf(STEEL), g.editor.design, { loadCase: 'envelope' }).members[id].utilisation;
  const follows = (g: ForcesGame, where: string) => {
    expect(picked(g), where).toEqual({ kind: 'member', id: M });
    expect(said(g)[0], where).toBe(fill(W.hard.piece, { n: Math.round(100 * share(g)) }));
    expect(forces(g).share, where).toBeCloseTo(share(g), 9);
    expect(pieceOf(g, M).fill, where).toBe(STRESS_COLOURS[stressBand(share(g))]);
  };

  it('AC-M23-68: its material changed with the button, Undo and Redo, and its joint dragged: the same piece, and its title, scale and colour follow at once', () => {
    const game = start();
    const before = share(game);
    game.builder.setMaterial('steel');
    expect(game.editor.design.members.find((m) => m.id === M)!.material, 'fixture check: it’s the picked piece that changes').toBe('steel');
    expect(share(game), 'fixture check').toBeLessThan(before / 1.5);
    follows(game, 'steel');
    game.builder.undo();
    follows(game, 'undo');
    game.builder.redo();
    follows(game, 'redo');
    const a = wood.joints.find((j) => j.x === 1 && j.y === 1)!.id;
    const from = game.editor.positions().get(a)!;
    const p = (world: { x: number; y: number }) => ({ world, pxToWorld: 0.02 });
    game.builder.pointerDown(p(from));
    const to = { x: from.x + 0.5, y: from.y };
    game.builder.pointerMove(p(to));
    game.builder.pointerUp(p(to));
    leave(game);
    expect(game.editor.positions().get(a), 'fixture check: moved').toEqual(to);
    follows(game, 'its joint moved');
  });

  it('AC-M23-68: other pieces changed or erased: still yours, though another now works harder', () => {
    const game = start();
    for (const [id, material] of [['M18', 'steel'], ['M24', 'steel'], ['M15', 'steel']] as const) {
      expect(game.editor.setMemberMaterial(id, material).ok).toBe(true);
      follows(game, id);
    }
    const all = Object.entries(game.analysis.result!.members).sort((x, y) => y[1].utilisation - x[1].utilisation);
    expect(all[0][0], 'fixture check: another is the hardest').not.toBe(M);
  });

  it('AC-M23-68: erased, by Erase, Delete or with its joint: nothing is picked, and after Undo it’s that piece or none; never another', () => {
    const ways: Record<string, (g: ForcesGame) => void> = {
      Delete: (g) => g.builder.deleteSelection(),
      Erase: (g) => {
        g.builder.setTool('erase');
        pick(g, M);
        g.builder.setTool('erase');
        const world = middle(g, M);
        g.builder.pointerDown({ world, pxToWorld: 0.02 });
        g.builder.pointerUp({ world, pxToWorld: 0.02 });
      },
      'its joint': (g) => void g.editor.deleteJoint(g.editor.design.members.find((m) => m.id === M)!.a),
    };
    for (const view of SIMPLE)
      for (const [name, erase] of Object.entries(ways)) {
        const game = start(view);
        erase(game);
        leave(game);
        expect(game.editor.design.members.some((m) => m.id === M), `${name}: fixture check`).toBe(false);
        expect(picked(game), `${view}, ${name}`).toBeNull();
        game.builder.undo();
        expect(game.editor.design.members.some((m) => m.id === M), `${name}: fixture check, back`).toBe(true);
        expect([null, M], `${view}, ${name}, undone`).toContain(picked(game)?.id ?? null);
      }
  });

  it('AC-M23-68: split in two by a new joint on it: one of its halves, or none; and its title is that piece’s own', () => {
    const game = start();
    const ends = game.editor.design.members.find((m) => m.id === M)!;
    const at_ = middle(game, M);
    const before = new Set(game.editor.design.members.map((m) => m.id));
    expect(game.editor.addMember(at_, { x: at_.x, y: 0 }, 'wood', [{ member: M, at: at_ }]).ok, 'fixture check').toBe(true);
    const halves = game.editor.design.members.filter((m) => (m.id === M || !before.has(m.id)) && [ends.a, ends.b].some((e) => m.a === e || m.b === e)).map((m) => m.id);
    expect(halves, 'fixture check').toHaveLength(2);
    const now = picked(game)?.id ?? null;
    expect([null, ...halves]).toContain(now);
    if (now && !forces(game).moving) expect(said(game)[0]).toBe(fill(W.hard.piece, { n: Math.round(100 * share(game, now)) }));
  });
});

describe('AC-M23-70: a bridge that can move', () => {
  const message = (n: number) => [W.moving.title, n === 1 ? W.moving.one : fill(W.moving.more, { n })];
  /** Level 3's good bridge with one piece hanging from it: only its far end can swing. */
  const dangling = () => {
    const d = structuredClone(wood) as DesignJson;
    d.joints.push({ id: 'X1', x: 3, y: -1 });
    d.members.push({ id: 'X', a: d.members[0].b, b: 'X1', material: 'wood' });
    return d;
  };

  it('AC-M23-70: the same message in every view, with the number of rings; no colours, stripes, tag, scale or vehicle', () => {
    for (const view of VIEWS)
      for (const [id, design, n] of [[FIRST, roadOnly(triangles(levelOf(FIRST), 1, 'wood')), 3], [STEEL, dangling(), 1]] as const) {
        const { game } = opened(id, design, view);
        expect(game.analysis.info().freeJoints, `${id}: fixture check`).toHaveLength(n);
        const f = forces(game);
        expect(f, `${view}, ${id}`).toMatchObject({ view, moving: true, source: null, share: null });
        expect(said(game), `${view}, ${id}`).toEqual(message(n));
        for (const m of drawn(game)) expect([m.look, m.nearLimit], `${view}, ${id}, ${m.id}: as built`).toEqual(['build', null]);
        expect(drawnVehicles(game, camera(), 'fa'), `${view}, ${id}`).toEqual([]);
        expect(analysisArrows(game, camera())).toEqual([]);
      }
  });

  it('AC-M23-70: it starts to move while a piece is picked, and is mended: your view comes back by itself, on your piece or on none', () => {
    for (const view of VIEWS) {
      const { game } = opened(STEEL, wood, view);
      pick(game, 'M20');
      leave(game);
      const before = [forces(game), said(game)];
      expect(game.editor.deleteMember('M9').ok).toBe(true);
      expect([forces(game).moving, said(game)[0]], view).toEqual([true, W.moving.title]);
      game.editor.undo();
      expect(forces(game), view).toMatchObject({ view, moving: false, source: 'estimate' });
      expect([null, 'M20'], view).toContain(forces(game).picked?.id ?? null);
      if (forces(game).picked) expect([forces(game), said(game)], view).toEqual(before);
    }
  });

  it('AC-M23-70: opened from Help me fix it after the bridge folded, it says the same, with nothing from the test', () => {
    const { game } = at(FIRST, { stored: { 'bridge-game.guide': 'done' } });
    const bare = roadOnly(triangles(levelOf(FIRST), 1, 'wood'));
    game.editor.restore(structuredClone(bare) as never);
    game.startTest();
    for (let i = 0; i < 1000 && !game.test!.ended; i++) game.test!.advance(0.25);
    game.finishTest();
    game.showFix('where');
    game.fixMore();
    expect(forces(game)).toMatchObject({ view: 'hard', moving: true, source: null });
    expect(said(game)).toEqual(message(3));
  });
});
