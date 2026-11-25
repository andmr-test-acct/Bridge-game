// "Why this works" (M9, REQUIREMENTS §9.2): facts about a level's reference design from the static solver's worst
// case: the most tension, the most compression, the highest load and each support's reaction. DOM-free, offline.
import { anchorsWithPiers, type LevelSpec } from '../core/level';
import { levelRoad } from '../physics/dynamic/simulation';
import { analyseDesign, deckFromDesign, levelVehicle, modelFromDesign } from '../physics/static/analyse';
import { envelope } from '../physics/static/envelope';
import { frontAxleX } from '../physics/static/vehicle-loads';
import { kn, pct, pctAcross } from './format';
import { referenceOf } from './solution';

export interface WhyFact {
  kind: 'tension' | 'compression' | 'utilisation' | 'reaction';
  id: string;
  text: string;
  /** kN for tension, compression and a reaction's vertical part; a fraction (0.91) for utilisation. */
  value: number;
}

export interface WhyFacts {
  facts: WhyFact[];
  /** What the facts name, to highlight on the guide: members, and a soil anchor named as the highest load. */
  highlighted: { members: string[]; anchors: string[] };
}

/** "A1 pushes up 20.0 kN and right 3.1 kN." (the sideways part is left out under 0.05 kN, as at a roller). */
export function reactionText(id: string, fx: number, fy: number): string {
  const sideways = Math.abs(fx) >= 0.05 ? ` and ${fx < 0 ? 'left' : 'right'} ${kn(fx)} kN` : '';
  return `${id} pushes up ${kn(fy)} kN${sideways}.`;
}

/** Facts for the level's reference design, or null when it has none. */
export function whyFacts(level: LevelSpec): WhyFacts | null {
  const ref = referenceOf(level);
  if (!ref) return null;
  const model = modelFromDesign(level, ref);
  const deck = deckFromDesign(level, ref);
  const vehicle = levelVehicle(level);
  const env = envelope(model, deck, vehicle);
  const materialOf = (id: string) => ref.members.find((m) => m.id === id)?.material ?? 'unknown';

  const facts: WhyFact[] = [];
  const members = new Set<string>();
  const anchors: string[] = [];

  const extreme = (key: 'maxTension' | 'maxCompression') =>
    Object.entries(env.members).reduce((best, [id, e]) => (e[key] > best.value ? { id, value: e[key] } : best), { id: '', value: -Infinity });
  for (const [kind, key, label] of [
    ['tension', 'maxTension', 'Most tension'],
    ['compression', 'maxCompression', 'Most compression'],
  ] as const) {
    const top = extreme(key);
    if (!top.id) continue;
    facts.push({ kind, id: top.id, value: top.value, text: `${label}: ${materialOf(top.id)} member ${top.id}, ${kn(top.value)} kN.` });
    members.add(top.id);
  }

  const worst = analyseDesign(level, ref, { loadCase: 'envelope' });
  const crit = worst.critical;
  if (crit && worst.vehicleS !== null) {
    const road = levelRoad(level);
    const front = frontAxleX(deck, vehicle, worst.vehicleS);
    const across = road ? pctAcross((front - road.start.x) / (road.end.x - road.start.x)) : 0;
    const item = crit.kind === 'anchor' ? `soil anchor ${crit.id} at ${pct(crit.utilisation)}% of its pull-out capacity` : `member ${crit.id} at ${pct(crit.utilisation)}% of its capacity`;
    facts.push({ kind: 'utilisation', id: crit.id, value: crit.utilisation, text: `Highest load: ${item}, with the ${vehicle.name.toLowerCase()}'s front wheels ${across}% across.` });
    if (crit.kind === 'anchor') anchors.push(crit.id);
    else members.add(crit.id);
  }

  for (const a of anchorsWithPiers(level, ref.piers)) {
    const r = worst.reactions[a.id];
    if (r) facts.push({ kind: 'reaction', id: a.id, value: r.fy, text: reactionText(a.id, r.fx, r.fy) });
  }
  return { facts, highlighted: { members: [...members], anchors } };
}
