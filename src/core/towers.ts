import type { Vec2 } from './geometry';

export interface Tower { id: string; x: number; width: number; bottomY: number; topY: number }

/** Only the strict interior is blocked; members can cross and fixed anchors are usable. */
export function insideTower(level: { towers?: Tower[] }, p: Vec2): string | null {
  return level.towers?.find(t => Math.abs(p.x - t.x) < t.width / 2 && p.y > t.bottomY && p.y < t.topY)?.id ?? null;
}

export const TOWER_REFUSAL = "That's a tower: join to its anchors";
