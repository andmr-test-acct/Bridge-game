// Unit: the vehicle drive controller and wheel–road contact.
import { describe, expect, it } from 'vitest';
import { VEHICLES, wheelbase } from '../../../src/core/vehicles';
import { GRAVITY } from '../../../src/physics/constants';
import { CLEARANCE, CONVOY_GAP, convoy, DrivenVehicle, MAX_GRADE, MAX_TILT, START_GAP, type Road, type Surface } from '../../../src/physics/dynamic/vehicles';

/** Level approaches at y = 0, and between x = 0 and 10 whatever `deck` says. */
function road(deck: (x: number) => Surface[] = () => [{ y: 0, slope: 0, segment: 0, t: 0.5 }]): Road {
  return {
    start: { x: 0, y: 0 },
    end: { x: 10, y: 0 },
    goalX: 11,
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

  it('a wheel with no road under it takes the vehicle off the road; over the gap, it falls in one piece', () => {
    const gap = road(() => []);
    const v = new DrivenVehicle(VEHICLES.car, 3, 5, 0); // wholly over the bridge
    expect(v.step(h, gap, GRAVITY)).toEqual([]);
    expect(v).toMatchObject({ state: 'falling', fallen: true });
    const x = [...v.wheelX];
    for (let i = 0; i < 600; i++) v.step(h, gap, GRAVITY);
    expect(v.wheelX).toEqual(x); // stops driving
    for (const y of v.wheelY) expect(y).toBeCloseTo(-GRAVITY / 2, 1); // free fall for 1 s
    expect(v.wheelY[0]).toBe(v.wheelY[1]); // in one piece
  });

  it('with its centre of mass over the bank it hangs: tipped about the rear wheel onto the edge, and stays', () => {
    const gap = road(() => []);
    const v = new DrivenVehicle(VEHICLES.car, 3, 0.001, 0); // front wheel just past the edge
    v.step(h, gap, GRAVITY);
    expect(v).toMatchObject({ state: 'hanging', fallen: true });
    for (let i = 0; i < 1200; i++) v.step(h, gap, GRAVITY);
    const [front, rear] = v.wheels();
    expect(rear.y).toBe(0);
    const angle = Math.atan2(rear.y - front.y, front.x - rear.x);
    expect(Math.tan(angle)).toBeCloseTo(CLEARANCE / (0 - rear.x), 6); // underside resting on the edge
    expect(Math.hypot(front.x - rear.x, front.y - rear.y)).toBeCloseTo(2.5, 9);
  });

  it(`a deck tilting more than ${MAX_TILT} under it takes it off the road`, () => {
    let drop = 0;
    const sagging = road((x) => [{ y: -drop * (x / 10), slope: -drop / 10, segment: 0, t: x / 10 }]);
    const v = new DrivenVehicle(VEHICLES.car, 0, 6, 0);
    for (let i = 0; i < 400 && v.state === 'driving'; i++) {
      drop += 0.02;
      v.step(h, sagging, GRAVITY);
    }
    expect(v.state).toBe('falling');
    expect(drop / 10).toBeGreaterThan(MAX_TILT - 0.01);
  });

  it('a hanging or falling vehicle has no outcome of stalling', () => {
    const v = new DrivenVehicle(VEHICLES.car, 3, 5, 0);
    v.step(h, road(() => []), GRAVITY);
    expect(v.checkStall(100, 5)).toBe(false);
  });

  it('finishes when the rear wheel is 1 m past the end, and then loads nothing', () => {
    const v = new DrivenVehicle(VEHICLES.car, 3, 10 + wheelbase(VEHICLES.car) + 0.999, 0);
    expect(v.step(h, road(), GRAVITY)).toEqual([]);
    expect(v).toMatchObject({ state: 'finished', finished: true });
    const front = v.front;
    expect(v.step(h, road(), GRAVITY)).toEqual([]);
    expect(v.front).toBeGreaterThan(front); // drives on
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
