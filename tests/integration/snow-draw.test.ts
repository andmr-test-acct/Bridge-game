// Integration: Destroy it's snowstorm (S10) drawn by drawDesign into a recording context. How it looks and behaves in the game
// is AC-S10-09 and 10's tests; these cover what's drawn.
import { describe, expect, it } from 'vitest';
import { Game } from '../../src/game';
import { Camera } from '../../src/render/camera';
import { drawDesign, getDrawOrder } from '../../src/render/design-renderer';
import { SNOW_COLOURS, snowPose } from '../../src/render/snow';
import { recordingContext } from '../support/fake-canvas';

function open(traffic = true) {
  const game = new Game();
  game.navigate('sandbox');
  game.navigate('destroy', { kind: 'sandbox-copy' });
  const room = game.destroy!;
  room.setTraffic(traffic);
  room.run.choose('snow');
  return { game, room };
}

function draw(game: Game) {
  const camera = new Camera({ center: { x: 6, y: 0 }, zoom: 50, viewport: { width: 1000, height: 600 } });
  const { ctx, calls } = recordingContext();
  drawDesign(ctx, camera, game);
  return { calls, fills: calls.filter((c) => c.op === 'set:fillStyle').map((c) => c.args[0]) };
}

describe('the snow in the scene', () => {
  it('draws nothing before the first call, then caps, flakes and a grey sky while it snows', () => {
    const { game, room } = open();
    expect(draw(game).fills).not.toContain(SNOW_COLOURS.sky);
    expect(getDrawOrder()).not.toContain('snow');
    room.shake('strong');
    room.step(120);
    const { calls, fills } = draw(game);
    expect(fills).toContain(SNOW_COLOURS.sky);
    expect(getDrawOrder()).toContain('snow');
    expect(calls.filter((c) => c.op === 'quadraticCurveTo').length).toBeGreaterThan(20);
    expect(snowPose(game)).toMatchObject({ front: null, heap: 0 });
  });
});
