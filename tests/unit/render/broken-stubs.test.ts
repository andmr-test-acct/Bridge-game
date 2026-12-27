import { describe, expect, it, vi } from 'vitest';
import { Game } from '../../../src/game';
import { Camera } from '../../../src/render/camera';
import { drawnStructure, STUB_FRACTION } from '../../../src/render/structure';
import { byId } from '../../support/level-ids';
import { LEVELS_FROZEN as LEVELS, wrongAttemptBefore as wrongAttempt } from '../../support/m16-frozen';
import { wrongDesign } from '../../support/wrong-attempts';

const ZOOM = 50;
type Point = { x: number; y: number };
const distance = (a: Point, b: Point) => Math.hypot(b.x - a.x, b.y - a.y);

/** Heavy river's wrong attempt, opened in the replay on the frame M18 has just broken. */
function brokenReplay(): Game {
  const level = byId(LEVELS, 'heavy-river');
  const game = new Game(level);
  game.editor.loadDesign(JSON.stringify(wrongDesign(level, wrongAttempt('heavy-river'))));
  game.startTest();
  for (let i = 0; i < 6000 && !game.test!.ended; i++) game.test!.advance(1 / 60);
  game.finishTest();
  game.openReplay();
  game.replay!.player.seek(141);
  return game;
}

describe('broken pieces whose ends have fallen far apart', () => {
  it('draws no stub longer than 22% of the piece as it was built', () => {
    const game = brokenReplay();
    const cam = new Camera({ center: { x: 10, y: 0 }, zoom: ZOOM, viewport: { width: 1000, height: 600 } });
    const piece = game.editor.design.members.find((m) => m.id === 'M18')!;
    const places = game.editor.positions();
    const built = distance(places.get(piece.a)!, places.get(piece.b)!);

    // The second joint has dropped ten lengths below the first.
    const sim = game.replay!.player.sim;
    const real = sim.position.bind(sim);
    vi.spyOn(sim, 'position').mockImplementation((id: string) => (id === piece.b ? { x: real(piece.a).x, y: real(piece.a).y - 10 * built } : real(id)));

    const drawn = drawnStructure(game, cam).members.find((m) => m.id === 'M18')!;
    expect(drawn.look, 'fixture check: M18 is broken').toBe('broken');
    const ends = [piece.a, piece.b].map((id) => cam.worldToScreen(sim.position(id)));
    expect(distance(ends[0], ends[1]), 'fixture check: the ends are far apart').toBeCloseTo(10 * built * ZOOM, 6);
    expect(drawn.pieces.length).toBe(2);
    for (const [i, stub] of drawn.pieces.entries()) {
      expect(distance(stub.from, ends[i]), 'starts at its joint').toBeCloseTo(0, 6);
      expect(distance(stub.from, stub.to), '22% of the built length').toBeCloseTo(STUB_FRACTION * built * ZOOM, 6);
      expect(distance(stub.to, ends[1 - i]), 'points at the other joint').toBeCloseTo(distance(ends[0], ends[1]) - STUB_FRACTION * built * ZOOM, 6);
    }
  });
});
