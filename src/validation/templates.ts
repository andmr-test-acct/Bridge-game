// Conventional truss layouts as starting points for the optimiser (M11): when a restricted run takes the reference away
// (no pier, no cables), the mesh is too coarse a place to search from, so these give it a sensible bridge to improve.
// Each layout is a Warren truss along the road, above it or above and below, at a few depths; its members (apart from the
// road) are made of the strongest allowed material, and the optimiser's fully stressed pass then gives each the cheapest
// material that does. DOM-free.
import type { Design, Joint, Member } from '../core/design';
import { insideTower, anchorsWithPiers, type LevelSpec } from '../core/level';
import { MATERIALS, type MaterialId } from '../core/materials';
import { strongestMaterial } from './mesh';
import { hypot } from '../core/trig';

const EPS = 1e-6;
const PANEL = 2; // the road's longest piece
const DEPTHS = [1, 1.5, 2, 2.5, 3, 3.5];

/** Warren trusses along a level's (horizontal) road, with the given piers bought. [] when the road can't be laid in panels. */
export function templateStarts(level: LevelSpec, allowed: readonly MaterialId[], piers: readonly string[]): Design[] {
  const road = level.road;
  const strong = strongestMaterial(allowed);
  if (!road || !strong || Math.abs(road.start.y - road.end.y) > EPS) return [];
  const length = road.end.x - road.start.x;
  const n = Math.round(length / PANEL);
  if (n < 2 || Math.abs(n * PANEL - length) > EPS) return [];
  const maxLen = MATERIALS[strong].maxLength;
  const ba = level.buildArea;
  const y0 = road.start.y;
  const nodes = anchorsWithPiers(level, piers);
  const nodeAt = (x: number, y: number) => nodes.find((a) => Math.abs(a.x - x) < EPS && Math.abs(a.y - y) < EPS)?.id;

  const out: Design[] = [];
  for (const layout of ['above', 'box'] as const) {
    for (const depth of DEPTHS) {
      if (y0 + depth > ba.maxY + EPS) continue;
      if (layout === 'box' && y0 - depth < ba.minY - EPS) continue;
      if (hypot(PANEL / 2, depth) > maxLen + EPS || PANEL > maxLen + EPS) continue;
      const joints: Joint[] = [];
      const members: Member[] = [];
      const add = (a: string, b: string, material: MaterialId) => members.push({ id: `M${members.length + 1}`, a, b, material });
      const roadIds: string[] = [];
      for (let i = 0; i <= n; i++) {
        const x = road.start.x + i * PANEL;
        const anchored = nodeAt(x, y0);
        if (anchored) roadIds.push(anchored);
        else {
          joints.push({ id: `J${i}`, x, y: y0 });
          roadIds.push(`J${i}`);
        }
      }
      for (let i = 0; i < n; i++) add(roadIds[i], roadIds[i + 1], 'road');
      const rows: string[][] = [];
      for (const sign of layout === 'box' ? [1, -1] : [1]) {
        const row: string[] = [];
        for (let i = 0; i < n; i++) {
          const id = `${sign > 0 ? 'T' : 'B'}${i + 1}`;
          joints.push({ id, x: road.start.x + i * PANEL + PANEL / 2, y: y0 + sign * depth });
          row.push(id);
        }
        rows.push(row);
        for (let i = 0; i < n; i++) {
          add(roadIds[i], row[i], strong);
          add(row[i], roadIds[i + 1], strong);
        }
        for (let i = 0; i < n - 1; i++) add(row[i], row[i + 1], strong);
      }
      if (joints.some(j => insideTower(level, j))) continue;
      out.push({ schemaVersion: 1, joints, members, ...(piers.length ? { piers: [...piers] } : {}) });
    }
  }
  return out;
}
