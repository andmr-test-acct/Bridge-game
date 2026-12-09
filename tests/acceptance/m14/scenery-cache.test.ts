// M14d acceptance, AC-M14-25 (logic part): the scenery cache's rebuild rule as a pure function of (rule state, cache key, now).
// Contract: tests/support/hook-m14d.ts (header): src/render/scenery-cache.ts exports REBUILD_AFTER_MS (150), INITIAL_CACHE_RULE and
// cacheStep(rule, key, nowMs) -> { rule, state: 'valid' | 'stale', rebuild }. The key is the level object, the canvas's CSS width and
// height, the device pixel ratio, and the camera's centre and zoom; nothing else is in it (look, clock, grid and so on never reach it).
import { describe, expect, it } from 'vitest';
import { LEVELS } from '../../../src/levels';
import { cacheStep, INITIAL_CACHE_RULE, REBUILD_AFTER_MS, type CacheKey } from '../../../src/render/scenery-cache';

const level = LEVELS[0];
const KEY: CacheKey = { level, width: 1280, height: 664, dpr: 1, centerX: 6, centerY: 0, zoom: 40 };
type Rule = typeof INITIAL_CACHE_RULE;

/** Feed (key, time) steps in order; returns each step's outcome. */
function run(steps: [CacheKey, number][], from: Rule = INITIAL_CACHE_RULE) {
  let rule = from;
  return steps.map(([key, t]) => {
    const r = cacheStep(rule, key, t);
    rule = r.rule;
    return { t, state: r.state, rebuild: r.rebuild };
  });
}

