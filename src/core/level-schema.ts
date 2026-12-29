// Level JSON: the current schema, upgrades from older versions, and loading with
// defaults (REQUIREMENTS §7.3, §11; AC-M6-01, 02, 19). DOM-free.
//
// Errors are "<path>: <message>", e.g. "anchors[1].type: unknown value 'clay'", so
// a level author can find the field at fault.
import { checkShipChannel } from './ship-channel';
import { checkTowers } from './tower-schema';
import { insideTower, type Tower } from './towers';
import type { Vec2 } from './geometry';
import { LevelError, RESTRICTED_RUN_IDS, pierPrice, riverbedYAt, type LevelSpec, type LoadedLevel } from './level';
import { floorOf } from './ground';
import { MOODS, moodOf } from './moods';
import { isMaterialId } from './materials';
import { isVehicleId } from './vehicles';
import { isMoodId } from './mood-ids';
import { parseDesign, type Design } from './design';
import { MATERIALS } from './materials';
import { firstThirdOf, firstThirdRange } from '../learning/solution';
import { isObjectiveType } from '../scoring/registry';
import { hypot } from './trig';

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
  if (l.mood !== undefined) {
    if (typeof l.mood !== 'string') err('mood', 'must be a string');
    else if (!isMoodId(l.mood)) err('mood', `unknown value '${l.mood}'`);
  }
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

  const bed = l.riverbed === undefined ? undefined : checkRiverbed(l.riverbed, polygons, err);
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
        if (l.riverbed === undefined) {
          if (!finite(s.bottomY) || (finite(s.y) && s.bottomY >= s.y)) err(`${p}.bottomY`, 'must be a number below y');
          if (!finite(s.cost) || s.cost < 0) err(`${p}.cost`, 'must be a cost ≥ 0');
          return;
        }
        // On a level with a riverbed (M16, AC-M16-02): the bed sets bottomY; cost is optional.
        if (s.bottomY !== undefined) err(`${p}.bottomY`, 'leave this out on a level with a riverbed: the riverbed sets where the pier stands');
        if (s.cost !== undefined && (!finite(s.cost) || s.cost < 0)) err(`${p}.cost`, 'must be a cost ≥ 0');
        if (!bed || !finite(s.x) || !finite(s.y)) return;
        const first = bed[0].x;
        const last = bed[bed.length - 1].x;
        if (s.x < first - EPS || s.x > last + EPS) return err(`${p}.x`, `${num(s.x)} is not over the riverbed (x from ${num(first)} to ${num(last)})`);
        const at = riverbedYAt(bed, s.x);
        if (s.y <= at) err(`${p}.y`, `must be above the riverbed (${num(at)} at x = ${num(s.x)})`);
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
  checkShipChannel(l.shipChannel, l.road, l.buildArea, err);
  checkTowers(l.towers, l.anchors, l.road, err);
  let reference: Design | null = null;
  if (l.reference !== undefined) {
    try {
      reference = parseDesign(JSON.stringify(l.reference), { anchorIds: [...ids] });
    } catch (e) {
      err('reference', (e as Error).message);
    }
    if (reference) checkReference(reference, l, err, 'reference');
  }
  checkPackAndTags(l, err);
  if (l.card !== undefined) checkCard(l.card, err);
  checkCalibration(l, ids, err);
  if (l.hints !== undefined) checkHints(l, reference, l.reference !== undefined, err);
  if (l.why !== undefined) {
    if (typeof l.why !== 'string' || !l.why.trim()) err('why', 'must be a non-empty string');
    else if (l.why.length > 600) err('why', `is ${l.why.length} characters long (at most 600)`);
    else if (l.reference === undefined) err('why', 'needs a reference design');
  }
  return errors;
}

type Err = (path: string, msg: string) => void;

const BANK_TOUCH = 0.01;

