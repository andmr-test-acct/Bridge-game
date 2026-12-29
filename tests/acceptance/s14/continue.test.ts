// S14: Continue remembers your site (AC-S14-10), logic. CONTRACT for the build:
//   LastBridge and Resume take { kind: 'free'; site?: string }, where site is a site's level ID. The Sandbox site is recorded as
//   { kind: 'free' }, with no site, as today (M24's tests expect it). The record stays under M24's keys, and an older version
//   must still read it as the free build. How the site is written after "free" is the build's choice.
import { describe, expect, it } from 'vitest';
import { Game } from '../../../src/game';
import { ALL_LEVELS } from '../../../src/levels/packs';
import { CONTINUE_KEY, PROGRESS_KEY, Progress, type LastBridge, type StorageLike } from '../../../src/storage/progress';
import { resumeTarget } from '../../../src/ui/start-state';
import { memory } from '../m24/support/continue';
import { openSite } from './support';
import { NEW_SITES } from './table';

const IDS = ALL_LEVELS.map((l) => l.id);
const newGame = (storage = memory()) => {
  const progress = new Progress(storage as StorageLike, IDS);
  return { storage, progress, game: new Game(ALL_LEVELS[0], progress, storage) };
};
/** A real edit, different each time. */
const change = (game: Game, y = 1) => expect(game.editor.addMember({ x: 0, y: 0 }, { x: 1, y }, 'wood').ok, 'fixture check').toBe(true);
const siteOfResume = (game: Game) => {
  const resume = game.resume as { kind: string; site?: string } | null;
  expect(resume?.kind).toBe('free');
  return resume!.site;
};
/** What today's version makes of a stored record: an optional turn, then the kind before the first colon. */
const olderKind = (raw: string) => raw.replace(/^\d+\|/, '').split(':')[0];
const open = (game: Game, site?: string) => (game.openSandbox as (site?: string) => void).call(game, site);

describe('AC-S14-10: Continue remembers your site', () => {
  for (const row of NEW_SITES) {
    it(`AC-S14-10: a change on ${row.name} is remembered with its site, after a reload too, and opens it`, () => {
      const { game, progress, storage } = newGame();
      openSite(game, row.id);
      change(game);
      expect(progress.lastBridge).toEqual({ kind: 'free', site: row.id });
      const design = game.editor.design;
      const again = newGame(storage);
      expect(siteOfResume(again.game)).toBe(row.id);
      open(again.game, siteOfResume(again.game));
      expect([again.game.level.id, again.game.editor.design]).toEqual([row.id, design]);
    });
  }

  it('AC-S14-10: the latest free build wins, from one site to another and back to the Sandbox', () => {
    const { game, progress } = newGame();
    for (const [i, id] of ['sandbox:river', 'sandbox:wide', 'sandbox', 'sandbox:soft'].entries()) {
      openSite(game, id);
      change(game, 0.25 * (i + 1));
      expect(progress.lastBridge, id).toEqual(id === 'sandbox' ? { kind: 'free' } : { kind: 'free', site: id });
    }
  });

  it('AC-S14-10: an older version still reads the record as the free build, and the save’s format doesn’t change', () => {
    const { game, storage } = newGame();
    openSite(game, 'sandbox:river');
    change(game);
    expect(olderKind(storage.getItem(CONTINUE_KEY)!)).toBe('free');
    expect(Object.keys(JSON.parse(storage.getItem(PROGRESS_KEY)!))).toEqual(['version', 'levels']);
  });

  it('AC-S14-10: today’s record, which names no site, opens the Sandbox', () => {
    for (const raw of ['free', '3|free']) {
      const storage = memory();
      storage.setItem(CONTINUE_KEY, raw);
      const { game } = newGame(storage);
      open(game, siteOfResume(game));
      expect(game.level.id, raw).toBe('sandbox');
    }
  });

  it('AC-S14-10: a record naming a site that isn’t there opens the Sandbox', () => {
    const { progress, storage } = newGame();
    progress.lastBridge = { kind: 'free', site: 'sandbox:nowhere' } as LastBridge;
    expect(storage.getItem(CONTINUE_KEY), 'fixture check: the record names the site').toContain('nowhere');
    const { game } = newGame(storage);
    expect(resumeTarget(new Progress(storage as StorageLike, IDS), () => null)?.kind).toBe('free');
    open(game, siteOfResume(game));
    expect(game.level.id).toBe('sandbox');
  });
});
