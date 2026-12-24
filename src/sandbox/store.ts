import { isVehicleId, vehicleChoiceOf, type VehicleChoice } from '../core/vehicles';
import { newSave, readSave, savePrefix, unreadable, type Save } from './save-format';
import { blocked, readOnly, SaveIndex } from './save-index';
import type { Design } from '../core/design';
import type { LevelSpec } from '../core/level';
import type { MaterialId } from '../core/materials';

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

export interface Remix {
  level: LevelSpec;
  packId: string;
  name: string;
  start: 'empty' | 'road' | 'best' | 'last';
  design: Design;
}

interface Session {
  name: string;
  level: LevelSpec;
  rules: Rules;
  vehicle: VehicleChoice;
  design: Design;
  source: { packId: string; levelId: string; levelHash: string };
}

type Entry = { id: string; name?: string; status?: 'unreadable' | 'newer'; reason?: string };
export type Result<T = unknown> = ({ ok: true } & T) | { ok: false; reason: string };

export class SandboxStore {
  constructor(private readonly storage: SandboxStorage, private readonly now: () => Date) {}

  private scan(): Result<{ index: SaveIndex }> {
    try { return { ok: true, index: new SaveIndex(this.storage) }; }
    catch { return { ok: false, reason: blocked }; }
  }

  create(input: Remix): Result<{ id: string }> {
    const scan = this.scan();
    if (!scan.ok) return scan;
    const { index } = scan;
    if (index.locked) return { ok: false, reason: readOnly };
    const id = 's' + index.nextId++;
    const save = newSave(input, id, this.now().toISOString());
    const result = index.write({ id, raw: JSON.stringify(save) });
    return result.ok ? { ok: true, id } : result;
  }

  private update(id: string, change: (save: Save) => void): Result {
    const scan = this.scan();
    if (!scan.ok) return scan;
    const { index } = scan;
    if (index.locked) return { ok: false, reason: readOnly };
    const record = index.records.get(id);
    if (!record?.ok) return { ok: false, reason: record?.reason ?? 'Save not found.' };
    change(record.save);
    record.save.updatedAt = this.now().toISOString();
    return index.write({ id, raw: JSON.stringify(record.save) });
  }

  edit(id: string, design: Design, vehicle?: VehicleChoice): Result {
    return this.update(id, save => {
      save.design = design;
      if (vehicle !== undefined) save.rules.vehicle = vehicle;
    });
  }

  rename(id: string, name: string): Result {
    return this.update(id, save => { save.name = name.trim(); });
  }

  remove(id: string): Result {
    const scan = this.scan();
    return scan.ok ? scan.index.remove(id) : scan;
  }

  load(): { saves: Entry[]; reason?: string } {
    const scan = this.scan();
    if (!scan.ok) return { saves: [], reason: scan.reason };
    const saves = Array.from(scan.index.records, ([id, record]): Entry => {
      if (record.ok) return { id, name: record.save.name };
      return { id, status: record.status, reason: record.status === 'newer' ? record.reason : unreadable };
    });
    const repair = scan.index.write();
    return repair.ok ? { saves } : { saves, reason: repair.reason };
  }

  open(id: string): Result<Session> {
    let raw;
    try { raw = this.storage.getItem(savePrefix + id); } catch { return { ok: false, reason: blocked }; }
    if (raw === null) return { ok: false, reason: 'Save not found.' };
    const result = readSave(id, raw);
    if (!result.ok) return { ok: false, reason: result.reason };
    const { level, save: { name, rules, design, source } } = result;
    const vehicle = rules.vehicle ?? vehicleChoiceOf((level.vehicles ?? []).filter(isVehicleId)) ?? 'car';
    return { ok: true, name, level: { ...level, vehicleChoice: true }, rules, design, source, vehicle };
  }
}
