import { memberLength, positionsOf, type Design } from '../core/design';
import { insideTower, TOWER_REFUSAL, type LevelSpec } from '../core/level';
import { isMaterialId, MATERIALS } from '../core/materials';
import type { Result, Rules } from './store';

const EPS = 1e-9;
const refuse = (reason: string) => ({ ok: false as const, reason });

// parseDesign resolves ends during parsing and normalises piers. Here all
// format faults take precedence over missing ends and the input stays intact.
export function checkImport(
  input: unknown, scenario: Omit<LevelSpec, 'id' | 'materials'>, rules: Rules,
  key: string, json: string,
): Result<{ design: Design }> {
  if (!input || typeof input !== 'object') return refuse('The design must be an object.');
  const design = input as Design;
  if (design.schemaVersion !== 1) return refuse('Unsupported design version.');
  if (!Array.isArray(design.joints)) return refuse('The joints list is missing or invalid.');
  if (!Array.isArray(design.members)) return refuse('The members list is missing or invalid.');

  const slots = scenario.pierSlots ?? [];
  const ids = new Set([...scenario.anchors, ...slots].map(a => a.id));
  for (const j of design.joints) {
    if (typeof j?.id !== 'string') return refuse('A joint needs a text ID.');
    if (ids.has(j.id)) return refuse(`Duplicate joint ID ${j.id}.`);
    ids.add(j.id);
    if (!Number.isFinite(j.x) || !Number.isFinite(j.y)) return refuse(`Joint ${j.id} needs finite coordinates.`);
    if (insideTower(scenario, j)) return refuse(TOWER_REFUSAL);
  }
  const members = new Set<string>();
  for (const m of design.members) {
    if (typeof m?.id !== 'string') return refuse('A member needs a text ID.');
    if (members.has(m.id)) return refuse(`Duplicate member ID ${m.id}.`);
    members.add(m.id);
    if (m.a === m.b) return refuse(`Member ${m.id} joins a point to itself.`);
    if (!isMaterialId(m.material)) return refuse(`Member ${m.id} uses an unknown material.`);
  }
  if (design.piers !== undefined && (!Array.isArray(design.piers) || !design.piers.every(p => typeof p === 'string'))) {
    return refuse('The pier list must contain slot IDs.');
  }
  if (design.origin !== undefined && design.origin !== 'solution') return refuse('Unknown design origin.');

  const bought = new Set(design.piers);
  const anchors = [...scenario.anchors, ...slots.filter(s => bought.has(s.id))];
  const positions = positionsOf(design, anchors);
  for (const m of design.members) {
    for (const end of [m.a, m.b]) {
      if (!positions.has(end)) return refuse(`Member ${m.id} ends at an unknown joint or unbought pier.`);
    }
  }
  for (const id of bought) {
    if (!slots.some(s => s.id === id)) return refuse(`There is no pier slot ${id} here.`);
  }
  for (const m of design.members) {
    if (!rules.materials.includes(m.material)) {
      return refuse(`Member ${m.id} uses ${MATERIALS[m.material].name}, which isn't available here.`);
    }
  }
  const { minX, minY, maxX, maxY } = scenario.buildArea;
  for (const { id, x, y } of design.joints) {
    if (x >= minX - EPS && x <= maxX + EPS && y >= minY - EPS && y <= maxY + EPS) continue;
    if (!anchors.some(a => Math.abs(a.x - x) < EPS && Math.abs(a.y - y) < EPS)) {
      return refuse(`Joint ${id} lies outside the build area.`);
    }
  }
  for (const m of design.members) {
    if (memberLength(m, positions) > MATERIALS[m.material].maxLength + EPS) return refuse(`Member ${m.id} is too long.`);
  }
  if (key.length + json.length > 25_000) return refuse('This save exceeds the 25,000 character limit.');
  return { ok: true, design };
}
