// The new toolbar (H+ Light): it never gives the answer, and nothing else changes (AC-M23-90); and the budget's words (AC-M23-87). Logic only. That every
// level's results, costs and stars are what they were is clear-same.test.ts, which stays. Contract: support/toolbar-words.ts.
import { describe, expect, it } from 'vitest';
import type { LevelSpec } from '../../../src/core/level';
import { ALL_LEVELS } from '../../../src/levels/packs';
import { hudModel } from '../../../src/ui/hud';
import type { DesignJson } from '../m17/support/engineer';
import { wrongAttempt, wrongDesign } from '../../support/wrong-attempts';
import { triangles } from './support/fix';
import { openOn, pressAt, run, SEEN_KEY } from './support/game';
import { say, T, type ToolGame } from './support/toolbar-words';

const LEVELS = ALL_LEVELS as readonly LevelSpec[];
const wrong = (l: LevelSpec) => wrongDesign(l, wrongAttempt(l.id)) as DesignJson;
const at = (l: LevelSpec) => {
  const g = openOn(l.id, { stored: { 'bridge-game.guide': 'done', [SEEN_KEY]: `demo,discovery,mirror,${l.id}` } });
  return { ...g, game: g.game as ToolGame };
};
/** Everything the toolbar says as you go over a bridge: with each tool, and with each piece picked. */
function read(game: ToolGame, design: DesignJson): { lines: string[]; prices: Record<string, string> } {
  const lines: string[] = [];
  const prices: Record<string, string> = {};
  const look = (where: string) => {
    if (game.buildLine) lines.push(game.buildLine.text);
    expect(game.materialPrices, 'the game has the prices').toBeDefined();
    prices[where] = game.materialPrices.map((p) => `${p.id} ${p.text}`).join();
  };
  game.editor.restore(structuredClone(design) as never);
  for (const tool of ['build', 'erase', 'select'] as const) {
    game.builder.setTool(tool);
    look(tool);
  }
  for (const m of design.members) {
    game.builder.selection = { kind: 'member', id: m.id };
    game.builder.setTool('select');
    look(m.id);
  }
  return { lines, prices };
}

describe('AC-M23-90: never the answer', () => {
  it('AC-M23-90: on every level, whatever is picked, it says only its own few sentences: none names a piece, counts, ranks or advises', () => {
    const allowed = new Set(['road', 'wood', 'steel', 'cable', 'masonry'].flatMap((material) => [T.line.pick, T.line.piece, T.line.erase, T.line.joint, T.line.place].map((t) => say(t, { material }))));
    for (const words of [...allowed, ...Object.values(T.card), T.mirror.text]) expect(words, words).not.toMatch(/\b[MJPA]\d+\b|\b(this|that|these|those|weak|strong|hard|broke|best|should|try|\d+)\b/i);
    for (const l of LEVELS) {
      const { lines } = read(at(l).game, wrong(l));
      expect(lines.length, `fixture check: ${l.id}`).toBeGreaterThan(2);
      expect([...new Set(lines)].filter((t) => !allowed.has(t)), l.id).toEqual([]);
    }
  });

  it('AC-M23-90: a price depends on the piece’s length and material and nothing else: two alike say the same, however hard they work', () => {
    for (const l of LEVELS.filter((x) => x.road && x.materials.includes('wood'))) {
      const design = triangles(l, 1, 'wood');
      const { game } = at(l);
      const { prices } = read(game, design);
      const alike = new Map<string, Set<string>>();
      for (const m of design.members) {
        const key = `${m.material}, ${game.editor.memberLength(m.id).toFixed(6)}`;
        alike.set(key, (alike.get(key) ?? new Set()).add(prices[m.id]));
      }
      expect(alike.size, `fixture check: ${l.id}`).toBeGreaterThanOrEqual(2);
      for (const [key, says] of alike) expect(says.size, `${l.id}: ${key}: ${[...says].join(' / ')}`).toBe(1);
    }
  });

  it('AC-M23-90: it doesn’t read the level’s solution: with the solution, the hints and the "why" taken out, it says the same', () => {
    for (const l of LEVELS) {
      const { reference: _r, hints: _h, why: _w, ...bare } = structuredClone(l) as LevelSpec & Record<string, unknown>;
      const one = at(l).game;
      one.openCustom(structuredClone(l));
      const two = at(l).game;
      two.openCustom(bare as never);
      expect(read(two, wrong(l)), l.id).toEqual(read(one, wrong(l)));
    }
  });

  it('AC-M23-90: using it changes nothing but the piece you change: the same result, cost and save as without it', () => {
    const l = LEVELS.find((x) => x.id === 'stronger-stuff')!;
    const wood = triangles(l, 1, 'wood');
    const plain = at(l);
    const used = at(l);
    const results = [plain, used].map((g) => {
      const { game } = g;
      if (g === used) {
        read(game, wood);
        game.builder.toggleMirror();
        game.builder.toggleMirror();
        pressAt(game, { x: 6, y: 1 });
        game.builder.setMaterial('steel');
        game.builder.undo();
      }
      const first = structuredClone(run(game, wood));
      const second = structuredClone(run(game, wood));
      game.showFix();
      game.fixBack();
      if (g === used) game.pickPiece();
      return JSON.stringify([first, second, game.editor.cost(), game.hintsRevealed(), game.visitAssisted, [...g.data].sort()]);
    });
    expect(results[1]).toBe(results[0]);
  });
});

describe('AC-M23-87: past the budget', () => {
  it('AC-M23-87: it says "Over by"; within it, what’s left, as today', () => {
    const over = (cost: number, budget: number) => hudModel({ cost, budget, members: 9 });
    expect(over(2751, 2750)).toMatchObject({ overBudget: true, over: say(T.budget.over, { cost: '$1' }), used: 100 });
    expect(over(99_999, 88_888).over).toBe(say(T.budget.over, { cost: '$11,111' }));
    expect(over(2750, 2750)).toMatchObject({ overBudget: false, left: '$0 left', used: 100 });
    expect(over(1821, 2750)).toMatchObject({ cost: '$1,821', budget: '$2,750', left: '$929 left' });
  });
});
