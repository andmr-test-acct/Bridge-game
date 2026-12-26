import { expect, it } from 'vitest';
import { axleLabel, choiceVehicles, isVehicleChoice, isVehicleId, ROAD_VEHICLE_IDS, VEHICLE_CHOICES, VEHICLE_IDS, VEHICLES, vehicleChoiceLabel, vehicleChoiceOf, vehicleWord, wheelbase, type VehicleChoice, type VehicleId } from '../../../src/core/vehicles';
import { diagnose } from '../../../src/learning/diagnosis';
import { failureBanner } from '../../../src/scoring/banner';
import type { SimResult } from '../../../src/physics/dynamic/simulation';
import { SITE, starter } from '../s03/support';

const id = 'monster-truck' as VehicleId;
const choice = 'monster-truck' as VehicleChoice;
const road = ['car', 'truck', 'heavy-truck'];

it('AC-S8-01: append the truck after both rail vehicles', () => {
  expect(VEHICLE_IDS).toEqual([...road, 'locomotive', 'wagon', id]);
});
it('AC-S8-01: keep the original three road types', () => {
  expect(ROAD_VEHICLE_IDS).toEqual(road);
});
it('AC-S8-01: insert the choice between Heavy truck and the convoy', () => {
  expect(VEHICLE_CHOICES).toEqual([...road, id, 'truck-convoy', 'train']);
});
it('AC-S8-01: 8200 kg shared equally by two axles 3.5 m apart', () => {
  const truck = VEHICLES[id];
  expect(truck).toStrictEqual({ id, name: 'Monster truck', mass: 8200, axles: [{ offset: 0, share: 0.5 }, { offset: 3.5, share: 0.5 }] });
  expect(truck.axles[0].share + truck.axles[1].share).toBe(1);
  expect(wheelbase(truck)).toBe(3.5);
});
it('AC-S8-01: accept the ID and choice and round-trip one vehicle', () => {
  expect([isVehicleId(id), isVehicleChoice(choice)]).toEqual([true, true]);
  expect(choiceVehicles(choice)).toEqual([id]);
  expect(vehicleChoiceOf([id])).toBe(choice);
});
it('AC-S8-01: label the picker with the weight', () => {
  expect(VEHICLES[id], 'monster-truck entry').toBeDefined();
  expect(['Monster truck (8.2 t)', 'M. Truck (8.2 t)']).toContain(vehicleChoiceLabel(choice));
});
it('AC-S8-01: name both axles', () => {
  expect(VEHICLES[id], 'monster-truck entry').toBeDefined();
  expect([0, 1].map(i => axleLabel(VEHICLES[id], i))).toEqual(['Monster truck, front axle', 'Monster truck, rear axle']);
});
const vehicles = [{ id, state: 'falling' as const }];
const result: SimResult = {
  outcome: 'lose', reason: 'vehicle_fell', duration: 3, peakUtilisation: {}, maxDeflection: 0, broken: [], failure: null,
  leftRoad: { vehicleId: id, time: 2, frontX: 6, members: [] },
};
it('AC-S8-01: name the monster truck in a fall', () => {
  expect(failureBanner(result, vehicles, vehicleWord)).toBe('The monster truck fell into the gap.');
  expect(vehicleWord(id)).toBe('monster truck');
});
it('AC-S8-01: name the load during the earthquake', () => {
  const event = { kind: 'quake', strength: 'severe', acting: true } as const;
  const { card } = diagnose({ level: { ...SITE, vehicles: [id] }, design: starter(), result: { ...result, event }, vehicles });
  expect(card.why).toContain('while the bridge was carrying the monster truck');
});
