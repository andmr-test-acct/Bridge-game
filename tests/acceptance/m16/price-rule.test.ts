// M19a revision (slice 2), 2026-12-22: AC-M16-08: the note teaches selling with the Erase tool (AC-M19-03).
// M16a acceptance: a pier's price comes from its water depth (AC-M16-01).
//
// Contract (docs/acceptance/M16-pier-placement.md, Conventions):
//   src/core/level.ts   PIER_BASE_PRICE = 1400, PIER_PRICE_PER_METRE = 500, pierPrice(water: number): number
//                       = 1400 + 500 × water, rounded to the nearest $50 (Math.round(x / 50) * 50, halves up).
//   loadLevel (src/core/level-schema.ts): on a level with a `riverbed`, each PierSlot keeps `bottomY` and `cost` as
//     required numbers, filled in: bottomY = the bed's height at x; cost = the slot's own `cost` if given, else
//     pierPrice(water). Two optional fields appear on such a level: `water` (metres, to 0.01) and, when the price came
//     from the rule, `priced: 'depth'`. Levels without a riverbed load exactly as before.
//   Everything that reads slot.cost (pierCost, Editor.cost(), Sell, the note, feasibility, the optimiser) is unchanged.
//   levelNoteText (src/ui/toolbar.ts), for a level with a riverbed (revises AC-M6-23; texts: check in play-test):
//     the description, then "Piers cost more in deeper water: $1,400, plus $500 for each metre of water. To buy a pier,
//     tap or click its price tag, or its outline in the water. To sell it, ...". If no slot is priced by depth, the
//     first sentence is "Each pier's price is on its tag." One-slot levels without a riverbed keep today's sentence.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { Editor } from '../../../src/core/editor';
import { PIER_BASE_PRICE, PIER_PRICE_PER_METRE, pierCost, pierPrice, type LevelSpec, type PierSlot } from '../../../src/core/level';
import { loadLevel } from '../../../src/core/level-schema';
import { LEVELS } from '../../../src/levels';
import { levelNoteText } from '../../../src/ui/toolbar';
import { REPO_ROOT } from '../../support/repo';
import { byId } from '../../support/level-ids';
import { bedLevel, bedRaw, beforeLevel } from './support/m16';

type Slot = PierSlot & { water?: number; priced?: string };
const slots = (l: LevelSpec) => (l.pierSlots ?? []) as Slot[];
const slot = (l: LevelSpec, id: string) => slots(l).find((s) => s.id === id)!;
const note = (l: unknown) => levelNoteText(l as Parameters<typeof levelNoteText>[0]);

describe('AC-M16-01: the price rule', () => {
  it('AC-M16-01: the constants are $1,400 and $500 a metre', () => {
    expect([PIER_BASE_PRICE, PIER_PRICE_PER_METRE]).toEqual([1400, 500]);
  });

  it('AC-M16-01: pierPrice(water) = 1400 + 500 × water, to the nearest $50, halves up', () => {
    expect(pierPrice(1)).toBe(1900);
    expect(pierPrice(1.5)).toBe(2150);
    expect(pierPrice(2.5)).toBe(2650);
    expect(pierPrice(4)).toBe(3400);
    expect(pierPrice(0)).toBe(1400);
    expect(pierPrice(1.05)).toBe(1950);
    expect(pierPrice(2.75)).toBe(2800);
  });
});

describe('AC-M16-01: a slot on a level with a riverbed is priced by its water', () => {
  it('AC-M16-01: (fixture check) the draft rivers have a riverbed and slots with neither bottomY nor cost', () => {
    for (const id of ['river-crossing', 'heavy-river'] as const) {
      const raw = bedRaw(id) as { riverbed?: unknown; pierSlots: Record<string, unknown>[] };
      expect(raw.riverbed, id).toBeDefined();
      for (const s of raw.pierSlots) expect(Object.keys(s).sort(), `${id} ${String(s.id)}`).toEqual(['id', 'x', 'y']);
    }
  });

  it('AC-M16-01: River crossing: P1 (4 m of water) $3,400, P2 and P3 (1.5 m) $2,150, each priced "by depth"', () => {
    const l = bedLevel('river-crossing');
    expect(slots(l).map((s) => [s.id, s.cost, s.water, s.bottomY, s.priced])).toEqual([
      ['P1', 3400, 4, -8.4, 'depth'],
      ['P2', 2150, 1.5, -5.9, 'depth'],
      ['P3', 2150, 1.5, -5.9, 'depth'],
    ]);
  });

  it('AC-M16-01: Heavy river: water 4, 1, 2.5, 2.5 and 1 m, prices $3,400, $1,900, $2,650, $2,650, $1,900', () => {
    const l = bedLevel('heavy-river');
    expect(slots(l).map((s) => [s.id, s.x, s.cost, s.water])).toEqual([
      ['P1', 10, 3400, 4],
      ['P2', 6, 1900, 1],
      ['P3', 8, 2650, 2.5],
      ['P4', 12, 2650, 2.5],
      ['P5', 14, 1900, 1],
    ]);
  });

  it('AC-M16-01: a slot with its own cost keeps it (and has no "priced" mark); the others are still priced by depth', () => {
    const raw = bedRaw('river-crossing') as { pierSlots: Record<string, unknown>[] };
    raw.pierSlots[1].cost = 1000;
    const l = loadLevel(raw) as LevelSpec;
    expect(slot(l, 'P2').cost).toBe(1000);
    expect(slot(l, 'P2').priced).toBeUndefined();
    expect(slot(l, 'P2').water, 'the water is still worked out').toBe(1.5);
    expect(slot(l, 'P3').cost).toBe(2150);
    expect(slot(l, 'P3').priced).toBe('depth');
  });

  it('AC-M16-01: a level without a riverbed loads exactly as before: its slot keeps its own cost and bottomY, with no water or priced field', () => {
    const raw = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'tests/fixtures/levels/m6-valid.json'), 'utf8')) as { pierSlots: Slot[] };
    const l = loadLevel(raw) as LevelSpec;
    expect(slots(l)).toEqual(raw.pierSlots);
    expect(slot(l, 'P1').cost).toBe(1500);
    expect('water' in slot(l, 'P1')).toBe(false);
    expect('priced' in slot(l, 'P1')).toBe(false);
    // And the frozen copies of today's rivers: one slot each, with its own cost and bottomY.
    for (const id of ['river-crossing', 'heavy-river'] as const) {
      const b = beforeLevel(id);
      expect(slots(b), id).toHaveLength(1);
      expect(typeof slot(b, 'P1').cost, id).toBe('number');
      expect('priced' in slot(b, 'P1'), id).toBe(false);
    }
  });
});

