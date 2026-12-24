import { assert, expect, it, vi } from 'vitest';
import { emptyDesign } from '../../../src/core/design';
import { Editor } from '../../../src/core/editor';
import { ALL_LEVELS } from '../../../src/levels/packs';
import type { CampaignView } from '../../../src/sandbox/campaign-view';
import { catalogue } from '../../../src/sandbox/catalogue';
import { startOptions } from '../../../src/sandbox/start-options';

function cleared(levelId: string) {
  const bridge = emptyDesign();
  const view: CampaignView = {
    levelOpen: () => true,
    stars: id => id === levelId ? 1 : 0,
    ownStars: () => 0,
    best: vi.fn(() => bridge),
    last: vi.fn(() => bridge),
  };
  return view;
}

it('rechecks access before reading either bridge and keeps the original pack number', () => {
  const view = cleared('stone-viaduct');
  expect(catalogue(view)).toMatchObject([{ packId: 'world', position: 2 }]);
  view.levelOpen = () => false;
  expect(catalogue(view)).toEqual([]);
  expect(startOptions(view, 'stone-viaduct')).toMatchObject({ ok: false });
  expect(startOptions(view, 'custom')).toMatchObject({ ok: false });
  expect(view.best).not.toHaveBeenCalled();
  expect(view.last).not.toHaveBeenCalled();
});

it('gives each start its own source geometry, materials and design', () => {
  const source = ALL_LEVELS.find(l => l.id === 'stone-arch')!;
  const view = cleared(source.id);
  const result = startOptions(view, source.id);
  assert(result.ok);
  const [empty, road, best, last] = result.choices;
  assert(empty.ok && road.ok && best.ok && last.ok);
  expect(road.design.members.length).toBeGreaterThan(0);
  expect(best.level).not.toHaveProperty('reference');
  expect(best.level).not.toHaveProperty('hints');
  best.level.anchors[0].x++;
  best.level.materials.pop();
  best.design.joints.push({ id: 'J1', x: 1, y: 0 });
  for (const other of [source, empty.level, road.level, last.level]) {
    expect(other.anchors).not.toEqual(best.level.anchors);
    expect(other.materials).toContain('masonry');
  }
  expect(last.design).toEqual(emptyDesign());
  expect(view.best(source.id)).toEqual(emptyDesign());
});

it('distinguishes a missing Best from a Last that fails import', () => {
  const view = cleared('first-crossing');
  view.best = () => null;
  view.last = () => ({ ...emptyDesign(), piers: ['missing'] });
  const result = startOptions(view, 'first-crossing');
  assert(result.ok);
  expect(result.choices.slice(2)).toMatchObject([
    { start: 'best', ok: false, reason: expect.stringMatching(/best/i) },
    { start: 'last', ok: false, reason: expect.stringMatching(/pier/i) },
  ]);
});

it('refuses an empty deck even if Lay road reports success', () => {
  const lay = vi.spyOn(Editor.prototype, 'layRoad').mockReturnValue({ ok: true, changed: true });
  try {
    const result = startOptions(cleared('first-crossing'), 'first-crossing');
    assert(result.ok);
    expect(result.choices.map(c => c.ok)).toEqual([true, false, true, true]);
  } finally {
    lay.mockRestore();
  }
});
