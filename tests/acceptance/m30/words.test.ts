// M30, the new Help's words and the buckling card (docs/acceptance/M30-help.md). Logic only; the sheet is help.spec.ts.
//
// Contract for the build (src/learning/intros.ts):
//   BUILD_TIPS        gains "The goal" and "Stars and the badge" at the start (level 'first-crossing') and "Bridges of the world" at the end (level
//                     'cable-stayed'), each with its own picture. The Demos entry and Moving around (MOVING_TIP) are not in BUILD_TIPS.
//   MATERIAL_TIPS     the new words (AC-M30-04).
//   FORCE_TIPS        new, HelpTip[]: the seven entries of "Reading the forces", all level 'first-crossing', each with its own `picture`.
//   WORDS.help.forces 'Reading the forces'.
// The sheet (src/ui/help-panel.ts): tabs help-build, help-materials, help-buttons, help-forces (no help-demos), then help-close; each entry is a
// "help-item"; the Demos entry holds help-play-first and help-play-faster.
import { describe, expect, it } from 'vitest';
import { MATERIALS } from '../../../src/core/materials';
import { diagnose } from '../../../src/learning/diagnosis';
import * as intros from '../../../src/learning/intros';
import { cardInput } from '../../support/cards-m13';
import { diagnosisFixture, playOut } from '../../support/diagnosis';

const { BUILD_TIPS, MATERIAL_TIPS, MOVING_TIP, WORDS } = intros;
type Tip = { level: string; title: string; text: string; mouse?: string; picture?: string };
const plain = (s: string) => s.replace(/’/g, "'");

describe('AC-M30-02: How to build', () => {
  const tips = BUILD_TIPS.filter((t) => t.title !== 'Demos');

  it('AC-M30-02: its entries in order, with the level that brings each in; twelve entries at most with Demos and Moving around', () => {
    expect(tips.map((t) => t.title)).toEqual(['The goal', 'Stars and the badge', 'Road first', 'Triangles', 'Build taller', 'Mirror', 'Change a piece', 'Building below', 'Piers', 'Bridges of the world']);
    expect(tips.map((t) => t.level)).toEqual(['first-crossing', 'first-crossing', 'first-crossing', 'first-crossing', 'wider-gap', 'wider-gap', 'stronger-stuff', 'soft-ground', 'river-crossing', 'cable-stayed']);
    expect(MOVING_TIP.title).toBe('Moving around');
    expect(tips.length + 2).toBeLessThanOrEqual(12);
  });

  it('AC-M30-02: the new words, each with a picture of its own', () => {
    const of = (title: string) => (BUILD_TIPS as Tip[]).find((t) => t.title === title);
    const want = [
      ['The goal', 'Get all the traffic across without going over budget'],
      ['Stars and the badge', "Spend less to earn more stars. Match our engineer's cost for the badge"],
      ['Bridges of the world', 'Some start with towers in place. Keep the ship channel clear'],
    ];
    expect(want.map(([title]) => [title, plain(of(title)?.text ?? '')])).toEqual(want);
    const pictures = want.map(([title]) => of(title)!.picture);
    for (const p of pictures) expect(p).toContain('<svg');
    expect(new Set(pictures).size).toBe(3);
  });
});

describe('AC-M30-04: Materials say how long a piece can be', () => {
  it('AC-M30-04: each entry’s words, with the materials table’s own maximum length', () => {
    const want = (
      [
        ['Road', 'road', 'The only one wheels can roll on.'],
        ['Wood', 'wood', 'Light and cheap.'],
        ['Steel', 'steel', 'Much stronger than wood, at three times the price and weight.'],
        ['Cable', 'cable', 'Pulls, but never pushes.'],
        ['Stone', 'masonry', "Strong when it's squeezed, weak when it's stretched."],
      ] as const
    ).map(([title, id, lead]) => [title, `${lead} Up to ${MATERIALS[id].maxLength} m a piece`]);
    expect(MATERIAL_TIPS.map((t) => [t.title, plain(t.text)])).toEqual(want);
    expect([MATERIALS.road, MATERIALS.wood, MATERIALS.steel, MATERIALS.cable, MATERIALS.masonry].map((m) => m.maxLength), 'fixture check: the criterion’s numbers').toEqual([2, 2, 4, 10, 2]);
  });
});

describe('AC-M30-06: Reading the forces', () => {
  it('AC-M30-06: seven entries, word for word, each with a picture of its own, all there from the start', () => {
    const tips = (intros as unknown as { FORCE_TIPS?: Tip[] }).FORCE_TIPS ?? [];
    expect(tips.map((t) => [t.title, plain(t.text)])).toEqual([
      ['Stretched or squeezed?', 'Blue is stretched, red is squeezed. Neither is bad'],
      ['How hard?', 'Striped red is near its limit. Yellow is working hard. Green is far from reaching the limit'],
      ['Long pieces bend', 'Squeeze a long piece and it bends. The longer it is, the less it holds'],
      ['Estimate or test?', 'Estimate is a normal crossing. From your test is the moment it broke'],
      ['This bridge can move', 'Ringed joints are free to swing. Triangles hold them still'],
      ['Help me fix it', "If you don't pass: what to try, where it went wrong, why, and a slow Rewatch"],
      ['Pause and replay', 'Pause a test any time. Then replay it slowly, or step by step'],
    ]);
    for (const t of tips) {
      expect(t.level, t.title).toBe('first-crossing');
      expect(t.picture, t.title).toContain('<svg');
    }
    expect(new Set(tips.map((t) => t.picture)).size).toBe(7);
    expect((WORDS.help as Record<string, string>).forces).toBe('Reading the forces');
  });
});

describe('AC-M30-08: the buckling card', () => {
  const WHY = "A long piece that's being squeezed bends sideways and gives way, like a ruler pressed from both ends. The longer the piece, the less it can take.";
  const PHYSICS =
    'A long, slender member under compression bends sideways before it crushes. The longer a strut is, the less compression it can carry before it bends. Wood is weaker and more flexible than steel, which makes long wooden struts especially prone to it.';
  const card = (input: Parameters<typeof diagnose>[0]) => {
    const d = diagnose(input);
    return { rule: d.rule, card: d.card as unknown as { why: string; physics: string } };
  };

  it('AC-M30-08: under a vehicle and under its own weight: the new Why and physics, with no formula and no "quarter"', () => {
    const fx = diagnosisFixture('self-weight-buckle');
    const own = playOut(fx.level, fx.design);
    for (const input of [cardInput('buckling'), { level: fx.level, design: fx.design, result: own.result, vehicles: own.vehicles }]) {
      const d = card(input);
      expect(d.rule, 'fixture check').toBe('buckling');
      expect(d.card.why).toBe(WHY);
      expect(d.card.physics).toBe(PHYSICS);
      expect(`${d.card.why} ${d.card.physics}`).not.toMatch(/1\/L|∝|quarter|twice as long|square of/);
    }
  });
});
