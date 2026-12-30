// Destroy it behind its screen (S4), driven through a real Game with no page: the way in and out, each layer, the replay's frames, Edit
// and See it. The rules themselves are AC-S4-03 to 08's tests; these cover how the parts fit together.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Game } from '../../../src/game';
import { STARTER } from '../../../src/sandbox/starter';
import { SandboxStore } from '../../../src/sandbox/store';
import { LEVELS } from '../../../src/levels';
import { Camera } from '../../../src/render/camera';
import { groundCamera } from '../../../src/render/ground-shift';
import { drawnStructure } from '../../../src/render/structure';
import type { Design } from '../../../src/core/design';

let now = 0;
beforeEach(() => {
  now = 1000;
  vi.spyOn(performance, 'now').mockImplementation(() => now);
});
afterEach(() => vi.restoreAllMocks());

function open(storage?: ConstructorParameters<typeof Game>[2]) {
  const game = new Game(undefined, undefined, storage);
  game.navigate('sandbox');
  game.navigate('destroy', { kind: 'sandbox-copy' });
  return { game, room: () => game.destroy! };
}
/** Shakes at a strength and plays the run to its end. */
function finish(game: Game, strength: 'strong' | 'severe' | 'extreme') {
  game.destroy!.shake(strength);
  game.destroy!.step(2200);
  return game.destroy!;
}

describe('getting in and out', () => {
  it('opens the starter waiting, drawn as a replay of its first frame, and leaves nothing behind', () => {
    const { game, room } = open();
    expect(game).toMatchObject({ screen: 'destroy', place: { kind: 'sandbox-copy' } });
    // Revised 2026-12-29 (S15: the ready-made bridge ID; the user agreed).
    expect(room().bridge).toEqual({ kind: 'starter', saveId: null, name: 'Starter bridge', ready: 'starter' });
    expect(room()).toMatchObject({ view: 'live', chosen: 'severe', mark: null });
    room().advance(1);
    expect(room().frame.index, 'nothing moves before the first press').toBe(0);
    expect(drawnStructure(game, new Camera()).members).toHaveLength(24);
    expect(room().back()).toBe(false);
    expect(game).toMatchObject({ screen: 'sandbox', destroy: null, test: null, replay: null });
  });

  it('goes back one layer at a time: why, the card, then the dock', () => {
    const { game } = open();
    const room = finish(game, 'severe');
    expect(room.view).toBe('replay');
    room.toCard();
    room.why();
    expect([room.back(), room.view]).toEqual([true, 'card']);
    expect([room.back(), room.view]).toEqual([true, 'live']);
  });
});

