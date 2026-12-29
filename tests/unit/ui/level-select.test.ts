// The level selection (M20c2): its light, the picture's camera, and its cards on a fake DOM over the real Game. A unit test,
// not an integration one: it reads the world pack, which AC-M18-01 keeps out of tests/integration.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Game } from '../../../src/game';
import type { Design } from '../../../src/core/design';
import type { LoadedLevel } from '../../../src/core/level';
import { ALL_LEVELS, PACKS, type PackDef } from '../../../src/levels/packs';
import { Progress } from '../../../src/storage/progress';
import { drawPictures, pictureLog, pictureView } from '../../../src/ui/level-pictures';
import { mountLevelSelect } from '../../../src/ui/level-select';
import { selectorScene } from '../../../src/ui/opening-scene';
import { selectorLight } from '../../../src/ui/start-state';
import { recordingContext } from '../../support/fake-canvas';
import { FakeElement, fakeDocument } from '../../support/fake-dom';

const empty = { schemaVersion: 1, joints: [], members: [] } as Design;
const main = PACKS[0].levels;
/** The first `passed` main levels passed with two stars, at a cost above every engineer's cost unless told. */
function gameWith(passed: number, cost = 50_000): Game {
  const progress = new Progress(null, ALL_LEVELS.map((l) => l.id));
  for (const l of main.slice(0, passed)) progress.recordResult(l.id, { stars: 2, cost, design: empty, assisted: false });
  return new Game(ALL_LEVELS[0], progress);
}

describe('selectorLight', () => {
  it.each([1, 3, 4, 9])('is golden only when all %i main levels have a star', (n) => {
    const packs: PackDef[] = [{ ...PACKS[0], levels: main.slice(0, n) }];
    expect(selectorLight(gameWith(n - 1).progress, packs)).toBe('morning');
    expect(selectorLight(gameWith(n).progress, packs)).toBe('golden');
  });
});

describe('pictureView', () => {
  it.each([8, 12, 16])('keeps one scale for a %i m gap', (gap) => {
    expect(pictureView(0, gap, -3, 250).zoom).toBeCloseTo(640 / 24);
  });
  it.each([24, 28])('zooms out for a %i m gap', (gap) => {
    expect(pictureView(0, gap, -3, 250)).toMatchObject({ zoom: 640 / (gap + 8), center: { x: gap / 2 } });
  });
  it('puts the water line near the bottom, or 6 m down a deep canyon', () => {
    const bottom = (lineY: number) => {
      const v = pictureView(0, 8, lineY, 250);
      return v.center.y - 125 / v.zoom;
    };
    expect(bottom(-3)).toBeCloseTo(-3.5);
    expect(bottom(-20)).toBeCloseTo(-6);
  });
});

describe('the scene behind the cards', () => {
  it('has the near shore and no bridge or truck, in either light', () => {
    for (const light of ['morning', 'golden'] as const) {
      const svg = selectorScene(1024, 768, light);
      expect(svg).toContain(`data-light="${light}"`);
      expect(svg).toContain('data-part="near-tree"');
      for (const part of ['truss', 'truck', 'deck', 'viaduct']) expect(svg).not.toContain(`data-part="${part}"`);
    }
  });
});

describe('the cards on the page', () => {
  let frames: ((now: number) => void)[] = [];
  beforeEach(() => {
    frames = [];
    const doc = fakeDocument();
    doc.createElement = (tag: string) => {
      const e = new FakeElement(tag);
      if (tag === 'canvas') Object.assign(e, { getContext: () => recordingContext().ctx });
      return e;
    };
    Object.assign(FakeElement.prototype, {
      prepend(this: FakeElement, n: FakeElement) {
        this.append(n);
      },
      querySelector: () => null,
      insertAdjacentHTML() {},
    });
    Object.defineProperty(FakeElement.prototype, 'childElementCount', { get(this: FakeElement) { return this.children.length; }, configurable: true });
    vi.stubGlobal('document', doc);
    vi.stubGlobal('window', { innerWidth: 1024, innerHeight: 768, devicePixelRatio: 1, addEventListener() {}, removeEventListener() {} });
    vi.stubGlobal('requestAnimationFrame', (fn: (now: number) => void) => frames.push(fn));
    vi.stubGlobal('cancelAnimationFrame', () => (frames = []));
  });
  afterEach(() => vi.unstubAllGlobals());

  it('names open levels only, marks the next one, and draws one picture a frame', () => {
    const view = mountLevelSelect(gameWith(4));
    view.update(true);
    const root = view.screen as unknown as FakeElement;
    const tiles = root.all('level-tile');
    expect(tiles).toHaveLength(main.length);
    expect(tiles[4].attrs['aria-label']).toBe('First bridges, level 5, River crossing. Not played yet. Next level.');
    expect(tiles[5].attrs['aria-label']).toBe('First bridges, level 6, locked.');
    expect(tiles[0].attrs['aria-label']).toBe('First bridges, level 1, First crossing. 2 of 3 stars.');
    expect(root.all('level-next')).toHaveLength(1);
    expect(root.all('level-badge')).toHaveLength(0);
    expect(root.all('level-picture')).toHaveLength(5);
    expect(root.all('level-pack-dot').filter((d) => d.attrs['data-filled'] === 'true')).toHaveLength(4);
    while (frames.length) frames.shift()!(frames.length);
    expect(pictureLog.drawn).toEqual(main.slice(0, 5).map((l) => l.id));
    // Shown again: nothing is drawn twice.
    view.update(false);
    view.update(true);
    expect(frames).toEqual([]);
    view.dispose();
    drawPictures([]);
  });

  it('puts the engineer’s badge on a card whose badge you have, and in its spoken name (M17a)', () => {
    const view = mountLevelSelect(gameWith(2, main[0].engineerCost));
    view.update(true);
    const tiles = (view.screen as unknown as FakeElement).all('level-tile');
    // Level 1's figure is below level 2's, so both have it; level 3 isn't played.
    expect(tiles.map((t) => t.all('level-badge').length).slice(0, 3)).toEqual([1, 1, 0]);
    expect(tiles[0].attrs['aria-label']).toBe("First bridges, level 1, First crossing. 2 of 3 stars. Engineer's badge.");
    view.dispose();
    drawPictures([]);
  });

  it('follows an open collection with the bridges still to come, and a closed one with none (AC-M18-61)', () => {
    const world = PACKS[1].levels.length;
    const cards = (passed: number) => {
      const view = mountLevelSelect(gameWith(passed));
      view.update(true);
      const soon = (view.screen as unknown as FakeElement).all('level-soon');
      view.dispose();
      drawPictures([]);
      return soon;
    };
    // Revised 2026-12-29 (M18d2: two more levels; the user agreed): one placeholder is left, so the label is singular.
    const open = cards(8);
    expect(open).toHaveLength(10 - world);
    expect(open[0].attrs).toMatchObject({ role: 'img', 'aria-label': `${10 - world} more bridge${10 - world > 1 ? 's' : ''} coming soon` });
    for (const card of open.slice(1)) expect(card.attrs['aria-hidden']).toBe('true');
    // With fewer levels there are several: still one spoken line for all of them.
    const levels = PACKS[1].levels as LoadedLevel[];
    const last = levels.splice(7);
    try {
      const several = cards(8);
      expect(several).toHaveLength(3);
      expect(several[0].attrs).toMatchObject({ role: 'img', 'aria-label': '3 more bridges coming soon' });
      expect(several[1].attrs['aria-hidden']).toBe('true');
    } finally {
      levels.push(...last);
    }
    expect(cards(7)).toHaveLength(0);
  });
});
