// The one-line failure banner (REQUIREMENTS §5; AC-M6-14). DOM-free.
import type { SimResult, VehicleInfo } from '../physics/dynamic/simulation';

const pct = (r: number) => `${Math.round(r * 100)}%`;
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/**
 * What went wrong, in one sentence; null when every vehicle crossed. `vehicle` is the
 * lower-case name of the vehicle the failure refers to (the leading one).
 */
export function failureBanner(result: SimResult, vehicles: readonly Pick<VehicleInfo, 'id' | 'state'>[], vehicleName: (id: string) => string): string | null {
  if (result.outcome === 'win' || !result.outcome) return null;
  const lead = vehicles.find((v) => v.state !== 'finished') ?? vehicles[0];
  const name = lead ? vehicleName(lead.id) : 'vehicle';
  const f = result.failure;
  const when = f?.vehicleXRatio !== null && f?.vehicleXRatio !== undefined ? ` when the ${name} was at ${pct(f.vehicleXRatio)} of the span` : '';
  if (f?.memberId && f.material) {
    return `${cap(f.material)} member ${f.memberId} failed in ${f.mode} at ${pct(f.utilisation)} of capacity${when}.`;
  }
  if (f?.anchorId) return `Soil anchor ${f.anchorId} pulled out at ${pct(f.utilisation)} of its capacity${when}.`;
  if (f?.mode === 'mechanism') return 'The structure folded up: part of it can move freely. Add bracing.';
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