describe('the run on show', () => {
  it('plays in real time, drops long gaps, and moves the ground through the drawing camera only', () => {
    const { game, room } = open();
    const camera = new Camera({ viewport: { width: 800, height: 600 } });
    expect(groundCamera(camera, game), 'still: the same camera').toBe(camera);
    room().shake();
    for (let i = 0; i < 10; i++) game.replay!.player.advance(0.1);
    expect(room().run.frame).toBe(60);
    game.replay!.player.advance(30);
    expect(room().run.frame, 'a quarter of a second at most').toBe(75);
    const { offset } = room().frame.event!;
    const moved = groundCamera(camera, game);
    expect(moved.center.x).toBeCloseTo(camera.center.x - offset.x, 12);
    expect(moved.zoom).toBe(camera.zoom);
    expect(game.replay!.player.sim.frameIndex).toBe(75);
  });

  it('replays the first break in slow motion from its kept frames, outlined, then shows the card', () => {
    const { game } = open();
    const room = finish(game, 'severe');
    const { frame, piece } = room.run.firstBreak!;
    expect(game.fixMarks).toEqual({ kind: 'member', ids: [piece] });
    expect(room.frame.index).toBe(frame - 48);
    now += 2000; // half a second of the run
    expect(room.frame.index).toBe(frame - 48 + 30);
    room.advance(0.016);
    expect(room.view).toBe('replay');
    now += 60_000;
    room.advance(0.016);
    expect(room.view).toBe('card');
    expect(room.frame.index, 'back on the last frame').toBe(room.run.frame);
  });

  it('with Reduce Motion shows three stills: before, the moment and after', () => {
    const { game } = open();
    game.reducedMotion = () => true;
    const room = finish(game, 'severe');
    const at = room.run.firstBreak!.frame;
    const seen: number[] = [];
    for (let i = 0; i < 3; i++) {
      seen.push(room.frame.index);
      room.nextStill();
    }
    expect(seen).toEqual([at - 12, at, at + 120]);
    expect(room.view).toBe('card');
    room.nextStill();
    expect(room.view, 'no still to step').toBe('card');
  });

  // Revised 2026-12-30 (S19, the user agreed): a stronger try on an unbroken bridge starts fresh.
  it('after holding, watches the closest call, then shakes harder on a whole bridge', () => {
    const { game } = open();
    const room = finish(game, 'strong');
    expect(room).toMatchObject({ view: 'card', mark: null });
    const { frame, piece } = room.run.closest!;
    room.watch();
    expect(room.clip).toMatchObject({ closest: true, moment: frame });
    expect(room.mark).toEqual({ kind: 'member', ids: [piece] });
    room.toCard();
    room.shake('severe');
    const fresh = game.destroy!;
    fresh.step(1);
    expect(fresh.run.frame).toBe(1);
    expect(fresh.run.phase).toBe('shaking');
  });

  it('keeps the frames of the closest call for its replay after the history has dropped them', () => {
    const { run } = open().room();
    for (let press = 0; press < 4; press++) {
      run.shake('strong');
      while (!run.ending) run.step();
    }
    const { frame } = run.closest!;
    expect(run.history.frames[0].index, 'fixture check: the history starts after it').toBeGreaterThan(frame + 48);
    expect(run.clip(frame - 48, frame + 48).map((f) => f.index)).toEqual(Array.from({ length: 97 }, (_, k) => frame - 48 + k));
  });

  it('after a collapse, Shake again puts the bridge back first, and traffic changes only while it waits', () => {
    const { game } = open();
    const room = finish(game, 'severe');
    room.toCard();
    room.shake();
    expect(room.run).toMatchObject({ frame: 0, phase: 'shaking', firstBreak: null });
    room.setTraffic(false);
    expect(room.run.traffic).toBe(true);
    room.putBack();
    room.setTraffic(false);
    expect(game.replay!.player.sim.vehicles).toEqual([]);
  });
});

describe('Edit and See it', () => {
  it('opens the whole bridge, and comes back waiting, or shaking from Shake it!', () => {
    const { game } = open();
    const room = finish(game, 'severe');
    room.edit();
    expect(game).toMatchObject({ screen: 'build', test: null, replay: null, fixMarks: null });
    game.editor.deleteMember('M1');
    expect(room.back()).toBe(true);
    expect(game.screen).toBe('destroy');
    expect(room.run.tally).toEqual({ broken: 0, pieces: 23, loose: 0 });
    room.edit();
    game.startTest();
    expect(game.screen).toBe('destroy');
    expect(room.run.phase).toBe('shaking');
  });

  it('See it opens Force Analysis on the first break, with what broke as it was just before', () => {
    const { game } = open();
    const room = finish(game, 'severe');
    const piece = room.run.firstBreak!.piece!;
    game.analysis.setView('all');
    room.seeIt();
    const { analysis } = game;
    expect(analysis.view, 'not All the forces, which has no moment').toBe('hard');
    expect(analysis.forces()).toMatchObject({ source: 'disaster', picked: { kind: 'member', id: piece } });
    expect(analysis.moment!.members.get(piece)!.utilisation).toBeGreaterThan(0.9);
    analysis.setOpen(false);
    expect(analysis.view, 'the view you chose is back').toBe('all');
  });
});

