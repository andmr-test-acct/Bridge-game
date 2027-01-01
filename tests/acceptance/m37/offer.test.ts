// M37, the logic: which bridge is offered from a level (AC-M37-06), choosing one for Survive (AC-M37-07) and leaving your campaign
// alone (AC-M37-09).
//
// CONTRACT for the build (docs/acceptance/M37-bring-your-bridge.md, "For the builder"):
//   Progress.lastPass(levelId): Design | null      kept as levels[id].lastPass by recordResult when the run earned a star
//   CampaignView.offered(levelId): Design | null   the bridge Survive brings in from that level
//   DestroyRoom.choose(null, 'level:<levelId>') and choose(null, 'discover:<bridgeId>'); room.bridge.ready is that ID
//   Game.bringBridge.saveCopy(name): { ok } and Game.bringBridge.trySurvive(), both from a passed result
import { assert, describe, expect, it } from 'vitest';
import type { Design } from '../../../src/core/design';
import { vehicleChoiceOf } from '../../../src/core/vehicles';
import { BRIDGES } from '../../../src/discover/bridges';
import { ALL_LEVELS, PACKS } from '../../../src/levels/packs';
import { CONTINUE_KEY, Progress, SANDBOX_CONTINUE_KEY, type StorageLike } from '../../../src/storage/progress';
import { levelIds, newGame, run, type M22Game } from '../m22/support/game';
import { key, Memory } from '../s01/fixtures';
import { dearer, fromSolution, helped, misfit, own, PROGRESS, rawLevel, reference, saveFile, type PlainDesign, type Rec } from './fixtures';

const FIRST = 'first-crossing';
const RIVER = 'river-crossing';

interface Bring {
  saveCopy(name: string): { ok: boolean };
  trySurvive(): void;
}
const bring = (game: M22Game): Bring => {
  const b = (game as unknown as { bringBridge?: Bring }).bringBridge;
  assert(b, 'Game.bringBridge is missing');
  return b;
};

function setup(records: Record<string, Rec> = {}) {
  const memory = new Memory();
  memory.data.set(PROGRESS, JSON.stringify(saveFile(records)));
  const game = newGame(memory);
  return { memory, game };
}

function offered(game: M22Game, id: string): Design | null {
  const view = game.campaignView as unknown as { offered?(id: string): Design | null };
  assert(typeof view?.offered === 'function', 'CampaignView.offered is missing');
  return view.offered(id);
}

const lastPass = (progress: Progress, id: string): Design | null => {
  const p = progress as unknown as { lastPass?(id: string): Design | null };
  assert(typeof p.lastPass === 'function', 'Progress.lastPass is missing');
  return p.lastPass.call(progress, id);
};

describe('AC-M37-06: which bridge is offered from a level', () => {
  it('AC-M37-06: your best, not your latest pass or your latest bridge', () => {
    const best = reference(FIRST);
    const { game } = setup({ [FIRST]: { ...own(best, dearer(FIRST, 2)), lastPass: dearer(FIRST) } });
    expect(offered(game, FIRST)).toEqual(best);
  });

  it('AC-M37-06: passed only with help: the bridge you last passed it with, even if changed since', () => {
    const { game } = setup({ [FIRST]: helped(dearer(FIRST, 2), dearer(FIRST)) });
    expect(offered(game, FIRST)).toEqual(dearer(FIRST));
  });

  it('AC-M37-06: passed with help before this change: your latest bridge there', () => {
    const { game } = setup({ [FIRST]: helped(dearer(FIRST, 2)) });
    expect(offered(game, FIRST)).toEqual(dearer(FIRST, 2));
  });

  it('AC-M37-06: never a bridge copied from the solution hint', () => {
    const { game } = setup({ [FIRST]: helped(fromSolution(FIRST)), [RIVER]: helped(fromSolution(RIVER), fromSolution(RIVER)), 'wider-gap': own(reference('wider-gap')) });
    expect(offered(game, 'wider-gap'), 'fixture check: an own bridge is offered').not.toBeNull();
    expect(offered(game, FIRST)).toBeNull();
    expect(offered(game, RIVER)).toBeNull();
  });

  it('AC-M37-06: nothing from a level without a star, or a bridge that no longer fits', () => {
    const unpassed: Rec = { stars: 0, ownStars: 0, assistedStars: 0, hints: 0, best: null, last: reference(FIRST) };
    const { game } = setup({ [FIRST]: unpassed, [RIVER]: own(misfit(RIVER)), 'wider-gap': own(reference('wider-gap')) });
    expect(offered(game, 'wider-gap'), 'fixture check').not.toBeNull();
    expect(offered(game, FIRST)).toBeNull();
    expect(offered(game, RIVER)).toBeNull();
  });

  it('AC-M37-06: a pass is kept as your latest pass, help or not, and a failed test isn’t', () => {
    const memory = new Memory();
    const progress = new Progress(memory as unknown as StorageLike, levelIds);
    const record = (design: PlainDesign, stars: 0 | 1, assisted = false) =>
      progress.recordResult(FIRST, { stars, cost: 5000, design: design as Design, assisted });
    record(reference(FIRST), 1);
    expect(lastPass(progress, FIRST)).toEqual(reference(FIRST));
    record(dearer(FIRST), 1, true);
    expect(lastPass(progress, FIRST), 'a pass with help counts').toEqual(dearer(FIRST));
    record(dearer(FIRST, 2), 0);
    expect(lastPass(progress, FIRST)).toEqual(dearer(FIRST));
    expect(lastPass(new Progress(memory as unknown as StorageLike, levelIds), FIRST), 'kept after a reload').toEqual(dearer(FIRST));
  });
});

