// The one-line failure banner (REQUIREMENTS §5; AC-M6-14), in the player's words and in the tools' words. DOM-free.
import type { Design } from '../core/design';
import type { Vec2 } from '../core/geometry';
import { materialName } from '../core/materials';
import type { SimResult, VehicleInfo } from '../physics/dynamic/simulation';

const pct = (r: number) => `${Math.round(r * 100)}%`;

type Vehicles = readonly Pick<VehicleInfo, 'id' | 'state'>[];

/** The bridge that was tested: its pieces, where their ends are, and the level's road height. */
export interface Tested {
  members: Design['members'];
  at: ReadonlyMap<string, Vec2>;
  road: number;
}

/** This steep or this flat still counts as upright or flat: 1 in 3. */
const NEARLY = 1 / 3;

/** What the player would call the piece that gave way, from where it is in the bridge (AC-M23-30). */
export function pieceName(id: string, { members, at, road }: Tested): string {
  const ends = (m: Design['members'][number]) => [at.get(m.a)!, at.get(m.b)!].sort((p, q) => p.x - q.x);
  const piece = members.find((m) => m.id === id)!;
  if (piece.material === 'road') return 'The road';
  if (piece.material === 'cable') return 'A cable';
  if (piece.material === 'masonry') return 'A stone';
  /** How far a point is above the road there: your own road, which may rise, or the level's where there's none. */
  const above = ({ x, y }: Vec2) => {
    for (const m of members) {
      const [p, q] = ends(m);
      if (m.material === 'road' && p.x <= x && x <= q.x && p.x < q.x) return y - p.y - ((q.y - p.y) * (x - p.x)) / (q.x - p.x);
    }
    return y - road;
  };
  const [p, q] = ends(piece);
  const [dx, dy] = [q.x - p.x, Math.abs(q.y - p.y)];
  const [low, high] = [above(p), above(q)].sort((a, b) => a - b);
  if (low > 1e-6 && dy <= dx * NEARLY) return 'The top of your bridge';
  if (high < -1e-6) return 'A piece below the road';
  if (low > -1e-6 && high < 1e-6) return 'A piece beside the road';
  return `One of the ${dx <= dy * NEARLY ? 'upright' : 'slanted'} pieces`;
}

/** What the player reads: what gave way and how. Help me fix it gives the piece's number, the percentage and the place. */
export function failureLine(result: SimResult, vehicles: Vehicles, vehicleName: (id: string) => string, tested: Tested): string | null {
  const f = result.failure;
  if (result.outcome !== 'lose' || !(f?.memberId || f?.anchorId)) return unbroken(result, vehicles, vehicleName);
  if (!f.memberId) return 'A soft ground support carried too much and pulled out.';
  return `${pieceName(f.memberId, tested)} was ${f.mode === 'tension' ? 'stretched too far and snapped' : 'squeezed too hard and gave way'}.`;
}

/** The lower-case name of the vehicle the failure refers to: the leading one. */
function leading(vehicles: Vehicles, vehicleName: (id: string) => string): string {
  const lead = vehicles.find((v) => v.state !== 'finished') ?? vehicles[0];
  return lead ? vehicleName(lead.id) : 'vehicle';
}

/** What went wrong, in one sentence, with the figures the level tools need; null when every vehicle crossed. */
export function failureBanner(result: SimResult, vehicles: Vehicles, vehicleName: (id: string) => string): string | null {
  const f = result.failure;
  if (result.outcome === 'lose' && (f?.memberId || f?.anchorId)) {
    const when = f.vehicleXRatio === null ? '' : ` when the ${leading(vehicles, vehicleName)} was at ${pct(f.vehicleXRatio)} of the span`;
    if (f.anchorId) return `Soil anchor ${f.anchorId} pulled out at ${pct(f.utilisation)} of its capacity${when}.`;
    if (f.material) return `${materialName(f.material)} member ${f.memberId} failed in ${f.mode} at ${pct(f.utilisation)} of capacity${when}.`;
  }
  return unbroken(result, vehicles, vehicleName);
}

/** The same when no piece or anchor gave way: for the player and for the tools. */
function unbroken(result: SimResult, vehicles: Vehicles, vehicleName: (id: string) => string): string | null {
  if (result.outcome === 'win' || !result.outcome) return null;
  const name = leading(vehicles, vehicleName);
  if (result.failure?.mode === 'mechanism') return 'The structure folded up: part of it can move freely. Add bracing.';
  const off = vehicles.find((v) => v.state === 'hanging' || v.state === 'falling');
  switch (result.reason) {
    case 'vehicle_fell':
      return off?.state === 'hanging' ? `The ${vehicleName(off.id)} was left hanging off the edge.` : `The ${off ? vehicleName(off.id) : name} fell into the gap.`;
    case 'stalled':
      return `The ${name} got stuck.`;
    case 'timeout':
      return 'Time ran out before every vehicle crossed.';
    default:
      return 'The test failed.';
  }
}
