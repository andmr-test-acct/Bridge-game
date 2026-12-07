import { describe, expect, it } from 'vitest';
import { LEVELS } from '../../../src/levels';
import { sceneOfInterest } from '../../../src/render/scene-of-interest';

describe('sceneOfInterest (AC-M13-02)', () => {
  it('holds the build area, every anchor, every pier slot top, the road ends and the vehicles’ start, with a 1 m margin', () => {
    for (const l of LEVELS) {
      const b = sceneOfInterest(l);
      const pts = [
        { x: l.buildArea.minX, y: l.buildArea.minY },
        { x: l.buildArea.maxX, y: l.buildArea.maxY },
        ...l.anchors,
        ...(l.pierSlots ?? []),
        ...(l.road ? [l.road.start, l.road.end] : []),
      ];
      for (const p of pts) {
        expect(p.x, `${l.id}`).toBeGreaterThanOrEqual(b.minX + 1 - 1e-9);
        expect(p.x, `${l.id}`).toBeLessThanOrEqual(b.maxX - 1 + 1e-9);
        expect(p.y, `${l.id}`).toBeGreaterThanOrEqual(b.minY + 1 - 1e-9);
        expect(p.y, `${l.id}`).toBeLessThanOrEqual(b.maxY - 1 + 1e-9);
      }
    }
  });
  it('reaches back past the road start for the vehicles (front axle 1 m before it)', () => {
    const l = LEVELS[0];
    expect(sceneOfInterest(l).minX).toBeLessThanOrEqual(l.road!.start.x - 1 - 1);
  });
});
