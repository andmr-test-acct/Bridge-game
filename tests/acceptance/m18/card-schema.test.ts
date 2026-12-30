// M18b3 copy of tests/acceptance/m18/card-schema.test.ts: AC-M18-16 with the two fields M18b3 adds (`about`, `picture`, AC-M18-46): GOOD has them and the card fixtures are the b3 ones (world-card-b3-1 and -2, which have them). Everything else is identical. Changed lines end `// M18b3 revision`.
// M18b1 acceptance: the bridge card in the level file (AC-M18-16). Logic only.
//
// Contract (docs/acceptance/M18-real-bridges.md, Conventions (M18b1) "The card field" and AC-M18-16):
//   src/core/level.ts: `interface BridgeCard { name; place; year; span; why; more: string[]; link: string }` (link: M18b1 revision 2026-12-20) and `LevelSpec.card?: BridgeCard`.
//   validateLevel(raw) (src/core/level-schema.ts) returns, for a bad card, these exact strings (one per problem):
//     `card.<field>: must be a non-empty string`            (missing or empty name, place, year, span or why)
//     `card.<field>: is <n> characters long (at most <max>)` (name, place 40; year, span 32; why 240)
//     `card.more: must be a list of at most 4 names`          (more is not a list, or has over 4 entries)
//     `card.more[<i>]: write it as "<name>, <country>"`       (an entry without a comma-separated country)
//     `card.more[<i>]: is <n> characters long (at most 48)`
//     `card.link: must be a link to a page on en.wikipedia.org` (missing, or not "https://en.wikipedia.org/wiki/<page>"; at most 120 characters)
//   loadLevel throws a LevelError whose message contains them (as for any schema error).
//   validate-levels: a level whose `pack` is "world" and that has no card fails with the message
//     `card: every level in the Bridges of the world pack needs a card`; both the library (validateLevelFully(raw)'s report, in a
//     failed check's message) and the CLI (`--dir <folder>`, which takes the pack from each file's `pack` field) must show it. A main
//     level (no card) is unaffected. (Assumed: the rule lives in validateLevelFully; if it lives only in the CLI, the library test
//     below fails and says so.)
//   The build keeps `card` (stripCalibration removes only `calibration`; compactLevelJson keeps it), and loadLevel accepts the compact form.
//   Every level in WORLD_LEVEL_JSON has a card; the Stone arch's and Stone viaduct's verified items are pinned (not their `why`).
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { loadLevel, migrateLevel, validateLevel } from '../../../src/core/level-schema';
import { WORLD_LEVEL_JSON } from '../../../src/levels/world';
import { validateLevelFully } from '../../../src/validation/validate';
import { compactLevelJson, stripCalibration } from '../../../tools/lib/strip-calibration';
import { REPO_ROOT } from '../../support/repo';
import { npmScript, tempDir, writeLevels } from '../../support/validation';

