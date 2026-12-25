// The new toolbar (H+ Light): the short messages (AC-M23-83). Logic only: where the line sits is toolbar-line.spec.ts, and the line in the card's place is
// toolbar-card.test.ts. Contract: support/toolbar-words.ts.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { LevelSpec } from '../../../src/core/level';
import type { PointerType } from '../../../src/ui/snap-radii';
import { ALL_LEVELS } from '../../../src/levels/packs';
import { triangles } from './support/fix';
import { gameOn, open, openOn, piece, pressAt, run, SEEN_KEY } from './support/game';
import { say, T, type ToolGame } from './support/toolbar-words';

const STEEL = 'stronger-stuff';
const wood = triangles(ALL_LEVELS.find((l) => l.id === STEEL)! as LevelSpec, 1, 'wood');
const start = (pointer: PointerType = 'mouse', bridge = true, id = STEEL) => {
  const g = openOn(id, { stored: { [SEEN_KEY]: `demo,discovery,mirror,${id}` } });
  const game = g.game as ToolGame;
  game.builder.pointerType = pointer;
  if (bridge) game.editor.restore(structuredClone(wood) as never);
  return game;
};
const line = (game: ToolGame) => {
  if (game.buildLine) expect(game.buildLine.at).toBe('top');
  return game.buildLine?.text ?? null;
};
const TOP = { x: 2, y: 1 }; // the middle of a wooden piece between two tops
const JOINT = { x: 1, y: 1 };
const drag = (game: ToolGame, from: { x: number; y: number }, to: { x: number; y: number }) => {
  const at = (world: typeof from) => ({ world, pxToWorld: 0.02, pointerType: game.builder.pointerType });
  game.builder.pointerDown(at(from));
  game.builder.pointerMove(at(to));
  game.builder.pointerUp(at(to));
};
/** Point somewhere: the pointer there, with nothing pressed. */
const point = (game: ToolGame, world: { x: number; y: number }) => game.builder.pointerMove({ world, pxToWorld: 0.02, pointerType: game.builder.pointerType });

beforeEach(() => void vi.useFakeTimers({ now: 1_000_000 }));
afterEach(() => void vi.useRealTimers());

