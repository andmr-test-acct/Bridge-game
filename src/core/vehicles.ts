// Test vehicles (REQUIREMENTS §7.2). Masses are starting values for balancing (M11).

export interface Axle {
  /** Distance behind the front axle (m). */
  offset: number;
  /** Fraction of the vehicle's weight on this axle; shares sum to 1. */
  share: number;
  /** Name for this axle in explanations; by default "<vehicle>, front/middle/rear axle". */
  label?: string;
}

export interface Vehicle {
  id: string;
  name: string;
  /** kg */
  mass: number;
  axles: Axle[];
}

export const VEHICLE_IDS = ['car', 'truck', 'heavy-truck', 'locomotive', 'wagon', 'monster-truck'] as const;
/** The main pack's vehicles, without the train's two (M18b2). */
export const ROAD_VEHICLE_IDS = ['car', 'truck', 'heavy-truck'] as const;
export type VehicleId = (typeof VEHICLE_IDS)[number];

/** A locomotive's and a wagon's: two pairs, 8 m from the first to the last. */
const RAIL_AXLES: Axle[] = [0, 1.5, 6.5, 8].map((offset) => ({ offset, share: 0.25 }));

export const VEHICLES: Record<VehicleId, Vehicle> = {
  car: {
    id: 'car',
    name: 'Car',
    mass: 1200,
    axles: [
      { offset: 0, share: 0.55 },
      { offset: 2.5, share: 0.45 },
    ],
  },
  truck: {
    id: 'truck',
    name: 'Truck',
    mass: 3600,
    axles: [
      { offset: 0, share: 0.35 },
      { offset: 4, share: 0.65 },
    ],
  },
  'heavy-truck': {
    id: 'heavy-truck',
    name: 'Heavy truck',
    mass: 7200,
    axles: [
      { offset: 0, share: 0.25 },
      { offset: 4, share: 0.375 },
      { offset: 5.5, share: 0.375 },
    ],
  },
  locomotive: { id: 'locomotive', name: 'Locomotive', mass: 12000, axles: RAIL_AXLES },
  wagon: { id: 'wagon', name: 'Wagon', mass: 8000, axles: RAIL_AXLES },
  'monster-truck': { id: 'monster-truck', name: 'Monster truck', mass: 8200, axles: [{ offset: 0, share: 0.5 }, { offset: 3.5, share: 0.5 }] },
};

export function isVehicleId(v: unknown): v is VehicleId {
  return typeof v === 'string' && (VEHICLE_IDS as readonly string[]).includes(v);
}

/** A vehicle in running text (M18b2): a locomotive or a wagon is "the train". */
export function vehicleWord(id: string): string {
  if (id === 'locomotive' || id === 'wagon') return 'train';
  return isVehicleId(id) ? VEHICLES[id].name.toLowerCase() : id;
}

/** Where an axle sits on a vehicle with `count` axles: front, middle or rear (or "axle n" beyond three). */
export function axlePosition(i: number, count: number): string {
  if (i === 0) return 'front axle';
  if (i === count - 1) return 'rear axle';
  return count === 3 ? 'middle axle' : `axle ${i + 1}`;
}

/** The name of axle i in explanations, e.g. "Heavy truck, middle axle" or "Truck 2, rear axle". */
export function axleLabel(v: Vehicle, i: number): string {
  return v.axles[i].label ?? `${v.name}, ${axlePosition(i, v.axles.length)}`;
}

/** Largest axle offset (m). */
export function wheelbase(v: Vehicle): number {
  return Math.max(0, ...v.axles.map((a) => a.offset));
}

/** Space between one vehicle's rear axle and the next one's front axle in a convoy (m). */
export const CONVOY_GAP = 3;

/** What the sandbox's vehicle picker offers (AC-M5-20). */
export const VEHICLE_CHOICES = ['car', 'truck', 'heavy-truck', 'monster-truck', 'truck-convoy', 'train'] as const;
export type VehicleChoice = (typeof VEHICLE_CHOICES)[number];

export function isVehicleChoice(v: unknown): v is VehicleChoice {
  return typeof v === 'string' && (VEHICLE_CHOICES as readonly string[]).includes(v);
}

const CONVOYS: Partial<Record<VehicleChoice, VehicleId[]>> = { 'truck-convoy': ['truck', 'truck'], train: ['locomotive', 'wagon', 'wagon'] };

/** The vehicles a choice puts on the road, in order. */
export function choiceVehicles(choice: VehicleChoice): VehicleId[] {
  return [...(CONVOYS[choice] ?? [choice as VehicleId])];
}

/** The choice matching a list of vehicles (the convoy for two trucks, the train), or null: a lone locomotive or wagon is none. */
export function vehicleChoiceOf(ids: readonly VehicleId[]): VehicleChoice | null {
  return VEHICLE_CHOICES.find((c) => choiceVehicles(c).join() === ids.join()) ?? null;
}

export function vehicleChoiceLabel(choice: VehicleChoice): string {
  if (choice === 'truck-convoy') return 'Two trucks (convoy)';
  const v = combinedVehicle(choiceVehicles(choice).map((id) => VEHICLES[id]));
  return `${v.name} (${(v.mass / 1000).toFixed(1)} t)`;
}

/**
 * A convoy as one vehicle, for static load cases: every axle of every vehicle,
 * spaced as they drive (CONVOY_GAP between vehicles), with shares of the total weight.
 * A locomotive pulling wagons is the "Train", its wagons counted from the locomotive (M18b2).
 */
export function combinedVehicle(vehicles: readonly Vehicle[]): Vehicle {
  if (vehicles.length === 1) return vehicles[0];
  const mass = vehicles.reduce((s, v) => s + v.mass, 0);
  const train = vehicles[0].id === 'locomotive' && vehicles.slice(1).every((v) => v.id === 'wagon');
  const axles: Axle[] = [];
  let start = 0;
  vehicles.forEach((v, k) => {
    const name = train ? (k ? `${v.name} ${k}` : v.name) : `${v.name} ${k + 1}`;
    v.axles.forEach((a, i) => axles.push({ offset: start + a.offset, share: (a.share * v.mass) / mass, label: `${name}, ${axlePosition(i, v.axles.length)}` }));
    start += wheelbase(v) + CONVOY_GAP;
  });
  const ids = vehicles.map((v) => v.id);
  const convoy = vehicleChoiceOf(ids.filter(isVehicleId)) === 'truck-convoy';
  return {
    id: train ? 'train' : convoy ? 'truck-convoy' : ids.join('+'),
    name: train ? 'Train' : convoy ? 'Two trucks' : vehicles.map((v) => v.name).join(' + '),
    mass,
    axles,
  };
}

/** The vehicle choice corresponding to a site's scheduled traffic. */
export function defaultChoice(level: { vehicles?: readonly string[] }): VehicleChoice {
  return vehicleChoiceOf((level.vehicles ?? []).filter(isVehicleId)) ?? 'car';
}
