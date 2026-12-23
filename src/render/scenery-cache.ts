// The scenery cache (M14d, AC-M14-25): two offscreen layers, `back` (everything drawn before the water) and `front` (the banks, props
// and haze), rebuilt once the view has been still for 150 ms. The rule is a pure function; the layers hold the canvases.
export const REBUILD_AFTER_MS = 150;

export interface CacheKey {
  level: object;
  /** A train is on the level: its land is drawn further out (AC-M18-59). */
  train?: boolean;
  width: number;
  height: number;
  dpr: number;
  centerX: number;
  centerY: number;
  zoom: number;
}
export interface CacheRule {
  key: CacheKey | null;
  changedAt: number;
  built: boolean;
}
export const INITIAL_CACHE_RULE: CacheRule = { key: null, changedAt: 0, built: false };

const sameKey = (a: CacheKey | null, b: CacheKey): boolean =>
  !!a && a.level === b.level && a.train === b.train && a.width === b.width && a.height === b.height && a.dpr === b.dpr && a.centerX === b.centerX && a.centerY === b.centerY && a.zoom === b.zoom;

/** One frame of the rule. Never mutates `rule`; `rebuild` is true on exactly one call per key. */
export function cacheStep(rule: CacheRule, key: CacheKey, nowMs: number): { rule: CacheRule; state: 'valid' | 'stale'; rebuild: boolean } {
  if (!sameKey(rule.key, key)) return { rule: { key, changedAt: nowMs, built: false }, state: 'stale', rebuild: false };
  if (rule.built) return { rule, state: 'valid', rebuild: false };
  if (nowMs - rule.changedAt >= REBUILD_AFTER_MS) return { rule: { ...rule, built: true }, state: 'valid', rebuild: true };
  return { rule, state: 'stale', rebuild: false };
}

export interface SceneryLayers {
  back: HTMLCanvasElement;
  front: HTMLCanvasElement;
}

/** Two offscreen canvases of `width` × `height` device px, reused while the size holds; each is cleared. */
export function layersOf(prev: SceneryLayers | null, width: number, height: number): SceneryLayers {
  const make = (): HTMLCanvasElement => document.createElement('canvas');
  const layers = prev ?? { back: make(), front: make() };
  for (const c of [layers.back, layers.front]) {
    if (c.width !== width || c.height !== height) {
      c.width = width;
      c.height = height;
    } else c.getContext('2d')?.clearRect(0, 0, width, height);
  }
  return layers;
}
