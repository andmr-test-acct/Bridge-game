// Unit: vehicle choices and convoys as one static load.
import { describe, expect, it } from 'vitest';
import { choiceVehicles, combinedVehicle, CONVOY_GAP, isVehicleChoice, VEHICLE_CHOICES, VEHICLES, vehicleChoiceLabel, vehicleChoiceOf, vehicleWord, wheelbase } from '../../../src/core/vehicles';

describe('vehicle choices', () => {
  it('maps each choice to the vehicles that drive, and back', () => {
    expect(VEHICLE_CHOICES.map(choiceVehicles)).toEqual([['car'], ['truck'], ['heavy-truck'], ['monster-truck'], ['truck', 'truck'], ['locomotive', 'wagon', 'wagon']]); // M18b2 revision
    for (const c of VEHICLE_CHOICES) expect(vehicleChoiceOf(choiceVehicles(c))).toBe(c);
    expect(vehicleChoiceOf(['car', 'truck'])).toBeNull();
    expect(isVehicleChoice('truck-convoy')).toBe(true);
    expect(isVehicleChoice('bus')).toBe(false);
  });

  it('labels choices with their mass', () => {
    expect(VEHICLE_CHOICES.map(vehicleChoiceLabel)).toEqual(['Car (1.2 t)', 'Truck (3.6 t)', 'Heavy truck (7.2 t)', 'Monster truck (8.2 t)', 'Two trucks (convoy)', 'Train (28.0 t)']); // M18b2 revision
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

describe('the train (M18b2)', () => {
  const train = combinedVehicle(choiceVehicles('train').map((id) => VEHICLES[id]));

  it('is one load: a locomotive and two wagons, the wagons counted from the locomotive', () => {
    expect(train).toMatchObject({ id: 'train', name: 'Train', mass: 28000 });
    expect(train.axles).toHaveLength(12);
    expect(wheelbase(train)).toBe(30);
    expect([train.axles[0].label, train.axles[4].label, train.axles[11].label]).toEqual(['Locomotive, front axle', 'Wagon 1, front axle', 'Wagon 2, rear axle']);
  });

  it('is "the train" in running text, as each of its carriages is', () => {
    expect(['locomotive', 'wagon', 'train', 'heavy-truck', 'bus'].map(vehicleWord)).toEqual(['train', 'train', 'train', 'heavy truck', 'bus']);
  });

  it('a lone locomotive or wagon is no choice', () => {
    expect([vehicleChoiceOf(['locomotive']), vehicleChoiceOf(['wagon'])]).toEqual([null, null]);
  });
});
