// Unit (M18b2): the static train's 12 wheel points split back into its carriages, the wagons numbered from the locomotive.
import { describe, expect, it } from 'vitest';
import { Camera } from '../../../src/render/camera';
import { splitLoad, vehiclesFromWheels } from '../../../src/render/vehicle-looks';

const wheels = Array.from({ length: 12 }, (_, i) => ({ x: 30 - i, y: 0 }));

describe('splitLoad', () => {
  it('cuts a train into the locomotive and two wagons, 4 wheels each, leading one first', () => {
    const parts = splitLoad('train', wheels);
    expect(parts.map((p) => [p.type, p.wheels.length, p.wheels[0].x])).toEqual([['locomotive', 4, 30], ['wagon', 4, 26], ['wagon', 4, 22]]);
    expect(vehiclesFromWheels(parts, new Camera(), 'fa').map((d) => d.number)).toEqual([null, 1, 2]);
  });
});