/** `riverbed` (M16, AC-M16-02): at least 2 points, x increasing, the ends on a bank's outline. Returns the points when usable. */
function checkRiverbed(r: unknown, polygons: readonly (readonly Vec2[])[], err: Err): Vec2[] | undefined {
  if (!isObj(r) || !Array.isArray(r.points)) {
    err('riverbed', 'must be an object with a list of points, { "points": [{ "x": …, "y": … }, …] }');
    return undefined;
  }
  const pts = r.points as unknown[];
  if (pts.length < 2) {
    err('riverbed.points', 'must have at least 2 points');
    return undefined;
  }
  let ok = true;
  pts.forEach((p, i) => {
    if (!isPoint(p)) {
      ok = false;
      return err(`riverbed.points[${i}]`, 'must be a point with x and y');
    }
    const prev = pts[i - 1];
    if (i > 0 && isPoint(prev) && p.x <= prev.x) {
      ok = false;
      err(`riverbed.points[${i}].x`, 'must be to the right of the point before it');
    }
  });
  if (!ok) return undefined;
  const points = pts as Vec2[];
  for (const i of [0, points.length - 1]) {
    if (!onTerrain(points[i], polygons, BANK_TOUCH)) err(`riverbed.points[${i}]`, "(x, y) is not on a bank's outline");
  }
  return points;
}

const CARD_LIMITS: [string, number][] = [['name', 40], ['place', 40], ['year', 32], ['span', 32], ['why', 240], ['about', 200]];
const PICTURE_MAX = 2048;
const PICTURE_TAGS = new Set(['svg', 'g', 'path', 'rect', 'circle', 'ellipse', 'line', 'polyline', 'polygon']);
const PICTURE_ATTRS = new Set('viewBox xmlns d x y width height cx cy r rx ry x1 y1 x2 y2 points fill stroke stroke-width stroke-linecap stroke-linejoin opacity transform'.split(' '));

/** `card.picture` (M18b3, AC-M18-46): one small SVG in a fixed vocabulary, so the game can draw it with no scripts or images. */
function checkPicture(v: unknown, err: Err): void {
  if (typeof v !== 'string' || !v.trim()) return err('card.picture', 'must be a non-empty string');
  const bytes = new TextEncoder().encode(v).length;
  if (bytes > PICTURE_MAX) err('card.picture', `is ${bytes} bytes long (at most ${PICTURE_MAX})`);
  if (!/^<svg[\s>]/.test(v) || !/^<svg[^>]*\sviewBox="0 0 200 120"/.test(v)) return err('card.picture', 'must start with <svg and use viewBox="0 0 200 120"');
  const seen = new Set<string>();
  const bad = (n: string): void => {
    if (!seen.has(n)) {
      seen.add(n);
      err('card.picture', `${n} is not allowed`);
    }
  };
  let colours = false;
  for (const m of v.matchAll(/<\/?([A-Za-z][\w:-]*)([^>]*)>/g)) {
    if (!PICTURE_TAGS.has(m[1])) bad(m[1]);
    for (const a of m[2].matchAll(/([\w:-]+)\s*=\s*"([^"]*)"/g)) {
      if (!PICTURE_ATTRS.has(a[1])) bad(a[1]);
      else if ((a[1] === 'fill' || a[1] === 'stroke') && a[2] !== 'none' && !/^#[0-9a-fA-F]{6}$/.test(a[2])) colours = true;
    }
  }
  if (colours) err('card.picture', 'colours must be #rrggbb or none');
}
const MORE_MAX = 48;

/** `card` (M18b1, AC-M18-16): five short texts and 0 to 4 "<name>, <country>" lines. */
function checkCard(c: unknown, err: Err): void {
  if (!isObj(c)) return err('card', 'must be an object with name, place, year, span, why and more');
  for (const [field, max] of CARD_LIMITS) {
    const v = c[field];
    if (typeof v !== 'string' || !v.trim()) err(`card.${field}`, 'must be a non-empty string');
    else if (v.length > max) err(`card.${field}`, `is ${v.length} characters long (at most ${max})`);
  }
  if (typeof c.link !== 'string' || c.link.length > 120 || !/^https:\/\/en\.wikipedia\.org\/wiki\/\S+$/.test(c.link)) err('card.link', 'must be a link to a page on en.wikipedia.org');
  checkPicture(c.picture, err);
  const more = c.more;
  if (!Array.isArray(more) || more.length > 4) return err('card.more', 'must be a list of at most 4 names');
  more.forEach((m, i) => {
    if (typeof m !== 'string' || !/^[^,]+, ?[^,].*$/.test(m.trim())) err(`card.more[${i}]`, 'write it as "<name>, <country>"');
    else if (m.length > MORE_MAX) err(`card.more[${i}]`, `is ${m.length} characters long (at most ${MORE_MAX})`);
  });
}

const whole = (n: unknown): n is number => typeof n === 'number' && Number.isInteger(n);

