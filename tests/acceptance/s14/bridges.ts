// A bridge that carries a car on each site, as JSON for the hook's loadDesign: the starter, or the source level's own bridge,
// read from its level file when the test runs (none is written out here).
import fs from 'node:fs';
import path from 'node:path';
import { STARTER } from '../../../src/sandbox/starter';
import { REPO_ROOT } from '../../support/repo';
import { highBridge } from './high-bridge';
import type { SiteRow } from './table';

const FILES: Record<string, string> = {
  'river-crossing': 'src/levels/l03.json',
  'soft-ground': 'src/levels/l02.json',
  'steel-arch': 'src/levels/world/steel-arch.json',
  'stone-viaduct': 'src/levels/world/stone-viaduct.json',
};

export function holdingJson(row: SiteRow): string {
  if (row.id === 'sandbox:high') return JSON.stringify(highBridge());
  if (!row.source) return JSON.stringify(STARTER.design);
  return JSON.stringify(JSON.parse(fs.readFileSync(path.join(REPO_ROOT, FILES[row.source]), 'utf8')).reference);
}
