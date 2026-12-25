// Revised 2026-12-25 (the user's play-test: AC-M23-21): cards up to 140 characters, new words.
// M23 slice 1: the words are the approved ones (AC-M23-03), all from tests/fixtures/m23/words.json. Contract: support/game.ts.
import { describe, expect, it } from 'vitest';
import { forPointer, INTROS, WORDS as OURS } from '../../../src/learning/intros';
import { ALL_LEVELS } from '../../../src/levels/packs';
import { levelNoteText } from '../../../src/ui/toolbar';
import { CARD_LEVELS, CARDS, DESCRIPTIONS, say, SLICE_2, WORDS } from './support/words';

const level = (id: string) => ALL_LEVELS.find((l) => l.id === id)!;
// The pointer is new, so the type is widened for today's code.
const note = levelNoteText as (l: Parameters<typeof levelNoteText>[0], pointer?: string) => string;

describe('AC-M23-03: the words', () => {
  for (const id of CARD_LEVELS)
    it(`AC-M23-03: ${id}: its card says exactly what was approved, in at most 140 characters, with a picture`, () => {
      const card = INTROS.find((i) => i.level === id);
      expect({ title: card?.title, unlock: card?.unlock ?? null, text: card?.text }).toEqual(CARDS[id]);
      expect(card!.text.length).toBeLessThanOrEqual(140);
      expect(card!.picture).toContain('<svg');
    });

  it('AC-M23-03: every card in the game has approved words', () => {
    expect(INTROS.map((i) => i.level).filter((id) => !CARD_LEVELS.includes(id) && !(id in SLICE_2.card))).toEqual([]);
  });

  it('AC-M23-03: the other words', () => {
    expect(OURS).toMatchObject(WORDS);
  });

  it('AC-M23-03: "tap" by touch, "click" by mouse, whichever case', () => {
    const text = 'Tap its price tag. To sell it, tap it with Erase.';
    expect(forPointer(text, 'touch')).toBe(text);
    expect(forPointer(text, 'pen')).toBe(text);
    expect(forPointer(text, 'mouse')).toBe('Click its price tag. To sell it, click it with Erase.');
  });

  for (const [id, text] of Object.entries(DESCRIPTIONS))
    it(`AC-M23-03: ${id}: the level’s description`, () => {
      expect(level(id).description).toBe(text);
    });

  it('AC-M23-03: the side note on a river: the description, what piers cost, and how to sell one', () => {
    for (const id of ['river-crossing', 'heavy-river', 'stone-viaduct'])
      for (const pointer of ['mouse', 'touch'])
        expect(note(level(id), pointer), `${id}, ${pointer}`).toBe(`${level(id).description} ${WORDS.pierPrice} ${say(WORDS.pierSell, pointer === 'touch')}`);
    expect(note(level('soft-ground')), 'a level without piers').toBe(DESCRIPTIONS['soft-ground']);
  });

  it('AC-M23-03: no level says "Steel is allowed" or "Cables are allowed" any more', () => {
    expect(ALL_LEVELS.length, 'fixture check').toBeGreaterThanOrEqual(13);
    for (const l of ALL_LEVELS) expect(note(l), l.id).not.toMatch(/\b(is|are) allowed\b/i);
  });
});