describe('AC-M16-01: everything that charges a price uses the loaded cost', () => {
  it('AC-M16-01: pierCost adds the loaded costs of the bought slots', () => {
    const l = bedLevel('heavy-river');
    expect(pierCost(l, ['P2', 'P5'])).toBe(3800);
    expect(pierCost(l, ['P1', 'P3', 'P4'])).toBe(3400 + 2650 + 2650);
    expect(pierCost(l, [])).toBe(0);
  });

  it('AC-M16-01: on the bundled River crossing, buying P2 adds exactly $2,150 to editor.cost(), and P1 $3,400', () => {
    const level = byId(LEVELS, 'river-crossing');
    expect(slots(level).map((s) => [s.id, s.cost]), 'fixture check: the bundled river has the three slots').toEqual([
      ['P1', 3400],
      ['P2', 2150],
      ['P3', 2150],
    ]);
    const e = new Editor(level);
    const base = e.cost();
    expect(e.buyPier('P2')).toMatchObject({ ok: true });
    expect(e.cost() - base).toBe(2150);
    expect(e.buyPier('P1')).toMatchObject({ ok: true });
    expect(e.cost() - base).toBe(2150 + 3400);
    e.undo();
    expect(e.cost() - base, 'one undo takes the pier back').toBe(2150);
  });

  it('AC-M16-01: on the draft rivers too: each slot adds exactly its price', () => {
    for (const id of ['river-crossing', 'heavy-river'] as const) {
      const level = bedLevel(id);
      for (const s of slots(level)) {
        const e = new Editor(level);
        const base = e.cost();
        e.buyPier(s.id);
        expect(e.cost() - base, `${id} ${s.id}`).toBe(s.cost);
        expect(s.cost, `${id} ${s.id}: the price rule`).toBe(pierPrice(s.water!));
      }
    }
  });
});

describe('AC-M16-01 / AC-M16-08: the level note', () => {
  const FIRST = 'Piers cost more in deeper water: $1,400, plus $500 for each metre of water.';

  it('AC-M16-08: several slots priced by depth: the description, then the depth sentence from the constants, then how to buy and sell', () => {
    const l = bedLevel('river-crossing');
    const t = note(l);
    expect(t.startsWith(`${l.description} ${FIRST} `), t).toBe(true);
    expect(t).toContain('tap or click its price tag');
    expect(t).toContain('To sell it, tap it with the Erase tool, or tap it again in the water.'); // M19a revision
    expect(t).not.toContain('press Delete'); // M19a revision
    expect(t).toContain("A joint you've already built at its top attaches to it when you buy it.");
    expect(t, 'no price of a single pier').not.toContain('$1,500');
    expect(t).not.toContain('dashed outline');
  });

  it('AC-M16-08: if no slot is priced by depth, the first sentence is "Each pier\'s price is on its tag."', () => {
    const raw = bedRaw('river-crossing') as { pierSlots: Record<string, unknown>[] };
    for (const s of raw.pierSlots) s.cost = 2000;
    const t = note(loadLevel(raw));
    expect(t).toContain("Each pier's price is on its tag.");
    expect(t).not.toContain('Piers cost more in deeper water');
    expect(t).toContain('tap or click its price tag');
  });

  it('AC-M16-08: a one-slot level without a riverbed keeps today\'s sentence', () => {
    const b = beforeLevel('river-crossing');
    const t = note(b);
    expect(t).toContain(`To buy the pier ($${slot(b, 'P1').cost.toLocaleString('en-US')}), tap or click its dashed outline.`);
    expect(t).not.toContain('Piers cost more in deeper water');
  });
});
