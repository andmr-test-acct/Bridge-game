// Load modifiers (REQUIREMENTS §10): extra node loads such as wind. The static
// solver applies them once, at time 0 on the undeformed nodes; the simulation
// applies them every substep with the current positions. DOM-free.
import type { Load } from '../static/solver';

export interface ModifierNode {
  id: string;
  x: number;
  y: number;
}

export interface LoadModifier {
  id: string;
  /** Loads (kN) on the given nodes at `time` seconds. */
  forces(nodes: readonly ModifierNode[], time: number): Load[];
}

export function modifierLoads(modifiers: readonly LoadModifier[] | undefined, nodes: readonly ModifierNode[], time: number): Load[] {
  if (!modifiers?.length) return [];
  return modifiers.flatMap((m) => m.forces(nodes, time));
}
