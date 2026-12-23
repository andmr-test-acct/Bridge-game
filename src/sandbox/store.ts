// S1 tests only. Replace these stubs in the build phase.
import type { Design } from '../core/design';
import type { LevelSpec } from '../core/level';
import type { MaterialId } from '../core/materials';
import type { VehicleChoice } from '../core/vehicles';

export interface SandboxStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
  readonly length: number;
  key(i: number): string | null;
}

export interface Rules {
  spending: 'unlimited';
  materials: MaterialId[];
  vehicles: 'choice';
  vehicle?: VehicleChoice;
}

interface Remix {
  level: LevelSpec;
  packId: string;
  name: string;
  start: 'empty' | 'road' | 'best' | 'last';
  design: Design;
}

interface Session {
  level: LevelSpec;
  rules: Rules;
  vehicle: VehicleChoice;
  design: Design;
  source: { packId: string; levelId: string; levelHash: string };
}

type Entry = { id: string; name?: string; status?: 'unreadable' | 'newer'; reason?: string };
export type Result<T = unknown> = ({ ok: true } & T) | { ok: false; reason: string };

export class SandboxStore {
  constructor(_storage: SandboxStorage, _now: () => Date) {}
  create(_input: Remix): Result<{ id: string }> | undefined { return undefined; }
  edit(_id: string, _design: Design, _vehicle?: VehicleChoice): Result | undefined { return undefined; }
  rename(_id: string, _name: string): Result | undefined { return undefined; }
  remove(_id: string): Result | undefined { return undefined; }
  load(): { saves: Entry[]; reason?: string } | undefined { return undefined; }
  open(_id: string): Result<Session> | undefined { return undefined; }
}
