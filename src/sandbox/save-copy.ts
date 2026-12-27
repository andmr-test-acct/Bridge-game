import { designKey, type Design } from '../core/design';
import type { LevelSpec } from '../core/level';
import type { VehicleChoice } from '../core/vehicles';
import type { Entry, Result, SandboxStore } from './store';

export interface Copy {
  level: LevelSpec;
  packId: string;
  name: string;
  design: Design;
  vehicle: VehicleChoice;
}

export function copyName(entries: readonly Entry[], base: string): string {
  for (let n = 1; ; n++) {
    const suffix = ' copy ' + n;
    const name = base.slice(0, 40 - suffix.length) + suffix;
    if (!entries.some(e => e.name === name)) return name;
  }
}

export function saveCopy(store: Pick<SandboxStore, 'create'>, copy: Copy): Result<{ id: string }> {
  return store.create({ ...copy, start: 'copy' });
}

export function edited(design: Design, original: Design): boolean {
  return designKey(design) !== designKey(original);
}
