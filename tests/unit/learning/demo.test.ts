// Level 2's demo (M23): what it shows, moment by moment, and that an asked-for demo ends with a test.
import { describe, expect, it } from 'vitest';
import { DEMO_SECONDS, demoAt, stillOf } from '../../../src/learning/demo';
import { Game } from '../../../src/game';
import { ALL_LEVELS } from '../../../src/levels/packs';
import { Progress } from '../../../src/storage/progress';

const pieces = (t: number) => demoAt(t).design.members.length;

describe('the demo', () => {
  it('presses Mirror, Undo and Redo, and the finger is on one thing at a time', () => {
    const pressed: string[] = [];
    for (let t = 0; t <= DEMO_SECONDS; t += 0.1) {
      const { button, finger } = demoAt(t);
      expect(button && finger, `at ${t}`).toBeNull();
      if (button && pressed.at(-1) !== button) pressed.push(button);
    }
    expect(pressed).toEqual(['Mirror', 'Undo', 'Redo']);
  });

  it('its still pictures are how each part ends', () => {
    expect([0, 1, 2].map((p) => demoAt(stillOf(p)).part)).toEqual([0, 1, 2]);
    expect(pieces(stillOf(1))).toBe(pieces(stillOf(0)) - 2);
    expect(pieces(stillOf(2))).toBe(pieces(stillOf(0)));
  });

  it('one asked for from Help goes when a test starts, and Help can’t open during one', () => {
    const game = new Game(undefined, new Progress(null, ALL_LEVELS.map((l) => l.id)));
    game.openLevel(0);
    game.askTour(false);
    game.setHelp(true);
    expect([game.helpOpen, game.modalOpen]).toEqual([true, true]);
    game.playDemo();
    expect([game.helpOpen, game.demoShown]).toEqual([false, true]);
    game.startTest();
    expect(game.demoShown).toBe(false);
    game.setHelp(true);
    expect(game.helpOpen).toBe(false);
  });
});
