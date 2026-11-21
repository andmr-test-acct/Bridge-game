// Unit: vehicle choices and convoys as one static load.
import { describe, expect, it } from 'vitest';
import { choiceVehicles, combinedVehicle, CONVOY_GAP, isVehicleChoice, VEHICLE_CHOICES, VEHICLES, vehicleChoiceLabel, vehicleChoiceOf, wheelbase } from '../../../src/core/vehicles';

describe('vehicle choices', () => {
  it('maps each choice to the vehicles that drive, and back', () => {
    expect(VEHICLE_CHOICES.map(choiceVehicles)).toEqual([['car'], ['truck'], ['heavy-truck'], ['truck', 'truck']]);
    for (const c of VEHICLE_CHOICES) expect(vehicleChoiceOf(choiceVehicles(c))).toBe(c);
    expect(vehicleChoiceOf(['car', 'truck'])).toBeNull();
    expect(isVehicleChoice('truck-convoy')).toBe(true);
    expect(isVehicleChoice('bus')).toBe(false);
  });

  it('labels choices with their mass', () => {
    expect(VEHICLE_CHOICES.map(vehicleChoiceLabel)).toEqual(['Car (1.2 t)', 'Truck (3.6 t)', 'Heavy truck (7.2 t)', 'Two trucks (convoy)']);
  });
});

describe('combinedVehicle', () => {
  it('a single vehicle is itself', () => {
    expect(combinedVehicle([VEHICLES.car])).toBe(VEHICLES.car);
  });

  it('a convoy keeps every axle, spaced as they drive, with weight shares of the total', () => {
    const c = combinedVehicle([VEHICLES.truck, VEHICLES.truck]);
    const wb = wheelbase(VEHICLES.truck);
    expect(c).toMatchObject({ id: 'truck-convoy', name: 'Two trucks', mass: 7200 });
    expect(c.axles.map((a) => a.offset)).toEqual([0, wb, wb + CONVOY_GAP, 2 * wb + CONVOY_GAP]);
    expect(c.axles.map((a) => a.share)).toEqual([0.175, 0.325, 0.175, 0.325]);
  });

  it('names mixed convoys after their vehicles', () => {
    expect(combinedVehicle([VEHICLES.car, VEHICLES.truck])).toMatchObject({ id: 'car+truck', name: 'Car + Truck', mass: 4800 });
  });
});

describe('axle names', () => {
  it('names axles front / middle / rear, with the vehicle, and numbers convoy vehicles', async () => {
    const { axleLabel, axlePosition } = await import('../../../src/core/vehicles');
    expect([0, 1].map((i) => axleLabel(VEHICLES.car, i))).toEqual(['Car, front axle', 'Car, rear axle']);
    expect([0, 1, 2].map((i) => axleLabel(VEHICLES['heavy-truck'], i))).toEqual(['Heavy truck, front axle', 'Heavy truck, middle axle', 'Heavy truck, rear axle']);
    expect(axlePosition(1, 4)).toBe('axle 2');
    const convoy = combinedVehicle([VEHICLES.truck, VEHICLES.truck]);
    expect(convoy.axles.map((_, i) => axleLabel(convoy, i))).toEqual(['Truck 1, front axle', 'Truck 1, rear axle', 'Truck 2, front axle', 'Truck 2, rear axle']);
  });
});
