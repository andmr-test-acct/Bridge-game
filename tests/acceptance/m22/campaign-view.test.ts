// M22 acceptance: the campaign view only reads (AC-M22-04). Reached as Game.campaignView. Its `best` and `last` give a
// design or null (Arch §5). The damaged and ill-fitting cases are AC-M21-01's and AC-M21-04's meanings.
import fs from 'node:fs';
import path from 'node:path';
import { expect, it } from 'vitest';
import { PACKS } from '../../../src/levels/packs';
import { PROGRESS_KEY } from '../../../src/storage/progress';
import { REPO_ROOT } from '../../support/repo';
import { Memory } from '../s01/fixtures';
import { campaignViewOf, levelIds, newGame } from './support/game';
import { FIRST, reference, roadOnly } from './support/saves';

// Revised 2027-01-01 (M37 adds the read-only offered method; the user agreed).
const METHODS = ['best', 'last', 'levelOpen', 'offered', 'ownStars', 'stars'] as const;
const main = PACKS.find((p) => p.id === 'main')!.levels.map((l) => l.id);
type Rec = Record<string, unknown>;

/** A campaign with these records, and a game on it. */
function campaign(records: Record<string, Rec>) {
  const memory = new Memory();
  const blank = { stars: 0, ownStars: 0, assistedStars: 0, hints: 0, best: null, last: null };
  const levels = Object.fromEntries(Object.entries(records).map(([id, r]) => [id, { ...blank, ...r }]));
  memory.json(PROGRESS_KEY, { version: 1, levels });
  const game = newGame(memory);
  return { memory, game };
}
const viewOf = (records: Record<string, Rec>) => {
  const c = campaign(records);
  return { ...c, view: campaignViewOf(c.game) as typeof c.game.campaignView };
};

it('AC-M22-04: the view has the six methods and nothing else', () => {
  const { view } = viewOf({});
  const names = new Set<string>();
  for (let o: object | null = view; o && o !== Object.prototype; o = Object.getPrototypeOf(o)) {
    for (const k of Object.getOwnPropertyNames(o)) if (k !== 'constructor') names.add(k);
  }
  expect([...names].sort()).toEqual([...METHODS]);
  for (const m of METHODS) expect(typeof view[m], m).toBe('function');
});

it('AC-M22-04: the CampaignView type is in src/sandbox/campaign-view.ts', () => {
  const file = path.join(REPO_ROOT, 'src/sandbox/campaign-view.ts');
  expect(fs.existsSync(file), 'src/sandbox/campaign-view.ts is missing').toBe(true);
  expect(fs.readFileSync(file, 'utf8')).toMatch(/export\s+(interface|type)\s+CampaignView\b/);
});

it('AC-M22-04: calling every method for every level writes and removes nothing', () => {
  const { view, memory } = viewOf({ [FIRST]: { stars: 3, ownStars: 3, best: { stars: 3, cost: 1, design: reference(FIRST) }, last: roadOnly(FIRST) } });
  memory.calls.length = 0;
  const before = new Map(memory.data);
  for (const id of [...levelIds, 'sandbox', 'sandbox:s1', 'nope']) for (const m of METHODS) view[m](id);
  expect(memory.calls).toEqual([]);
  expect(memory.data).toEqual(before);
});

const some: Record<string, Rec> = {
  [main[0]]: { stars: 3, ownStars: 3 },
  [main[1]]: { stars: 2, ownStars: 0, assistedStars: 2 },
  [main[2]]: { stars: 1, ownStars: 1 },
};
const all: Record<string, Rec> = Object.fromEntries(levelIds.map((id) => [id, { stars: 3, ownStars: 3 }]));
// Which levels are open, worked out by hand: the first; then the one after each starred level; the world pack needs
// eight main stars, so it stays shut until all are passed.
const cases: [string, Record<string, Rec>, string[]][] = [
  ['no stars', {}, [main[0]]],
  ['some stars', some, main.slice(0, 4)],
  ['all stars', all, levelIds],
];

