// The one-line failure banner (REQUIREMENTS §5; AC-M6-14), in the player's words and in the tools' words. DOM-free.
import { materialName } from '../core/materials';
import type { FailureMode, SimResult, VehicleInfo } from '../physics/dynamic/simulation';

const pct = (r: number) => `${Math.round(r * 100)}%`;

type Vehicles = readonly Pick<VehicleInfo, 'id' | 'state'>[];

const BROKE: Partial<Record<FailureMode, string>> = {
  tension: 'was pulled too hard and snapped',
  buckling: 'was squeezed too hard and buckled',
  compression: 'was squeezed too hard and was crushed',
};

/** What the player reads: what broke, how, and where the vehicle was. Explain gives the piece's number and percentage. */
export function failureLine(result: SimResult, vehicles: Vehicles, vehicleName: (id: string) => string): string | null {
  const f = result.failure;
  const how = f?.memberId && f.material ? BROKE[f.mode] : null;
  if (result.outcome === 'win' || !f || !(how || f.anchorId)) return failureBanner(result, vehicles, vehicleName);
  const piece = f.material === 'cable' ? 'cable' : `${materialName(f.material ?? '').toLowerCase()} piece`;
  const what = how ? `${piece} ${how}` : 'soil anchor was pulled out of the ground';
  const when = f.vehicleXRatio === null ? '' : ` when the ${leading(vehicles, vehicleName)} was ${pct(f.vehicleXRatio)} of the way across`;
  return `A ${what}${when}.`;
}

/** The lower-case name of the vehicle the failure refers to: the leading one. */
function leading(vehicles: Vehicles, vehicleName: (id: string) => string): string {
  const lead = vehicles.find((v) => v.state !== 'finished') ?? vehicles[0];
  return lead ? vehicleName(lead.id) : 'vehicle';
}

/** What went wrong, in one sentence, with the figures the level tools need; null when every vehicle crossed. */
export function failureBanner(result: SimResult, vehicles: Vehicles, vehicleName: (id: string) => string): string | null {
  if (result.outcome === 'win' || !result.outcome) return null;
  const name = leading(vehicles, vehicleName);
  const f = result.failure;
  const when = f?.vehicleXRatio !== null && f?.vehicleXRatio !== undefined ? ` when the ${name} was at ${pct(f.vehicleXRatio)} of the span` : '';
  if (f?.memberId && f.material) {
    return `${materialName(f.material)} member ${f.memberId} failed in ${f.mode} at ${pct(f.utilisation)} of capacity${when}.`;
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
