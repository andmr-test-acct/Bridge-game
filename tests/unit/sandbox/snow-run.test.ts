// A snowstorm in Destroy it's run (S10): the rules its acceptance tests don't reach.
import { afterEach, describe, expect, it } from 'vitest';
import { SNOW, storm } from '../../../src/physics/events/snow';
import { STARTER } from '../../../src/sandbox/starter-bridge';
import { DisasterRun } from '../../../src/ui/sandbox/disaster-run';

const run = (traffic = false) => new DisasterRun(STARTER.level, STARTER.design, { traffic, vehicle: 'car' });
const step = (r: DisasterRun, frames: number) => { for (let i = 0; i < frames; i++) r.step(); };
const was = { ...SNOW };
afterEach(() => void Object.assign(SNOW, was));

describe('a snowstorm run', () => {
  it('takes no other call for its 8 s', () => {
    const r = run();
    r.choose('snow');
    r.call('strong');
    step(r, 479);
    expect(r.ready).toBe(false);
    step(r, 1);
    expect(r.ready).toBe(true);
  });

  it('cutting the road leaves the monster\'s spot hidden and where it was', () => {
    const r = run();
    const { at } = r.spot;
    r.choose('snow');
    r.call('severe');
    for (let i = 0; i < 2000 && !r.ending; i++) r.step();
    expect(r.ending, 'fixture: the road was cut').toMatch(/fell|cut/);
    r.choose('monster');
    expect(r.spot).toMatchObject({ at, shown: false });
  });

  it('its closest call leaves out the earthquake before it', () => {
    const r = run();
    r.shake('strong');
    step(r, 500);
    r.choose('snow');
    r.call('strong');
    expect(r.closest).toBeNull();
  });

  it('counts the early line from the first call of any kind, so there is none after an earthquake', () => {
    SNOW.severe = 100; // breaks well within a second
    const early = (quake: boolean) => {
      const r = run();
      if (quake) {
        r.shake('strong');
        step(r, 60);
        expect(r.firstBreak, 'fixture: the quake broke nothing').toBeNull();
      }
      const from = r.frame;
      r.choose('snow');
      r.call('severe');
      step(r, 59);
      expect(r.firstBreak!.frame - from, 'fixture: broke within a second').toBeLessThan(60);
      return r.atBreak.early;
    };
    expect(early(false)).toBe(true);
    expect(early(true)).toBe(false);
  });
});

it('an avalanche stopped part-way keeps its total weight when the next storm starts', () => {
  const half = storm('extreme', null)(3);
  expect(half).toMatchObject({ laid: 0, road: 2, front: 0.5 });
  const next = storm('extreme', half);
  expect(next(0)).toMatchObject({ pile: 1.25, laid: 1, front: 0 });
  expect(next(8)).toMatchObject({ pile: 2.5, laid: 1, road: 1, front: 1 });
});
