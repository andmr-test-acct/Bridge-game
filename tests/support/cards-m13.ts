// Helpers for M13's card tests (AC-M13-19 and 20): one diagnosis input per row of AC-M13-19's table, and the plain
// leads word for word. Node only; imports only modules that exist before M13.
//
// Most rows come from M9's diagnosis fixtures (tests/fixtures/diagnosis/). Three rows have no fixture of their own, so
// their input is made from a real run with one field of the result changed, which is enough because diagnose is a
// function of its input:
//   generic-crushed  wood-tie's run, with its failure's mode 'compression' (a wood member, not road, not buckling);
//   generic-other    the timeout fixture's run with no reason and no failure;
//   stalled-stuck    steep-road's stalled run, diagnosed against First crossing's reference (no slope, no step).
// not-road (AC-M13-20) is First crossing with four wood members from A1 to A2 along the road.
// tests/fixtures/m13/m9-cards.json holds the M9 cards (what, why, seeIt) for each input, recorded on the
// M11 build before M13: "The physics" must equal the M9 Why, and What happened and See it are unchanged. M23 revision: its titles and fixes went with the cards'.
import fs from 'node:fs';
import path from 'node:path';
import { parseDesign, type Design } from '../../src/core/design';
import type { LevelSpec } from '../../src/core/level';
import { loadLevel } from '../../src/core/level-schema';
import type { SimResult } from '../../src/physics/dynamic/simulation';
import type { VehicleState } from '../../src/physics/dynamic/vehicles';
import { diagnosisFixture, playOut, starterJson, type FixtureName } from './diagnosis';
import { REPO_ROOT } from './repo';

export interface CardInput {
  level: LevelSpec;
  design: Design;
  result: SimResult;
  // Revised 2026-12-30: use the shared VehicleState type, which now includes taken (type only).
  vehicles: { id: string; state: VehicleState }[];
}

export type CardRow =
  | 'buckling'
  | 'bottom-chord-tension'
  | 'deck-overload'
  | 'mechanism'
  | 'anchor-pullout'
  | 'cable-slack-collapse'
  | 'generic-pulled'
  | 'generic-crushed'
  | 'generic-timeout'
  | 'generic-other'
  | 'left-road-gap'
  | 'left-road-end'
  | 'left-road-tilt'
  | 'left-road-not-road'
  | 'stalled-slope'
  | 'stalled-step'
  | 'stalled-stuck';

/** Each row: the rule and variant it must get, and its plain lead, word for word (AC-M13-19). */
export const PLAIN: Record<CardRow, { rule: string; variant: string | null; why: string }> = {
  buckling: { rule: 'buckling', variant: null, why: "A long piece that's being squeezed bends sideways and gives way, like a ruler pressed from both ends. The longer the piece, the less it can take: twice as long holds only a quarter as much." },
  'bottom-chord-tension': { rule: 'bottom-chord-tension', variant: null, why: "The bottom of your bridge was stretched until it snapped. A bridge sags most in the middle, so that's where its bottom edge is stretched hardest. A taller bridge is stretched much less, because its top and bottom are further apart." },
  'deck-overload': { rule: 'deck-overload', variant: null, why: 'The road was helping to hold the bridge up, and it was stretched or squeezed harder than it can take. The longer the stretch between supports, and the flatter the bridge beside it, the harder the road has to work.' },
  mechanism: { rule: 'mechanism', variant: null, why: "Part of your bridge can fold, like a square picture frame that can be pushed into a diamond. Triangles can't fold, so a bridge needs triangles everywhere it has to keep its shape." },
  'anchor-pullout': { rule: 'anchor-pullout', variant: null, why: 'The ground let go of the anchor. Soft ground can only grip so hard, and each anchor carries its share of the bridge and the vehicle. More anchors share the load, and a lighter bridge leaves more grip for the vehicle.' },
  'cable-slack-collapse': { rule: 'cable-slack-collapse', variant: null, why: "A cable is like a rope: it can pull, but it can't push. This one was in a place where something had to push, so it went floppy and the bridge lost that support." },
  'generic-pulled': { rule: 'generic', variant: null, why: 'This piece was stretched harder than its material can take, and it snapped. Steel takes more than wood, and how hard each piece is stretched depends on the shape of your bridge.' },
  'generic-crushed': { rule: 'generic', variant: null, why: 'This piece was squeezed harder than its material can take, and it was crushed. Steel takes more than wood, and how hard each piece is squeezed depends on the shape of your bridge.' },
  'generic-timeout': { rule: 'generic', variant: null, why: "Nothing broke, but the vehicles didn't all get across before time ran out." },
  'generic-other': { rule: 'generic', variant: null, why: 'The test ended without every vehicle getting across.' },
  'left-road-gap': { rule: 'vehicle-left-road', variant: 'gap', why: "There's a hole in the road. Wheels need road under them all the way across, and where it's missing the vehicle drops through." },
  'left-road-end': { rule: 'vehicle-left-road', variant: 'road-end', why: "The road doesn't reach the bank. Wheels need road all the way across, so the vehicle ran off the end." },
  'left-road-tilt': { rule: 'vehicle-left-road', variant: 'tilt', why: "The road sloped too steeply for the vehicle to stay on. A road sags and tips when it isn't held up well enough." },
  'left-road-not-road': { rule: 'vehicle-left-road', variant: 'not-road', why: 'Wheels only roll on Road. To the vehicle, a deck made of wood is a hole.' },
  'stalled-slope': { rule: 'vehicle-stalled', variant: 'slope', why: 'That part of the road is too steep to drive up. Vehicles can climb a slope of 1 in 4 at most.' },
  'stalled-step': { rule: 'vehicle-stalled', variant: 'step', why: "There's a step where the road meets the bridge, and the vehicle can't climb over it." },
  'stalled-stuck': { rule: 'vehicle-stalled', variant: 'stuck', why: "The vehicle stopped and couldn't get going again. Look along the road for a steep part or a step." },
};
export const CARD_ROWS = Object.keys(PLAIN) as CardRow[];

