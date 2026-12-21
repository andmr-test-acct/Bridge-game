// M18b3 acceptance: `about` and `picture` in the card schema (AC-M18-46). Logic only (plus validate-levels run as a command).
//
// Contract (docs/acceptance/M18-real-bridges.md, Conventions (M18b3) "Card fields" and AC-M18-46), on top of M18b1's card (AC-M18-16):
//   BridgeCard gains `about: string` and `picture: string`, both required on a world level's card. validateLevel(raw) returns these
//   exact strings, one per problem:
//     `card.about: must be a non-empty string`               (missing, empty or not a string)
//     `card.about: is <n> characters long (at most 200)`
//     `card.picture: must be a non-empty string`
//     `card.picture: is <n> bytes long (at most 2048)`       (UTF-8 bytes, not characters)
//     `card.picture: must start with <svg and use viewBox="0 0 200 120"`
//     `card.picture: <name> is not allowed`                  (an element or attribute outside the lists; <name> as written, e.g. "text")
//     `card.picture: colours must be #rrggbb or none`        (any fill or stroke value that is neither)
//   loadLevel keeps both fields unchanged; a card with a problem makes loadLevel throw (message contains it).
//   validate-levels (library validateLevelFully(raw) and CLI `--dir <folder>`): a world level whose card lacks `about` or `picture`
//   reports `card: every level in the Bridges of the world pack needs about and picture` (in a failed check's message), whether or
//   not the schema also reports the field; the CLI exits 1. A main level is unchanged. (Assumed: a missing field is reported both
//   ways; see the report.)
//   stripCalibration and compactLevelJson keep the whole card; loadLevel of the compact form has the same card.
// The fixture levels are tests/fixtures/m18/world-card-b3-1.json and -2.json (M18b1's card fixtures with `about` and `picture`).
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { loadLevel, migrateLevel, validateLevel } from '../../../src/core/level-schema';
import { validateLevelFully } from '../../../src/validation/validate';
import { compactLevelJson, stripCalibration } from '../../../tools/lib/strip-calibration';
import { REPO_ROOT } from '../../support/repo';
import { npmScript, tempDir, writeLevels } from '../../support/validation';

