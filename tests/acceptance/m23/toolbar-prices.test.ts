// The new toolbar (H+ Light): what each material costs, and what a change would cost (AC-M23-80, 81). Logic only: where the prices are, and the picked
// piece's outline, are toolbar-prices.spec.ts. Contract: support/toolbar-words.ts.
import { describe, expect, it } from 'vitest';
import type { LevelSpec } from '../../../src/core/level';
import { MATERIALS, type MaterialId } from '../../../src/core/materials';
import { ALL_LEVELS } from '../../../src/levels/packs';
import type { DesignJson } from '../m17/support/engineer';
import { triangles } from './support/fix';
import { openOn, piece, pressAt } from './support/game';
import { change, perMetre, T, type ToolGame } from './support/toolbar-words';

const STEEL = 'stronger-stuff';
const RIVER = 'river-crossing';
const MAIN = ['road', 'wood', 'steel', 'cable'];
const levelOf = (id: string) => ALL_LEVELS.find((l) => l.id === id)! as LevelSpec;
const on = (id: string, design?: DesignJson) => {
  const game = openOn(id, { stored: { 'bridge-game.seen': `demo,${id}` } }).game as ToolGame;
  if (design) game.editor.restore(structuredClone(design) as never);
  return game;
};
/** What the buttons say, once the game says it. */
const prices = (game: ToolGame) => {
  expect(game.materialPrices, 'the game has the prices').toBeDefined();
  return game.materialPrices;
};
const says = (game: ToolGame) => Object.fromEntries(prices(game).map((p) => [p.id, p.text]));
const ticked = (game: ToolGame) => prices(game).filter((p) => p.on).map((p) => p.id);
/** What the toolbar's budget shows: whole dollars. */
const shown = (game: ToolGame) => Math.round(game.editor.cost());
const pick = (game: ToolGame, id: string) => {
  if (game.builder.tool !== 'select') game.builder.setTool('select');
  const m = game.editor.design.members.find((q) => q.id === id)!;
  const [a, b] = [m.a, m.b].map((j) => game.editor.positions().get(j)!);
  pressAt(game, { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
  expect(game.builder.selection, 'fixture check: picked').toEqual({ kind: 'member', id });
};
const costOf = (id: string) => MATERIALS[id as MaterialId].costPerMetre;

describe('AC-M23-80: what each material costs', () => {
  it('AC-M23-80: on every level, the price a metre from the game’s own table; a material it doesn’t allow is Locked, with no price', () => {
    for (const l of ALL_LEVELS as readonly LevelSpec[]) {
      const game = on(l.id);
      const list = prices(game);
      expect(list.map((p) => p.id), l.id).toEqual(l.pack === 'world' ? ['road', ...l.materials.filter((m) => m !== 'road')] : MAIN);
      for (const p of list) {
        const allowed = l.materials.includes(p.id as MaterialId);
        expect([p.text, p.locked, p.tooLong], `${l.id}, ${p.id}`).toEqual([allowed ? perMetre(p.id) : T.price.locked, !allowed, false]);
      }
    }
    expect(perMetre('wood'), 'fixture check').toBe('$50/m');
  });

  it('AC-M23-80: the tick is on the material you’re building with; none in Select and Erase with nothing picked; a press there goes to Build with it', () => {
    const game = on(STEEL);
    expect(ticked(game)).toEqual(['road']);
    for (const m of ['wood', 'steel'] as const) {
      game.builder.setMaterial(m);
      expect(ticked(game)).toEqual([m]);
    }
    for (const tool of ['select', 'erase'] as const) {
      game.builder.setTool(tool);
      expect([ticked(game), says(game).wood], tool).toEqual([[], perMetre('wood')]);
      game.builder.setMaterial('wood');
      expect([game.builder.tool, game.builder.material, ticked(game)], `from ${tool}`).toEqual(['build', 'wood', ['wood']]);
    }
    expect(game.editor.canUndo, 'it changed nothing').toBe(false);
  });
});

describe('AC-M23-81: a material pressed with a joint picked', () => {
  it('AC-M23-81: it goes to Build with that material, as with nothing picked, for a joint and a support; the bridge is as it was', () => {
    const d = triangles(levelOf(STEEL), 1, 'wood');
    for (const [what, p] of [['a joint', d.joints.find((j) => j.y === 1)!], ['a support', levelOf(STEEL).anchors[0]]] as const) {
      const game = on(STEEL, d);
      const { design } = game.editor;
      game.builder.setTool('select');
      pressAt(game, { x: p.x, y: p.y });
      expect(game.builder.selection?.kind, `fixture check: ${what}`).toBe('joint');
      game.builder.setMaterial('steel');
      expect([game.builder.tool, game.builder.material, game.builder.selection, ticked(game)], what).toEqual(['build', 'steel', null, ['steel']]);
      expect(game.editor.design, what).toEqual(design);
    }
  });
});

/** A bridge of odd lengths: no two pieces cost a whole number of dollars. Its shape means nothing. */
function odd(seed: number): DesignJson {
  let s = seed;
  const next = (n: number) => (s = (s * 16807) % 2147483647) % n;
  const d: DesignJson = { schemaVersion: 1, joints: [], members: [] };
  for (let i = 0; i < 9; i++) {
    const at = { x: 1 + 1.5 * i, y: 0.25 + next(3) * 0.25 };
    d.joints.push({ id: `J${i + 1}`, ...at });
    if (i) d.members.push({ id: `M${i}`, a: `J${i}`, b: `J${i + 1}`, material: ['wood', 'steel', 'road'][next(3)] });
  }
  return d;
}

describe('AC-M23-81: what a change would cost', () => {
  it('AC-M23-81: every price is exactly what the budget then changes by, to the dollar; one undo step puts it all back, and the piece stays picked', () => {
    let [checked, uneven] = [0, 0];
    for (const design of [triangles(levelOf(STEEL), 1, 'wood'), triangles(levelOf(STEEL), 0.5, 'steel'), ...[7, 11, 23, 42].map(odd)]) {
      const game = on(STEEL, design);
      for (const m of design.members) {
        pick(game, m.id);
        const before = { cost: shown(game), says: says(game), design: structuredClone(game.editor.design), undo: game.editor.canUndo };
        expect([before.says[m.material], ticked(game)], m.id).toEqual([T.price.current, [m.material]]);
        for (const to of ['road', 'wood', 'steel'] as const) {
          if (to === m.material) continue;
          game.builder.setMaterial(to);
          const by = shown(game) - before.cost;
          expect(before.says[to], `${m.id}, ${m.material} to ${to}`).toBe(change(by));
          expect([says(game)[to], ticked(game), game.builder.selection], 'the prices follow, and it stays picked').toEqual([T.price.current, [to], { kind: 'member', id: m.id }]);
          expect(game.editor.design.members.filter((q, i) => q.material !== before.design.members[i].material).map((q) => q.id), 'the one piece').toEqual([m.id]);
          expect([game.test, game.result], 'nothing tests by itself').toEqual([null, null]);
          checked++;
          const [a, b] = [m.a, m.b].map((j) => game.editor.positions().get(j)!);
          if (by !== Math.round(Math.hypot(a.x - b.x, a.y - b.y) * (costOf(to) - costOf(m.material)))) uneven++;
          game.builder.undo();
          expect([game.editor.design, says(game), shown(game), game.builder.selection]).toEqual([before.design, before.says, before.cost, { kind: 'member', id: m.id }]);
        }
      }
    }
    // The piece's own rounded cost isn't always what the budget changes by: the totals are rounded, not the piece.
    expect([checked > 150, uneven > 3], `fixture check: ${checked} changes, ${uneven} where the two differ`).toEqual([true, true]);
  });

  it('AC-M23-81: the sign and the words: "+$200", "−$100"; with Mirror on it’s still the one piece', () => {
    const wood = triangles(levelOf(STEEL), 1, 'wood');
    const game = on(STEEL, wood);
    const top = wood.members.find((m) => m.material === 'wood' && !m.a.startsWith('A') && wood.joints.find((j) => j.id === m.a)!.y === 1 && wood.joints.find((j) => j.id === m.b)!.y === 1)!;
    for (const mirror of [false, true]) {
      game.editor.mirror = mirror;
      pick(game, top.id);
      expect(says(game), `a 2 m piece, Mirror ${mirror}`).toEqual({ road: '+$100', wood: 'Current', steel: '+$200', cable: 'Locked' });
      const cost = shown(game);
      game.builder.setMaterial('steel');
      expect([shown(game) - cost, says(game)]).toEqual([200, { road: '−$100', wood: '−$200', steel: 'Current', cable: 'Locked' }]);
      expect(game.editor.design.members.filter((m) => m.material === 'steel')).toHaveLength(1);
      game.builder.undo();
    }
  });

  it('AC-M23-81: a material the piece is too long for says Too long, and choosing it changes nothing', () => {
    const game = on(STEEL);
    piece(game, { x: 0, y: 0 }, { x: 3, y: 0 }, 'steel');
    const [m] = game.editor.design.members;
    pick(game, m.id);
    const { design } = game.editor;
    expect(says(game)).toEqual({ road: T.price.tooLong, wood: T.price.tooLong, steel: T.price.current, cable: T.price.locked });
    expect(prices(game).map((p) => p.tooLong)).toEqual([true, true, false, false]);
    for (const to of ['wood', 'road'] as const) {
      game.builder.setMaterial(to);
      expect([game.editor.design, ticked(game), game.builder.selection]).toEqual([design, ['steel'], { kind: 'member', id: m.id }]);
    }
    game.builder.undo();
    expect(game.editor.design.members, 'one undo step in all: the piece itself').toEqual([]);
    // Exactly as long as wood can be is fine.
    piece(game, { x: 0, y: 0 }, { x: 2, y: 0 }, 'steel');
    pick(game, game.editor.design.members[0].id);
    expect(says(game).wood).toBe('−$200');
  });

  it('AC-M23-81: a change that goes over the budget is allowed', () => {
    const game = on(STEEL, triangles(levelOf(STEEL), 1, 'steel'));
    const road = game.editor.design.members.find((m) => m.material === 'road')!;
    const { budget } = game.level;
    expect(shown(game), 'fixture check: over already').toBeGreaterThan(budget);
    const wood = on(STEEL, triangles(levelOf(STEEL), 1, 'wood'));
    let over = false;
    for (const m of wood.editor.design.members) {
      pick(wood, m.id);
      if (m.material !== 'steel') wood.builder.setMaterial('steel');
      expect(wood.editor.design.members.find((q) => q.id === m.id)!.material).toBe('steel');
      over ||= shown(wood) > budget;
    }
    expect(over, 'fixture check: it went over').toBe(true);
    pick(game, road.id);
    expect(says(game).steel, 'and it says so with the budget gone').toBe('+$100');
  });

  it('AC-M23-81: with a joint, a support or a pier picked, the prices are a metre’s, and there’s no tick', () => {
    const d = triangles(levelOf(RIVER), 1, 'wood', ['P1']);
    const game = on(RIVER, d);
    game.builder.setTool('select');
    const pier = levelOf(RIVER).pierSlots!.find((p) => p.id === 'P1')!;
    const joint = d.joints.find((j) => j.y === 1)!;
    const support = levelOf(RIVER).anchors[0];
    const each = Object.fromEntries(MAIN.map((m) => [m, levelOf(RIVER).materials.includes(m as MaterialId) ? perMetre(m) : T.price.locked]));
    for (const [what, p, kind] of [['a joint', joint, 'joint'], ['a support', support, 'joint'], ['a pier', { x: pier.x, y: pier.y - 1.5 }, 'pier']] as const) {
      pressAt(game, { x: p.x, y: p.y });
      expect(game.builder.selection?.kind, `fixture check: ${what}`).toBe(kind);
      expect([says(game), ticked(game)], what).toEqual([each, []]);
    }
  });
});

describe('AC-M23-81: in Force Analysis, a material changes only a piece shown as picked', () => {
  const open = (view: 'hard' | 'pull' | 'all') => {
    const game = on(STEEL, triangles(levelOf(STEEL), 1, 'wood'));
    game.analysis.setView(view);
    game.builder.setTool('select');
    pressAt(game, { x: 6, y: 1 });
    expect(game.builder.selection, 'fixture check').toMatchObject({ kind: 'member' });
    game.analysis.toggle();
    return game;
  };
  it('AC-M23-81: opened from the toolbar with a piece picked, nothing is picked, and a material changes no piece and no cost', () => {
    for (const view of ['hard', 'pull', 'all'] as const) {
      const game = open(view);
      const [cost, design] = [game.editor.cost(), JSON.stringify(game.editor.design)];
      expect([game.analysis.pick, game.builder.selection], view).toEqual([null, null]);
      game.builder.setMaterial('steel');
      expect([game.editor.cost(), JSON.stringify(game.editor.design)], view).toEqual([cost, design]);
    }
  });
});
