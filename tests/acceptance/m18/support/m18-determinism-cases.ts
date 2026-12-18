// M18a2: the world pack's determinism cases (every world level's reference, and its wrong attempt when it has a fixture), as design
// JSON, built in Node and handed to the browser half (tests/m18-updates/determinism/determinism-world.spec.ts). Names are
// "<level>/reference" and "wrong/<level>", as in tests/fixtures/determinism/hashes-world.json.
import fs from 'node:fs';
import path from 'node:path';
import { parseDesign } from '../../../../src/core/design';
import { PACKS } from '../../../../src/levels/packs';
import { REPO_ROOT } from '../../../support/repo';

export interface WorldCaseJson {
  name: string;
  levelId: string;
  design: unknown;
}

export function worldCaseJson(): WorldCaseJson[] {
  const out: WorldCaseJson[] = [];
  const world = PACKS.find((p) => p.id === 'world')!;
  for (const level of world.levels) {
    const anchorIds = [...level.anchors, ...(level.pierSlots ?? [])].map((a) => a.id);
    if (level.reference) out.push({ name: `${level.id}/reference`, levelId: level.id, design: parseDesign(JSON.stringify(level.reference), { anchorIds }) });
    const file = path.join(REPO_ROOT, 'tests/fixtures/levels-wrong', `${level.id}.json`);
    if (fs.existsSync(file)) {
      const fx = JSON.parse(fs.readFileSync(file, 'utf8')) as { design?: unknown };
      if (fx.design) out.push({ name: `wrong/${level.id}`, levelId: level.id, design: parseDesign(JSON.stringify(fx.design), { anchorIds }) });
    }
  }
  return out;
}
