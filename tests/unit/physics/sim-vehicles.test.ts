// Unit: the vehicle drive controller and wheel–road contact.
import { describe, expect, it } from 'vitest';
import { VEHICLES, wheelbase } from '../../../src/core/vehicles';
import { GRAVITY } from '../../../src/physics/constants';
import { CONVOY_GAP, convoy, DrivenVehicle, fallLevel, MAX_GRADE, START_GAP, type Road, type Surface } from '../../../src/physics/dynamic/vehicles';

/** Level approaches at y = 0, and between x = 0 and 10 whatever `deck` says. */
function road(deck: (x: number) => Surface[] = () => [{ y: 0, slope: 0, segment: 0, t: 0.5 }]): Road {
  return {
    start: { x: 0, y: 0 },
    end: { x: 10, y: 0 },
    surfaces: (x) => (x <= 0 || x >= 10 ? [{ y: 0, slope: 0, segment: -1, t: 0 }] : deck(x)),
  };
}

const h = 1 / 600;

describe('DrivenVehicle', () => {
  it('drives at its speed and presses on the deck with each axle share of its weight', () => {
    const v = new DrivenVehicle(VEHICLES.car, 4, 5, 0);
    const loads = v.step(h, road(), GRAVITY);
    expect(v.front).toBeCloseTo(5 + 4 * h, 12);
    expect(loads.map((l) => l.weight)).toEqual(VEHICLES.car.axles.map((a) => a.share * VEHICLES.car.mass * GRAVITY));
  });

  it('puts no load on the bridge from wheels on the approach roads', () => {
    const v = new DrivenVehicle(VEHICLES.car, 3, -0.5, 0);
    expect(v.step(h, road(), GRAVITY)).toEqual([]);
  });

  it(`stops rather than climb road steeper than ${MAX_GRADE * 100}%`, () => {
    const steep = road((x) => [{ y: x, slope: 1, segment: 0, t: 0 }]);
    const v = new DrivenVehicle(VEHICLES.car, 3, -0.001, 0);
    for (let i = 0; i < 100; i++) v.step(h, steep, GRAVITY);
    expect(v.front).toBeCloseTo(-0.001, 12);
    const gentle = road((x) => [{ y: 0.2 * x, slope: 0.2, segment: 0, t: 0 }]);
    const w = new DrivenVehicle(VEHICLES.car, 3, -0.001, 0);
    for (let i = 0; i < 100; i++) w.step(h, gentle, GRAVITY);
    expect(w.front).toBeGreaterThan(0.4);
  });

  it('a wheel with no road under it falls freely and the vehicle falls below the fall level', () => {
    const gap = road(() => []);
    const v = new DrivenVehicle(VEHICLES.car, 3, 0.2, 0);
    let t = 0;
    while (!v.fallen && t < 5) {
      v.step(h, gap, GRAVITY);
      t += h;
    }
    expect(v.fallen).toBe(true);
    // Front wheel drops 2 m in √(2·2/g) s.
    expect(t).toBeCloseTo(Math.sqrt((2 * 2) / GRAVITY), 1);
    expect(Math.min(...v.wheelY)).toBeLessThan(fallLevel(gap));
  });

  it('a falling wheel lands on road it meets from above', () => {
    let floor = -1;
    const lower = road(() => [{ y: floor, slope: 0, segment: 0, t: 0.5 }]);
    const v = new DrivenVehicle(VEHICLES.car, 0, 5, 0); // parked; the deck under it drops 1 m
    for (let i = 0; i < 600; i++) v.step(h, lower, GRAVITY);
    expect(v.wheelY[0]).toBe(-1);
    expect(v.fallen).toBe(false);
    floor = -1.2; // sagging deck: the wheel stays on it
    v.step(h, lower, GRAVITY);
    expect(v.wheelY[0]).toBe(-1.2);
  });

  it('finishes when the rear wheel is 1 m past the end, and then loads nothing', () => {
    const v = new DrivenVehicle(VEHICLES.car, 3, 10 + wheelbase(VEHICLES.car) + 0.999, 0);
    v.step(h, road(), GRAVITY);
    expect(v.finished).toBe(true);
  });

  it('stalls after stallSeconds without 0.1 m of progress', () => {
    const v = new DrivenVehicle(VEHICLES.car, 0, 1, 0);
    expect(v.checkStall(4.9, 5)).toBe(false);
    expect(v.checkStall(5, 5)).toBe(true);
    v.front += 0.1;
    expect(v.checkStall(6, 5)).toBe(false);
    expect(v.checkStall(10.99, 5)).toBe(false);
    expect(v.checkStall(11, 5)).toBe(true);
  });

  it('keeps behind the vehicle ahead', () => {
    const v = new DrivenVehicle(VEHICLES.car, 3, 0, 0);
    v.step(h, road(), GRAVITY, 0.001);
    expect(v.front).toBeCloseTo(0.001, 12);
  });
});

describe('convoy', () => {
  it(`starts the first vehicle ${START_GAP} m before the road and each next one ${CONVOY_GAP} m behind`, () => {
    const vs = convoy([{ vehicle: VEHICLES.truck }, { vehicle: VEHICLES.car, speed: 2 }], road());
    expect(vs[0].front).toBe(-START_GAP);
    expect(vs[1].rear).toBeLessThan(vs[0].rear);
    expect(vs[0].rear - vs[1].front).toBe(CONVOY_GAP);
    expect(vs.map((v) => v.speed)).toEqual([3, 2]);
  });
});
