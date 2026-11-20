// Test vehicles (REQUIREMENTS §7.2). Masses are starting values for balancing (M11).

export interface Axle {
  /** Distance behind the front axle (m). */
  offset: number;
  /** Fraction of the vehicle's weight on this axle; shares sum to 1. */
  share: number;
}

export interface Vehicle {
  id: string;
  name: string;
  /** kg */
  mass: number;
  axles: Axle[];
}

export const VEHICLE_IDS = ['car', 'truck', 'heavy-truck'] as const;
export type VehicleId = (typeof VEHICLE_IDS)[number];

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
};

export function isVehicleId(v: unknown): v is VehicleId {
  return typeof v === 'string' && (VEHICLE_IDS as readonly string[]).includes(v);
}

/** Largest axle offset (m). */
export function wheelbase(v: Vehicle): number {
  return Math.max(0, ...v.axles.map((a) => a.offset));
}
