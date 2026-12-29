// S10 PR B (AC-S10-07): how a snowstorm run ends, and its spot. Times and endings are the criteria's "Probed 2026-12-29" notes.
// Some of this already holds after PR A (the no-call window, held-extreme on an empty road, Marsh's times); it stays pinned here.
//
// CONTRACT for the build, on top of PR A's (fixtures.ts), in src/ui/sandbox/disaster-run.ts and destroy-room.ts:
//   once the road is cut, a snow run ends by S4's rule even while it's still snowing; an ended run takes the next press;
//   `closest` looks at every frame from a snow call to the ending; `spot.shown` is false for snow, and a snow cut marks no hit.
import { describe, expect, it } from 'vitest';
import { destroyRoom, play } from '../s13/room';
import { CAR, level, newRun, OFF, press, starter } from './fixtures';

const seconds = (frames: number) => frames / 60;

describe('AC-S10-07: endings', () => {
  for (const [strength, traffic, name, at] of [
    ['severe', CAR, 'car', 5.72],
    ['severe', OFF, 'off', 7.33],
    ['extreme', CAR, 'car', 4.65],
    ['extreme', OFF, 'off', 5.02],
  ] as const) {
    it(`AC-S10-07: the starter at ${strength}, ${name}: ends at ${at} s, while it is still snowing`, () => {
      const run = press(newRun(starter(), traffic), strength);
      expect(['fell', 'cut']).toContain(run.ending);
      expect(Math.abs(seconds(run.frame) - at), `ended at ${seconds(run.frame).toFixed(2)} s`).toBeLessThanOrEqual(0.02);
    }, 30000);
  }

  for (const [traffic, name, at] of [[CAR, 'car', 14.37], [OFF, 'off', 9]] as const) {
    it(`AC-S10-07: Marsh at Extreme, ${name}: held-extreme at ${at} s`, () => {
      const run = press(newRun(level('marsh'), traffic), 'extreme');
      expect(run.ending).toBe('held-extreme');
      expect(Math.abs(seconds(run.frame) - at), `ended at ${seconds(run.frame).toFixed(2)} s`).toBeLessThanOrEqual(0.02);
    }, 30000);
  }

  it('AC-S10-07: while the road holds, the run lasts at least the 8 s, then waits for the car', () => {
    const run = newRun(starter());
    run.choose('snow' as never);
    run.call('strong');
    while (run.frame < 480) {
      run.step();
      expect(run.ending, `frame ${run.frame}`).toBeNull();
    }
    for (let i = 0; i < 3000 && !run.ending; i++) run.step();
    expect(run.ending).toBe('held');
    expect(run.frame).toBeGreaterThan(541);
  }, 30000);

  it('AC-S10-07: the closest call comes from the whole run, not only the 8 s', () => {
    const run = newRun(level('marsh'));
    run.choose('snow' as never);
    run.call('extreme');
    let peak = 0;
    let at = 0;
    for (let i = 0; i < 2000 && !run.ending; i++) {
      run.step();
      const most = Math.max(...run.history.frames.at(-1)!.utilisation);
      if (most > peak) [peak, at] = [most, run.frame];
    }
    expect(run.ending).toBe('held-extreme');
    expect(at, 'fixture check: the worst moment comes after the snow stops').toBeGreaterThan(480);
    expect(run.closest!.share).toBeCloseTo(peak, 6);
    expect(run.closest!.frame).toBe(at);
  }, 30000);
});

describe('AC-S10-07: no call during the 8 s, unless the run has ended', () => {
  it('AC-S10-07: no disaster takes a call for 8 s on a bridge that holds', () => {
    const run = newRun(level('heavy-river'), OFF);
    run.choose('snow' as never);
    run.call('strong');
    for (let f = 0; f < 480; f++) {
      expect(run.ready, `frame ${f}`).toBe(false);
      if (f === 100) {
        run.choose('quake');
        run.call('extreme');
        expect(run.strength).toBe('strong');
      }
      run.step();
    }
    expect(run.ready).toBe(true);
  }, 30000);

  it('AC-S10-07: once a snow run has ended, inside the 8 s, the next press starts on a whole bridge', () => {
    const at = destroyRoom({ site: 'starter' });
    at.room.run.choose('snow' as never);
    at.room.shake('severe');
    play(at, 4000);
    expect(['fell', 'cut']).toContain(at.room.run.ending);
    expect(at.room.run.frame, 'fixture check: it ended inside the 8 s').toBeLessThan(480);
    at.room.shake('strong');
    expect(at.room.run).toMatchObject({ phase: 'shaking', frame: 0, strength: 'strong', look: 'snow' });
  }, 30000);
});

describe('AC-S10-07: no spot', () => {
  it('AC-S10-07: no ring under a snowstorm, and your aim is kept for the monster and rocks', () => {
    const run = newRun(starter());
    run.choose('monster');
    run.aim(3);
    expect(run.spot, 'fixture check: the ring shows for the monster').toMatchObject({ shown: true, at: 3 });
    run.choose('snow' as never);
    expect(run.spot.shown).toBe(false);
    run.call('strong');
    for (let i = 0; i < 60; i++) run.step();
    expect(run.spot.shown).toBe(false);
    for (const kind of ['monster', 'rock'] as const) {
      run.choose(kind);
      expect(run.spot).toMatchObject({ at: 3, aiming: true, shown: true });
    }
  });

  it('AC-S10-07: a snowstorm that cuts the road marks no monster spot or ring as hit', () => {
    const run = newRun(starter());
    const before = run.spot;
    press(run, 'severe');
    expect(['fell', 'cut'], 'fixture check: the road is cut').toContain(run.ending);
    expect(run.spot).toMatchObject({ at: before.at, seed: before.seed, shown: false });
    for (const kind of ['monster', 'rock'] as const) {
      run.choose(kind);
      expect(run.spot, kind).toMatchObject({ at: before.at, seed: before.seed, shown: false, aiming: false });
    }
  }, 30000);

  it('AC-S10-07: after an earlier monster visit that broke nothing, a snow cut still marks no hit', () => {
    const run = press(newRun(starter()), 'strong', 'monster');
    expect(run.ending, 'fixture check: the bridge held the monster').toBe('held');
    const at = run.spot.at;
    press(run, 'severe');
    expect(['fell', 'cut'], 'fixture check: the snow cut the road').toContain(run.ending);
    expect(run.spot).toMatchObject({ at, shown: false });
    run.choose('monster');
    expect(run.spot, 'the ring would say the monster cut the road').toMatchObject({ at, shown: false });
  }, 30000);
});
