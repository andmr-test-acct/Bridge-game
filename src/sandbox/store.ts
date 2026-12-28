import { isVehicleId, vehicleChoiceOf, type VehicleChoice } from '../core/vehicles';
import { newSave, readSave, savePrefix, unreadable, type Save } from './save-format';
import { forgetCarryOn } from './carry-on';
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
  start: 'empty' | 'road' | 'best' | 'last' | 'copy';
  vehicle?: VehicleChoice;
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

export type Entry = { id: string } & (
  { name: string; packId: string; levelId: string; levelName: string; updatedAt: string; status?: never; reason?: never }
  | { name?: never; status: 'unreadable' | 'newer'; reason: string }
);
export type Result<T = unknown> = ({ ok: true } & T) | { ok: false; reason: string; recordWritten?: true };

const duplicateName = 'This level already has a remix with that name.';

function nameTaken(index: SaveIndex, name: string, { packId, levelId }: Save['source']): boolean {
  for (const record of index.records.values()) {
    if (record.ok && record.save.name === name &&
        record.save.source.packId === packId && record.save.source.levelId === levelId) return true;
  }
  return false;
}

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
    if (nameTaken(index, save.name, save.source)) return { ok: false, reason: duplicateName };
    const result = index.write({ id, raw: JSON.stringify(save) });
    return result.ok ? { ok: true, id } : result;
  }

  private update(id: string, change: (save: Save, index: SaveIndex) => string | void): Result {
    const scan = this.scan();
    if (!scan.ok) return scan;
    const { index } = scan;
    if (index.locked) return { ok: false, reason: readOnly };
    const record = index.records.get(id);
    if (!record?.ok) return { ok: false, reason: record?.reason ?? 'Save not found.' };
    const reason = change(record.save, index);
    if (reason) return { ok: false, reason };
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
    const trimmed = name.trim();
    return this.update(id, (save, index) => {
      if (trimmed !== save.name && nameTaken(index, trimmed, save.source)) return duplicateName;
      save.name = trimmed;
    });
  }

  remove(id: string): Result {
    const scan = this.scan();
    if (!scan.ok) return scan;
    const result = scan.index.remove(id);
    if (!scan.index.records.has(id)) forgetCarryOn(this.storage, id);
    return result;
  }

  load(repairIndex = true, picture?: (id: string, level: LevelSpec, design: Design) => void): { saves: Entry[]; reason?: string } {
    const scan = this.scan();
    if (!scan.ok) return { saves: [], reason: scan.reason };
    const saves = Array.from(scan.index.records, ([id, record]): Entry => {
      if (record.ok) {
        picture?.(id, record.level, record.save.design);
        const { name, source: { packId, levelId }, updatedAt } = record.save;
        return { id, name, packId, levelId, levelName: record.level.name, updatedAt };
      }
      return { id, status: record.status, reason: record.status === 'newer' ? record.reason : unreadable };
    });
    if (!repairIndex) return { saves, reason: scan.index.locked ? readOnly : undefined };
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
