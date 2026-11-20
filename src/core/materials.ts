// Material table (REQUIREMENTS §6). All balancing values live here.
// Units: forces in kN, EI in kN·m², mass in kg/m, cost in $/m, length in m.
// Values are starting points; they are tuned during balancing (M11).

export const MATERIAL_IDS = ['road', 'wood', 'steel', 'cable'] as const;
export type MaterialId = (typeof MATERIAL_IDS)[number];

export interface Material {
  id: MaterialId;
  name: string;
  /** Largest tension the member can carry (kN). */
  tensionCapacity: number;
  /** Largest compression before crushing (kN); 0 for cable. Buckling is separate (M4). */
  compressionCapacity: number;
  /** Bending stiffness EI used for Euler buckling (kN·m²); 0 for cable. */
  bucklingStiffness: number;
  /** Axial stiffness EA (kN): how much the member resists stretching. */
  axialStiffness: number;
  massPerMetre: number;
  costPerMetre: number;
  maxLength: number;
  colour: string;
  /** True only for road: the surface vehicles drive on. */
  deck: boolean;
}

export type MaterialTable = Record<MaterialId, Material>;

export const MATERIALS: MaterialTable = {
  road: {
    id: 'road',
    name: 'Road',
    tensionCapacity: 120,
    compressionCapacity: 120,
    bucklingStiffness: 250,
    axialStiffness: 400_000,
    massPerMetre: 150,
    costPerMetre: 100,
    maxLength: 2,
    colour: '#4a4a4a',
    deck: true,
  },
  wood: {
    id: 'wood',
    name: 'Wood',
    tensionCapacity: 40,
    compressionCapacity: 50,
    bucklingStiffness: 60,
    axialStiffness: 100_000,
    massPerMetre: 20,
    costPerMetre: 50,
    maxLength: 2,
    colour: '#b9834a',
    deck: false,
  },
  steel: {
    id: 'steel',
    name: 'Steel',
    tensionCapacity: 250,
    compressionCapacity: 250,
    bucklingStiffness: 700,
    axialStiffness: 1_000_000,
    massPerMetre: 60,
    costPerMetre: 150,
    maxLength: 4,
    colour: '#5f7690',
    deck: false,
  },
  cable: {
    id: 'cable',
    name: 'Cable',
    tensionCapacity: 300,
    compressionCapacity: 0,
    bucklingStiffness: 0,
    axialStiffness: 300_000,
    massPerMetre: 8,
    costPerMetre: 80,
    maxLength: 10,
    colour: '#2b3a4a',
    deck: false,
  },
};

export function isMaterialId(v: unknown): v is MaterialId {
  return typeof v === 'string' && (MATERIAL_IDS as readonly string[]).includes(v);
}