const ALL_PASSED = Object.fromEntries(levelIds.map((id) => [id, own(reference(id))]));

function inSurvive(records: Record<string, Rec> = ALL_PASSED) {
  const { memory, game } = setup(records);
  game.navigate('destroy', { kind: 'sandbox-copy' });
  const room = () => game.destroy!;
  const choose = (ready: string) => room().choose(null, ready);
  const edit = (design: PlainDesign) => {
    room().edit();
    game.editor.restore(design as Design);
    room().leaveEdit();
  };
  return { memory, game, room, choose, edit };
}

describe('AC-M37-07: choosing a bridge from a level', () => {
  it('AC-M37-07: each level’s bridge opens as a temporary copy on its site, with its vehicle, materials and your strength', () => {
    const { game, room, choose } = inSurvive();
    room().chosen = 'extreme';
    expect(ALL_LEVELS.length, 'fixture check').toBeGreaterThanOrEqual(19);
    for (const level of ALL_LEVELS) {
      choose(`level:${level.id}`);
      expect(room().bridge, level.id).toMatchObject({ kind: 'starter', saveId: null, ready: `level:${level.id}`, name: level.name });
      expect(game.place.kind).toBe('sandbox-copy');
      expect(game.editor.design, level.id).toEqual(reference(level.id));
      expect(game.level.anchors, level.id).toEqual(level.anchors);
      expect(game.level.pierSlots, level.id).toEqual(level.pierSlots);
      expect(game.level.buildArea, level.id).toEqual(level.buildArea);
      expect(game.vehicleChoice, level.id).toBe(vehicleChoiceOf(rawLevel(level.id).vehicles as never) ?? 'car');
      expect(game.level.materials, level.id).toEqual(expect.arrayContaining(level.materials));
      expect(room().chosen).toBe('extreme');
      expect(room().edited).toBe(false);
      expect(room().leaveTo, 'nothing to ask about').toBeNull();
    }
  });

  it('AC-M37-07: Save a copy stores it on its level, named after the level, and then it saves as you edit', () => {
    const { memory, game, room, choose } = inSurvive();
    choose(`level:${RIVER}`);
    expect(room().copyName).toBe(rawLevel(RIVER).name);
    expect(room().save(`${rawLevel(RIVER).name} copy 1`)).toMatchObject({ ok: true });
    expect(game.place.kind).toBe('sandbox-save');
    const saved = memory.read();
    expect(saved.source).toMatchObject({ packId: 'main', levelId: RIVER });
    expect(saved.design).toEqual(reference(RIVER));
  });

  it('AC-M37-07: your edits are kept while you visit a saved bridge; switching or leaving asks first', () => {
    const { memory, game, room, choose, edit } = inSurvive();
    expect(room().save('Kept')).toMatchObject({ ok: true });
    const stored = memory.data.get(key('s1'));
    choose(`level:${FIRST}`);
    edit(dearer(FIRST));
    expect(room().edited).toBe(true);
    room().choose('s1');
    choose(`level:${FIRST}`);
    expect(game.editor.design, 'kept').toEqual(dearer(FIRST));
    expect(memory.data.get(key('s1'))).toBe(stored);

    choose(`level:${RIVER}`);
    expect(room().leaveTo, 'switching asks').toBe(`level:${RIVER}`);
    expect(room().bridge.ready).toBe(`level:${FIRST}`);
    room().leaveTo = null;
    expect(room().leave('menu'), 'leaving asks').toBe(true);
    expect(game.screen).toBe('destroy');
  });

  it('AC-M37-07: a Discover bridge comes as built, on its own site, not with your changes', () => {
    const { memory, game, room, choose } = inSurvive();
    for (const bridge of BRIDGES) {
      memory.data.set(`bridge-game.discover.${bridge.id}`, JSON.stringify({ ...bridge.design, members: bridge.design.members.slice(1) }));
      choose(`discover:${bridge.id}`);
      expect(room().bridge, bridge.id).toMatchObject({ kind: 'starter', ready: `discover:${bridge.id}` });
      expect(game.editor.design, bridge.id).toEqual(bridge.design);
      expect(game.level.anchors, bridge.id).toEqual(bridge.level.anchors);
      expect(game.vehicleChoice, bridge.id).toBe(bridge.vehicles[0]);
    }
  });
});

