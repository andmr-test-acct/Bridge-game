// Level JSON: the current schema, upgrades from older versions, and loading with
// defaults (REQUIREMENTS §7.3, §11; AC-M6-01, 02, 19). DOM-free.
//
// Errors are "<path>: <message>", e.g. "anchors[1].type: unknown value 'clay'", so
// a level author can find the field at fault.
import type { Vec2 } from './geometry';
import { LevelError, type LevelSpec, type LoadedLevel } from './level';
import { isMaterialId } from './materials';
import { isVehicleId } from './vehicles';
import { parseDesign } from './design';
import { isObjectiveType } from '../scoring/registry';

export const LEVEL_SCHEMA_VERSION = 2;

type Json = Record<string, unknown>;
const isObj = (v: unknown): v is Json => !!v && typeof v === 'object' && !Array.isArray(v);
const finite = (n: unknown): n is number => typeof n === 'number' && Number.isFinite(n);
const isPoint = (p: unknown): p is Vec2 => isObj(p) && finite(p.x) && finite(p.y);

/** Upgrade older level JSON to the current version. The input is never changed. */
export function migrateLevel(raw: unknown): unknown {
  if (!isObj(raw)) return raw;
  const l = structuredClone(raw) as Json;
  if (l.schemaVersion === 1) {
    // v1 → v2: road ends from the outermost anchors (the higher one where two share an x),
    // the goal 1 m past the far end, and star thresholds from the budget.
    const anchors = Array.isArray(l.anchors) ? (l.anchors.filter(isPoint) as Vec2[]) : [];
    if (anchors.length >= 2 && !l.road) {
      const start = anchors.reduce((p, q) => (q.x < p.x || (q.x === p.x && q.y > p.y) ? q : p));
      const end = anchors.reduce((p, q) => (q.x > p.x || (q.x === p.x && q.y > p.y) ? q : p));
      l.road = { start: { x: start.x, y: start.y }, end: { x: end.x, y: end.y } };
      l.goal ??= { x: end.x + 1 };
    }
    if (finite(l.budget) && !l.stars) l.stars = { two: Math.round(l.budget * 0.8), three: Math.round(l.budget * 0.6) };
    l.schemaVersion = 2;
  }
  return l;
}

