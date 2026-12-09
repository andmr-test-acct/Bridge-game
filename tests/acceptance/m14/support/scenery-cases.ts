// The cases AC-M14-41 compares before and after the scenery's facts are worked out once (M14d, brought forward into M14b's
// build): every bundled level, two cameras, three looks and two clocks. Shared by the test and the script that captured
// tests/fixtures/m14d/scenery-before.json (2026-12-09, main 4ca92ea plus PR #28's floor rule, i.e. M14c as merged).
import { createHash } from 'node:crypto';
import type { LevelSpec } from '../../../../src/core/level';
import { Camera } from '../../../../src/render/camera';

export interface SceneryCase {
  key: string;
  camera: Camera;
  opts: { look: 'build' | 'test' | 'fa'; clock: number; reducedMotion: boolean; gridSize: number; coarsePointer: boolean };
}

export function sceneryCases(level: LevelSpec): SceneryCase[] {
  const cx = (level.buildArea.minX + level.buildArea.maxX) / 2;
  const cameras = [
    new Camera({ center: { x: cx, y: 0 }, zoom: 30, viewport: { width: 1000, height: 600 } }),
    new Camera({ center: { x: cx + 3, y: -1 }, zoom: 55, viewport: { width: 1024, height: 664 } }),
  ];
  const cases: SceneryCase[] = [];
  cameras.forEach((camera, i) => {
    for (const look of ['build', 'test', 'fa'] as const)
      for (const clock of [0, 7.5]) cases.push({ key: `${level.id}|cam${i}|${look}|${clock}`, camera, opts: { look, clock, reducedMotion: false, gridSize: 1, coarsePointer: i === 1 } });
  });
  return cases;
}

/** SHA-256 of the value's JSON: an exact comparison without storing 230 KB of scenery. */
export const hashOf = (value: unknown): string => createHash('sha256').update(JSON.stringify(value)).digest('hex');
