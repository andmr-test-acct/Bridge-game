// Revised 2026-12-25 (M23, Help me fix it; the user agreed): the cards' fixes go, and with them the cable fix that depended on the level. What to try is the strip's (m23/fix-words and fix-tips.test.ts);
// What happened, the plain Why, the physics and See it's target are as they were.
// M13 acceptance: cards lead with plain words (AC-M13-19, logic part), and a deck that isn't Road gets its own card
// (AC-M13-20).
//
// Contract (docs/acceptance/M13-usability.md, Conventions "Cards"): Card gains `physics: string`, the M9 Why text
// unchanged; `why` is the plain lead of AC-M13-19's table, word for word, at most 3 sentences of at most 25 words,
// using none of: chord, ∝, moment, ÷, compression, tension, utilisation, capacity, kN, strut. What happened
// and See it are as in M9 (recorded in tests/fixtures/m13/m9-cards.json). vehicle-left-road gains the variant `not-road`, tried
// before `gap`.
// The inputs for each row are in tests/support/cards-m13.ts.
import { describe, expect, it } from 'vitest';
import { diagnose } from '../../../src/learning/diagnosis';
import { offEnding } from '../../support/diagnosis';
import { CARD_ROWS, cardInput, FORBIDDEN, M9_CARDS, NOT_ROAD_DESIGN, PLAIN, sentences, words, type CardRow } from '../../support/cards-m13';

type CardM13 = { title: string; what: string; why: string; physics: string };
const card = (row: CardRow) => {
  const d = diagnose(cardInput(row));
  return { ...d, card: d.card as unknown as CardM13 };
};

// ---- AC-M13-19 ----

describe('AC-M13-19: cards lead with plain words', () => {
  it('AC-M13-19: (fixture check) every row’s input gets its rule and variant, and M9’s cards are recorded for them', () => {
    const m9 = M9_CARDS();
    for (const row of CARD_ROWS) {
      const d = card(row);
      expect([d.rule, d.variant], row).toEqual([PLAIN[row].rule, PLAIN[row].variant]);
      if (row !== 'left-road-not-road') expect(m9[row], `${row} recorded`).toMatchObject({ rule: PLAIN[row].rule, variant: PLAIN[row].variant });
    }
  });

  for (const row of CARD_ROWS) {
    it(`AC-M13-19: ${row}: the plain lead, word for word`, () => {
      expect(card(row).card.why).toBe(PLAIN[row].why);
    });
  }

  it('AC-M13-19: every plain lead is at most 3 sentences of at most 25 words, and uses none of the forbidden words', () => {
    for (const row of CARD_ROWS) {
      const why = card(row).card.why;
      const ss = sentences(why);
      expect(ss.length, `${row}: ${ss.length} sentences`).toBeLessThanOrEqual(3);
      for (const s of ss) expect(words(s).length, `${row}: "${s}"`).toBeLessThanOrEqual(25);
      for (const w of FORBIDDEN) expect(why.toLowerCase(), `${row} uses "${w}"`).not.toContain(w.toLowerCase());
    }
    // The table itself keeps the rule (a check on the texts written out here).
    for (const [row, p] of Object.entries(PLAIN)) for (const w of FORBIDDEN) expect(p.why.toLowerCase(), `${row}: ${w}`).not.toContain(w.toLowerCase());
  });

  for (const row of CARD_ROWS.filter((r) => r !== 'left-road-not-road')) {
    it(`AC-M13-19: ${row}: The physics is M9’s Why, unchanged; What happened and See it are as before`, () => {
      const m9 = M9_CARDS()[row]!;
      const d = card(row);
      expect(d.card.physics).toBe(m9.why);
      expect(d.card.what).toBe(m9.what);
      expect(JSON.parse(JSON.stringify(d.seeIt))).toEqual(m9.seeIt);
    });
  }

  it('AC-M13-19: AC-M9-10’s key phrases are in The physics now', () => {
    const want: [CardRow, string][] = [
      // M30 revision (AC-M30-08): the formula is gone.
      ['buckling', 'The longer a strut is'],
      ['bottom-chord-tension', '÷ depth'],
      ['deck-overload', '÷ depth'],
      ['deck-overload', 'span'],
      ['mechanism', 'triangle'],
      ['anchor-pullout', 'pull-out capacity'],
      ['cable-slack-collapse', 'only pull'],
      ['left-road-gap', 'continuous'],
      ['left-road-end', 'continuous'],
      ['left-road-tilt', 'tilt'],
      ['stalled-slope', '25%'],
    ];
    for (const [row, phrase] of want) expect(card(row).card.physics, `${row}: "${phrase}"`).toContain(phrase);
  });

  // M23 revision: was the cable fix, on a level with cable and a high anchor. "More support" takes its place (AC-M23-43, fix-tips.test.ts).
  it('AC-M13-19: no card carries fixes', () => {
    for (const row of CARD_ROWS) expect(card(row).card, row).not.toHaveProperty('fixes');
  });
});

// ---- AC-M13-20 ----

describe('AC-M13-20: a deck that isn’t Road gets its own card', () => {
  it('AC-M13-20: First crossing with four wood members from A1 to A2 along the road: (fixture check) the car falls with nothing broken; the not-road variant', () => {
    const input = cardInput('left-road-not-road');
    expect(input.design.members.map((m) => m.material)).toEqual(['wood', 'wood', 'wood', 'wood']);
    expect([input.result.outcome, input.result.reason, input.result.failure], 'fixture check: the car left the road, nothing broke').toEqual(['lose', 'vehicle_fell', null]);
    const d = diagnose(input);
    expect([d.rule, d.variant]).toEqual(['vehicle-left-road', 'not-road']);
  });

  it('AC-M13-20: What happened and See it', () => {
    const input = cardInput('left-road-not-road');
    const car = input.vehicles[0];
    const d = diagnose(input);
    expect(d.card.what).toBe(`The road isn't continuous: from x = 0 m to x = 8 m your deck is wood, and wheels only roll on Road, so the car ${offEnding(car.state)}.`);
    expect(d.seeIt.kind).toBe('build');
    expect(d.seeIt.focus).toMatchObject({ kind: 'member' });
    expect([...(d.seeIt.focus?.ids ?? [])].sort()).toEqual(NOT_ROAD_DESIGN.members.map((m) => m.id).sort());
  });

  it('AC-M13-20: a real gap stays gap: members off the road line, or covering less than half the gap, don’t count', () => {
    expect(card('left-road-gap').variant, 'deck-gap: a missing road piece').toBe('gap');
    const input = cardInput('left-road-not-road');
    // Only one wood member along the road (2 m of the 8 m gap): less than half, so it's a gap.
    const one = { ...input, design: { ...input.design, joints: input.design.joints.filter((j) => j.id === 'J1'), members: input.design.members.filter((m) => m.id === 'M1') } };
    expect(diagnose(one).variant).toBe('gap');
  });
});
