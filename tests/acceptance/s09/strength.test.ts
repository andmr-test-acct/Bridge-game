// S9 PR A: the strength rule on fixtures F1 to F7 (AC-S9-04). Strong breaks nothing, the starter falls at Severe and at
// Extreme, and a strong bridge survives Extreme. F3 and F5 are guards with a made-heavier and made-lighter rock.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { levelRoad } from '../../../src/physics/dynamic/simulation';
import * as ENGINE_ROCK from '../../../src/physics/events/rock';
import { drop, levels, midwayFrame, original, reference, spot, WHENS, type When } from './fixtures';

const ROCK = ENGINE_ROCK.ROCK as { strong: number; severe: number };
const seeds = (n: number) => Array.from({ length: n }, (_, i) => i + 1);

/** `label: outcome` for each case that doesn't match, so a failure lists them all. */
function cases(bridge: ReturnType<typeof original>, strength: 'strong' | 'severe' | 'extreme', list: number[], whens: readonly When[], want: 'untouched' | 'cut') {
  const wrong: string[] = [];
  for (const seed of list)
    for (const when of whens) {
      const run = drop(bridge, strength, seed, when);
      expect(run.pushed, `seed ${seed} ${when}: something hit the bridge`).toBeGreaterThan(0);
      if (want === 'untouched' ? run.broken > 0 : run.joined) wrong.push(`seed ${seed} at ${run.aim} m ${when}: ${run.broken} broken, road ${run.joined ? 'open' : 'cut'}`);
    }
  return wrong;
}

it('AC-S9-04: fixture check, the spots, the midway frame and the levels are the ones the fixtures name', () => {
  const starter = original();
  expect(seeds(6).map((s) => spot(starter.level, s))).toEqual([7, 8, 7.5, 9, 7.5, 6]);
  expect(seeds(3).map((s) => spot(reference('railway-truss').level, s))).toEqual([14, 15.5, 15]);
  expect(midwayFrame(starter)).toBe(140);
  expect(levels.filter((l) => l.reference && levelRoad(l)).length, 'every level has a reference').toBe(levels.length);
  expect(levels.length).toBeGreaterThanOrEqual(13);
});

describe('AC-S9-04: Strong (2 kg) breaks nothing', () => {
  it('AC-S9-04: F1, the starter at seeds 1 to 3, waiting, midway and with traffic off', () => {
    expect(cases(original(), 'strong', seeds(3), WHENS, 'untouched')).toEqual([]);
  }, 30000);

  it.each(levels.map((l) => l.id))('AC-S9-04: F2, the reference of %s at seeds 1 to 3, waiting, midway and with traffic off', (id) => {
    expect(cases(reference(id), 'strong', seeds(3), WHENS, 'untouched')).toEqual([]);
  }, 30000);
});

describe('AC-S9-04: the guard F3, Strong one and a half times as heavy', () => {
  let was = 0;
  beforeAll(() => {
    was = ROCK.strong;
    ROCK.strong = 3;
  });
  afterAll(() => void (ROCK.strong = was));

  it('AC-S9-04: F3, 3 kg rocks break nothing on the starter at seeds 1 to 20', () => {
    expect(drop(original(), 'strong', 1, 'waiting').events.bodies[0].mass, 'the mass took').toBe(3);
    expect(cases(original(), 'strong', seeds(20), WHENS, 'untouched')).toEqual([]);
  }, 30000);
});

describe('AC-S9-04: the starter falls at Severe and Extreme', () => {
  it('AC-S9-04: F4, Severe cuts the starter at seeds 1 to 6', () => {
    expect(cases(original(), 'severe', seeds(6), WHENS, 'cut')).toEqual([]);
  }, 30000);

  it('AC-S9-04: F6, the meteor cuts the starter at seeds 1 to 6', () => {
    expect(cases(original(), 'extreme', seeds(6), WHENS, 'cut')).toEqual([]);
  }, 30000);

  describe('the guard F5, Severe two thirds as heavy', () => {
    let was = 0;
    beforeAll(() => {
      was = ROCK.severe;
      ROCK.severe = 30;
    });
    afterAll(() => void (ROCK.severe = was));

    it('AC-S9-04: F5, 30 kg rocks still cut the starter at seeds 1 to 6', () => {
      expect(drop(original(), 'severe', 1, 'waiting').events.bodies[0].mass, 'the mass took').toBe(30);
      expect(cases(original(), 'severe', seeds(6), WHENS, 'cut')).toEqual([]);
    }, 30000);
  });
});

describe('AC-S9-04: a survivor for Extreme', () => {
  it('AC-S9-04: F7, the meteor breaks nothing on Railway truss at seeds 1 to 3, waiting and with traffic off', () => {
    expect(cases(reference('railway-truss'), 'extreme', seeds(3), ['waiting', 'off'], 'untouched')).toEqual([]);
  }, 30000);
});
