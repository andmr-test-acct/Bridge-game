// STUB (S7a tests): the smallest loadable shape of the contract in docs/acceptance/S7a-save-a-copy.md, so that the [Logic] tests in
// tests/acceptance/s07 reach their assertions. Nothing in the game imports it, it never throws, and every answer is wrong on purpose.
// The S7a build replaces it.
import type { Design } from '../core/design';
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
  void entries;
  void base;
  return '';
}

export function saveCopy(store: Pick<SandboxStore, 'create'>, copy: Copy): Result<{ id: string }> {
  void store;
  void copy;
  return { ok: false, reason: '' };
}

export function edited(design: Design, original: Design): boolean {
  void design;
  void original;
  return false;
}
