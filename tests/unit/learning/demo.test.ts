// Level 2's demo (M23): what it shows, moment by moment, and that an asked-for demo ends with a test.
import { describe, expect, it } from 'vitest';
import { DEMO_SECONDS, demoAt, firstAt, stillOf } from '../../../src/learning/demo';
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

  it('"Your first bridge": the finger is on one thing at a time, and it ends with the bridge finished', () => {
    for (let t = 0; t <= DEMO_SECONDS; t += 0.1) expect(firstAt(t).button && firstAt(t).finger, `at ${t}`).toBeNull();
    expect([firstAt(0).design.members.length, firstAt(DEMO_SECONDS).design.members.length]).toEqual([0, 15]);
    expect([firstAt(DEMO_SECONDS - 0.02).done, firstAt(DEMO_SECONDS).done]).toEqual([false, true]);
  });

  it('one asked for from Help goes when a test starts, and Help can’t open during one', () => {
    const game = new Game(undefined, new Progress(null, ALL_LEVELS.map((l) => l.id)));
    game.openLevel(0);
    game.askTour(false);
    game.setHelp(true);
    expect([game.helpOpen, game.modalOpen]).toEqual([true, true]);
    game.playDemo('faster'); // Revised 2026-12-25 (Help; the user agreed): there are two demos
    expect([game.helpOpen, game.demoShown]).toEqual([false, true]);
    game.startTest();
    expect(game.demoShown).toBe(false);
    game.setHelp(true);
    expect(game.helpOpen).toBe(false);
  });
});
