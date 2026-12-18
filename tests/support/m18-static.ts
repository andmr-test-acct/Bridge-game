// M18a2 (AC-M18-10, "Main levels unchanged"): today's static result for every stored design of the ten main levels, as a hash
// each, so a guard can show the stone work changed none of them. The designs: each main level's reference, its stored best
// design, its restricted-run designs (calibration.restricted) and its known designs. Node only. The baseline is
// tests/fixtures/m18/static-baseline.json, written from the code before stone existed; it holds hashes, not designs or forces.
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { parseDesign } from '../../src/core/design';
import type { LevelSpec } from '../../src/core/level';
import { loadLevel } from '../../src/core/level-schema';
import { analyseDesign } from '../../src/physics/static/analyse';
import { REPO_ROOT } from './repo';

export const STATIC_BASELINE = path.join(REPO_ROOT, 'tests/fixtures/m18/static-baseline.json');
type Raw = { id: string; reference?: unknown; calibration?: { design?: unknown; restricted?: Record<string, { design?: unknown } | null> } };

/** The main pack's raw level files (src/levels/*.json, the folder's top level), sorted by ID. */
function mainRaws(): Raw[] {
  const dir = path.join(REPO_ROOT, 'src/levels');
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith('.json'))
    .map((f) => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')) as Raw)
    .sort((a, b) => a.id.localeCompare(b.id));
}

const sha = (s: string) => createHash('sha256').update(s).digest('hex').slice(0, 16);

/** { "<level>/<what>": hash of the JSON of analyseDesign(level, design, { loadCase: 'envelope' }) } for every stored design. */
export function staticHashes(): Record<string, string> {
  const out: Record<string, string> = {};
  for (const raw of mainRaws()) {
    const level = loadLevel(raw) as LevelSpec;
    const anchorIds = [...level.anchors, ...(level.pierSlots ?? [])].map((a) => a.id);
    const designs: [string, unknown][] = [];
    if (raw.reference) designs.push(['reference', raw.reference]);
    if (raw.calibration?.design) designs.push(['best', raw.calibration.design]);
    for (const [k, r] of Object.entries(raw.calibration?.restricted ?? {})) if (r?.design) designs.push([`restricted-${k}`, r.design]);
    const kf = path.join(REPO_ROOT, 'tests/fixtures/known-designs', `${raw.id}.json`);
    if (fs.existsSync(kf)) (JSON.parse(fs.readFileSync(kf, 'utf8')) as { designs: { design: unknown }[] }).designs.forEach((d, i) => designs.push([`known-${i + 1}`, d.design]));
    for (const [what, d] of designs) {
      const design = parseDesign(JSON.stringify(d), { anchorIds });
      out[`${raw.id}/${what}`] = sha(JSON.stringify(analyseDesign(level, design, { loadCase: 'envelope' })));
    }
  }
  return out;
}

export const readStaticBaseline = (): Record<string, string> => JSON.parse(fs.readFileSync(STATIC_BASELINE, 'utf8')) as Record<string, string>;
