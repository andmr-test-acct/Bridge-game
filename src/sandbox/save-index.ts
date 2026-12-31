import { newer, readSave, savePrefix, timestamp, type RecordResult } from './save-format';
import type { Result, SandboxStorage } from './store';

const prefix = 'bridge-game.sandbox.';
const indexKey = prefix + 'index';
const backupKey = indexKey + '.corrupt';

type Item = { id: string; chars: number } & (
  { status: 'unreadable' | 'newer' } | { name: string; sourceLevelId: string; updatedAt: string }
);
type Index = { version: 1; nextId: number; saves: Item[] };

function valid(index: Index): boolean {
  return index?.version === 1 && Number.isSafeInteger(index.nextId) && index.nextId > 0 &&
    Array.isArray(index.saves) && index.saves.every(e =>
      typeof e?.id === 'string' && Number.isSafeInteger(e.chars) && e.chars >= 0 &&
      ('status' in e ? e.status === 'unreadable' || e.status === 'newer'
        : typeof e.name === 'string' && typeof e.sourceLevelId === 'string' && timestamp(e.updatedAt)));
}

function matches(index: Index, rebuilt: Index): boolean {
  const items = new Map(index.saves.map(e => [e.id, e]));
  return index.nextId === rebuilt.nextId && items.size === index.saves.length &&
    items.size === rebuilt.saves.length && rebuilt.saves.every(e => {
      const old = items.get(e.id);
      if (!old || old.chars !== e.chars) return false;
      // A newer game may know enough to give this save a full entry.
      if ('status' in e) return 'status' in old ? old.status === e.status : e.status === 'newer';
      return !('status' in old) && old.name === e.name && old.sourceLevelId === e.sourceLevelId && old.updatedAt === e.updatedAt;
    });
}

export const readOnly = 'A newer version made this list. It is read-only.';
export const blocked = 'Storage is blocked or full.';

// One fresh snapshot per operation. Keys are authoritative even if a previous
// write stopped between the save and the index.
export class SaveIndex {
  private readonly values = new Map<string, string>();
  private readonly original?: Index;
  private readonly backup?: string;
  readonly records = new Map<string, RecordResult>();
  readonly locked: boolean;
  nextId = 1;

  constructor(private readonly storage: SandboxStorage) {
    for (let i = 0; i < storage.length; i++) {
      const key = storage.key(i);
      if (!key?.startsWith(prefix)) continue;
      const raw = storage.getItem(key);
      if (raw === null) continue;
      this.values.set(key, raw);
      if (!key.startsWith(savePrefix)) continue;
      const id = key.slice(savePrefix.length);
      this.records.set(id, readSave(id, raw));
      if (/^s[1-9]\d*$/.test(id)) this.nextId = Math.max(this.nextId, Number(id.slice(1)) + 1);
    }
    const raw = this.values.get(indexKey);
    let index;
    try { index = JSON.parse(raw ?? 'null'); } catch { index = null; }
    this.locked = newer(index);
    if (valid(index)) {
      this.original = index;
      this.nextId = Math.max(this.nextId, index.nextId);
    } else if (!this.locked) {
      this.backup = raw;
    }
  }

  remove(id: string): Result {
    if (this.locked) return { ok: false, reason: readOnly };
    if (!this.records.has(id)) return { ok: false, reason: 'Save not found.' };
    const key = savePrefix + id;
    try { this.storage.removeItem(key); } catch { return { ok: false, reason: blocked }; }
    this.values.delete(key);
    this.records.delete(id);
    const result = this.write();
    return result.ok ? result : { ok: false, reason: 'Save removed. Could not update the list. ' + result.reason };
  }

  write(change?: { id: string; raw: string }): Result {
    if (this.locked) return { ok: false, reason: readOnly };
    const writes: [string, string][] = [];
    if (this.backup !== undefined) writes.push([backupKey, this.backup]);
    if (change) {
      const record = readSave(change.id, change.raw);
      if (!record.ok) return { ok: false, reason: record.reason };
      this.records.set(change.id, record);
      writes.push([savePrefix + change.id, change.raw]);
    }
    if (this.records.size > 100) return { ok: false, reason: 'The limit is 100 saves.' };
    if (!Number.isSafeInteger(this.nextId)) return { ok: false, reason: 'Save number exceeds the limit.' };

    const saves = Array.from(this.records, ([id, record]): Item => {
      const key = savePrefix + id;
      const raw = id === change?.id ? change.raw : this.values.get(key)!;
      const chars = key.length + raw.length;
      if (!record.ok) return { id, status: record.status, chars };
      const { name, source, updatedAt } = record.save;
      return { id, name, sourceLevelId: source.levelId, updatedAt, chars };
    });
    const index: Index = { version: 1, nextId: this.nextId, saves };
    if (!change && this.original && matches(this.original, index)) return { ok: true };
    writes.push([indexKey, JSON.stringify(index)]);

    // Check every intermediate total before making the first write.
    let total = 0;
    for (const [key, value] of this.values) total += key.length + value.length;
    for (const [key, value] of writes) {
      const old = this.values.get(key);
      total += value.length + (old === undefined ? key.length : -old.length);
      if (total > 500_000) return { ok: false, reason: 'Saved bridge storage exceeds the 500,000 character limit.' };
    }
    for (const [key, value] of writes) {
      try { this.storage.setItem(key, value); } catch {
        const reason = key === indexKey ? 'Could not save the list. ' + blocked : blocked;
        return { ok: false, reason, ...(change && key === indexKey ? { recordWritten: true as const } : {}) };
      }
    }
    return { ok: true };
  }
}