/** `pack` and `tags` (M11, AC-M11-20). Both are optional. */
function checkPackAndTags(l: Json, err: Err): void {
  if (l.pack !== undefined && !(typeof l.pack === 'string' && /^[a-z][a-z0-9-]*$/.test(l.pack))) err('pack', 'must be a lower-case name such as "main"');
  if (l.tags === undefined) return;
  if (!Array.isArray(l.tags) || l.tags.length < 1 || l.tags.length > 4) return err('tags', 'must be a list of 1 to 4 tags');
  const seen = new Set<string>();
  l.tags.forEach((t, i) => {
    if (typeof t !== 'string' || !/^[a-z]+(-[a-z]+)*$/.test(t)) return err(`tags[${i}]`, 'must be a lower-case word, such as "truss"');
    if (seen.has(t)) err(`tags[${i}]`, `'${t}' is listed twice`);
    seen.add(t);
  });
}

/** `difficulty` and `calibration` (M10, AC-M10-19). Both are optional. */
function checkCalibration(l: Json, anchorAndSlotIds: Set<string>, err: Err): void {
  if (l.difficulty !== undefined && !(whole(l.difficulty) && l.difficulty >= 1 && l.difficulty <= 10)) err('difficulty', 'must be a whole number from 1 to 10');
  const c = l.calibration;
  if (c === undefined) return;
  if (!isObj(c)) return err('calibration', 'must be { bestCost, design, seed, steps, optimiser }');
  if (!(finite(c.bestCost) && c.bestCost >= 0)) err('calibration.bestCost', 'must be a cost ≥ 0');
  if (!whole(c.seed)) err('calibration.seed', 'must be a whole number');
  if (!(whole(c.steps) && c.steps > 0)) err('calibration.steps', 'must be a whole number > 0');
  if (!whole(c.optimiser)) err('calibration.optimiser', 'must be a whole number');
  if (c.fromKnown !== undefined && typeof c.fromKnown !== 'boolean') err('calibration.fromKnown', 'must be true or false');
  let design: Design | null = null;
  try {
    design = parseDesign(JSON.stringify(c.design), { anchorIds: [...anchorAndSlotIds] });
  } catch (e) {
    err('calibration.design', (e as Error).message);
  }
  if (design) checkReference(design, l, err, 'calibration.design');
  if (c.restricted !== undefined) checkRestricted(c.restricted, l, anchorAndSlotIds, err);
}

/** The restricted runs stored with a calibration (M11, AC-M11-14). */
function checkRestricted(r: unknown, l: Json, anchorAndSlotIds: Set<string>, err: Err): void {
  if (!isObj(r)) return err('calibration.restricted', 'must be an object of restricted runs');
  for (const [run, v] of Object.entries(r)) {
    if (!(RESTRICTED_RUN_IDS as readonly string[]).includes(run)) {
      err('calibration.restricted', `'${run}' isn't a restricted run (${RESTRICTED_RUN_IDS.slice(0, -1).join(', ')} or ${RESTRICTED_RUN_IDS[RESTRICTED_RUN_IDS.length - 1]})`);
      continue;
    }
    const at = `calibration.restricted.${run}`;
    if (!isObj(v)) {
      err(at, 'must be { bestCost, design, seed, steps }');
      continue;
    }
    const costOk = v.bestCost === null || (finite(v.bestCost) && v.bestCost >= 0);
    if (!costOk) err(`${at}.bestCost`, 'must be a cost ≥ 0, or null');
    if (!whole(v.seed)) err(`${at}.seed`, 'must be a whole number');
    if (!(whole(v.steps) && v.steps > 0)) err(`${at}.steps`, 'must be a whole number > 0');
    if (v.fromKnown !== undefined && typeof v.fromKnown !== 'boolean') err(`${at}.fromKnown`, 'must be true or false');
    if (costOk && (v.bestCost === null) !== (v.design === null)) err(at, 'bestCost and design must both be null, or both be set');
    if (v.design === null || v.design === undefined) continue;
    let design: Design | null = null;
    try {
      design = parseDesign(JSON.stringify(v.design), { anchorIds: [...anchorAndSlotIds] });
    } catch (e) {
      err(`${at}.design`, (e as Error).message);
    }
    if (design) checkReference(design, l, err, `${at}.design`);
  }
}

const EPS = 1e-9;
const num = (n: number) => String(Number(n.toFixed(2)));

