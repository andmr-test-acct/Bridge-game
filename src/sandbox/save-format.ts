import { DEFAULT_LEVEL, parseLevelSpec, type LevelSpec } from '../core/level';
import { MATERIAL_IDS } from '../core/materials';
import { isVehicleChoice } from '../core/vehicles';
import { checkImport } from './import-check';
import type { Remix, Rules } from './store';

const fields = [
  'schemaVersion', 'name', 'gridSpacing', 'terrain', 'anchors', 'buildArea', 'mirrorAxisX',
  'budget', 'vehicles', 'stallSeconds', 'timeLimit', 'road', 'goal', 'pierSlots', 'riverbed', 'mood', 'towers', 'shipChannel',
] as const;

type Scenario = Pick<LevelSpec, typeof fields[number]>;

export const scenarioOf = (level: Scenario): Scenario => {
  const scenario: Record<string, unknown> = {};
  for (const key of fields) if (key in level) scenario[key] = level[key];
  return scenario as Scenario;
};

// Joining sorted pairs directly also preserves lexical order for numeric keys.
function canonical(value: unknown): string {
  if (Array.isArray(value)) return '[' + value.map(canonical).join(',') + ']';
  if (!value || typeof value !== 'object') return JSON.stringify(value);
  const obj = value as Record<string, unknown>;
  return '{' + Object.keys(obj).sort().map(k => JSON.stringify(k) + ':' + canonical(obj[k])).join(',') + '}';
}

function hash(scenario: Scenario): string {
  const json = canonical(scenario);
  let h = 0x811c9dc5;
  for (const byte of new TextEncoder().encode(json)) h = Math.imul(h ^ byte, 0x01000193);
  return (h >>> 0).toString(16).padStart(8, '0');
}

export const rulesFor = (level: LevelSpec): Rules => ({
  spending: 'unlimited', vehicles: 'choice',
  materials: MATERIAL_IDS.filter(m => level.materials.includes(m) || DEFAULT_LEVEL.materials.includes(m)),
});

export function newSave({ level, name, packId, start, design, vehicle }: Remix, id: string, time: string) {
  // Detach nested data and omit optional fields exactly as storage will.
  const scenario: Scenario = JSON.parse(JSON.stringify(scenarioOf(level)));
  return {
    version: 1, id, name: name.trim(), source: { packId, levelId: level.id, levelHash: hash(scenario) },
    start, scenario, rules: { ...rulesFor(level), ...(vehicle === undefined ? {} : { vehicle }) }, design, createdAt: time, updatedAt: time,
  };
}

export type Save = ReturnType<typeof newSave>;
export const savePrefix = 'bridge-game.sandbox.save.';
export const unreadable = "This save can't be read.";

export function timestamp(value: unknown): boolean {
  return typeof value === 'string' && Number.isFinite(Date.parse(value)) && new Date(value).toISOString() === value;
}

export function newer(value: unknown): boolean {
  const version = (value as { version?: unknown } | null)?.version;
  return typeof version === 'number' && version > 1;
}

export type RecordResult =
  | { ok: true; save: Save; level: LevelSpec }
  | { ok: false; status: 'unreadable' | 'newer'; reason: string };

export function readSave(id: string, raw: string): RecordResult {
  const bad = (reason = unreadable) => ({ ok: false as const, status: 'unreadable' as const, reason });
  try {
    const s: Save = JSON.parse(raw);
    if (newer(s)) return { ok: false, status: 'newer', reason: 'This save was made by a newer version.' };
    if (s?.version !== 1 || s.id !== id || !/^s[1-9]\d*$/.test(id)) return bad();
    if (typeof s.name !== 'string' || s.name !== s.name.trim() || !s.name || s.name.length > 40) {
      return bad('Choose a name of 1 to 40 characters.');
    }
    const { packId, levelId, levelHash } = s.source;
    if (typeof packId !== 'string' || typeof levelId !== 'string' ||
        typeof levelHash !== 'string' || !/^[0-9a-f]{8}$/.test(levelHash)) return bad();
    if (!timestamp(s.createdAt) || !timestamp(s.updatedAt) || !['empty', 'road', 'best', 'last', 'copy'].includes(s.start)) return bad();
    const { spending, vehicles, vehicle } = s.rules;
    // Free build and the starter offer every material, older saves of theirs included (S14); the next edit writes it.
    const materials = packId === 'sandbox' ? [...MATERIAL_IDS] : s.rules.materials;
    if (spending !== 'unlimited' || vehicles !== 'choice') return bad();
    if (vehicle !== undefined && !isVehicleChoice(vehicle)) return bad('Unknown vehicle choice.');
    const scenario = scenarioOf(s.scenario);
    const level = parseLevelSpec({ ...scenario, id: 'sandbox:' + id, materials });
    // The first site's older saves list under its new name (S14); the record keeps what it has.
    if (levelId === 'sandbox') level.name = 'Ravine';
    if (level.pierSlots !== undefined && (!Array.isArray(level.pierSlots) || !level.pierSlots.every(
      p => typeof p?.id === 'string' && Number.isFinite(p.x) && Number.isFinite(p.y),
    ))) return bad();
    const rules: Rules = { spending, vehicles, materials };
    if (vehicle !== undefined) rules.vehicle = vehicle;
    const result = checkImport(s.design, level, rules, savePrefix + id, raw);
    if (!result.ok) return bad(result.reason);
    const save = { ...s, source: { packId, levelId, levelHash }, scenario, rules };
    return { ok: true, save, level };
  } catch {
    return bad();
  }
}
