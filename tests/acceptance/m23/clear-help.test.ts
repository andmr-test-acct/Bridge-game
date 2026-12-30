// The words for the parts players miss (AC-M23-57), and level 3's second hint (AC-M23-63). Data only; the sheet is clear-help.spec.ts.
import { describe, expect, it } from 'vitest';
import { MATERIALS } from '../../../src/core/materials';
import { BUILD_TIPS, BUTTONS, INTROS, MATERIAL_TIPS } from '../../../src/learning/intros';
import { ALL_LEVELS } from '../../../src/levels/packs';
import { CLEAR } from './support/clear';
import { loadFixture } from '../../support/game';

const tip = (list: typeof BUILD_TIPS, title: string) => list.find((t) => t.title === title);
const { change, piers, steel, select } = CLEAR.help;

describe('AC-M23-57: Help that says how', () => {
  it('AC-M23-57: Change a piece is new, from level 3, with a picture of its own; Piers, Steel and Select have new words', () => {
    const entry = tip(BUILD_TIPS, change[1]);
    expect([entry?.level, entry?.title, entry?.text]).toEqual(change);
    expect(entry!.picture, 'its own picture').toContain('<svg');
    const others = [...INTROS, ...BUILD_TIPS.filter((t) => t !== entry), ...MATERIAL_TIPS].map((t) => t.picture);
    expect(others).not.toContain(entry!.picture);
    expect([tip(BUILD_TIPS, 'Piers')?.level, tip(BUILD_TIPS, 'Piers')?.text]).toEqual(['river-crossing', piers]);
    expect([tip(MATERIAL_TIPS, 'Steel')?.level, tip(MATERIAL_TIPS, 'Steel')?.text]).toEqual(['stronger-stuff', steel]);
    expect(BUTTONS.flatMap((c) => c.rows).find(([name]) => name === 'Select')?.[1]).toBe(select);
  });

  it('AC-M23-57: they come in play order, so each shows once its level is open', () => {
    const order = ALL_LEVELS.map((l) => l.id);
    for (const list of [BUILD_TIPS, MATERIAL_TIPS]) {
      const at = list.map((t) => order.indexOf(t.level));
      expect(at).toEqual([...at].sort((a, b) => a - b));
    }
    // M30 revision (AC-M30-02): The goal, Stars and the badge and Bridges of the world.
    expect(BUILD_TIPS).toHaveLength(10);
  });

  it('AC-M23-57: what they say about steel is true in the materials table', () => {
    const [s, w] = [MATERIALS.steel, MATERIALS.wood];
    expect(tip(MATERIAL_TIPS, 'Steel')!.text).toContain('three times the price and weight');
    expect([s.costPerMetre / w.costPerMetre, s.massPerMetre / w.massPerMetre]).toEqual([3, 3]);
    expect(s.tensionCapacity / w.tensionCapacity).toBeGreaterThan(2);
    expect(s.compressionCapacity / w.compressionCapacity).toBeGreaterThan(2);
  });

  it('AC-M23-57: no words say where steel or a pier should go', () => {
    const words = [tip(BUILD_TIPS, change[1]), tip(BUILD_TIPS, 'Piers'), tip(MATERIAL_TIPS, 'Steel')].map((t) => t?.text);
    for (const text of words) {
      expect(text).toBeTruthy();
      // M30 revision (AC-M30-04): Steel's maximum length is a number, and says nothing about where.
      expect(text!.replace(/ Up to \d+ m a piece$/, '')).not.toMatch(/\b(middle|centre|top|bottom|ends?|sides?|under|above|below|deep|shallow|bank|first|second|both|two|\d)\b/i);
    }
  });
});

describe('AC-M23-63: level 3’s second hint', () => {
  const level = ALL_LEVELS.find((l) => l.id === 'stronger-stuff')! as unknown as { hints: { text: string[]; why: string[] } };

  it('AC-M23-63: it says what to look for, not where; hint 1 and both Whys stay', () => {
    const before = loadFixture<{ levels: Record<string, { text: string[]; why: string[] }> }>('m19/hint-wording.json').levels['stronger-stuff'];
    expect(level.hints.text).toEqual([before.text[0], CLEAR.level3Hint2]);
    expect(level.hints.why).toEqual(before.why);
    for (const text of level.hints.text) expect(text).not.toMatch(/\bmiddle\b/i);
  });
});