/** The reference must be a design the editor itself would allow (AC-M8-12). */
function checkReference(ref: Design, l: Json, err: Err, at: string): void {
  const slots = Array.isArray(l.pierSlots) ? l.pierSlots.filter(isObj).map((p) => ({ id: String(p.id), x: p.x as number, y: p.y as number })) : [];
  const anchors = Array.isArray(l.anchors) ? l.anchors.filter(isObj).map((a) => ({ id: String(a.id), x: a.x as number, y: a.y as number })) : [];
  const allowed = Array.isArray(l.materials) ? l.materials : [];
  const ba = isObj(l.buildArea) ? l.buildArea : null;
  const pos = new Map<string, Vec2>();
  for (const p of [...anchors, ...slots, ...ref.joints]) if (finite(p.x) && finite(p.y)) pos.set(p.id, { x: p.x, y: p.y });
  const slotIds = new Set(slots.map((p) => p.id));
  const bought = new Set(ref.piers ?? []);

  (ref.piers ?? []).forEach((id, i) => {
    if (!slotIds.has(id)) err(`${at}.piers[${i}]`, `'${id}' is not a pier slot of this level`);
  });

  ref.joints.forEach((j, i) => {
    const p = `${at}.joints[${i}]`;
    const tower = insideTower({ towers: Array.isArray(l.towers) ? l.towers.filter(isObj) as unknown as Tower[] : undefined }, j);
    if (tower) err(p, `inside tower ${tower}`);
    if (ba && [ba.minX, ba.minY, ba.maxX, ba.maxY].every(finite)) {
      const b = ba as { minX: number; minY: number; maxX: number; maxY: number };
      if (j.x < b.minX - EPS || j.x > b.maxX + EPS || j.y < b.minY - EPS || j.y > b.maxY + EPS) err(p, 'Outside the build area');
    }
    const clash = [...anchors, ...ref.joints.slice(0, i)].find((q) => Math.abs(q.x - j.x) < EPS && Math.abs(q.y - j.y) < EPS);
    if (clash) err(p, `is at the same point as '${clash.id}'`);
  });

  const pairs = new Set<string>();
  ref.members.forEach((m, i) => {
    const p = `${at}.members[${i}]`;
    const key = [m.a, m.b].sort().join('|');
    if (pairs.has(key)) err(p, `'${m.a}' and '${m.b}' are already connected`);
    pairs.add(key);
    for (const end of [m.a, m.b]) {
      if (slotIds.has(end) && !bought.has(end)) {
        err(p, `uses pier ${end}, which reference.piers doesn't buy`);
        break;
      }
    }
    if (!allowed.includes(m.material)) return err(p, `${m.material} isn't allowed on this level`);
    const a = pos.get(m.a);
    const b = pos.get(m.b);
    if (!a || !b) return;
    const len = hypot(b.x - a.x, b.y - a.y);
    const mat = MATERIALS[m.material];
    if (len < EPS) err(p, 'Member has zero length');
    else if (len > mat.maxLength + EPS) err(p, `Max length ${mat.maxLength.toFixed(1)} m for ${mat.name}`);
  });
}

/** Hints: two texts, and the part hint 3 shows (AC-M8-10). */
function checkHints(l: Json, ref: Design | null, hasReference: boolean, err: Err): void {
  const h = l.hints;
  if (!isObj(h)) return err('hints', 'must be { "text": [hint 1, hint 2], "partial"?: [reference member IDs] }');
  if (!hasReference) err('hints', 'hints 3 and 4 need a reference design');
  const why = h.why;
  if (why !== undefined && !(Array.isArray(why) && why.length === 2 && why.every((t) => typeof t === 'string' && t.trim() && t.length <= 160))) err('hints.why', 'must be 2 texts of at most 160 characters');
  if (!Array.isArray(h.text) || h.text.length !== 2) err('hints.text', 'must be a list of exactly 2 hints');
  else
    h.text.forEach((t, i) => {
      if (typeof t !== 'string' || !t.trim()) err(`hints.text[${i}]`, 'must be a non-empty string');
      else if (t.length > 240) err(`hints.text[${i}]`, `is ${t.length} characters long (at most 240)`);
    });
  if (!ref) return;

  if (h.partial === undefined) {
    const range = isObj(l.road) && isPoint(l.road.start) && isPoint(l.road.end) ? firstThirdRange(l as never) : null;
    if (!range) return;
    const n = firstThirdOf(l as never, ref).length;
    const span = `the first third of the span (x ${num(range.from)} to ${num(range.to)})`;
    if (n === 0) err('hints', `${span} has no reference members; list them in hints.partial`);
    else if (n === ref.members.length) err('hints', `${span} takes in every reference member; list a smaller part in hints.partial`);
    return;
  }
  if (!Array.isArray(h.partial) || !h.partial.length) {
    return err('hints.partial', 'must be a non-empty list of reference member IDs (or left out, for the first third of the span)');
  }
  const members = new Set(ref.members.map((m) => m.id));
  const seen = new Set<unknown>();
  h.partial.forEach((id, i) => {
    if (!members.has(id as string)) err(`hints.partial[${i}]`, `'${String(id)}' is not a member of the reference`);
    else if (seen.has(id)) err(`hints.partial[${i}]`, `'${String(id)}' is listed twice`);
    seen.add(id);
  });
  if (h.partial.length * 2 >= ref.members.length) {
    err('hints.partial', `must list fewer than half of the reference members (it lists ${h.partial.length} of ${ref.members.length})`);
  }
}

