// Scene data. In M2 this is a fixed demo scene; from M6 levels are loaded from JSON.
import { boundsOf, type Bounds, type Vec2 } from './geometry';

export interface TerrainBank {
  /** Closed polygon in world coordinates (metres, y up). */
  polygon: Vec2[];
}

export interface Scene {
  banks: TerrainBank[];
  /** Grid spacing in metres. */
  gridSpacing: number;
}

/** Two rock banks 12 m apart, their tops at y = 0. */
export const DEMO_SCENE: Scene = {
  gridSpacing: 1,
  banks: [
    {
      polygon: [
        { x: -8, y: 0 },
        { x: 0, y: 0 },
        { x: 0.6, y: -2 },
        { x: 0.2, y: -5 },
        { x: 1, y: -8 },
        { x: -8, y: -8 },
      ],
    },
    {
      polygon: [
        { x: 12, y: 0 },
        { x: 20, y: 0 },
        { x: 20, y: -8 },
        { x: 11, y: -8 },
        { x: 11.8, y: -5 },
        { x: 11.4, y: -2 },
      ],
    },
  ],
};

export function sceneBounds(scene: Scene): Bounds {
  return boundsOf(scene.banks.flatMap((b) => b.polygon));
}
