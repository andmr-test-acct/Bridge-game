// S16 (docs/acceptance/S16-heavier-vehicle.md) shared fixtures. No new hook method.
//
// `braced` is the starter with its wooden pieces in steel and every other piece that fits added in steel (37 pieces). Found by running
// DisasterRun: it holds every disaster at every strength with every vehicle, so one bridge can climb from the car to the train.
import fs from 'node:fs';
import path from 'node:path';
import type { Design } from '../../../src/core/design';
import type { VehicleChoice } from '../../../src/core/vehicles';
import { REPO_ROOT } from '../../support/repo';

export const braced: Design = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'tests/fixtures/sandbox/s16-braced.json'), 'utf8'));

/** The picker's order (decision 1), with the button that follows each vehicle and what the sim then carries. */
export const LADDER: readonly { from: VehicleChoice; to: VehicleChoice; label: string; types: readonly string[] }[] = [
  { from: 'car', to: 'truck', label: 'Try a truck', types: ['truck'] },
  { from: 'truck', to: 'heavy-truck', label: 'Try a heavy truck', types: ['heavy-truck'] },
  { from: 'heavy-truck', to: 'monster-truck', label: 'Try a monster truck', types: ['monster-truck'] },
  { from: 'monster-truck', to: 'truck-convoy', label: 'Try a truck convoy', types: ['truck', 'truck'] },
  { from: 'truck-convoy', to: 'train', label: 'Try a train', types: ['locomotive', 'wagon', 'wagon'] },
];
export const WATCH = 'Watch the closest call';
