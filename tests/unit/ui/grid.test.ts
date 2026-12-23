// M20a: the grid's size, the message about the finer one, and the top bar's height (AC-M20-19, 22, 24).
import { describe, expect, it } from 'vitest';
import { Editor } from '../../../src/core/editor';
import { ALL_LEVELS } from '../../../src/levels/packs';
import { GRID_KEY, Progress } from '../../../src/storage/progress';
import { Builder } from '../../../src/ui/builder';
import { sizesFor } from '../../../src/ui/layout';

describe('the grid size', () => {
  it('is set by setGrid, and cycleGrid steps on from it', () => {
    const b = new Builder(new Editor(ALL_LEVELS[0]));
    b.setGrid(0.25);
    expect(b.gridSize).toBe(0.25);
    b.cycleGrid();
    expect(b.gridSize).toBe(1);
  });
});

describe("the finer grid's message", () => {
  const storage = (refuse = false) => {
    const data = new Map<string, string>();
    return {
      data,
      getItem: (k: string) => data.get(k) ?? null,
      removeItem: (k: string) => void data.delete(k),
      setItem: (k: string, v: string) => {
        if (refuse) throw new Error('refused');
        data.set(k, v);
      },
    };
  };

  it('is full the first time, a reminder at another level, then nothing, and is remembered', () => {
    const s = storage();
    const p = new Progress(s, []);
    expect([p.seeGrid('a'), p.seeGrid('a'), p.seeGrid('b'), p.seeGrid('b')]).toEqual(['first', '', 'again', '']);
    expect(s.data.get(GRID_KEY)).toBe('a,b');
    expect(new Progress(s, []).seeGrid('a')).toBe('');
  });

  it('is remembered by the page when saving is refused or there is no storage', () => {
    for (const s of [storage(true), null]) {
      const p = new Progress(s, []);
      expect([p.seeGrid('a'), p.seeGrid('a'), p.seeGrid('b')]).toEqual(['first', '', 'again']);
    }
  });
});

describe("the top bar's largest height", () => {
  it('is 104 px from 1000 px wide, and free to grow below that', () => {
    for (const width of [1000, 1024, 1366]) expect(sizesFor({ width, height: 768 }).topBar).toBe(104);
    expect(sizesFor({ width: 768, height: 1024 }).topBar).toBe(Infinity);
  });
});
