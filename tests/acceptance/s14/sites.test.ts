// S14 logic: the six sites' ground (AC-S14-03). Contract: ./support.ts. Fixture: tests/fixtures/sandbox/sites.json, keyed by level
// ID. If a campaign level's ground changes later, the source check fails: the site keeps its old ground (sites.json stays).
import { describe, expect, it } from 'vitest';
import { DEFAULT_LEVEL } from '../../../src/core/level';
import { ALL_LEVELS } from '../../../src/levels/packs';
import { STARTER } from '../../../src/sandbox/starter';
import { fixtureGround, ground } from './ground';
import { sitesModule, sourceOf } from './support';
import { ALL_MATERIALS, NEW_SITES, SITE_ROWS, TALL } from './table';

/** What a level has that a site must not (the criterion's list, under each field's name in the level files). */
const NEVER = ['reference', 'solution', 'partial', 'hints', 'stars', 'card', 'badge', 'description', 'why', 'calibration', 'engineerCost', 'difficulty', 'tags', 'pack', 'vehicles'];

describe('the sites', () => {
  it('AC-S14-03: SITES has the six sites in order, with their IDs, names and lines; none takes a campaign level’s ID', async () => {
    const { SITES } = await sitesModule();
    expect(SITES.map((s) => [s.level.id, s.level.name, s.line])).toEqual(SITE_ROWS.map((r) => [r.id, r.name, r.line]));
    const campaign = ALL_LEVELS.map((l) => l.id);
    for (const { level } of SITES) {
      expect(campaign, level.id).not.toContain(level.id);
      // A saved bridge's level ID is sandbox:s<number> (the criteria's risk): no site may be named that way.
      expect(level.id).not.toMatch(/^sandbox:s\d+$/);
    }
  });

  it('AC-S14-03: siteOf gives each site by ID, and today’s site for a missing or unknown one', async () => {
    const { SITES, siteOf } = await sitesModule();
    for (const [i, row] of SITE_ROWS.entries()) expect(siteOf(row.id).level, row.id).toEqual(SITES[i].level);
    for (const id of [undefined, '', 'sandbox:nowhere', 'river-crossing']) expect(siteOf(id).level.id, String(id)).toBe('sandbox');
  });

  it('AC-S14-03: each has all five materials, the vehicle choice and a 1 m grid spacing, and nothing else of its level', async () => {
    const { SITES } = await sitesModule();
    for (const { level } of SITES) {
      expect([...level.materials].sort(), level.id).toEqual([...ALL_MATERIALS].sort());
      expect([level.vehicleChoice, level.gridSpacing], level.id).toEqual([true, 1]);
      for (const key of NEVER) expect(level, `${level.id}: ${key}`).not.toHaveProperty(key);
    }
  });

  it('AC-S14-03: DEFAULT_LEVEL is unchanged; the first site and the starter are it with Stone', async () => {
    const { SITES } = await sitesModule();
    expect([...DEFAULT_LEVEL.materials].sort()).toEqual(['cable', 'road', 'steel', 'wood']);
    // Revised 2026-12-29 (the user): the first site is named Ravine.
    const { materials, name, ...rest } = SITES[0].level;
    const { materials: today, name: _, ...base } = DEFAULT_LEVEL;
    expect(name).toBe('Ravine');
    expect(rest).toEqual(base);
    expect([...materials].sort()).toEqual([...today, 'masonry'].sort());
    expect(STARTER.level).toEqual(SITES[0].level);
  });

  // Revised 2026-12-29 (the user): High rocks has its own ground.
  it('AC-S14-03: High rocks’ ground is the one written in the fixture', async () => {
    const { siteOf } = await sitesModule();
    expect(ground(siteOf('sandbox:high').level)).toEqual(fixtureGround()['sandbox:high']);
  });

  for (const row of NEW_SITES.filter((r) => r.source)) {
    it(`AC-S14-03: ${row.name}’s ground is ${row.source}’s${TALL.includes(row.id) ? ', with 6 m of height above the road' : ''}`, async () => {
      const { siteOf } = await sitesModule();
      const source = ground(sourceOf(row));
      const expected = TALL.includes(row.id) ? { ...source, buildArea: { ...(source.buildArea as object), maxY: 6 } } : source;
      expect(ground(siteOf(row.id).level)).toEqual(expected);
      expect((expected.anchors as unknown[]).length, 'fixture check').toBeGreaterThan(1);
      if (row.id === 'sandbox:soft')
        expect((expected.anchors as { capacity?: number }[]).map((a) => a.capacity), 'the 32 kN limits').toEqual([32, 32, 32, 32]);
    });
  }

  it('AC-S14-03: all six equal sites.json', async () => {
    const { SITES } = await sitesModule();
    const fixture = fixtureGround();
    expect(Object.keys(fixture)).toEqual(SITE_ROWS.map((r) => r.id));
    for (const { level } of SITES) expect(ground(level), level.id).toEqual(fixture[level.id]);
  });
});
