// Member strength (REQUIREMENTS §5, §6): tension is fixed per material; compression
// is the smaller of crushing and Euler buckling, so long, slender struts are weak.
import type { Material } from '../../core/materials';

export function tensionCapacity(m: Material): number {
  return m.tensionCapacity;
}

/** Euler buckling load for a pin-ended strut: π²·EI / L² (kN). */
export function eulerLoad(m: Material, length: number): number {
  return (Math.PI * Math.PI * m.bucklingStiffness) / (length * length);
}

export function compressionCapacity(m: Material, length: number): number {
  if (m.compressionCapacity <= 0) return 0;
  return Math.min(m.compressionCapacity, eulerLoad(m, length));
}

/** True when buckling, not crushing, limits this member in compression. */
export function bucklingGoverns(m: Material, length: number): boolean {
  return m.compressionCapacity > 0 && eulerLoad(m, length) < m.compressionCapacity;
}