/** Every key that isn't the sandbox's own, or the marks of which new sections you've visited: your campaign. */
const campaign = (memory: Memory) => Object.fromEntries([...memory.data].filter(([k]) => !k.startsWith('bridge-game.sandbox.') && k !== 'bridge-game.whats-new'));

describe('AC-M37-09: your campaign doesn’t change', () => {
  it('AC-M37-09: a save file from before this change still loads', () => {
    const before = { stars: 2, ownStars: 2, assistedStars: 0, hints: 3, best: { stars: 2, cost: 4321, design: reference(FIRST) }, last: dearer(FIRST) };
    const { memory } = setup({ [FIRST]: before });
    const progress = new Progress(memory as unknown as StorageLike, levelIds);
    expect(progress.stars(FIRST)).toBe(2);
    expect(progress.hintsRevealed(FIRST)).toBe(3);
    expect(progress.best(FIRST)).toEqual(before.best);
    expect(progress.last(FIRST)).toEqual(before.last);
    expect(lastPass(progress, FIRST)).toBeNull();
    expect(progress.note).toBe('');
  });

  it('AC-M37-09: saving, trying, shaking, editing and saving again change nothing but the latest pass', () => {
    // First bridges is the first pack, so passing its first level records on it.
    expect(PACKS[0].levels[0].id).toBe(FIRST);
    // Revised 2027-01-01 (test setup: best ranks stars first; the user agreed)
    const before: Rec = { stars: 3, ownStars: 3, assistedStars: 0, hints: 2, best: { stars: 3, cost: 1, design: dearer(FIRST, 2) }, last: null };
    const { memory, game } = setup({ [FIRST]: before, 'wider-gap': own(reference('wider-gap')) });
    game.openLevel(0);
    game.editor.restore(reference(FIRST) as Design);
    expect(run(game).passed, 'fixture check').toBe(true);
    // A later milestone that records more per level revises this list.
    const written = JSON.parse(memory.data.get(PROGRESS)!).levels[FIRST];
    expect(Object.keys(written).sort()).toEqual(['assistedStars', 'best', 'hints', 'last', 'lastPass', 'ownStars', 'stars']);
    expect(written.lastPass).toEqual(reference(FIRST));
    expect(written.best, 'an older, cheaper best stays').toEqual(before.best);

    const kept = campaign(memory);
    const carry = [memory.data.get(CONTINUE_KEY), memory.data.get(SANDBOX_CONTINUE_KEY)];
    const result = game.result;
    expect(bring(game).saveCopy('From the win')).toMatchObject({ ok: true });
    expect(game.result, 'still on the same result').toBe(result);
    bring(game).trySurvive();
    expect(game.screen).toBe('destroy');
    const room = game.destroy!;
    expect(game.editor.design).toEqual(reference(FIRST));
    room.shake();
    room.step(600);
    expect(room.run.frame, 'fixture check: it was shaken').toBeGreaterThan(0);
    room.putBack();
    room.edit();
    game.editor.restore(dearer(FIRST) as Design);
    room.leaveEdit();
    expect(room.save('Shaken')).toMatchObject({ ok: true });

    expect(campaign(memory)).toEqual(kept);
    expect([memory.data.get(CONTINUE_KEY), memory.data.get(SANDBOX_CONTINUE_KEY)]).toEqual(carry);
  });
});
