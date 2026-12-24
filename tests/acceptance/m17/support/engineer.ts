// M17a's shared helpers: the list of engineer's costs, the bridge kept for each, and River crossing bridges at set prices. Reads files
// only, so Vitest and Playwright can both use it. No app logic is copied.
//
// A level added later needs one line in tests/fixtures/m17/engineer-costs.json. Its kept bridge is the design stored with its
// calibration, unless tests/fixtures/m17/bridges/<level-id>.json exists.
import fs from 'node:fs';
import path from 'node:path';
import { REPO_ROOT } from '../../../support/repo';

export type Raw = Record<string, unknown>;
export interface DesignJson {
  schemaVersion: number;
  joints: { id: string; x: number; y: number }[];
  members: { id: string; a: string; b: string; material: string }[];
  piers?: string[];
  origin?: string;
}

const FIXTURES = path.join(REPO_ROOT, 'tests/fixtures/m17');
const read = (file: string) => JSON.parse(fs.readFileSync(file, 'utf8')) as unknown;

/** Every shipped level's engineer's cost, as agreed (AC-M17-34): a figure changes here only if the user agrees. */
export const ENGINEER_COSTS = read(path.join(FIXTURES, 'engineer-costs.json')) as Record<string, number>;
export const COST_IDS = Object.keys(ENGINEER_COSTS);

/** A shipped level's file text, by ID. */
export function levelText(id: string): string {
  for (const dir of ['src/levels', 'src/levels/world'].map((d) => path.join(REPO_ROOT, d)))
    for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.json'))) {
      const text = fs.readFileSync(path.join(dir, f), 'utf8');
      if ((JSON.parse(text) as Raw).id === id) return text;
    }
  throw new Error(`no shipped level with id "${id}"`);
}
export const levelRaw = (id: string) => JSON.parse(levelText(id)) as Raw & { name: string; stars: { two: number; three: number } };

/** The bridge kept for a level's figure. */
export function kept(id: string): DesignJson {
  const own = path.join(FIXTURES, 'bridges', `${id}.json`);
  return (fs.existsSync(own) ? read(own) : (levelRaw(id).calibration as { design: unknown }).design) as DesignJson;
}

/** A bridge with wooden posts hung under its road joints: it carries the same load and costs more. */
export function withPosts(design: DesignJson, posts: readonly (readonly [joint: string, dx: number, dy: number])[]): DesignJson {
  const d = structuredClone(design);
  posts.forEach(([joint, dx, dy], i) => {
    const { x, y } = d.joints.find((j) => j.id === joint)!;
    d.joints.push({ id: `J9${i}`, x: x + dx, y: y + dy });
    d.members.push({ id: `M9${i}`, a: joint, b: `J9${i}`, material: 'wood' });
  });
  return d;
}

/** The first `n` wooden pieces in steel, or the first `n` of the ones named. */
export function inSteel(design: DesignJson, n: number, of?: readonly string[]): DesignJson {
  const d = structuredClone(design);
  for (const m of d.members.filter((x) => x.material === 'wood' && (!of || of.includes(x.id))).slice(0, n)) m.material = 'steel';
  return d;
}
/** Only the road: it falls. */
export const roadOnly = (design: DesignJson): DesignJson => ({ ...structuredClone(design), members: design.members.filter((m) => m.material === 'road') });
/** The same bridge, as if it had come from the shown solution: a pass with it is a pass with help. */
export const helped = (design: DesignJson): DesignJson => ({ ...structuredClone(design), origin: 'solution' });

/** River crossing (engineer's cost $6,212, three stars at $6,520, two at $7,660, budget $8,800), at the prices in AC-M17-36's table. */
export const RIVER = 'river-crossing';
export const RIVER_BRIDGES = {
  6212: kept(RIVER),
  6392: withPosts(kept(RIVER), [['J2', 0, -2], ['J2', 1.25, -1]]),
  6500: withPosts(kept(RIVER), [['J2', 0, -2], ['J3', 0, -2], ['J2', 1.25, -1.25]]),
  /** Two stars. */
  6612: inSteel(kept(RIVER), 2, ['M25', 'M30']),
} as const;
/** A saved level record as the game wrote it before M17a. */
export const savedRecord = (stars: 0 | 1 | 2 | 3, bestCost: number | null, design: unknown = null, hints = 0): Raw => ({
  stars,
  ownStars: stars,
  assistedStars: 0,
  hints,
  best: bestCost === null ? null : { stars: stars || 1, cost: bestCost, design },
  last: null,
});
