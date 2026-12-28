// The ground's movement in the replay of an earthquake (S3, AC-S3-09). The simulation runs in the ground's own frame, so the banks,
// supports, road ends, bridge and vehicles all move together: they're drawn through a camera moved the other way. The sky, the hills
// and the water stay still, and so does the player's own camera.
import type { Game } from '../game';
import { Camera } from './camera';

/** The camera for everything that stands on the ground: the given one itself while nothing shakes, so ordinary drawing can't change. */
export function groundCamera(camera: Camera, game: Game): Camera {
  const offset = game.replay?.player.current().event?.offset;
  if (!offset || (!offset.x && !offset.y)) return camera;
  const { center, zoom, minZoom, maxZoom, viewport } = camera;
  return new Camera({ center: { x: center.x - offset.x, y: center.y - offset.y }, zoom, minZoom, maxZoom, viewport });
}
