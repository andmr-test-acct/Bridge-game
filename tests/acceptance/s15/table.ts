import type { Design } from '../../../src/core/design';
import fs from 'node:fs';
import path from 'node:path';
import { REPO_ROOT } from '../../support/repo';
import { SITE_ROWS } from '../s14/table';

const fixture = (name: string) => JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'tests/fixtures/sandbox', name + '.json'), 'utf8'));
const designs: Record<string, Design> = fixture('ready-bridges');
const starter: { design: Design } = fixture('starter-bridge');

export const bridges = [
  { id: 'starter', name: 'Starter bridge', cost: 5396, spot: 0, design: starter.design },
  { id: 'humps', name: 'The mantis', cost: 11363, spot: 9, design: designs.humps },
  { id: 'low', name: 'Low rider', cost: 2911, spot: 4.5, design: designs.low },
  { id: 'legs', name: 'The cricket', cost: 10866, spot: 14, design: designs.legs },
  { id: 'towers', name: 'Two towers', cost: 12396, spot: 14, design: designs.towers },
].map((b, i) => ({ ...b, site: SITE_ROWS[i] }));
export const additions = bridges.slice(1);
export type Bridge = typeof bridges[number];