describe('AC-M23-83: one line, when it helps', () => {
  it('AC-M23-83: each message, by mouse and by touch, naming the material you’re using', () => {
    for (const touch of [false, true]) {
      const game = start(touch ? 'touch' : 'mouse');
      expect(line(game), 'idle in Build').toBeNull();
      for (const material of ['road', 'wood', 'steel'] as const) {
        game.builder.setMaterial(material);
        expect(line(game), 'still idle').toBeNull();
        pressAt(game, JOINT);
        expect(line(game)).toBe(say(T.line.place, { touch, material }));
        game.builder.cancel();
        expect(line(game), 'put down').toBeNull();
      }
      game.builder.toggleMirror();
      pressAt(game, JOINT);
      expect(line(game)).toBe(`${say(T.line.place, { touch, material: 'steel' })} ${T.line.mirrored}`);
      game.builder.toggleMirror();
      expect(line(game), 'Mirror off again').toBe(say(T.line.place, { touch, material: 'steel' }));
      game.builder.setTool('select');
      expect(line(game)).toBe(say(T.line.pick, { touch }));
      pressAt(game, TOP);
      expect(line(game)).toBe(say(T.line.piece));
      pressAt(game, { x: 1, y: 0 });
      expect(line(game), 'another piece').toBe(say(T.line.piece, { material: 'road' }));
      pressAt(game, JOINT);
      expect(line(game)).toBe(T.line.joint);
      game.builder.setTool('erase');
      expect(line(game)).toBe(say(T.line.erase, { touch }));
      game.builder.setTool('build');
      expect(line(game)).toBeNull();
    }
    const stone = start('touch', false, 'stone-arch');
    stone.builder.setMaterial('masonry');
    pressAt(stone, stone.level.anchors[0]);
    expect(line(stone), 'stone').toBe('Tap where the stone ends.');
  });

  it('AC-M23-83: each stops for the rest of the visit once you’ve done what it says, and the others don’t; the next visit starts afresh', () => {
    const game = start();
    const each: [string, () => void, () => void, string][] = [
      ['pick', () => game.builder.setTool('select'), () => pressAt(game, TOP), say(T.line.pick)],
      ['a piece', () => pressAt(game, TOP), () => game.builder.setMaterial('steel'), say(T.line.piece)],
      ['a joint', () => pressAt(game, JOINT), () => drag(game, JOINT, { x: 1, y: 0.5 }), T.line.joint],
      ['erase', () => game.builder.setTool('erase'), () => pressAt(game, { x: 4, y: 1 }), say(T.line.erase)],
      ['place', () => (game.builder.setMaterial('wood'), pressAt(game, { x: 3, y: 1 })), () => pressAt(game, { x: 3, y: 0 }), say(T.line.place)],
    ];
    for (const [what, begin, act, words] of each) {
      begin();
      expect(line(game), what).toBe(words);
      const before = JSON.stringify([game.editor.design, game.builder.selection]);
      act();
      expect(JSON.stringify([game.editor.design, game.builder.selection]), `fixture check: ${what} did something`).not.toBe(before);
      if (what !== 'pick') expect(line(game), `${what}, done`).toBeNull();
    }
    game.builder.cancel();
    game.builder.setTool('select');
    for (const [what, p] of [['nothing picked', null], ['a piece', TOP], ['a joint', { x: 5, y: 1 }]] as const) {
      if (p) pressAt(game, p);
      else expect(game.builder.selection).toBeNull();
      expect(line(game), `again: ${what}`).toBeNull();
    }
    game.builder.setTool('erase');
    expect(line(game), 'again: erase').toBeNull();
    game.builder.setTool('build');
    pressAt(game, { x: 0, y: 0 });
    expect(line(game), 'again: place').toBeNull();
    game.back();
    open(game, STEEL);
    game.builder.setTool('erase');
    expect(line(game), 'the next visit').toBe(say(T.line.erase));
  });

  it('AC-M23-83: looking isn’t doing: a message you didn’t follow is there the next time', () => {
    const game = start();
    for (let i = 0; i < 2; i++) {
      game.builder.setTool('erase');
      expect(line(game)).toBe(say(T.line.erase));
      game.builder.setTool('build');
      pressAt(game, JOINT);
      expect(line(game)).toBe(say(T.line.place, { material: 'road' }));
      game.builder.cancel();
    }
  });

  it('AC-M23-83: what the game has to say comes first; then the message is back', () => {
    const game = start('mouse', false);
    game.builder.setMaterial('wood');
    pressAt(game, { x: 0, y: 0 });
    point(game, { x: 4, y: 0 });
    pressAt(game, { x: 4, y: 0 });
    expect(game.builder.message?.text, 'fixture check').toMatch(/^Max length 2\.0 m/);
    expect(line(game)).toBeNull();
    game.builder.cancel();
    game.builder.cancel();
    game.builder.setTool('erase');
    game.builder.say('The pier was sold. Undo brings it back.');
    expect(line(game)).toBeNull();
    vi.advanceTimersByTime(3_100);
    expect(line(game)).toBe(say(T.line.erase));
  });

  it('AC-M23-83: not during level 1’s guide, a demo, a level’s card, the returning tip, a test or a result', () => {
    const select = (game: ToolGame) => {
      game.builder.setTool('select');
      return line(game);
    };
    const first = gameOn().game as ToolGame;
    open(first, 'first-crossing');
    expect([first.tourShown, select(first)], 'level 1’s guide').toEqual([true, null]);
    const demo = openOn('wider-gap').game as ToolGame;
    expect([demo.demoShown, select(demo)], 'the demo').toEqual([true, null]);
    const card = openOn(STEEL, { stored: { [SEEN_KEY]: 'demo' } }).game as ToolGame;
    expect([!!card.introShown, select(card)], 'the level’s card').toEqual([true, null]);
    card.closeIntro(); // "Try it", which goes to Build
    expect(select(card), 'then it shows').toBe(say(T.line.pick));

    const game = start();
    for (let i = 0; i < 2; i++) expect(run(game, wood).passed, 'fixture check').toBe(false);
    game.builder.setTool('select');
    expect(line(game), 'beside a result').toBeNull();
    game.showFix();
    expect(line(game), 'beside Help me fix it').toBeNull();
    game.fixBack();
    expect([!!game.fixNote, select(game)], 'the returning tip').toEqual([true, null]);
    game.closeFixNote();
    expect(line(game)).toBe(say(T.line.pick));
    game.startTest();
    expect(line(game), 'in a test').toBeNull();
  });
});