/** The words a plain lead never uses (AC-M13-19), matched ignoring case. */
export const FORBIDDEN = ['chord', '∝', 'moment', '÷', 'compression', 'tension', 'utilisation', 'capacity', 'kN', 'strut'];

const FROM_FIXTURE: Partial<Record<CardRow, FixtureName>> = {
  buckling: 'long-wood-strut',
  'bottom-chord-tension': 'shallow-truss',
  'deck-overload': 'long-deck-span',
  mechanism: 'square-unbraced',
  'anchor-pullout': 'soil-heavy',
  'cable-slack-collapse': 'cable-compression',
  'generic-pulled': 'wood-tie',
  'generic-timeout': 'timeout',
  'left-road-gap': 'deck-gap',
  'left-road-end': 'deck-short',
  'left-road-tilt': 'tilt',
  'stalled-slope': 'steep-road',
  'stalled-step': 'step-road',
};

const firstCrossing = () => loadLevel(starterJson('first-crossing')) as LevelSpec;
const anchorIdsOf = (level: LevelSpec) => [...level.anchors, ...(level.pierSlots ?? [])].map((a) => a.id);

/** First crossing with a deck of four wood members along the road, A1 to A2, and nothing else (AC-M13-20). */
export const NOT_ROAD_DESIGN = {
  schemaVersion: 1 as const,
  joints: [
    { id: 'J1', x: 2, y: 0 },
    { id: 'J2', x: 4, y: 0 },
    { id: 'J3', x: 6, y: 0 },
  ],
  members: [
    { id: 'M1', a: 'A1', b: 'J1', material: 'wood' },
    { id: 'M2', a: 'J1', b: 'J2', material: 'wood' },
    { id: 'M3', a: 'J2', b: 'J3', material: 'wood' },
    { id: 'M4', a: 'J3', b: 'A2', material: 'wood' },
  ],
};

/** The diagnosis input for a row. */
export function cardInput(row: CardRow): CardInput {
  const name = FROM_FIXTURE[row];
  if (name) {
    const fx = diagnosisFixture(name);
    const p = playOut(fx.level, fx.design);
    return { level: fx.level, design: fx.design, result: p.result, vehicles: p.vehicles };
  }
  if (row === 'generic-crushed') {
    const base = cardInput('generic-pulled');
    const f = base.result.failure!;
    return { ...base, result: { ...base.result, failure: { ...f, mode: 'compression', force: -Math.abs(f.force) } } };
  }
  if (row === 'generic-other') {
    const base = cardInput('generic-timeout');
    return { ...base, result: { ...base.result, reason: null, failure: null } };
  }
  if (row === 'stalled-stuck') {
    const base = cardInput('stalled-slope');
    const level = firstCrossing();
    const design = parseDesign(JSON.stringify(level.reference), { anchorIds: anchorIdsOf(level) });
    return { ...base, level, design };
  }
  // left-road-not-road
  const level = firstCrossing();
  const design = parseDesign(JSON.stringify(NOT_ROAD_DESIGN), { anchorIds: anchorIdsOf(level) });
  const p = playOut(level, design);
  return { level, design, result: p.result, vehicles: p.vehicles };
}

export interface RecordedCard {
  rule: string;
  variant: string | null;
  what: string;
  why: string;
  seeIt: unknown;
}
/** The M9 cards recorded before M13 (tests/fixtures/m13/m9-cards.json). */
export const M9_CARDS = (): Partial<Record<CardRow, RecordedCard>> => JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'tests/fixtures/m13/m9-cards.json'), 'utf8'));

/** Sentences, split at full stops, question and exclamation marks followed by a space or the end. */
export const sentences = (s: string) => s.split(/(?<=[.!?])\s+/).filter((x) => x.trim());
export const words = (s: string) => s.split(/\s+/).filter((w) => /\w/.test(w));