describe('choosing a bridge', () => {
  const memory = () => {
    const items = new Map<string, string>();
    return {
      items,
      getItem: (k: string) => items.get(k) ?? null,
      setItem: (k: string, v: string) => void items.set(k, v),
      removeItem: (k: string) => void items.delete(k),
      get length() { return items.size; },
      key: (i: number) => [...items.keys()][i] ?? null,
    };
  };

  it('keeps the strength and the starter’s edits, saves edits to a saved bridge, and never damage', () => {
    const storage = memory();
    const level = LEVELS.find((l) => l.id === 'first-crossing')!;
    const made = new SandboxStore(storage, () => new Date(0)).create({ level, packId: 'main', name: 'Mine', start: 'empty', design: level.reference as Design });
    if (!made.ok) throw new Error(made.reason);
    const { game, room } = open(storage);
    room().chosen = 'extreme';
    room().edit();
    game.editor.deleteMember('M24');
    room().back();
    const before = new Map(storage.items);
    room().choose(made.id);
    expect(room()).toMatchObject({ chosen: 'extreme', bridge: { kind: 'save', saveId: made.id, name: 'Mine' } });
    finish(game, 'extreme');
    expect(storage.items, 'shaking writes nothing').toEqual(before);
    room().choose(null);
    expect(room().run.tally.pieces).toBe(23);
    expect(STARTER.design.members).toHaveLength(24);
    room().choose('gone');
    expect(room().bridge.kind, 'a save that can’t be opened leaves you where you were').toBe('starter');
    expect(game.sandboxMessage).toBeTruthy();
  });
});

describe('the monster (S5)', () => {
  const monster = () => {
    const opened = open();
    opened.room().run.choose('monster');
    return opened;
  };

  it('keeps your disaster and the spot through Edit, and shows the ring you earned', () => {
    const { game } = monster();
    const room = finish(game, 'strong');
    room.edit();
    game.editor.deleteMember('M24'); // Revised 2026-12-30 (S18: only a change gives a fresh run; the user agreed)
    room.back();
    expect(room.run).toMatchObject({ disaster: 'monster', frame: 0, look: null });
    expect(room.run.spot).toEqual({ at: 7, moves: false, shown: true, seed: 1, aiming: false });
  });

  it('keeps the finished run and shows its card again after an unchanged visit to Edit (S18)', () => {
    const { game } = monster();
    const room = finish(game, 'strong');
    const { run } = room;
    room.edit();
    room.back();
    expect(room.run).toBe(run);
    expect(room.view).toBe('card');
    room.edit();
    game.editor.deleteMember('M24');
    game.editor.undo();
    room.back();
    expect(room.run, 'an undone change still counts').not.toBe(run);
    expect(room.view).toBe('live');
  });

  it('shows no ring after Edit when the monster has never come, and keeps your aim', () => {
    const { room } = monster();
    room().edit();
    room().back();
    expect(room().run.spot.shown).toBe(false);
    room().run.aim(3.2);
    room().edit();
    room().back();
    expect(room().run.spot).toMatchObject({ at: 3, shown: true, aiming: true });
  });

  it('takes no call from the dock during a visit, but Edit’s button starts a full new one', () => {
    const { game, room } = monster();
    room().shake('strong');
    room().step(90);
    room().shake('extreme');
    expect(room()).toMatchObject({ chosen: 'strong' });
    expect(room().run).toMatchObject({ frame: 90, look: 'rumble' });
    room().edit();
    game.startTest();
    expect(game.screen).toBe('destroy');
    expect(room().run).toMatchObject({ frame: 0, phase: 'shaking', look: 'rumble' });
    room().step(329);
    expect([room().run.visiting, room().frame.event?.monster?.look]).toEqual([true, 'rumble']);
    room().step(1);
    expect([room().run.visiting, room().frame.event?.monster]).toEqual([false, undefined]);
  });

  it('a card’s Try button calls the same disaster at the same spot, whatever was chosen since', () => {
    const { game } = monster();
    const room = finish(game, 'strong');
    room.run.choose('quake');
    room.again('severe');
    room.step(1);
    expect(room.run).toMatchObject({ disaster: 'monster', strength: 'severe' });
    expect(room.run.spot.at).toBe(7);
  });

  it('keeps the monster, and starts the spot again, on another bridge', () => {
    const { game, room } = monster();
    finish(game, 'strong');
    room().shake('strong'); // moves on to the next spot
    room().choose(null);
    expect(room().run.disaster).toBe('monster');
    expect(room().run.spot).toEqual({ at: 7, moves: false, shown: false, seed: 1, aiming: false });
  });
});
