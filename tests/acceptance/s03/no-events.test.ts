// AC-S3-01: no disaster, no change. Passes on today's code by design; it must keep passing once events exist. The stored
// fingerprints (hashes.json, hashes-world.json) are compared in Node by tests/unit/physics/ and in Chromium and WebKit by
// npm run test:determinism; M13's and M14's exact comparisons are their own tests.
import { describe, expect, it } from 'vitest';
import { createSimulation, type SimOptions } from '../../../src/physics/dynamic/simulation';
import type { Design } from '../../../src/core/design';
import type { LevelSpec } from '../../../src/core/level';
import { parseDesign } from '../../../src/core/design';
import { LEVELS } from '../../../src/levels';
import { PACKS } from '../../../src/levels/packs';
import { CHECKPOINT, MAX_FRAMES } from '../../support/determinism';
import { determinismCases, readHashes } from '../../support/determinism-cases';
import { worldCaseJson } from '../m18/support/m18-determinism-cases';

/** Every checkpoint's positions, and the finished result, for a case run with the given options (or none). */
function play(level: LevelSpec, design: Design, opts?: SimOptions) {
  const sim = opts === undefined ? createSimulation(level, design) : createSimulation(level, design, opts);
  const checkpoints: number[][] = [];
  let frames = 0;
  while (frames < MAX_FRAMES && !sim.outcome) {
    sim.step();
    frames++;
    if (frames % CHECKPOINT === 0 || sim.outcome) checkpoints.push(sim.nodes.flatMap((id) => [sim.position(id).x, sim.position(id).y]));
  }
  return { frames, checkpoints, result: sim.result() };
}

describe('AC-S3-01', () => {
  const main = determinismCases();
  const world = worldCaseJson();
  const worldLevels = PACKS.find((p) => p.id === 'world')!.levels;
  const cases = [
    ...main.map((c) => ({ name: c.name, level: LEVELS.find((l) => l.id === c.level)!, design: c.design })),
    ...world.map((c) => ({ name: c.name, level: worldLevels.find((l) => l.id === c.levelId)!, design: parseDesign(JSON.stringify(c.design), { anchorIds: worldAnchors(c.levelId) }) })),
  ];
  function worldAnchors(id: string): string[] {
    const level = PACKS.find((p) => p.id === 'world')!.levels.find((l) => l.id === id)!;
    return [...level.anchors, ...(level.pierSlots ?? [])].map((a) => a.id);
  }

  it('AC-S3-01: every determinism case gives identical checkpoints with no options and with { events: undefined }', () => {
    expect(main.length, 'fixture check: the determinism cases').toBeGreaterThan(10);
    expect(world.length, 'fixture check: the world pack cases').toBeGreaterThan(0);
    expect(Object.keys(readHashes().runs).length, 'fixture check: stored fingerprints exist').toBe(main.length);
    for (const c of cases) {
      const plain = play(c.level, c.design);
      const withUndefined = play(c.level, c.design, { events: undefined } as SimOptions);
      expect(withUndefined, c.name).toStrictEqual(plain);
    }
  });

  it('AC-S3-01: an ordinary result and failure have no event key at all', () => {
    let failures = 0;
    for (const c of cases) {
      const { result } = play(c.level, c.design, { events: undefined } as SimOptions);
      expect(Object.keys(result), c.name).not.toContain('event');
      if (result.failure) {
        failures++;
        expect(Object.keys(result.failure), c.name).not.toContain('event');
      }
    }
    expect(failures, 'fixture check: some cases break a piece').toBeGreaterThan(3);
  });
});
