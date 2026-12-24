// Integration: Force Analysis takes over from Erase (and from Build by touch) and hands the tool back (AC-M19-13).
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseLevelSpec } from '../../src/core/level';
import { Game } from '../../src/game';
import { Camera } from '../../src/render/camera';
import { BuilderInput } from '../../src/ui/builder-input';
import { REPO_ROOT } from '../support/repo';

const LEVEL = parseLevelSpec(JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'tests/fixtures/levels/m3-builder.json'), 'utf8')));

class FakeCanvas extends EventTarget {
  style = { cursor: '' };
  getBoundingClientRect() {
    return { left: 0, top: 0 };
  }
}

function setup() {
  const keys = new EventTarget();
  const game = new Game(LEVEL);
  new BuilderInput(new FakeCanvas(), keys, game, new Camera({ center: { x: 4, y: 0 }, zoom: 50, viewport: { width: 1000, height: 600 } }));
  const send = (type: string, props: Record<string, unknown>) => keys.dispatchEvent(Object.assign(new Event(type, { cancelable: true }), props));
  return { game, key: (key: string) => send('keydown', { key, code: `Key${key.toUpperCase()}` }), press: (pointerType: string) => send('pointerdown', { pointerType }) };
}

describe('Force Analysis and the tool in use', () => {
  it('takes Erase over, and hands it back with the tool before it', () => {
    const { game, key } = setup();
    const b = game.builder;
    key('v');
    key('e');
    key('f');
    expect(b.tool).toBe('select');
    key('f');
    expect(b.tool).toBe('erase');
    b.setTool('erase');
    expect(b.tool).toBe('select');
  });

  it.each([
    ['b', 'build'],
    ['v', 'select'],
    ['e', 'erase'], // revised 2026-12-24: Erase can be chosen while it's open
  ])('keeps a tool you pick while it is open (%s), instead of handing Erase back', (pick, tool) => {
    const { game, key } = setup();
    key('e');
    key('f');
    key(pick);
    key('f');
    expect(game.builder.tool).toBe(tool);
  });

  it('leaves your tool alone when a test closes it and brings it back', () => {
    const { game, key, press } = setup();
    press('touch');
    key('f');
    key('b');
    game.startTest();
    game.resetTest();
    expect(game.analysis.open, 'fixture check: open again after the test').toBe(true);
    expect(game.builder.tool).toBe('build');
    key('f');
    expect(game.builder.tool).toBe('build');
  });

  it('still hands the tool back after a test, when you picked none', () => {
    const { game, key } = setup();
    key('e');
    key('f');
    game.startTest();
    game.resetTest();
    expect(game.builder.tool).toBe('select');
    key('f');
    expect(game.builder.tool).toBe('erase');
  });

  it('takes Build over only after a touch or a pen, anywhere on the page', () => {
    const { game, key, press } = setup();
    for (const [type, during] of [['mouse', 'build'], ['touch', 'select'], ['pen', 'select']]) {
      press(type);
      key('f');
      expect(game.builder.tool, type).toBe(during);
      key('f');
      expect(game.builder.tool, type).toBe('build');
    }
  });

  it('forgets the tool it held on a new visit', () => {
    const { game, key } = setup();
    key('e');
    key('f');
    game.builder.newVisit();
    key('f');
    expect(game.builder.tool).toBe('build');
  });
});
