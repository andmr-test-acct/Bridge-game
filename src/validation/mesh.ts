// The strongest bridge a level's build area can hold (AC-M10-04, and the optimiser's `--start mesh`): every grid point
// of the build area linked to its 8 neighbours in the strongest non-road material the level allows, each anchor linked
// to the grid points within one grid step, and road members between consecutive points along the road's line. DOM-free.
import type { Design, Joint, Member } from '../core/design';
import type { Vec2 } from '../core/geometry';
import { insideTower, anchorsWithPiers, type LevelSpec } from '../core/level';
import { MATERIALS, type MaterialId } from '../core/materials';
import { hypot } from '../core/trig';

const EPS = 1e-6;

/** The allowed non-road material with the highest min(tensionCapacity, compressionCapacity): steel where it's allowed. */
export function strongestMaterial(allowed: readonly MaterialId[]): MaterialId | null {
  const candidates = allowed.filter((m) => !MATERIALS[m].deck);
  if (!candidates.length) return null;
  const strength = (m: MaterialId) => Math.min(MATERIALS[m].tensionCapacity, MATERIALS[m].compressionCapacity);
  return candidates.reduce((best, m) => (strength(m) > strength(best) ? m : best));
}

export interface MeshOptions {
  /** Materials the mesh may use (default: the level's). */
  materials?: readonly MaterialId[];
  /** Pier slots bought (their tops are anchors). */
  piers?: readonly string[];
}

/** Grid coordinates (multiples of the spacing) inside [lo, hi]. */
function gridLine(lo: number, hi: number, g: number): number[] {
  const out: number[] = [];
  for (let k = Math.ceil(lo / g - EPS); k * g <= hi + EPS; k++) out.push(Number((k * g).toFixed(9)));
  return out;
}

export function buildMesh(level: LevelSpec, opts: MeshOptions = {}): Design {
  const allowed = opts.materials ?? level.materials;
  const strong = strongestMaterial(allowed) ?? 'wood';
  const anchors = anchorsWithPiers(level, opts.piers);
  const g = level.gridSpacing;
  const ba = level.buildArea;

  const joints: Joint[] = [];
  const members: Member[] = [];
  const at = new Map<string, string>(); // "x,y" → node id
  const pos = new Map<string, Vec2>();
  const key = (p: Vec2) => `${Math.round(p.x / EPS)},${Math.round(p.y / EPS)}`;
  for (const a of anchors) {
    at.set(key(a), a.id);
    pos.set(a.id, a);
  }
  const node = (p: Vec2): string | undefined => {
    const k = key(p);
    let id = at.get(k);
    if (!id) {
      if (insideTower(level, p)) return undefined;
      id = `J${joints.length + 1}`;
      joints.push({ id, x: p.x, y: p.y });
      at.set(k, id);
      pos.set(id, p);
    }
    return id;
  };

  const xs = gridLine(ba.minX, ba.maxX, g);
  const ys = gridLine(ba.minY, ba.maxY, g);
  for (const x of xs) for (const y of ys) node({ x, y });

  const pairs = new Set<string>();
  const link = (a: string, b: string, material: MaterialId) => {
    if (a === b) return;
    const k = a < b ? `${a}|${b}` : `${b}|${a}`;
    if (pairs.has(k)) return;
    const pa = pos.get(a)!;
    const pb = pos.get(b)!;
    if (hypot(pa.x - pb.x, pa.y - pb.y) > MATERIALS[material].maxLength + EPS) return;
    pairs.add(k);
    members.push({ id: `M${members.length + 1}`, a, b, material });
  };

  // The road first, so its pieces take the place of the mesh's.
  const road = level.road;
  if (road) {
    const length = hypot(road.end.x - road.start.x, road.end.y - road.start.y);
    const n = Math.max(1, Math.ceil(length / g - 1e-9));
    const ids = Array.from({ length: n + 1 }, (_, i) => node({ x: road.start.x + ((road.end.x - road.start.x) * i) / n, y: road.start.y + ((road.end.y - road.start.y) * i) / n }));
    const clear = ids.filter((id): id is string => id !== undefined);
    for (let i = 1; i < clear.length; i++) link(clear[i-1], clear[i], 'road');
  }

  // Each grid point to its 8 neighbours (each pair once), and each anchor to the grid points within one grid step.
  const gridIds = new Map<string, string>();
  for (const x of xs) for (const y of ys) {
    const id = node({ x, y });
    if (id) gridIds.set(key({ x, y }), id);
  }
  for (const x of xs) {
    for (const y of ys) {
      const a = gridIds.get(key({ x, y }));
      if (!a) continue;
      for (const [dx, dy] of [
        [g, 0],
        [0, g],
        [g, g],
        [g, -g],
      ]) {
        const b = gridIds.get(key({ x: x + dx, y: y + dy }));
        if (b) link(a, b, strong);
      }
    }
  }
  for (const a of anchors) {
    for (const x of xs) {
      if (Math.abs(x - a.x) > g + EPS) continue;
      for (const y of ys) {
        if (Math.abs(y - a.y) > g + EPS) continue;
        const b = gridIds.get(key({ x, y }));
        if (b) link(a.id, b, strong);
      }
    }
  }

  return { schemaVersion: 1, joints, members, ...(opts.piers?.length ? { piers: [...opts.piers] } : {}) };
}
