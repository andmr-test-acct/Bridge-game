// M29 part A, the logic (criteria in docs/acceptance/M29-golden-gate.md).
// Contract the build must provide:
// - docs/design/b090/akashi-card.svg: copied from origin/codex/m29-art, byte for byte.
// - src/levels/world/suspension.json: only `card` changes, keys in today's order; `card.picture` is that file without its last line break.
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { Design } from '../../../src/core/design';
import { DEFAULT_LEVEL } from '../../../src/core/level';
import { validateLevel } from '../../../src/core/level-schema';
import { Game } from '../../../src/game';
import { ALL_LEVELS } from '../../../src/levels/packs';
import { newSave, savePrefix } from '../../../src/sandbox/save-format';
import { PROGRESS_KEY, Progress } from '../../../src/storage/progress';
import { memory } from '../m24/support/continue';

const json = () => JSON.parse(fs.readFileSync('src/levels/world/suspension.json', 'utf8')) as { card: Record<string, unknown> };
const suspension = () => ALL_LEVELS.find((l) => l.id === 'suspension')!;
const sha = (s: string | Buffer) => createHash('sha256').update(s).digest('hex');
const ART = 'docs/design/b090/akashi-card.svg';

/** The approved words, in the card's key order (without the picture). */
const WORDS = {
  name: 'Akashi Kaikyo Bridge',
  place: 'Kobe, Japan',
  year: 'opened 1998',
  span: 'main span 1,991 m',
  why: 'The strait is a busy route for ships, so the main span had to be longer than 1,500 m. The strait is also known for its gales and storms.',
  more: ['George Washington Bridge, USA', 'Golden Gate Bridge, USA'],
  about: 'It links the city of Kobe to Awaji Island. When it was finished, its middle span was the longest of any suspension bridge in the world.',
  link: 'https://en.wikipedia.org/wiki/Akashi_Kaikyo_Bridge',
};

const start = (storage = memory()) =>
  ({ storage, game: new Game(DEFAULT_LEVEL, new Progress(storage, ALL_LEVELS.map((l) => l.id)), storage) });

/** Saved progress with every level before Suspension passed, and Suspension as given. */
function saved(suspensionRecord?: object) {
  const storage = memory();
  const passed = { stars: 1, ownStars: 1, assistedStars: 0, hints: 0, best: null, last: null };
  const levels: Record<string, object> = Object.fromEntries(ALL_LEVELS.filter((l) => l.id !== 'suspension').map((l) => [l.id, passed]));
  if (suspensionRecord) levels.suspension = suspensionRecord;
  storage.setItem(PROGRESS_KEY, JSON.stringify({ version: 1, levels }));
  return storage;
}

describe('M29 part A: the Akashi card', () => {
  it('AC-M29-01: Suspension’s card has the approved words, word for word, with its keys in today’s order', () => {
    const card = json().card;
    const { picture: _picture, ...words } = card;
    expect(words).toEqual(WORDS);
    expect(Object.keys(card)).toEqual(['name', 'place', 'year', 'span', 'why', 'more', 'about', 'picture', 'link']);
  });

  it('AC-M29-01: nothing else in the level file changes, and the card passes the level checks', () => {
    expect(validateLevel(json())).toEqual([]);
    const about = json().card.about as string;
    expect(about.length).toBe(135);
    expect(about).not.toContain(WORDS.year);
    expect(about).not.toContain(WORDS.span);
    // AC-S8-02's two values: the scenario (everything a Sandbox copy takes) is unchanged; the whole level is the one worked out
    // with only the card changed. A later milestone that changes Suspension on purpose revises the second.
    const save = newSave({ level: suspension(), packId: 'world', name: 'Baseline', start: 'empty', design: { schemaVersion: 1, joints: [], members: [] } }, 's1', '2026-12-30T00:00:00Z');
    expect(save.source.levelHash).toBe('1271e3ef');
    expect(sha(JSON.stringify(suspension()))).toBe('854f18cc8f1aa516f4eff1fd8af90ed758ce7e7642e9e417358d53c8dc54952d');
  });

  it('AC-M29-02: the card’s drawing is the supplied file, and differs from every other level’s', () => {
    expect(fs.existsSync(ART), ART).toBe(true);
    expect(sha(fs.readFileSync(ART)), 'the art as supplied').toBe('b5dfcfe61fdac235a4b69527b046c3e470dbbcae06c720ca7a5af791ec40ab56');
    const picture = json().card.picture as string;
    expect(picture).toBe(fs.readFileSync(ART, 'utf8').replace(/\n$/, ''));
    const others = ALL_LEVELS.filter((l) => l.id !== 'suspension' && l.card).map((l) => l.card!.picture);
    expect(others.length, 'fixture check: other cards').toBeGreaterThan(5);
    expect(others).not.toContain(picture);
  });

  it('AC-M29-03: Suspension passed before M29 keeps its stars, best cost and saved bridge, and its book page shows Akashi', () => {
    const design = suspension().reference as Design;
    const { game } = start(saved({ stars: 2, ownStars: 2, assistedStars: 0, hints: 0, best: { stars: 2, cost: 24_518, design }, last: design }));
    expect(game.progress.stars('suspension')).toBe(2);
    expect(game.progress.best('suspension')?.cost).toBe(24_518);
    expect(game.progress.last('suspension')?.members).toHaveLength(design.members.length);
    game.openBook('world');
    const entry = game.bookEntries().find((e) => e.levelId === 'suspension')!;
    expect(entry.state).toBe('open');
    expect(entry.card?.name).toBe(WORDS.name);
  });

  it('AC-M29-03: not passed yet, the page stays locked', () => {
    const { game } = start(saved());
    game.openBook('world');
    expect(game.bookPack, 'fixture check: the book is open').toBe('world');
    const entry = game.bookEntries().find((e) => e.levelId === 'suspension')!;
    expect(entry.state).toBe('locked'); // the screen shows a blank page for this (akashi.spec.ts)
    expect(entry.card?.name, 'fixture check: it is the new card that is hidden').toBe(WORDS.name);
  });

  it('AC-M29-03: a Sandbox copy made from Suspension before M29 still opens', () => {
    const before = fs.readFileSync('tests/fixtures/m29/suspension-sandbox-save.json', 'utf8');
    const storage = memory();
    storage.setItem(`${savePrefix}s1`, before);
    const { game } = start(storage);
    expect(json().card.name, 'fixture check: the card has changed since the save was made').toBe(WORDS.name);
    const opened = game.sandboxStore!.open('s1');
    expect(opened.ok ? '' : opened.reason, 'the old save opens').toBe('');
    game.navigate('build', { kind: 'sandbox-save', saveId: 's1' });
    expect(game.level.name).toBe('My suspension');
    expect(game.editor.design.members).toHaveLength((suspension().reference as Design).members.length);
  });
});
