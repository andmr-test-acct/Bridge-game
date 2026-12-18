// Drops a level's top-level `calibration` block (the optimiser's stored result) from its JSON text. The game never reads it,
// so the production and single-file builds strip it (vite.config.ts); tools and tests read the source files, which keep it.

/** The level's JSON without its `calibration` key; every other key keeps its value and order. Anything that isn't a JSON object is returned as it came. */
export function stripCalibration(json: string): string {
  let level: unknown;
  try {
    level = JSON.parse(json);
  } catch {
    return json;
  }
  if (typeof level !== 'object' || level === null || Array.isArray(level) || !('calibration' in level)) return json;
  const { calibration: _calibration, ...rest } = level as Record<string, unknown>;
  return JSON.stringify(rest);
}

const MATERIAL_CODE: Record<string, string> = { road: 'r', wood: 'w', steel: 's', cable: 'c', masonry: 'm' };

/**
 * The shipped builds' form of a level file (M18a1, AC-M18-08): `calibration` dropped and `reference` written compactly as
 * { j: [x, y][], m: [a, b, k][], J?, M?, p? }. `a` and `b` are a joint's index in `j`, or an anchor or pier-slot ID; `k` is a
 * material code (r, w, s, c, m); `J` and `M` list the joint and member IDs (space-separated) only when they aren't J1, J2, … and
 * M1, M2, … in order; `p` is the design's piers. A reference that isn't a plain design is left as it is, so that `loadLevel`
 * reports it as it always did. `expandReference` (src/core/level-schema.ts) is the other direction.
 */
export function compactLevelJson(json: string): string {
  const stripped = stripCalibration(json);
  let level: unknown;
  try {
    level = JSON.parse(stripped);
  } catch {
    return stripped;
  }
  if (typeof level !== 'object' || level === null || Array.isArray(level)) return stripped;
  const ref = (level as Record<string, unknown>).reference as { schemaVersion?: unknown; joints?: unknown; members?: unknown; piers?: unknown } | undefined;
  const compact = ref && typeof ref === 'object' ? compactDesign(ref) : null;
  if (!compact) return stripped;
  return JSON.stringify({ ...(level as Record<string, unknown>), reference: compact });
}

type Plain = { id?: unknown; x?: unknown; y?: unknown; a?: unknown; b?: unknown; material?: unknown };

function compactDesign(d: { schemaVersion?: unknown; joints?: unknown; members?: unknown; piers?: unknown }): Record<string, unknown> | null {
  // Anything the compact form can't carry stays in the full form.
  if (Object.keys(d).some((k) => !['schemaVersion', 'joints', 'members', 'piers'].includes(k))) return null;
  if (d.schemaVersion !== 1 || !Array.isArray(d.joints) || !Array.isArray(d.members)) return null;
  if (d.piers !== undefined && !(Array.isArray(d.piers) && d.piers.every((p) => typeof p === 'string'))) return null;
  const joints = d.joints as Plain[];
  const members = d.members as Plain[];
  if (!joints.every((j) => j && typeof j.id === 'string' && !j.id.includes(' ') && typeof j.x === 'number' && typeof j.y === 'number')) return null;
  if (!members.every((m) => m && typeof m.id === 'string' && !m.id.includes(' ') && typeof m.a === 'string' && typeof m.b === 'string' && typeof m.material === 'string' && m.material in MATERIAL_CODE)) return null;
  if (joints.some((j) => Object.keys(j).length !== 3) || members.some((m) => Object.keys(m).length !== 4)) return null;
  const at = new Map(joints.map((j, i) => [j.id as string, i]));
  if (at.size !== joints.length) return null;
  const end = (e: unknown): number | string => at.get(e as string) ?? (e as string);
  const out: Record<string, unknown> = {
    j: joints.map((j) => [j.x, j.y]),
    m: members.map((m) => [end(m.a), end(m.b), MATERIAL_CODE[m.material as string]]),
  };
  const jointIds = joints.map((j) => j.id as string);
  const memberIds = members.map((m) => m.id as string);
  if (jointIds.some((id, i) => id !== `J${i + 1}`)) out.J = jointIds.join(' ');
  if (memberIds.some((id, i) => id !== `M${i + 1}`)) out.M = memberIds.join(' ');
  if (Array.isArray(d.piers) && d.piers.length) out.p = d.piers;
  return out;
}
