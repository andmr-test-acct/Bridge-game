// Known designs (M15, AC-M15-01 and 02): designs people have found, kept in tests/fixtures/known-designs/<level-id>.json
// as { designs: [{ name, by, found, cost, design }] }. The optimiser starts from them too. Node only.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseDesign, type Design } from '../../src/core/design';
import type { LevelSpec } from '../../src/core/level';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export const KNOWN_DESIGNS_DIR = path.join(REPO, 'tests/fixtures/known-designs');

export interface KnownDesign {
  name: string;
  by: string;
  found: string;
  cost: number;
  /** A design file's JSON (schema 1). */
  design: unknown;
}

/** A level's known designs, as stored; none when it has no file. */
export function loadKnownDesigns(levelId: string): KnownDesign[] {
  const file = path.join(KNOWN_DESIGNS_DIR, `${levelId}.json`);
  if (!fs.existsSync(file)) return [];
  return (JSON.parse(fs.readFileSync(file, 'utf8')) as { designs: KnownDesign[] }).designs;
}

/** Designs parsed against a level's anchors and pier slots; one that doesn't fit this version of the level is skipped. */
export function parseKnown(level: LevelSpec, designs: unknown[]): Design[] {
  const anchorIds = [...level.anchors, ...(level.pierSlots ?? [])].map((a) => a.id);
  const out: Design[] = [];
  for (const d of designs) {
    try {
      out.push(parseDesign(JSON.stringify(d), { anchorIds }));
    } catch {
      // A design for another version of the level (an anchor it uses isn't here).
    }
  }
  return out;
}

/** A level's known designs, parsed against it. */
export const knownDesignsFor = (level: LevelSpec): Design[] => parseKnown(level, loadKnownDesigns(level.id).map((k) => k.design));

/**
 * The known designs a stored result's re-run starts from: only a result stored with `fromKnown: true`, so results stored
 * before M15 re-run exactly as before (AC-M15-02). Raw design JSON; parse it against the level.
 */
export function knownStartsFor(levelId: string, stored: { fromKnown?: boolean }): unknown[] {
  return stored.fromKnown === true ? loadKnownDesigns(levelId).map((k) => k.design) : [];
}
