import type { SandboxStorage, Entry } from './store';
import { newer } from './save-format';

export const LAST = 'bridge-game.sandbox.last';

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
  if (screen !== 'build' && screen !== 'destroy') return null;
  if (place.kind === 'sandbox-save' && place.saveId) return { version: 1, kind: 'save', saveId: place.saveId, mode: screen };
  if (place.kind === 'sandbox' && screen === 'build') return { version: 1, kind: 'free', mode: screen };
  if (place.kind === 'sandbox-copy' && screen === 'destroy') return { version: 1, kind: 'starter', mode: screen };
  return null;
}

export function writeCarryOn(storage: SandboxStorage, record: CarryRecord): boolean {
  try {
    if (newer(JSON.parse(storage.getItem('bridge-game.sandbox.index') ?? 'null'))) return false;
  } catch { /* A damaged index does not lock the list. */ }
  try {
    const raw = JSON.stringify(record);
    let total = LAST.length + raw.length;
    for (let i = 0; i < storage.length; i++) {
      const key = storage.key(i);
      if (key?.startsWith('bridge-game.sandbox.') && key !== LAST) total += key.length + (storage.getItem(key)?.length ?? 0);
    }
    if (total > 500_000) throw new Error('Sandbox storage is full');
    storage.setItem(LAST, raw);
    return true;
  } catch {
    try { storage.removeItem(LAST); } catch { /* Storage is blocked. */ }
    return false;
  }
}

export function readCarryOn(storage: SandboxStorage, saves: readonly Entry[]): CarryOn | null {
  try {
    const record = JSON.parse(storage.getItem(LAST) ?? 'null');
    if (record?.version !== 1 || record.kind !== 'save' || (record.mode !== 'build' && record.mode !== 'destroy')) return null;
    const save = saves.find(s => s.id === record.saveId);
    return save?.name === undefined ? null : { saveId: save.id, mode: record.mode, name: save.name, levelName: save.levelName };
  } catch { return null; }
}

export function forgetCarryOn(storage: SandboxStorage, id: string): void {
  try {
    const record = JSON.parse(storage.getItem(LAST) ?? 'null');
    if (record?.version === 1 && record.kind === 'save' && record.saveId === id) storage.removeItem(LAST);
  } catch { /* Storage is blocked or the record is damaged. */ }
}
