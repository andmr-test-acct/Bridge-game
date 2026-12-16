// Revised 2026-12-16 for M16b (AC-M16-10, see the note at the hash check): the rivers' stored Scenery hashes are left out until re-recorded.
// M14d acceptance, brought forward into M14b's build (approved 2026-12-09): AC-M14-41, the scenery's fixed facts are worked
// out once per level, not every frame. Logic only; docs/acceptance/M14-visual-polish.md, "M14d: speed, size and …".
//
// Contract:
//   src/render/scenery.ts  sceneryFacts(level): SceneryFacts, memoised per level object (a WeakMap), DOM-free, holding at
//                          least { props, banks, floor, farWall } exactly as sceneryOf reports them (the floor without
//                          clipY, which depends on the camera);
//                          sceneryOf(level, camera, opts) reads them and otherwise gives the same Scenery as before.
// Fixture: tests/fixtures/m14d/scenery-before.json, SHA-256 hashes of sceneryOf's output for every bundled level over the
// cases in support/scenery-cases.ts, captured 2026-12-09 from main 4ca92ea (M14c as merged, with PR #28's floor rule).
// Why: the M14d probe found sceneryOf re-running the props' CIEDE2000 check on every frame (Heavy river 10.5 ms a call in
// Node; 16.8 of a 21 ms frame on the iPad canvas with the CPU slowed 4x).
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { loadLevel } from '../../../../src/core/level-schema';
import { BUNDLED_LEVEL_JSON, LEVELS } from '../../../../src/levels';
import { Camera } from '../../../../src/render/camera';
import { sceneryFacts, sceneryOf } from '../../../../src/render/scenery';
import { byId } from '../../../support/level-ids';
import { REPO_ROOT } from '../../../support/repo';
import { hashOf, sceneryCases } from '../../../acceptance/m14/support/scenery-cases';

const BEFORE = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'tests/fixtures/m14d/scenery-before.json'), 'utf8')) as { hashes: Record<string, string> };

describe('AC-M14-41: the scenery’s fixed facts, once per level', () => {
  it('AC-M14-41: sceneryFacts returns the same object for the same level object, and a new one for a newly loaded level', () => {
    for (const level of LEVELS) {
      const a = sceneryFacts(level);
      expect(a, `${level.id}: facts`).toBeTruthy();
      expect(sceneryFacts(level), `${level.id}: the same object the second time`).toBe(a);
    }
    const fresh = loadLevel(BUNDLED_LEVEL_JSON[0]);
    expect(sceneryFacts(fresh), 'a newly loaded copy of the level gets its own facts').not.toBe(sceneryFacts(LEVELS[0]));
    expect(sceneryFacts(fresh), 'with the same content').toEqual(sceneryFacts(LEVELS[0]));
  });

  it('AC-M14-41: sceneryOf gives exactly the Scenery it gave before, for every bundled level, camera, look and clock, and its props, banks, floor and far wall are the facts’', () => {
    let n = 0;
    for (const level of LEVELS) {
      const facts = sceneryFacts(level) as unknown as Record<string, unknown>;
      for (const c of sceneryCases(level)) {
        const s = sceneryOf(level, c.camera, c.opts);
        expect(BEFORE.hashes[c.key], `fixture check: a stored hash for ${c.key}`).toBeDefined();
        // Revised 2026-12-16 (M15): Soft ground's anchors changed on purpose (AC-M15-05); its other checks still apply.
        // Revised 2026-12-16 (M16b, AC-M16-10): the two rivers' scenery changed on purpose: the bed is drawn as facets (`floor.bedFacets`) and the reeds stand on it,
        // so their stored hashes no longer apply. The build re-records them (the hash of sceneryOf's output for each case) when it has built M16b; until then
        // they are left out like Soft ground. Every other level must still match; the rivers' props, banks, floor and far wall are still the facts' (below).
        if (!['soft-ground', 'river-crossing', 'heavy-river'].includes(level.id)) expect(hashOf(s), `${c.key}: the same Scenery as M14c's`).toBe(BEFORE.hashes[c.key]);
        for (const k of ['props', 'banks', 'farWall'] as const) expect(s[k], `${c.key}: ${k} as in the facts`).toEqual(facts[k]);
        const { clipY: _clipY, ...floor } = s.floor; // clipY is the line's screen y, so it depends on the camera
        expect(floor, `${c.key}: floor as in the facts`).toEqual(facts.floor);
        n++;
      }
    }
    expect(n, 'fixture check: every stored case was compared').toBe(Object.keys(BEFORE.hashes).length);
  });

  it('AC-M14-41: after a first call, sceneryOf on Heavy river averages at most 1 ms a call over 200 different clocks and cameras', () => {
    const level = byId(LEVELS, 'heavy-river');
    const opts = { look: 'build' as const, reducedMotion: false, gridSize: 1, coarsePointer: false };
    const cams = Array.from({ length: 200 }, (_, i) => new Camera({ center: { x: 5 + (i % 20) * 0.3, y: -(i % 7) * 0.2 }, zoom: 25 + (i % 30), viewport: { width: 1024, height: 664 } }));
    sceneryOf(level, cams[0], { ...opts, clock: 0 });
    const t0 = performance.now();
    for (let i = 0; i < 200; i++) sceneryOf(level, cams[i], { ...opts, clock: i * 0.05 });
    const mean = (performance.now() - t0) / 200;
    expect(mean, `mean ${mean.toFixed(3)} ms a call (probed 2026-12-08: 10.5 ms with the props re-checked every call)`).toBeLessThanOrEqual(1);
  });
});
