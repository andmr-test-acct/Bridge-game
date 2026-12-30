// S17 PR A (AC-S17-05): how a tornado run ends, and which vehicles are carried off. Times are the criteria's "Probed
// 2026-12-30" notes. The wait for a flight wasn't probed. Contract: fixtures.ts.
import { describe, expect, it } from 'vitest';
import { createSimulation } from '../../../src/physics/dynamic/simulation';
import { SITE } from '../s03/support';
import { call, CAR, level, newRun, OFF, play, press, readyBridges, seconds, starter, withVehicle, type Bridge, type TornadoRun } from './fixtures';

const at = (run: TornadoRun, expected: number) =>
  expect(Math.abs(seconds(run.frame) - expected), `ended at ${seconds(run.frame).toFixed(2)} s`).toBeLessThanOrEqual(0.02);
/** The run never ends less than 3 s after the last vehicle joined `taken`. */
const flown = (run: TornadoRun) => expect(run.frame - Math.max(...run.taken.map((t) => t.frame))).toBeGreaterThanOrEqual(180);
/** Road pinned to anchors every 2 m, with none from `from` to `from + 4`: it stands whatever happens, and the car drives into the gap. */
function gap(from: number): Bridge {
  const xs = [0, 2, 4, 6, 8, 10, 12];
  const [first, last] = [SITE.anchors[0], SITE.anchors.at(-1)!];
  const anchors = xs.map((x) => (x === 0 ? first : x === 12 ? last : { ...first, id: `G${x}`, x }));
  const id = (x: number) => anchors[xs.indexOf(x)].id;
  const members = xs.slice(0, -1).filter((x) => x < from || x >= from + 4)
    .map((x, i) => ({ id: `M${i + 1}`, a: id(x), b: id(x + 2), material: 'road' as const }));
  return { name: `gap ${from}`, level: { ...SITE, anchors }, design: { ...starter().design, joints: [], members } };
}

describe('AC-S17-05: endings', () => {
  it('AC-S17-05: the starter at Strong with the car: held at 11.73 s, after the car has crossed', () => {
    const run = call(newRun(starter()), 'strong');
    while (run.frame < 480) {
      run.step();
      expect(run.ending, `frame ${run.frame}`).toBeNull();
    }
    play(run);
    expect(run.ending).toBe('held');
    expect(run.taken).toEqual([]);
    at(run, 11.73);
  }, 30000);

  it('AC-S17-05: with traffic off and a road that holds, it waits 1 s after the 8 s', () => {
    const run = press(newRun(starter(), OFF), 'strong');
    expect(run.ending).toBe('held');
    at(run, 9);
  }, 30000);

  for (const [strength, expected] of [['severe', 8.8], ['extreme', 8.33]] as const) {
    it(`AC-S17-05: the starter at ${strength} with the car falls and ends at ${expected} s`, () => {
      const run = press(newRun(starter()), strength);
      expect(['fell', 'cut']).toContain(run.ending);
      at(run, expected);
      flown(run);
    }, 30000);
  }

  for (const [strength, ending] of [['severe', 'held'], ['extreme', 'held-extreme']] as const) {
    it(`AC-S17-05: Heavy river at ${strength}: ${ending} at 9 s, with the car taken at 3.90 s`, () => {
      const run = press(newRun(level('heavy-river')), strength);
      expect(run.ending).toBe(ending);
      at(run, 9);
      expect(run.taken).toHaveLength(1);
      expect(Math.abs(seconds(run.taken[0].frame) - 3.9)).toBeLessThanOrEqual(0.03);
      flown(run);
    }, 30000);
  }

  it('AC-S17-05: held-extreme with traffic off too', () => {
    const run = press(newRun(level('heavy-river'), OFF), 'extreme');
    expect(run.ending).toBe('held-extreme');
    expect(run.taken).toEqual([]);
    at(run, 9);
  }, 30000);

  it('AC-S17-05: with a vehicle too heavy to take, it waits for it to cross', () => {
    // Revised 2026-12-30: Heavy river cannot carry the train even without wind; the heavy truck crosses and is not taken at Severe.
    const run = press(newRun(level('heavy-river'), withVehicle('heavy-truck')), 'severe');
    expect(run.taken).toEqual([]);
    expect(run.sim.vehicles.every((v) => v.finished)).toBe(true);
    expect(run.frame).toBeGreaterThan(480);
  }, 30000);

  it('AC-S17-05: the closest call comes from the 8 s only', () => {
    // Revised 2026-12-30: the heavy truck holds so the all-piece peak and closest surviving piece are comparable.
    const run = call(newRun(level('heavy-river'), withVehicle('heavy-truck')), 'severe');
    let peak = 0;
    let when = 0;
    let later = 0;
    while (!run.ending && run.frame < 4000) {
      run.step();
      const most = Math.max(...run.history.frames.at(-1)!.utilisation);
      if (run.frame <= 480 && most > peak) [peak, when] = [most, run.frame];
      if (run.frame > 481) later = Math.max(later, most);
    }
    expect(later, 'fixture check: the run goes on after the 8 s').toBeGreaterThan(0);
    expect(run.closest!.share).toBeCloseTo(peak, 6);
    expect(Math.abs(run.closest!.frame - when)).toBeLessThanOrEqual(1);
  }, 30000);
});

