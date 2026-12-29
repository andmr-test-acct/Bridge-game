// M18c acceptance: the pack's new order for players who already have progress, and how the levels open (AC-M18-31, the logic half).
//
// Contract (docs/acceptance/M18-real-bridges.md, AC-M18-31, as revised 2026-12-23):
//   The order is Stone arch, Covered truss, Stone viaduct, Tied arch, Railway truss, Steel arch (more after M18d). No star and no
//   saved bridge is lost. A level without a star of its own opens after a star on the level before it. Continue leads to the first open
//   level without a star. The Tied arch and the Steel arch open on the 0.25 m grid with AC-M20-24's message; the Covered truss on 0.5 m.
// Counts and the last level come from WORLD_LEVEL_JSON, so M18d changes nothing here.
import { describe, expect, it } from 'vitest';
import { Game } from '../../../src/game';
import { ALL_LEVELS, levelOpen, PACKS } from '../../../src/levels/packs';
import { WORLD_LEVEL_JSON } from '../../../src/levels/world';
import { PROGRESS_KEY, Progress } from '../../../src/storage/progress';
import { startState } from '../../../src/ui/start-state';
import { worldLevelIds } from '../../support/world-ids';
import { FIRST_SIX, NEW_IDS, saveWith, type Json } from './support/m18c';

const worldIds = () => (WORLD_LEVEL_JSON as Json[]).map((l) => String(l.id));
const allIds = ALL_LEVELS.map((l) => l.id);
/** Browser storage holding a save, as the game reads it. */
function storeOf(save: unknown) {
  const data = new Map([[PROGRESS_KEY, JSON.stringify(save)]]);
  return { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v), removeItem: (k: string) => void data.delete(k) } as unknown as Storage;
}
const progressOf = (save: unknown) => new Progress(storeOf(save), allIds);
const openWorld = (p: Progress) => worldIds().filter((id) => levelOpen(id, p));
const halfBuilt = { schemaVersion: 1, joints: [{ id: 'J1', x: 2, y: 0 }], members: [{ id: 'M1', a: 'A1', b: 'J1', material: 'road' }] };

describe('AC-M18-31: the pack’s order', () => {
  it('AC-M18-31: the first six levels are in the agreed order, and difficulty never goes down', () => {
    expect(worldIds().slice(0, 6)).toEqual([...FIRST_SIX]);
    expect(worldLevelIds(), 'fixture check: the browser specs read the same list').toEqual(worldIds());
    const hard = (WORLD_LEVEL_JSON as Json[]).map((l) => Number(l.difficulty));
    expect(hard).toEqual([...hard].sort((a, b) => a - b));
  });
});

describe('AC-M18-31: players who already have progress', () => {
  it('AC-M18-31: a star on the Stone arch only: the Covered truss is open and next; the Stone viaduct waits, and a half-built bridge there is kept', () => {
    const save = saveWith(['stone-arch']);
    save.levels['stone-viaduct'] = { stars: 0, ownStars: 0, assistedStars: 0, hints: 1, best: null, last: halfBuilt };
    const p = progressOf(save);
    expect(openWorld(p)).toEqual(['stone-arch', 'covered-truss']);
    expect(startState(p)).toMatchObject({ kind: 'continue', next: { id: 'covered-truss', number: 2 } });
    expect(p.last('stone-viaduct')?.members, 'the saved bridge').toHaveLength(1);
    // Passing the Covered truss gives the Stone viaduct back, bridge and all.
    save.levels['covered-truss'] = { stars: 1, ownStars: 1, assistedStars: 0, hints: 0, best: null, last: null };
    const after = progressOf(save);
    expect(levelOpen('stone-viaduct', after)).toBe(true);
    expect(after.last('stone-viaduct')?.members).toHaveLength(1);
  });

  it('AC-M18-31: stars on both stone levels: the Covered truss and the Tied arch are open; the Railway truss waits for the Tied arch', () => {
    const p = progressOf(saveWith(['stone-arch', 'stone-viaduct']));
    expect(openWorld(p)).toEqual(['stone-arch', 'covered-truss', 'stone-viaduct', 'tied-arch']);
    expect(startState(p).next?.id).toBe('covered-truss');
  });

  it('AC-M18-31: every earlier level passed: all six are open, the stars are kept, and Continue leads to the Covered truss', () => {
    const passed = ['stone-arch', 'stone-viaduct', 'railway-truss'];
    const p = progressOf(saveWith(passed));
    expect(openWorld(p)).toEqual([...FIRST_SIX]);
    for (const id of passed) expect(p.stars(id), id).toBe(1);
    const s = startState(p);
    expect([s.kind, s.next?.id, s.master]).toEqual(['continue', 'covered-truss', false]);
    expect(s.stars.total).toBe(3 * (PACKS[0].levels.length + worldIds().length));
  });
});

describe('AC-M18-31: how the three levels open', () => {
  const gameWith = () => new Game(undefined, new Progress(storeOf(saveWith(worldIds())), allIds));
  const visit = (g: Game, id: string) => {
    const i = allIds.indexOf(id);
    expect(i, `the pack has "${id}"`).toBeGreaterThanOrEqual(0);
    g.navigate('levels');
    g.openLevel(i);
    expect(g.level.id).toBe(id);
    return { grid: g.builder.gridSize, note: g.gridNote, layRoad: g.editor.canLayRoad };
  };

  // Revised 2026-12-29 (M27: the Stone arch's walkthrough replaces its note, and Lay road is offered; the user agreed)
  it('AC-M18-31: the Covered truss opens on 0.5 m with no message; the Tied arch and the Steel arch on 0.25 m with the short one, once; Lay road offered', () => {
    const g = gameWith();
    expect(visit(g, 'stone-arch').note, 'fixture check: the first level on the finer grid; its walkthrough says it').toBe('');
    expect(visit(g, 'covered-truss')).toEqual({ grid: 0.5, note: '', layRoad: true });
    expect(visit(g, 'tied-arch')).toEqual({ grid: 0.25, note: 'again', layRoad: true });
    expect(visit(g, 'steel-arch')).toEqual({ grid: 0.25, note: 'again', layRoad: true });
    expect(visit(g, 'tied-arch').note, 'the second visit').toBe('');
  });

  it('AC-M18-31: passing a level leads to the next one in the pack’s order; the last level leads nowhere', () => {
    const ids = worldIds();
    expect(ids).toEqual(expect.arrayContaining([...NEW_IDS]));
    for (const [i, id] of ids.entries()) {
      const after = allIds[allIds.indexOf(id) + 1];
      expect(after, `after ${id}`).toBe(ids[i + 1]);
    }
  });
});
