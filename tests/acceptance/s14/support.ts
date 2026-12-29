// S14 logic helpers. CONTRACT for the build (docs/acceptance/S14-more-sites.md, "Conventions"):
//   src/sandbox/sites.ts (DOM-free): SITES: readonly { line: string; level: LevelSpec }[] in the table's order (level.name is the
//     site's name), and siteOf(id?: string), which gives the entry for a level ID, and SITES[0] for a missing or unknown one.
//   Game.openSandbox(site?: string) takes a level ID. Place: { kind: 'sandbox'; site?: string }.
// The module and the new argument don't exist yet, so they are reached through typed lookups: the type check passes now.
import { expect } from 'vitest';
import { parseDesign, type Design } from '../../../src/core/design';
import type { LevelSpec } from '../../../src/core/level';
import { ALL_LEVELS } from '../../../src/levels/packs';
import { STARTER } from '../../../src/sandbox/starter';
import type { M22Game } from '../m22/support/game';
import { highBridge } from './high-bridge';
import type { SiteRow } from './table';

export interface Site { line: string; level: LevelSpec }
export interface SitesModule { SITES: readonly Site[]; siteOf(id?: string): Site }

const MODULE = '../../../src/sandbox/sites';
export const sitesModule = async (): Promise<SitesModule> => (await import(/* @vite-ignore */ MODULE)) as SitesModule;

export const sourceOf = (row: SiteRow): LevelSpec => {
  const level = ALL_LEVELS.find((l) => l.id === row.source);
  expect(level, `fixture check: the source level ${row.source}`).toBeDefined();
  return level!;
};

/** A bridge that carries a car on the site: the starter, or the source level's own bridge, read from its file when the test runs. */
export function holding(row: SiteRow): Design {
  if (row.id === 'sandbox:high') return parseDesign(JSON.stringify(highBridge()), { anchorIds: ['A1', 'A2', 'A3', 'A4'] });
  if (!row.source) return structuredClone(STARTER.design);
  const source = sourceOf(row);
  const anchorIds = [...source.anchors, ...(source.pierSlots ?? [])].map((a) => a.id);
  return parseDesign(JSON.stringify(source.reference), { anchorIds });
}

/** openSandbox(site), and check that the site really opened. */
export function openSite(game: M22Game, id: string): void {
  (game.openSandbox as (site?: string) => void).call(game, id);
  expect(game.screen).toBe('build');
  expect(game.level.id, `the site ${id} didn't open (does openSandbox take a level ID?)`).toBe(id);
}