describe('AC-S17-05: no call during the 8 s, and no spot', () => {
  it('AC-S17-05: no disaster takes a call for 8 s on a bridge that holds', () => {
    const run = call(newRun(level('heavy-river'), OFF), 'strong');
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

  it('AC-S17-05: no ring under a tornado, and your aim is kept for the monster and rocks', () => {
    const run = newRun(starter());
    run.choose('monster');
    run.aim(3);
    expect(run.spot, 'fixture check: the ring shows for the monster').toMatchObject({ shown: true, at: 3 });
    call(run, 'strong');
    for (let i = 0; i < 60; i++) run.step();
    expect(run.spot.shown).toBe(false);
    for (const kind of ['monster', 'rock'] as const) {
      run.choose(kind);
      expect(run.spot).toMatchObject({ at: 3, aiming: true });
    }
  });

  it('AC-S17-05: a tornado that cuts the road marks no monster spot or ring as hit', () => {
    const run = newRun(starter());
    const before = run.spot;
    press(run, 'severe');
    expect(['fell', 'cut'], 'fixture check: the road is cut').toContain(run.ending);
    for (const kind of ['monster', 'rock'] as const) {
      run.choose(kind);
      expect(run.spot, kind).toMatchObject({ at: before.at, seed: before.seed, shown: false, aiming: false });
    }
  }, 30000);
});

describe('AC-S17-05: carried off', () => {
  it.each([[0, 0, 1], [4, 1.5, 3]])('AC-S17-05: fixture check: with the gap at %s m the car leaves the road between %s and %s s', (from, after, before) => {
    const b = gap(from);
    const sim = createSimulation(b.level, b.design);
    let lost = -1;
    for (let f = 1; f < 600 && lost < 0; f++) {
      sim.step();
      if (sim.vehicles[0].fallen) lost = f;
    }
    expect(seconds(lost)).toBeGreaterThan(after);
    expect(seconds(lost)).toBeLessThan(before);
  });

  const ten = readyBridges().flatMap((b) => (['severe', 'extreme'] as const).map((s) => [b.name, s] as const));
  it.each(ten)('AC-S17-05: on %s at %s the car is taken between 2.68 and 4.17 s, and the run waits for its flight', (name, strength) => {
    const run = press(newRun(readyBridges().find((b) => b.name === name)!), strength);
    expect(run.taken.map((t) => t.vehicle)).toEqual([0]);
    const [t] = run.taken;
    expect(seconds(t.frame)).toBeGreaterThanOrEqual(2.65);
    expect(seconds(t.frame)).toBeLessThanOrEqual(4.2);
    for (const v of [t.x, t.y, t.heading]) expect(Number.isFinite(v)).toBe(true);
    flown(run);
  }, 30000);

  it('AC-S17-05: a car that falls into a gap during the tornado is carried off too, and the run still ends as fell', () => {
    const run = call(newRun(gap(4)), 'severe');
    let lost = -1;
    while (!run.ending && run.frame < 2000) {
      run.step();
      if (lost < 0 && run.sim.vehicles[0].fallen) lost = run.frame;
    }
    expect(seconds(lost), 'fixture check: it leaves the road while the tornado can take it').toBeGreaterThan(1.5);
    expect(seconds(lost)).toBeLessThan(3);
    expect(run.taken).toHaveLength(1);
    expect(Math.abs(run.taken[0].frame - lost)).toBeLessThanOrEqual(1);
    expect(run.ending).toBe('fell');
    expect(run.sim.vehicles[0].fallen, 'the physics keeps it falling').toBe(true);
    flown(run);
  }, 30000);

  it.each([['a heavy truck at Severe', 4, 'heavy-truck', 'severe'], ['a car at Strong', 4, 'car', 'strong'], ['a car that leaves the road before 1.5 s', 0, 'car', 'severe']] as const)(
    'AC-S17-05: %s falls as today', (_name, from, vehicle, strength) => {
      const run = press(newRun(gap(from), withVehicle(vehicle)), strength);
      expect(run.sim.vehicles[0].fallen, 'fixture check: it left the road').toBe(true);
      expect(run.taken).toEqual([]);
      // Revised 2026-12-30: with the gap at zero the car hangs from the bank, so S4 calls it cut, not fell.
      expect(run.ending).toBe(from === 0 ? 'cut' : 'fell');
    }, 30000);

  it('AC-S17-05: a taken car leaves the ending named by S4: held, not fell', () => {
    const run = press(newRun(level('railway-truss'), CAR), 'severe');
    expect(run.taken, 'fixture check: it was taken').toHaveLength(1);
    expect(run.ending).toBe('held');
  }, 30000);

  it('AC-S17-05: FLIGHT_SECONDS is 3', async () => {
    const run = await import('../../../src/ui/sandbox/disaster-run');
    expect((run as unknown as { FLIGHT_SECONDS: number }).FLIGHT_SECONDS).toBe(3);
  });
});
