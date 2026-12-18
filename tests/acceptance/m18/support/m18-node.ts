// Node (Vitest) side of M18a1's fixture pack: set window.__bridgePackOverrides's Node twin (globalThis.__bridgePackOverrides) and
// re-import the modules that read it. Test builds and Vitest define __BRIDGE_TEST_HOOK__ (vite.config.ts: mode 'test'), so
// src/levels/packs.ts reads the override as src/levels/index.ts reads __bridgeLevelOverrides. Call `withFixturePack()` in a
// test (or beforeAll), then import the modules from the object it returns: each call gets fresh module instances.
import { vi } from 'vitest';
import { fixtureLevels } from '../../../support/m18-packs';

type G = { __bridgePackOverrides?: Record<string, unknown[]> };

export async function withFixturePack(world: unknown[] = fixtureLevels()) {
  (globalThis as G).__bridgePackOverrides = { world };
  vi.resetModules();
  return {
    packs: await import('../../../../src/levels/packs'),
    game: await import('../../../../src/game'),
    progress: await import('../../../../src/storage/progress'),
    title: await import('../../../../src/ui/level-title'),
    toolbar: await import('../../../../src/ui/toolbar'),
    levels: await import('../../../../src/levels'),
    tools: await import('../../../../tools/lib/levels'),
  };
}

export function clearPackOverrides(): void {
  delete (globalThis as G).__bridgePackOverrides;
  vi.resetModules();
}

/** A storage stand-in holding one saved profile (or nothing). */
export function memoryStorage(initial?: string) {
  const data = new Map<string, string>();
  if (initial !== undefined) data.set('bridge-game.progress', initial);
  return { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v), removeItem: (k: string) => void data.delete(k), data };
}