describe('AC-M14-25: the rebuild rule', () => {
  it('AC-M14-25: the rule waits 150 ms', () => {
    expect(REBUILD_AFTER_MS).toBe(150);
  });

  it('AC-M14-25: a first key is stale, not rebuilt at once; once it has been unchanged for 150 ms the next frame rebuilds, once', () => {
    const out = run([[KEY, 1000], [KEY, 1016], [KEY, 1100], [KEY, 1149], [KEY, 1150], [KEY, 1166], [KEY, 5000]]);
    expect(out.map((o) => o.state)).toEqual(['stale', 'stale', 'stale', 'stale', 'valid', 'valid', 'valid']);
    expect(out.map((o) => o.rebuild)).toEqual([false, false, false, false, true, false, false]);
  });

  it('AC-M14-25: the same key and nothing else happening → nothing (valid, no rebuild), however long it goes on', () => {
    const settled = run([[KEY, 0], [KEY, 200]]).at(-1)!;
    expect(settled).toMatchObject({ state: 'valid', rebuild: true });
    const rule = cacheStep(cacheStep(INITIAL_CACHE_RULE, KEY, 0).rule, KEY, 200).rule;
    const later = run([[KEY, 300], [KEY, 301], [KEY, 60_000]], rule);
    expect(later.map((o) => o.state)).toEqual(['valid', 'valid', 'valid']);
    expect(later.some((o) => o.rebuild)).toBe(false);
  });

  it('AC-M14-25: a valid cache and a new key → stale at once, rebuilt 150 ms after that change', () => {
    const rule = cacheStep(cacheStep(INITIAL_CACHE_RULE, KEY, 0).rule, KEY, 150).rule;
    expect(cacheStep(rule, KEY, 151).state, 'fixture check: valid first').toBe('valid');
    const moved = { ...KEY, centerX: KEY.centerX + 0.001 }; // any amount of pan counts
    const out = run([[moved, 1000], [moved, 1149], [moved, 1150], [moved, 1200]], rule);
    expect(out.map((o) => o.state)).toEqual(['stale', 'stale', 'valid', 'valid']);
    expect(out.map((o) => o.rebuild)).toEqual([false, false, true, false]);
  });

  it('AC-M14-25: each part of the key counts: level, CSS width, CSS height, device pixel ratio, camera centre x and y, zoom', () => {
    const changes: [string, CacheKey][] = [
      ['level', { ...KEY, level: LEVELS[1] }],
      ['width', { ...KEY, width: KEY.width - 1 }],
      ['height', { ...KEY, height: KEY.height - 1 }],
      ['dpr', { ...KEY, dpr: 2 }],
      ['centerX', { ...KEY, centerX: KEY.centerX + 0.5 }],
      ['centerY', { ...KEY, centerY: KEY.centerY - 0.5 }],
      ['zoom', { ...KEY, zoom: KEY.zoom * 1.1 }],
    ];
    for (const [what, key] of changes) {
      let r = cacheStep(INITIAL_CACHE_RULE, KEY, 0);
      r = cacheStep(r.rule, KEY, 150);
      expect(r, `fixture check: ${what}: valid before`).toMatchObject({ state: 'valid', rebuild: true });
      const a = cacheStep(r.rule, key, 500);
      expect(a, `${what} changed: stale`).toMatchObject({ state: 'stale', rebuild: false });
      expect(cacheStep(a.rule, key, 649).rebuild, `${what}: not yet at 149 ms`).toBe(false);
      expect(cacheStep(a.rule, key, 650), `${what}: rebuilt at 150 ms`).toMatchObject({ state: 'valid', rebuild: true });
    }
  });

  it('AC-M14-25: a key equal in value (a new object with the same level and numbers) is the same key', () => {
    const a = cacheStep(INITIAL_CACHE_RULE, KEY, 0);
    const b = cacheStep(a.rule, { ...KEY }, 150);
    expect(b, 'rebuilt as for the same key, not restarted').toMatchObject({ state: 'valid', rebuild: true });
  });

  it('AC-M14-25: stale and changed again within 150 ms → still stale, and the 150 ms count from the last change (a gesture costs one rebuild)', () => {
    const keys = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => ({ ...KEY, centerX: KEY.centerX + i * 0.1 }));
    // A drag: a new key every 16 ms for 8 moves, then it stops.
    const drag: [CacheKey, number][] = keys.map((k, i) => [k, i * 16]);
    const last = keys[7];
    const after: [CacheKey, number][] = [[last, 112 + 16], [last, 112 + 149], [last, 112 + 150], [last, 112 + 166], [last, 112 + 1000]];
    const out = run([...drag, ...after]);
    expect(out.slice(0, 8).every((o) => o.state === 'stale' && !o.rebuild), 'stale throughout the drag, nothing rebuilt').toBe(true);
    expect(out.slice(8).map((o) => [o.state, o.rebuild])).toEqual([['stale', false], ['stale', false], ['valid', true], ['valid', false], ['valid', false]]);
    expect(out.filter((o) => o.rebuild), 'one rebuild for the whole gesture').toHaveLength(1);
  });

  it('AC-M14-25: a change just before the 150 ms are up restarts the count', () => {
    const moved = { ...KEY, zoom: 41 };
    const out = run([[KEY, 0], [KEY, 149], [moved, 150], [moved, 299], [moved, 300]]);
    expect(out.map((o) => [o.state, o.rebuild])).toEqual([['stale', false], ['stale', false], ['stale', false], ['stale', false], ['valid', true]]);
  });

  it('AC-M14-25: it does not change the rule it is given', () => {
    const before = JSON.stringify(INITIAL_CACHE_RULE);
    cacheStep(INITIAL_CACHE_RULE, KEY, 5);
    expect(JSON.stringify(INITIAL_CACHE_RULE)).toBe(before);
    const r1 = cacheStep(INITIAL_CACHE_RULE, KEY, 0).rule;
    const snap = JSON.stringify({ ...r1, key: { ...r1.key, level: 0 } });
    cacheStep(r1, KEY, 1000);
    expect(JSON.stringify({ ...r1, key: { ...r1.key, level: 0 } })).toBe(snap);
  });
});
