// Material table (REQUIREMENTS §6). All balancing values live here.
// Units: forces in kN, EI in kN·m², mass in kg/m, cost in $/m, length in m.
// Values are starting points; they are tuned during balancing (M11).

export const MATERIAL_IDS = ['road', 'wood', 'steel', 'cable', 'masonry'] as const;
export type MaterialId = (typeof MATERIAL_IDS)[number];
/** The main pack's four materials (the sandbox and the main toolbar); stone (masonry) belongs to the world pack (M18a2). */
export const MAIN_MATERIAL_IDS = ['road', 'wood', 'steel', 'cable'] as const;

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
    bucklingStiffness: 24,
    axialStiffness: 400_000,
    massPerMetre: 150,
    costPerMetre: 100,
    maxLength: 2,
    colour: '#3a3d4a',
    deck: true,
  },
  wood: {
    id: 'wood',
    name: 'Wood',
    tensionCapacity: 60,
    compressionCapacity: 90,
    bucklingStiffness: 25,
    axialStiffness: 100_000,
    massPerMetre: 20,
    costPerMetre: 50,
    maxLength: 2,
    colour: '#e39a4a',
    deck: false,
  },
  steel: {
    id: 'steel',
    name: 'Steel',
    tensionCapacity: 250,
    compressionCapacity: 250,
    bucklingStiffness: 200,
    axialStiffness: 1_000_000,
    massPerMetre: 60,
    costPerMetre: 150,
    maxLength: 4,
    colour: '#8fb0d8',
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
    colour: '#d0d6de',
    deck: false,
  },
  // Stone (M18a2): strong when squeezed, weak when pulled. Its small pull strength stands in for a real arch's thickness, fill
  // and grip; a pin-jointed truss has no bending, so with none at all no stone arch could carry a vehicle.
  masonry: {
    id: 'masonry',
    name: 'Stone',
    tensionCapacity: 20,
    compressionCapacity: 200,
    bucklingStiffness: 80,
    axialStiffness: 300_000,
    massPerMetre: 150,
    costPerMetre: 70,
    maxLength: 2,
    colour: '#c2b49c',
    deck: false,
  },
};

export function isMaterialId(v: unknown): v is MaterialId {
  return typeof v === 'string' && (MATERIAL_IDS as readonly string[]).includes(v);
}

/** A material's name for messages: "Stone", not "Masonry" (M18a2). For the four main materials it's the capitalised ID. */
export function materialName(id: string): string {
  return isMaterialId(id) ? MATERIALS[id].name : id.charAt(0).toUpperCase() + id.slice(1);
}
