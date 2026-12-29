// M24 test data: a memory storage, one road piece on First crossing, and a sandbox save made with the real store.
import type { SandboxStorage } from '../../../../src/sandbox/store';
import { createSave } from '../../m22/support/saves';

export const ONE_ROAD = { schemaVersion: 1 as const, joints: [{ id: 'J1', x: 2, y: 0 }], members: [{ id: 'M1', a: 'A1', b: 'J1', material: 'road' as const }] };

export function memory(): SandboxStorage {
  const data = new Map<string, string>();
  return {
    get length() {
      return data.size;
    },
    key: (i: number) => [...data.keys()][i] ?? null,
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, String(v)),
    removeItem: (k: string) => void data.delete(k),
  };
}

export const saveOf = (storage: SandboxStorage, name: string): string => createSave(storage, { name });
