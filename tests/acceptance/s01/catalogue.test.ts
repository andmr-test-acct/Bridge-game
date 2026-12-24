import { expect, it, vi } from 'vitest';
import { PACKS } from '../../../src/levels/packs';
import { catalogue } from '../../../src/sandbox/catalogue';
import { startOptions } from '../../../src/sandbox/start-options';
import { campaign } from './campaign';
import { refused, success } from './fixtures';

const first = { packId: 'main', levelId: 'first-crossing', name: 'First crossing', position: 1 };
const arch = { packId: 'world', levelId: 'stone-arch', name: 'Stone arch', position: 1 };
const outsiders = ['custom', 'sandbox', 'sandbox:s1', 'retired-level'];

it('AC-S1-09: no cleared levels gives an empty catalogue', () => {
  expect(catalogue(campaign().view)).toEqual([]);
});

it('AC-S1-09: an assisted star counts, a closed three-star level and an open zero do not', () => {
  const { view, stars, closed } = campaign();
  stars.set('wider-gap', 1).set('stone-viaduct', 2).set(first.levelId, 3);
  closed.add(first.levelId);
  expect(catalogue(view)).toEqual([
    { packId: 'main', levelId: 'wider-gap', name: 'Wider gap', position: 2 },
    { packId: 'world', levelId: 'stone-viaduct', name: 'Stone viaduct', position: 2 },
  ]);
});

it('AC-S1-09: all bundled levels appear once in pack order, excluding even starred outsiders', () => {
  const { view, stars } = campaign();
  const rows = PACKS.flatMap(pack => pack.levels.map(({ id, name }, i) =>
    ({ packId: pack.id, levelId: id, name, position: i + 1 })));
  for (const row of [...rows].reverse()) stars.set(row.levelId, 3);
  for (const id of outsiders) stars.set(id, 3);
  expect(catalogue(view)).toEqual(rows);
});

it('AC-S1-10: clearing a level refreshes both requests on the same view', () => {
  const { view, stars } = campaign();
  expect(catalogue(view)).toEqual([]);
  refused(startOptions(view, arch.levelId), /star|clear|eligible|open|unlock/i);
  stars.set(arch.levelId, 1);
  expect(catalogue(view)).toEqual([arch]);
  expect(success(startOptions(view, arch.levelId)).choices).toHaveLength(4);
});

for (const change of ['closed', 'lost its star']) {
  it(`AC-S1-10: no starts or design reads after a listed level ${change}`, () => {
    const { view, stars, closed } = campaign();
    stars.set(first.levelId, 3);
    expect(catalogue(view)).toEqual([first]);
    success(startOptions(view, first.levelId));
    view.best.mockClear();
    view.last.mockClear();
    if (change === 'closed') closed.add(first.levelId);
    else stars.set(first.levelId, 0);
    const result = startOptions(view, first.levelId);
    refused(result, /star|clear|eligible|open|lock|available/i);
    expect(result).not.toHaveProperty('choices');
    expect(view.best).not.toHaveBeenCalled();
    expect(view.last).not.toHaveBeenCalled();
    expect(catalogue(view)).toEqual([]);
  });
}

for (const id of outsiders) {
  it(`AC-S1-10: refuses ${id} even when the view reports stars and access`, () => {
    const { view, stars } = campaign();
    stars.set(id, 3);
    const result = startOptions(view, id);
    refused(result, /level|unknown|found|available|bundled|pack/i);
    expect(result).not.toHaveProperty('choices');
    expect(view.best).not.toHaveBeenCalled();
    expect(view.last).not.toHaveBeenCalled();
  });
}

it('AC-S1-10: listing needs no designs and only the selection can request Best and Last', () => {
  const { view, stars } = campaign();
  stars.set(first.levelId, 1).set(arch.levelId, 2);
  expect(catalogue(view)).toEqual([first, arch]);
  expect(view.best).not.toHaveBeenCalled();
  expect(view.last).not.toHaveBeenCalled();
  success(startOptions(view, arch.levelId));
  for (const read of [view.best, view.last]) {
    expect(read).toHaveBeenCalled();
    expect(read.mock.calls.every(([id]) => id === arch.levelId)).toBe(true);
  }
});

it('AC-S1-10: neither listing nor missing designs trigger hint or reference lookups', () => {
  const { view, stars } = campaign();
  stars.set(first.levelId, 1);
  const read = vi.fn();
  const restore: (() => void)[] = [];
  try {
    for (const pack of PACKS) {
      for (const level of [...pack.levels, ...pack.raw]) {
        for (const field of ['hints', 'reference']) {
          const descriptor = Object.getOwnPropertyDescriptor(level, field);
          if (!descriptor) continue;
          Object.defineProperty(level, field, { configurable: true, get: read });
          restore.push(() => Object.defineProperty(level, field, descriptor));
        }
      }
    }
    expect(restore.length).toBeGreaterThan(0);
    expect(catalogue(view)).toEqual([first]);
    const { choices } = success(startOptions(view, first.levelId));
    expect(choices.map(c => c.ok)).toEqual([true, true, false, false]);
    expect(read).not.toHaveBeenCalled();
  } finally {
    for (const reset of restore.reverse()) reset();
  }
});
