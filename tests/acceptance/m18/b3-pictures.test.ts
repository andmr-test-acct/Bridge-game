// M18b3 acceptance: the three drawings (AC-M18-47, logic half) and the three `about` lines (AC-M18-48). Logic only.
//
// Contract (docs/acceptance/M18-real-bridges.md, AC-M18-47 and 48):
//   Each world level's card.picture passes the card schema (AC-M18-46), is 800 to 2,048 bytes, and differs from the others.
//   Each card.about is at most 200 characters and contains neither the card's `year` nor `span` text verbatim.
//   The levels checked are the world levels in src/levels/world/ (WORLD_LEVEL_JSON): the Stone arch and the Stone viaduct, and the
//   Railway truss once M18b2 adds it (until then it is checked in its proposed form in tests/fixtures/m18/pictures-b3.json, the
//   three drawings and lines this slice proposes; the build may copy them or draw its own; the rendering half is b3-pictures.spec.ts).
//   Facts in the lines are checked by the manual sign-off, not here.
import { describe, expect, it } from 'vitest';
import { migrateLevel, validateLevel } from '../../../src/core/level-schema';
import { WORLD_LEVEL_JSON } from '../../../src/levels/world';
import { bytes, cardOfRaw, PICTURE_IDS, proposed, shippedWorldRaw, type Json } from './support/m18b3-pictures';

// A level with a given card, to run the schema over just that card.
const base = JSON.parse(JSON.stringify(shippedWorldRaw()['stone-arch'] ?? {})) as Json;
const cardErrors = (card: unknown) => validateLevel(migrateLevel({ ...base, card })).filter((e) => e.startsWith('card'));
const GOOD_TEXT = { name: 'N', place: 'P', year: 'built 1900', span: 'one span', why: 'W', more: [], link: 'https://en.wikipedia.org/wiki/Arch_bridge' };
const worldLevels = () => (WORLD_LEVEL_JSON as Json[]).map((l) => ({ id: String(l.id), card: cardOfRaw(l) }));

describe('AC-M18-47: the three drawings', () => {
  it('AC-M18-47: fixture check: the proposed drawings and the stone-arch level file (which the schema check borrows) are there', () => {
    expect(Object.keys(proposed()).sort()).toEqual([...PICTURE_IDS].sort());
    expect(Object.keys(base).length, 'the stone-arch level file exists').toBeGreaterThan(5);
    expect(cardErrors({ ...GOOD_TEXT, about: 'A line.', picture: proposed()['stone-arch'].picture })).toEqual([]);
  });

  it('AC-M18-47: the proposed drawings (Stone arch, Stone viaduct, Railway truss) each pass the card schema, are 800 to 2,048 bytes, and differ', () => {
    const all = PICTURE_IDS.map((id) => ({ id, ...proposed()[id] }));
    for (const p of all) {
      expect(cardErrors({ ...GOOD_TEXT, about: p.about, picture: p.picture }), p.id).toEqual([]);
      expect(bytes(p.picture), `${p.id} size`).toBeGreaterThanOrEqual(800);
      expect(bytes(p.picture), `${p.id} size`).toBeLessThanOrEqual(2048);
    }
    expect(new Set(all.map((p) => p.picture)).size, 'three different drawings').toBe(3);
  });

  it('AC-M18-47: every shipped world level has a picture that passes the schema, is 800 to 2,048 bytes, and differs from every other level’s (the Stone arch and the Stone viaduct at least)', () => {
    const levels = worldLevels();
    expect(levels.map((l) => l.id), 'the world pack lists the Stone arch, then the Stone viaduct').toEqual(expect.arrayContaining(['stone-arch', 'stone-viaduct']));
    for (const l of levels) {
      const pic = l.card.picture;
      expect(typeof pic, `${l.id} has a picture`).toBe('string');
      expect(cardErrors({ ...GOOD_TEXT, about: 'A line.', picture: pic }), l.id).toEqual([]);
      expect(bytes(pic!), `${l.id} size`).toBeGreaterThanOrEqual(800);
      expect(bytes(pic!), `${l.id} size`).toBeLessThanOrEqual(2048);
    }
    expect(new Set(levels.map((l) => l.card.picture)).size, 'all different').toBe(levels.length);
  });

  it('AC-M18-47: the picture is part of the level file, as the build ships it (no separate file): src/levels/world/<id>.json has card.picture as a string', () => {
    for (const id of ['stone-arch', 'stone-viaduct']) {
      const card = cardOfRaw(shippedWorldRaw()[id]);
      expect(typeof card.picture, id).toBe('string');
      expect(card.picture!.startsWith('<svg'), id).toBe(true);
    }
  });
});

describe('AC-M18-48: the three about lines', () => {
  const cards = () => [
    ...PICTURE_IDS.map((id) => ({ where: `proposed ${id}`, about: proposed()[id].about, year: id === 'railway-truss' ? 'built 1882' : id === 'stone-arch' ? 'built 104 to 106 AD' : 'built 1357 to 1402', span: id === 'railway-truss' ? 'wrought-iron through truss' : id === 'stone-arch' ? 'largest arch 28.8 m' : '16 arches, 516 m long' })),
    ...worldLevels().map((l) => ({ where: `shipped ${l.id}`, about: l.card.about as string, year: l.card.year as string, span: l.card.span as string })),
  ];

  it('AC-M18-48: fixture check: the proposed lines and the shipped cards’ lines exist as non-empty strings', () => {
    const all = cards();
    expect(worldLevels().map((l) => l.id), 'the shipped Stone arch and Stone viaduct have cards').toEqual(expect.arrayContaining(['stone-arch', 'stone-viaduct']));
    for (const c of all) {
      expect(typeof c.about, c.where).toBe('string');
      expect(c.about.length, c.where).toBeGreaterThan(20);
      expect(c.year.length, `${c.where} year`).toBeGreaterThan(0);
      expect(c.span.length, `${c.where} span`).toBeGreaterThan(0);
    }
  });

  it('AC-M18-48: each about line is at most 200 characters and contains neither the card’s year nor its span text verbatim', () => {
    for (const c of cards()) {
      expect(c.about.length, `${c.where} length`).toBeLessThanOrEqual(200);
      expect(c.about, `${c.where} repeats the year`).not.toContain(c.year);
      expect(c.about, `${c.where} repeats the span`).not.toContain(c.span);
    }
  });

  it('AC-M18-48: the Railway truss’s span is the phrase "wrought-iron through truss" (agreed 2026-12-20), in its card when the level exists', () => {
    const l = worldLevels().find((q) => q.id === 'railway-truss');
    if (l) expect(l.card.span).toBe('wrought-iron through truss');
    else expect(PICTURE_IDS).toContain('railway-truss'); // M18b2 adds the level; until then there is nothing to read
  });
});
