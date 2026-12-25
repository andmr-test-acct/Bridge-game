import { materialName } from '../core/materials';
import type { FailureInfo } from '../physics/dynamic/simulation';
import { kn, pct } from './format';

export const EMPTY_ROAD = 'Traffic off. A quake does much less to an empty road.';
export const DISASTER_MOMENT = 'disaster moment';
export const DISASTER_ESTIMATE = 'The estimate leaves disasters out.';

export function firstBreak(f: FailureInfo): string {
  return f.anchorId ? `Anchor ${f.anchorId} came loose` :
    `${materialName(f.material ?? 'unknown')} ${f.memberId} ${f.mode === 'buckling' ? 'buckled' : f.mode === 'compression' ? 'crushed' : 'snapped'}`;
}

export function breakDetail(f: FailureInfo): string {
  const load = `${kn(Math.abs(f.force))} kN against a limit of ${kn(f.capacity)} kN (${pct(f.utilisation)}%).`;
  return `${firstBreak(f)} ${f.loadCase === 'event' ? 'during the earthquake' : 'during the crossing'}. ${load}`;
}

export const ENDING = {
  fell: 'Down it came!',
  cut: 'The road is cut',
  damaged: 'Still standing, but damaged',
  held: 'Your bridge held!',
  extreme: 'It held at Extreme!',
};