const CODE_TO_MATERIAL: Record<string, string> = { r: 'road', w: 'wood', s: 'steel', c: 'cable', m: 'masonry' };

/**
 * M18a1 (AC-M18-08): the shipped builds write a level's `reference` in a compact form, { j: [x, y][], m: [a, b, k][], J?, M?, p? }
 * (see tools/lib/strip-calibration.ts). This gives the full design back; a level already in the full form (or without a
 * reference) is returned as it came.
 */
export function expandReference(raw: unknown): unknown {
  const c = isObj(raw) && isObj(raw.reference) ? raw.reference : null;
  if (!c || !Array.isArray(c.j) || !Array.isArray(c.m)) return raw;
  const names = (list: unknown, prefix: string, n: number): string[] => (typeof list === 'string' ? list.split(' ') : Array.from({ length: n }, (_, i) => prefix + (i + 1)));
  const js = names(c.J, 'J', c.j.length);
  const ms = names(c.M, 'M', c.m.length);
  const end = (e: unknown) => (typeof e === 'number' ? js[e] : e);
  const reference: Json = {
    schemaVersion: 1,
    joints: c.j.map(([x, y]: number[], i) => ({ id: js[i], x, y })),
    members: c.m.map(([a, b, k]: unknown[], i) => ({ id: ms[i], a: end(a), b: end(b), material: CODE_TO_MATERIAL[k as string] ?? k })),
  };
  if (Array.isArray(c.p) && c.p.length) reference.piers = c.p;
  return { ...(raw as Json), reference };
}

/** Upgrade, validate (throwing LevelError with every problem) and fill in defaults. */
export function loadLevel(raw: unknown): LoadedLevel {
  const up = migrateLevel(expandReference(raw));
  // Shipped builds hold only bundled levels, which tests and CI check, so they leave the checker out (M25).
  // If players can ever load level files, check them here again.
  if (typeof __BRIDGE_TEST_HOOK__ === 'undefined' || __BRIDGE_TEST_HOOK__) {
    const errors = validateLevel(up);
    if (errors.length) throw new LevelError(`Invalid level: ${errors.join('; ')}`);
  }
  const spec = structuredClone(up) as LevelSpec;
  spec.name ??= spec.id;
  for (const a of spec.anchors) {
    a.type ??= 'rock';
    a.support ??= 'pin';
  }
  if (spec.riverbed) fillSlotsFromRiverbed(spec);
  return spec as LoadedLevel;
}

/** On a level with a riverbed, each slot's bottomY, water and (unless it has its own) cost (M16, AC-M16-01, 02). */
function fillSlotsFromRiverbed(spec: LevelSpec): void {
  const points = spec.riverbed!.points;
  const lineY = floorOf(spec, MOODS[moodOf(spec).id]).lineY;
  for (const slot of spec.pierSlots ?? []) {
    slot.bottomY = riverbedYAt(points, slot.x);
    slot.water = Math.max(0, Math.round((lineY - slot.bottomY) * 100) / 100);
    if (slot.cost === undefined) {
      slot.cost = pierPrice(slot.water);
      slot.priced = 'depth';
    }
  }
}

/** True when p lies on the boundary of one of the terrain polygons. */
function onTerrain(p: Vec2, polygons: readonly (readonly Vec2[])[], tolerance = 1e-6): boolean {
  for (const poly of polygons) {
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const a = poly[j];
      const b = poly[i];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const len2 = dx * dx + dy * dy;
      const t = len2 ? Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / len2)) : 0;
      if (hypot(p.x - a.x - t * dx, p.y - a.y - t * dy) < tolerance + 1e-9) return true;
    }
  }
  return false;
}
