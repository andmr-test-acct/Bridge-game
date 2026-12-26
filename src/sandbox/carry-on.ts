// STUB (S6 tests): only so that tests/acceptance/s06/carry-on.test.ts loads and reaches its assertions. The S6 build replaces it.
// It does nothing and never throws, and nothing in the game imports it.
import type { SandboxStorage, Entry } from './store';

export type CarryMode = 'build' | 'destroy';
export type CarryRecord =
  | { version: 1; kind: 'save'; saveId: string; mode: CarryMode }
  | { version: 1; kind: 'free'; mode: 'build' }
  | { version: 1; kind: 'starter'; mode: 'destroy' };
export interface CarryOn {
  saveId: string;
  mode: CarryMode;
  name: string;
  levelName: string;
}

export function recordFor(place: { kind: string; saveId?: string; index?: number }, screen: string): CarryRecord | null {
  void place;
  void screen;
  return null;
}

export function writeCarryOn(storage: SandboxStorage, record: CarryRecord): boolean {
  void storage;
  void record;
  return false;
}

export function readCarryOn(storage: SandboxStorage, saves: readonly Entry[]): CarryOn | null {
  void storage;
  void saves;
  return null;
}