type Json = Record<string, unknown>;
const fixture = (n: 1 | 2): Json => JSON.parse(fs.readFileSync(path.join(REPO_ROOT, `tests/fixtures/m18/world-card-b3-${n}.json`), 'utf8')) as Json;
const plain = (n: 1 | 2): Json => JSON.parse(fs.readFileSync(path.join(REPO_ROOT, `tests/fixtures/m18/world-fixture-${n}.json`), 'utf8')) as Json;
const GOOD = { name: 'Fixture Bridge One', place: 'Testville, Nowhere', year: 'built 1900', span: 'one span, 8 m', why: 'A short line.', more: ['Bridge Alpha, Land A'], link: 'https://en.wikipedia.org/wiki/Arch_bridge', about: 'A short line about the bridge.', picture: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 120"><path d="M0 0h10v10z" fill="#aabbcc" stroke="none"/></svg>' }; // M18b3 revision
const withCard = (card: unknown): Json => ({ ...plain(1), card });
const errorsOf = (raw: unknown): string[] => validateLevel(migrateLevel(raw));
const cardErrors = (card: unknown) => errorsOf(withCard(card)).filter((e) => e.startsWith('card'));
const cardIn = (raw: unknown) => (loadLevel(raw) as unknown as { card?: Json }).card;
const x = (n: number) => 'x'.repeat(n);

describe('AC-M18-16: loadLevel and the card', () => {
  it('AC-M18-16: fixture check: the fixture level validates with no errors, with and without its card', () => {
    expect(errorsOf(fixture(1))).toEqual([]);
    expect(errorsOf(plain(1))).toEqual([]);
    expect(errorsOf(withCard(GOOD))).toEqual([]);
  });

  it('AC-M18-16: loadLevel keeps a card unchanged (every field, in order); a level without one loads as today (no card field), main levels included', () => {
    expect(cardIn(withCard(GOOD))).toEqual(GOOD);
    expect((cardIn(fixture(2)) as { more: string[] }).more, 'an empty `more` is allowed').toEqual([]);
    expect('card' in loadLevel(plain(1))).toBe(false);
    const main = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'src/levels/l01.json'), 'utf8')) as Json;
    expect(main.card, 'fixture check: First crossing has no card').toBeUndefined();
    expect(cardIn(main)).toBeUndefined();
  });

  it('AC-M18-16: a missing or empty field: "card.<field>: must be a non-empty string", for each of name, place, year, span and why', () => {
    for (const f of ['name', 'place', 'year', 'span', 'why']) {
      const missing = { ...GOOD } as Json;
      delete missing[f];
      expect(cardErrors(missing), `${f} missing`).toEqual([`card.${f}: must be a non-empty string`]);
      expect(cardErrors({ ...GOOD, [f]: '' }), `${f} empty`).toEqual([`card.${f}: must be a non-empty string`]);
    }
  });

  it('AC-M18-16: too long: "card.<field>: is <n> characters long (at most <max>)": name and place 40, year and span 32, why 240; the limit itself is allowed', () => {
    const limits: [string, number][] = [['name', 40], ['place', 40], ['year', 32], ['span', 32], ['why', 240]];
    for (const [f, max] of limits) {
      expect(cardErrors({ ...GOOD, [f]: x(max) }), `${f} at ${max}`).toEqual([]);
      expect(cardErrors({ ...GOOD, [f]: x(max + 1) }), `${f} at ${max + 1}`).toEqual([`card.${f}: is ${max + 1} characters long (at most ${max})`]);
    }
    expect(cardErrors({ ...GOOD, why: x(300) })).toEqual(['card.why: is 300 characters long (at most 240)']);
  });

  it('AC-M18-16: `more`: at most 4 entries ("card.more: must be a list of at most 4 names"); each "<name>, <country>"; each at most 48 characters', () => {
    const entry = (i: number) => `Bridge ${i}, Land`;
    expect(cardErrors({ ...GOOD, more: [] })).toEqual([]);
    expect(cardErrors({ ...GOOD, more: [1, 2, 3, 4].map(entry) })).toEqual([]);
    expect(cardErrors({ ...GOOD, more: [1, 2, 3, 4, 5].map(entry) })).toEqual(['card.more: must be a list of at most 4 names']);
    expect(cardErrors({ ...GOOD, more: 'Rialto Bridge, Italy' }), 'a string is not a list').toEqual(['card.more: must be a list of at most 4 names']);
    expect(cardErrors({ ...GOOD, more: ['Rialto Bridge, Italy', 'Rialto Bridge'] })).toEqual(['card.more[1]: write it as "<name>, <country>"']);
    expect(cardErrors({ ...GOOD, more: ['Rialto Bridge, Italy', 7] })).toEqual(['card.more[1]: write it as "<name>, <country>"']);
    const long = `${x(46)}, Land`; // M18b1 revision (arithmetic: x(45) is 51 characters; the user agreed the fix 2026-12-20)
    expect(long.length).toBe(52);
    expect(cardErrors({ ...GOOD, more: [long] })).toEqual(['card.more[0]: is 52 characters long (at most 48)']);
    expect(cardErrors({ ...GOOD, more: [`${x(42)}, Land`] }), "48 characters is allowed").toEqual([]);
  });

  it('AC-M18-16: `link` (Revised 2026-12-20): required, "https://en.wikipedia.org/wiki/<page>", at most 120 characters; else "card.link: must be a link to a page on en.wikipedia.org"', () => {
    const msg = ['card.link: must be a link to a page on en.wikipedia.org'];
    const { link: _omit, ...noLink } = GOOD;
    void _omit;
    expect(cardErrors(noLink), 'missing').toEqual(msg);
    for (const bad of ['', 'http://en.wikipedia.org/wiki/Arch_bridge', 'https://example.com/wiki/Arch_bridge', 'https://en.wikipedia.org/', 'https://en.wikipedia.org/wiki/', 7]) {
      expect(cardErrors({ ...GOOD, link: bad }), String(bad)).toEqual(msg);
    }
    const base = 'https://en.wikipedia.org/wiki/';
    expect(cardErrors({ ...GOOD, link: base + x(120 - base.length) }), '120 characters is allowed').toEqual([]);
    expect(cardErrors({ ...GOOD, link: base + x(121 - base.length) }), '121 is too long').toEqual(msg);
    expect(cardErrors({ ...GOOD, link: 'https://en.wikipedia.org/wiki/Alc%C3%A1ntara_Bridge' }), 'an encoded page name').toEqual([]);
  });

  it('AC-M18-16: loadLevel throws, with the card message in it', () => {
        expect(() => loadLevel(withCard({ ...GOOD, name: '' }))).toThrowError(/card\.name: must be a non-empty string/);
  });
});