for (const [label, records, open] of cases) {
  it(`AC-M22-04: with ${label}, stars, ownStars and levelOpen agree with Progress and the level selection, in both packs`, () => {
    const { view, game } = viewOf(records);
    for (const id of levelIds) {
      expect(view.stars(id), `stars ${id}`).toBe((records[id]?.stars as number) ?? 0);
      expect(view.ownStars(id), `ownStars ${id}`).toBe((records[id]?.ownStars as number) ?? 0);
      expect(view.levelOpen(id), `levelOpen ${id}`).toBe(open.includes(id));
    }
    for (const row of game.levelList()) {
      expect([view.stars(row.id), view.ownStars(row.id), view.levelOpen(row.id)], row.id).toEqual([row.stars, row.ownStars, row.unlocked]);
    }
  });
}

it('AC-M22-04: the view is live: after a pass it shows the new star', () => {
  const { view, game } = viewOf({});
  expect([view.stars(FIRST), view.levelOpen(main[1])]).toEqual([0, false]);
  game.progress.recordResult(FIRST, { stars: 2, cost: 100, design: reference(FIRST) as never });
  expect([view.stars(FIRST), view.ownStars(FIRST), view.levelOpen(main[1])]).toEqual([2, 2, true]);
  expect(view.best(FIRST)).toEqual(reference(FIRST));
});

const saved = () => ({ [FIRST]: { stars: 3, ownStars: 3, best: { stars: 3, cost: 2000, design: reference(FIRST) }, last: roadOnly(FIRST) } });

it('AC-M22-04: best and last give your saved designs', () => {
  const { view } = viewOf(saved());
  expect(view.best(FIRST)).toEqual(reference(FIRST));
  expect(view.last(FIRST)).toEqual(roadOnly(FIRST));
});

for (const kind of ['best', 'last'] as const) {
  it(`AC-M22-04: ${kind} returns a copy: changing it changes neither Progress nor the next copy`, () => {
    const { view, game } = viewOf(saved());
    const read = () => (kind === 'best' ? game.progress.best(FIRST)!.design : game.progress.last(FIRST)!);
    const original = structuredClone(read());
    const first = view[kind](FIRST)!;
    expect(first).toEqual(original);
    first.members.length = 0;
    first.joints[0].x = 99;
    expect(read()).toEqual(original);
    expect(view[kind](FIRST)).toEqual(original);
  });
}

const badDesigns: [string, unknown][] = [
  ['there is none', null],
  ['it is damaged (an empty object)', {}],
  ['it is damaged (members is null)', { schemaVersion: 1, joints: [], members: null }],
  ['it is damaged (a joint at x: null)', { schemaVersion: 1, joints: [{ id: 'J1', x: null, y: 0 }], members: [] }],
  ['it doesn’t fit its level (a piece ends on an unknown joint)', { schemaVersion: 1, joints: [], members: [{ id: 'M1', a: 'A1', b: 'nowhere', material: 'road' }] }],
  ['its origin is the solution', { ...reference(FIRST), origin: 'solution' }],
];

for (const [label, design] of badDesigns) {
  for (const kind of ['best', 'last'] as const) {
    it(`AC-M22-04: ${kind} is null when ${label}, never the bundled solution`, () => {
      // First crossing has a bundled solution of its own.
      const value = kind === 'best' && design !== null ? { stars: 3, cost: 2000, design } : design;
      const { view } = viewOf({ [FIRST]: { stars: 3, ownStars: 3, [kind]: value } });
      expect(view[kind](FIRST)).toBeNull();
    });
  }
}

for (const id of ['nope', 'sandbox', 'sandbox:s1']) {
  it(`AC-M22-04: ${id} has 0 stars, no designs and isn't open, even with a record saved under that name`, () => {
    const record = { stars: 3, ownStars: 3, best: { stars: 3, cost: 1, design: reference(FIRST) }, last: reference(FIRST) };
    const { view } = viewOf({ [id]: record });
    expect([view.stars(id), view.ownStars(id), view.best(id), view.last(id), view.levelOpen(id)]).toEqual([0, 0, null, null, false]);
  });
}