/** Problems with current-version level JSON; empty when it is valid. */
export function validateLevel(raw: unknown): string[] {
  const errors: string[] = [];
  const err = (path: string, msg: string) => errors.push(`${path}: ${msg}`);
  if (!isObj(raw)) return ['level: must be an object'];
  const l = raw;
  if (l.schemaVersion !== LEVEL_SCHEMA_VERSION) err('schemaVersion', `must be ${LEVEL_SCHEMA_VERSION} (got ${String(l.schemaVersion)})`);
  if (typeof l.id !== 'string' || !l.id) err('id', 'must be a non-empty string');
  if (l.name !== undefined && typeof l.name !== 'string') err('name', 'must be a string');
  if (l.description !== undefined && typeof l.description !== 'string') err('description', 'must be a string');
  if (!finite(l.gridSpacing) || l.gridSpacing <= 0) err('gridSpacing', 'must be a number > 0');

  const banks = isObj(l.terrain) && Array.isArray(l.terrain.banks) ? l.terrain.banks : null;
  if (!banks) err('terrain.banks', 'must be a list of polygons');
  else banks.forEach((b, i) => (isObj(b) && Array.isArray(b.polygon) && b.polygon.length >= 3 && b.polygon.every(isPoint) ? null : err(`terrain.banks[${i}].polygon`, 'must be at least 3 points')));

  const ids = new Set<string>();
  if (!Array.isArray(l.anchors)) err('anchors', 'must be a list');
  else
    l.anchors.forEach((a, i) => {
      const p = `anchors[${i}]`;
      if (!isObj(a)) return err(p, 'must be an object');
      if (typeof a.id !== 'string' || !a.id) err(`${p}.id`, 'must be a non-empty string');
      else if (ids.has(a.id)) err(`${p}.id`, `duplicate '${a.id}'`);
      else ids.add(a.id);
      if (!finite(a.x) || !finite(a.y)) err(p, 'must have numbers x and y');
      if (a.type !== undefined && a.type !== 'rock' && a.type !== 'soil') err(`${p}.type`, `unknown value '${String(a.type)}'`);
      if (a.type === 'soil' && !(finite(a.capacity) && a.capacity > 0)) err(`${p}.capacity`, 'soil anchors need a capacity > 0 (kN)');
      if (a.support !== undefined && a.support !== 'pin' && a.support !== 'roller') err(`${p}.support`, `unknown value '${String(a.support)}'`);
    });

  const ba = l.buildArea;
  if (!isObj(ba) || ![ba.minX, ba.minY, ba.maxX, ba.maxY].every(finite) || (ba.minX as number) >= (ba.maxX as number) || (ba.minY as number) >= (ba.maxY as number)) {
    err('buildArea', 'must be a non-empty box');
  }
  if (!Array.isArray(l.materials)) err('materials', 'must be a list');
  else l.materials.forEach((m, i) => (isMaterialId(m) ? null : err(`materials[${i}]`, `unknown value '${String(m)}'`)));
  if (l.vehicles !== undefined) {
    if (!Array.isArray(l.vehicles)) err('vehicles', 'must be a list');
    else l.vehicles.forEach((v, i) => (isVehicleId(v) ? null : err(`vehicles[${i}]`, `unknown value '${String(v)}'`)));
  }
  if (!finite(l.budget) || l.budget < 0) err('budget', 'must be a number ≥ 0');
  for (const key of ['stallSeconds', 'timeLimit'] as const) {
    if (l[key] !== undefined && !(finite(l[key]) && (l[key] as number) > 0)) err(key, 'must be a number of seconds > 0');
  }
  if (l.vehicleChoice !== undefined && typeof l.vehicleChoice !== 'boolean') err('vehicleChoice', 'must be true or false');
  if (l.mirrorAxisX !== undefined && !finite(l.mirrorAxisX)) err('mirrorAxisX', 'must be a number');

  // Road ends, on the terrain.
  const polygons = (banks ?? []).filter((b): b is { polygon: Vec2[] } => isObj(b) && Array.isArray(b.polygon) && b.polygon.every(isPoint)).map((b) => b.polygon);
  if (!isObj(l.road)) err('road', 'missing: give the start and end points where the approach roads meet the gap');
  else {
    for (const end of ['start', 'end'] as const) {
      const p = l.road[end];
      if (!isPoint(p)) err(`road.${end}`, 'must be a point with x and y');
      else if (!onTerrain(p, polygons)) err(`road.${end}`, `(${p.x}, ${p.y}) is not on the terrain`);
    }
    if (isPoint(l.road.start) && isPoint(l.road.end) && l.road.start.x >= l.road.end.x) err('road.end', 'must be to the right of road.start');
  }
  if (!isObj(l.goal) || !finite(l.goal.x)) err('goal', 'missing: give the goal flag as { "x": … }');
  else if (isObj(l.road) && isPoint(l.road.end) && l.goal.x < l.road.end.x) err('goal.x', 'must be at or past road.end.x');

  // Star thresholds: ★★★ ≤ ★★ ≤ budget.
  if (!isObj(l.stars)) err('stars', 'missing: give the ★★ and ★★★ cost thresholds as { "two": …, "three": … }');
  else {
    const { two, three } = l.stars;
    if (!finite(two) || two < 0) err('stars.two', 'must be a cost ≥ 0');
    else if (finite(l.budget) && two > l.budget) err('stars.two', `must be at or under the budget (${l.budget})`);
    if (!finite(three) || three < 0) err('stars.three', 'must be a cost ≥ 0');
    else if (finite(two) && three > two) err('stars.three', 'must be at or under stars.two');
  }

  if (l.pierSlots !== undefined) {
    if (!Array.isArray(l.pierSlots)) err('pierSlots', 'must be a list');
    else
      l.pierSlots.forEach((s, i) => {
        const p = `pierSlots[${i}]`;
        if (!isObj(s)) return err(p, 'must be an object');
        if (typeof s.id !== 'string' || !s.id) err(`${p}.id`, 'must be a non-empty string');
        else if (ids.has(s.id)) err(`${p}.id`, `'${s.id}' is already used`);
        else ids.add(s.id);
        if (!finite(s.x) || !finite(s.y)) err(p, 'must have numbers x and y (the top of the pier)');
        if (!finite(s.bottomY) || (finite(s.y) && s.bottomY >= s.y)) err(`${p}.bottomY`, 'must be a number below y');
        if (!finite(s.cost) || s.cost < 0) err(`${p}.cost`, 'must be a cost ≥ 0');
      });
  }
  if (l.objectives !== undefined) {
    if (!Array.isArray(l.objectives)) err('objectives', 'must be a list');
    else
      l.objectives.forEach((o, i) => {
        if (!isObj(o) || typeof o.type !== 'string') return err(`objectives[${i}].type`, 'must be a string');
        if (!isObjectiveType(o.type)) err(`objectives[${i}].type`, `unknown objective '${o.type}'`);
      });
  }
  if (l.reference !== undefined) {
    try {
      parseDesign(JSON.stringify(l.reference), { anchorIds: [...ids] });
    } catch (e) {
      err('reference', (e as Error).message);
    }
  }
  return errors;
}

/** Upgrade, validate (throwing LevelError with every problem) and fill in defaults. */
export function loadLevel(raw: unknown): LoadedLevel {
  const up = migrateLevel(raw);
  const errors = validateLevel(up);
  if (errors.length) throw new LevelError(`Invalid level: ${errors.join('; ')}`);
  const spec = structuredClone(up) as LevelSpec;
  spec.name ??= spec.id;
  for (const a of spec.anchors) {
    a.type ??= 'rock';
    a.support ??= 'pin';
  }
  return spec as LoadedLevel;
}

/** True when p lies on the boundary of one of the terrain polygons. */
function onTerrain(p: Vec2, polygons: readonly (readonly Vec2[])[]): boolean {
  for (const poly of polygons) {
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const a = poly[j];
      const b = poly[i];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const len2 = dx * dx + dy * dy;
      const t = len2 ? Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / len2)) : 0;
      if (Math.hypot(p.x - a.x - t * dx, p.y - a.y - t * dy) < 1e-6) return true;
    }
  }
  return false;
}