describe('AC-M18-16: validate-levels needs a card on every world level', () => {
  it('AC-M18-16: the library: a world level with no card fails with "card: every level in the Bridges of the world pack needs a card"; with a card it passes', { timeout: 60_000 }, () => {
    expect(plain(1).pack, 'fixture check: the level is a world level').toBe('world');
    const bad = validateLevelFully(plain(1));
    expect(bad.status).toBe('fail');
    expect(bad.checks.filter((c) => c.status === 'fail').map((c) => c.message).join('\n')).toContain('card: every level in the Bridges of the world pack needs a card');
    const good = validateLevelFully(fixture(1));
    expect(good.status, good.checks.map((c) => c.message).join('\n')).not.toBe('fail');
  });

  it('AC-M18-16: the CLI: --dir with a world level and no card exits 1 with the message; with a card, and a main level with none, exit 0', { timeout: 90_000 }, () => {
    const mainLevel = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'src/levels/l01.json'), 'utf8')) as Json;
    const run = (name: string, raw: Json) => npmScript('validate-levels', ['--dir', writeLevels(tempDir('m18-card-'), { [`${name}.json`]: raw })], 60_000);
    const none = run('none', plain(1));
    expect(none.status, none.stdout + none.stderr).toBe(1);
    expect(none.stdout + none.stderr).toContain('card: every level in the Bridges of the world pack needs a card');
    const some = run('some', fixture(1));
    expect(some.status, some.stdout + some.stderr).toBe(0);
    expect(some.stdout + some.stderr).not.toContain('needs a card');
    const main = run('main', mainLevel);
    expect(main.status, main.stdout + main.stderr).toBe(0);
    expect(main.stdout + main.stderr, 'AC-M10-13: the main pack’s output is unchanged').not.toMatch(/card/i);
  });
});

describe('AC-M18-16: the build keeps the card', () => {
  const text = JSON.stringify({ ...fixture(1), calibration: { bestCost: 1, design: { schemaVersion: 1, joints: [], members: [] }, seed: 1, steps: 1, optimiser: 1 } });
  it('AC-M18-16: stripCalibration drops `calibration` and keeps `card`', () => {
    const out = JSON.parse(stripCalibration(text)) as Json;
    expect(out.calibration, 'fixture check: calibration really was there to strip').toBeUndefined();
    expect(JSON.parse(text).calibration).toBeDefined();
    expect(out.card).toEqual(fixture(1).card);
  });

  it('AC-M18-16: the compact form (AC-M18-08) round-trips the card: compactLevelJson keeps it, and loadLevel of the result has the same card', () => {
    const compact = JSON.parse(compactLevelJson(text)) as Json;
    expect((compact.reference as Json).j, 'fixture check: the reference really is in compact form').toBeDefined();
    expect(compact.card).toEqual(fixture(1).card);
    expect(cardIn(compact)).toEqual(fixture(1).card);
  });
});

describe('AC-M18-16: every world level has a card that passes validation', () => {
  const levels = WORLD_LEVEL_JSON as Json[];
  const byId = (id: string) => levels.find((l) => l.id === id) as (Json & { card?: Json }) | undefined;

  it('AC-M18-16: the pack holds at least the Stone arch and the Stone viaduct (the Railway truss is M18b2), and each has a card with no schema error', () => {
    expect(levels.length).toBeGreaterThanOrEqual(2);
    expect(levels.map((l) => l.id)).toEqual(['stone-arch', 'covered-truss', 'stone-viaduct', 'tied-arch', 'railway-truss', 'steel-arch', 'cable-stayed', 'cantilever', 'suspension']); // M18d2 revision
    for (const l of levels) {
      expect(l.card, `${String(l.id)} has a card`).toBeDefined();
      expect(errorsOf(l).filter((e) => e.startsWith('card')), String(l.id)).toEqual([]);
      expect(cardIn(l)).toEqual(l.card);
    }
  });

  it('AC-M18-16: the Stone arch’s verified items: Alcántara Bridge, over the Tagus, Spain, built 104 to 106 AD, largest arch 28.8 m, more: Rialto Bridge, Italy', () => {
    expect(byId('stone-arch')!.card).toMatchObject({ name: 'Alcántara Bridge', place: 'over the Tagus, Spain', year: 'built 104 to 106 AD', span: 'largest arch 28.8 m', more: ['Rialto Bridge, Italy', 'Pont du Gard, France'], /* M18b3 revision (2026-12-22, play-test: a few similar bridges) */ link: 'https://en.wikipedia.org/wiki/Alc%C3%A1ntara_Bridge' });
  });

  it('AC-M18-16: the Stone viaduct’s verified items: Charles Bridge, Prague, Czechia, built 1357 to 1402, 16 arches, 516 m long, more including Pont du Gard (its why is not pinned: to source)', () => {
    const card = byId('stone-viaduct')!.card as Json & { more: string[] };
    expect(card).toMatchObject({ name: 'Charles Bridge', place: 'Prague, Czechia', year: 'built 1357 to 1402', span: '16 arches, 516 m long', link: 'https://en.wikipedia.org/wiki/Charles_Bridge' });
    expect(card.more.some((m) => m.startsWith('Pont du Gard'))).toBe(true);
    expect(typeof card.why).toBe('string');
  });
});