type Json = Record<string, unknown>;
const read = (name: string): Json => JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'tests/fixtures/m18', name), 'utf8')) as Json;
const fixture = (n: 1 | 2): Json => read(`world-card-b3-${n}.json`);
const plain = (): Json => read('world-fixture-1.json');
const GOOD = fixture(1).card as Json;
const withCard = (card: unknown): Json => ({ ...plain(), card });
const errorsOf = (raw: unknown): string[] => validateLevel(migrateLevel(raw));
const cardErrors = (card: unknown) => errorsOf(withCard(card)).filter((e) => e.startsWith('card'));
const cardIn = (raw: unknown) => (loadLevel(raw) as unknown as { card?: Json }).card;
const without = (f: string): Json => {
  const c = { ...GOOD };
  delete c[f];
  return c;
};
const picture = (inner: string, head = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 120">') => `${head}${inner}</svg>`;
const BYTES = (s: string) => Buffer.byteLength(s, 'utf8');
const OK = picture('<path d="M0 0h10v10z" fill="#aabbcc" stroke="none"/>');
const MSG_START = 'card.picture: must start with <svg and use viewBox="0 0 200 120"';
const MSG_COLOUR = 'card.picture: colours must be #rrggbb or none';
const WORLD_MSG = 'card: every level in the Bridges of the world pack needs about and picture';

/** A valid picture of exactly `n` bytes (padding in a path's `d`). */
function pictureOfBytes(n: number): string {
  const base = picture('<path d="M0 0" fill="none"/>');
  const pad = n - BYTES(base);
  return picture(`<path d="M0 0${' '.repeat(pad)}" fill="none"/>`);
}

describe('AC-M18-46: loadLevel and the two new card fields', () => {
  it('AC-M18-46: fixture check: the fixture cards have about and picture, and validate with no errors; the picture is small and valid', () => {
    for (const n of [1, 2] as const) {
      const c = fixture(n).card as Json;
      expect(typeof c.about, `fixture ${n} about`).toBe('string');
      expect(typeof c.picture, `fixture ${n} picture`).toBe('string');
      expect(BYTES(c.picture as string)).toBeLessThan(600);
      expect(errorsOf(fixture(n)), `fixture ${n}`).toEqual([]);
    }
    expect(errorsOf(withCard({ ...GOOD, picture: OK }))).toEqual([]);
    expect(BYTES(pictureOfBytes(2048)), 'the padding helper is exact').toBe(2048);
  });

  it('AC-M18-46: loadLevel accepts a card with both fields and keeps them unchanged', () => {
    const card = cardIn(fixture(1)) as Json;
    expect(card.about).toBe(GOOD.about);
    expect(card.picture).toBe(GOOD.picture);
    expect(card).toEqual(GOOD);
    expect(cardIn(withCard({ ...GOOD, picture: OK })), 'a different picture comes back unchanged').toMatchObject({ picture: OK });
  });

  it('AC-M18-46: a missing, empty or non-string `about` or `picture`: "card.<field>: must be a non-empty string"', () => {
    for (const f of ['about', 'picture']) {
      const msg = [`card.${f}: must be a non-empty string`];
      expect(cardErrors(without(f)), `${f} missing`).toEqual(msg);
      expect(cardErrors({ ...GOOD, [f]: '' }), `${f} empty`).toEqual(msg);
      expect(cardErrors({ ...GOOD, [f]: 7 }), `${f} a number`).toEqual(msg);
    }
  });

  it('AC-M18-46: `about` is at most 200 characters: 200 is allowed; 201 gives "card.about: is 201 characters long (at most 200)"', () => {
    expect(cardErrors({ ...GOOD, about: 'x'.repeat(200) })).toEqual([]);
    expect(cardErrors({ ...GOOD, about: 'x'.repeat(201) })).toEqual(['card.about: is 201 characters long (at most 200)']);
    expect(cardErrors({ ...GOOD, about: 'x'.repeat(260) })).toEqual(['card.about: is 260 characters long (at most 200)']);
  });

  it('AC-M18-46: `picture` is at most 2,048 bytes: 2,048 is allowed; 2,049 gives "card.picture: is 2049 bytes long (at most 2048)"; bytes, not characters', () => {
    expect(cardErrors({ ...GOOD, picture: pictureOfBytes(2048) })).toEqual([]);
    expect(cardErrors({ ...GOOD, picture: pictureOfBytes(2049) })).toEqual(['card.picture: is 2049 bytes long (at most 2048)']);
    // 1,100 two-byte characters: 1,100 characters but 2,200 bytes more than the base.
    const wide = picture(`<path d="M0 0${'é'.repeat(1100)}" fill="none"/>`);
    expect(wide.length, 'fixture check: fewer than 2,048 characters').toBeLessThan(2048);
    expect(BYTES(wide), 'fixture check: more than 2,048 bytes').toBeGreaterThan(2048);
    expect(cardErrors({ ...GOOD, picture: wide })).toContain(`card.picture: is ${BYTES(wide)} bytes long (at most 2048)`);
  });

  it('AC-M18-46: it must start with <svg and use viewBox="0 0 200 120": anything else gives the one message', () => {
    for (const bad of [
      '<div></div>',
      'hello',
      '<path d="M0 0"/>',
      '<svg xmlns="http://www.w3.org/2000/svg"><path d="M0 0" fill="none"/></svg>',
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path d="M0 0" fill="none"/></svg>',
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 121"><path d="M0 0" fill="none"/></svg>',
    ]) {
      expect(cardErrors({ ...GOOD, picture: bad }), bad).toEqual([MSG_START]);
    }
    expect(cardErrors({ ...GOOD, picture: '<svg viewBox="0 0 200 120"><path d="M0 0" fill="none"/></svg>' }), 'xmlns is optional').toEqual([]);
  });

  it('AC-M18-46: an element or attribute outside the lists: "card.picture: <name> is not allowed" (text, script, image, style, href, onclick, fill-rule, a gradient)', () => {
    const cases: [string, string][] = [
      [picture('<text x="1" y="1">hi</text>'), 'text'],
      [picture('<script>alert(1)</script>'), 'script'],
      [picture('<image href="x.png" width="10" height="10"/>'), 'image'],
      [picture('<style>path{fill:red}</style>'), 'style'],
      [picture('<linearGradient id="g"/>'), 'linearGradient'],
      [picture('<path d="M0 0" fill="none" style="fill:#ff0000"/>'), 'style'],
      [picture('<path d="M0 0" fill="none" onclick="alert(1)"/>'), 'onclick'],
      [picture('<path d="M0 0" fill="none" id="a"/>'), 'id'],
      [picture('<path d="M0 0" fill="none" fill-rule="evenodd"/>'), 'fill-rule'],
      [picture('<g><use href="#a"/></g>'), 'use'],
    ];
    for (const [pic, name] of cases) {
      const errs = cardErrors({ ...GOOD, picture: pic });
      expect(errs, `${name} in ${pic}`).toContain(`card.picture: ${name} is not allowed`);
      expect(errs.every((e) => e.startsWith('card.picture:')), 'only picture errors').toBe(true);
    }
  });

  it('AC-M18-46: every element and attribute in the lists is accepted together (so the lists are exactly as written)', () => {
    const pic =
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 120">' +
      '<g transform="translate(1 1)" opacity="0.9"><rect x="1" y="1" width="9" height="9" rx="1" ry="1" fill="#112233" stroke="none"/>' +
      '<circle cx="5" cy="5" r="2" fill="none" stroke="#445566" stroke-width="2"/><ellipse cx="9" cy="9" rx="3" ry="2" fill="#778899"/>' +
      '<line x1="0" y1="0" x2="9" y2="9" stroke="#001122" stroke-linecap="round"/><polyline points="0,0 5,5 9,0" fill="none" stroke="#334455" stroke-linejoin="round"/>' +
      '<polygon points="0,0 5,5 9,0" fill="#556677"/><path d="M0 0h5z" fill="none" stroke="#99aabb"/></g></svg>';
    expect(cardErrors({ ...GOOD, picture: pic })).toEqual([]);
  });

  it('AC-M18-46: a `fill` or `stroke` that is not #rrggbb or none: "card.picture: colours must be #rrggbb or none"', () => {
    for (const bad of ['red', '#fff', 'rgb(1,2,3)', 'url(#g)', '#12345g', 'currentColor', '#1234567', '']) {
      expect(cardErrors({ ...GOOD, picture: picture(`<path d="M0 0" fill="${bad}"/>`) }), `fill ${bad}`).toEqual([MSG_COLOUR]);
      expect(cardErrors({ ...GOOD, picture: picture(`<path d="M0 0" fill="none" stroke="${bad}"/>`) }), `stroke ${bad}`).toEqual([MSG_COLOUR]);
    }
    expect(cardErrors({ ...GOOD, picture: picture('<path d="M0 0" fill="none" stroke="#a1B2c3"/>') }), 'hex digits in either case').toEqual([]);
  });

  it('AC-M18-46: loadLevel throws, with the picture message in it', () => {
    expect(() => loadLevel(withCard({ ...GOOD, picture: picture('<text>hi</text>') }))).toThrowError(/card\.picture: text is not allowed/);
    expect(() => loadLevel(withCard(without('about')))).toThrowError(/card\.about: must be a non-empty string/);
  });
});

describe('AC-M18-46: validate-levels needs about and picture on every world level', () => {
  it('AC-M18-46: the library: a world level whose card lacks about, picture or both fails with the world message; with both it does not', { timeout: 90_000 }, () => {
    expect(plain().pack, 'fixture check: a world level').toBe('world');
    const text = (raw: Json) => {
      const r = validateLevelFully(raw);
      return { status: r.status, text: r.checks.filter((c) => c.status === 'fail').map((c) => c.message).join('\n') };
    };
    for (const [what, card] of [['no about', without('about')], ['no picture', without('picture')], ['neither', (() => { const c = without('about'); delete c.picture; return c; })()]] as const) {
      const r = text(withCard(card));
      expect(r.status, what).toBe('fail');
      expect(r.text, what).toContain(WORLD_MSG);
    }
    const good = validateLevelFully(fixture(1));
    expect(good.status, good.checks.map((c) => c.message).join('\n')).not.toBe('fail');
    expect(good.checks.map((c) => c.message).join('\n')).not.toContain(WORLD_MSG);
  });

  it('AC-M18-46: the CLI: --dir with a world level lacking about or picture exits 1 with the message; with both, and a main level, exit 0 and the main output has no card words', { timeout: 120_000 }, () => {
    const mainLevel = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'src/levels/l01.json'), 'utf8')) as Json;
    const run = (name: string, raw: Json) => npmScript('validate-levels', ['--dir', writeLevels(tempDir('m18b3-card-'), { [`${name}.json`]: raw })], 100_000);
    for (const f of ['about', 'picture']) {
      const r = run(`no-${f}`, withCard(without(f)));
      expect(r.status, `${f}: ${r.stdout + r.stderr}`).toBe(1);
      expect(r.stdout + r.stderr).toContain(WORLD_MSG);
    }
    const ok = run('ok', fixture(1));
    expect(ok.status, ok.stdout + ok.stderr).toBe(0);
    expect(ok.stdout + ok.stderr).not.toContain('needs about and picture');
    const main = run('main', mainLevel);
    expect(main.status, main.stdout + main.stderr).toBe(0);
    expect(main.stdout + main.stderr, 'AC-M10-13: the main pack’s output is unchanged').not.toMatch(/card|picture|about/i);
  });
});

describe('AC-M18-46: the build keeps both fields', () => {
  const text = JSON.stringify({ ...fixture(1), calibration: { bestCost: 1, design: { schemaVersion: 1, joints: [], members: [] }, seed: 1, steps: 1, optimiser: 1 } });

  it('AC-M18-46: stripCalibration drops `calibration` and keeps the whole card, about and picture included', () => {
    const out = JSON.parse(stripCalibration(text)) as Json;
    expect(out.calibration, 'fixture check: calibration really was there to strip').toBeUndefined();
    expect(JSON.parse(text).calibration).toBeDefined();
    expect((out.card as Json).about).toBe(GOOD.about);
    expect((out.card as Json).picture).toBe(GOOD.picture);
    expect(out.card).toEqual(GOOD);
  });

  it('AC-M18-46: the compact form round-trips both: compactLevelJson keeps them, and loadLevel of the result has the same card', () => {
    const compact = JSON.parse(compactLevelJson(text)) as Json;
    expect((compact.reference as Json).j, 'fixture check: the reference really is in compact form').toBeDefined();
    expect(compact.card).toEqual(GOOD);
    expect(cardIn(compact)).toEqual(GOOD);
  });
});
