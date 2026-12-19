// Finding the levels the validation tools work on: the bundled ones (in play order; the main pack by default, or one pack,
// or every pack: M18a1), or every *.json file in a folder, in file-name order (M10). Node only. Nothing here reads a level's
// JSON as anything but data.
import './pack-override'; // must come before src/levels/packs (test-only pack override)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PACKS, type PackDef } from '../../src/levels/packs';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

/** A usage error: the tools exit with 2 and print the message. */
export class UsageError extends Error {}

export interface LevelEntry {
  /** Its place in the run, from 1. */
  index: number;
  /** The file it came from; null only when it can't be located. */
  file: string | null;
  /** The parsed JSON, or null when the file isn't valid JSON (then `problem` says why). */
  raw: unknown;
  problem: string | null;
  /** The file's text, as read. */
  text: string | null;
}

const idOf = (raw: unknown): string | null => (raw && typeof raw === 'object' && typeof (raw as { id?: unknown }).id === 'string' ? (raw as { id: string }).id : null);
export { idOf };

/** The `*.json` files of a folder and its sub-folders (a pack's own folder), in path order. */
function jsonFilesUnder(dir: string): string[] {
  const out: string[] = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1))) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...jsonFilesUnder(full));
    else if (e.name.endsWith('.json')) out.push(full);
  }
  return out;
}

/** The bundled levels' files, found by id in src/levels and its sub-folders, so that --write can change them. */
function bundledFiles(): Map<string, string> {
  const out = new Map<string, string>();
  for (const file of jsonFilesUnder(path.join(REPO, 'src/levels'))) {
    const id = idOf(JSON.parse(fs.readFileSync(file, 'utf8')));
    if (id) out.set(id, file);
  }
  return out;
}

/**
 * The problems `validate-levels` reports for the packs' level IDs and `pack` fields (AC-M18-01): an ID listed in more than one
 * pack, and a level whose `pack` isn't the pack it's listed in. Runs on every validate-levels run (M18a1, Conventions item 9).
 */
export function packProblems(packs: readonly PackDef[] = PACKS): string[] {
  const problems: string[] = [];
  const listedIn = new Map<string, string[]>();
  for (const pack of packs) {
    for (const raw of pack.raw) {
      const id = idOf(raw);
      if (id === null) continue;
      listedIn.set(id, [...(listedIn.get(id) ?? []), pack.id]);
      const value = (raw as { pack?: unknown }).pack ?? 'main';
      if (value !== pack.id) problems.push(`${id}: pack: "${String(value)}" doesn't match the pack it's listed in ("${pack.id}")`);
    }
  }
  for (const [id, where] of listedIn) if (where.length > 1) problems.push(`${id}: id: "${id}" is used in more than one pack (${where.join(', ')})`);
  return problems;
}

/**
 * The levels to work on. `dir` undefined: the bundled ones: the main pack by default, `pack` for one pack, `allPacks` for every
 * pack, and `level` (alone) for that level wherever it is listed; each is numbered from 1 within its own pack. `dir`: every *.json
 * file in the folder, as one list. Throws UsageError for an unknown pack and when there are none to work on.
 */
export function loadEntries(opts: { dir?: string; level?: string; pack?: string; allPacks?: boolean }): LevelEntry[] {
  let entries: LevelEntry[];
  if (opts.dir === undefined) {
    if (opts.pack !== undefined && !PACKS.some((p) => p.id === opts.pack)) throw new UsageError(`no pack with the id "${opts.pack}"`);
    const chosen = opts.allPacks || (opts.level !== undefined && opts.pack === undefined) ? PACKS : PACKS.filter((p) => p.id === (opts.pack ?? 'main'));
    const files = bundledFiles();
    entries = chosen.flatMap((pack) =>
      pack.raw.map((raw, i) => {
        const id = idOf(raw);
        const file = (id && files.get(id)) || null;
        return { index: i + 1, file, raw, problem: null, text: file ? fs.readFileSync(file, 'utf8') : null };
      }),
    );
  } else {
    let names: string[];
    try {
      names = fs.readdirSync(opts.dir).filter((f) => f.endsWith('.json')).sort();
    } catch (e) {
      throw new UsageError(`can't read the folder ${opts.dir}: ${(e as Error).message}`);
    }
    entries = names.map((name, i) => {
      const file = path.join(opts.dir!, name);
      let text: string | null = null;
      try {
        text = fs.readFileSync(file, 'utf8');
        return { index: i + 1, file, raw: JSON.parse(text) as unknown, problem: null, text };
      } catch (e) {
        return { index: i + 1, file, raw: null, problem: `not valid JSON (${(e as Error).message})`, text };
      }
    });
  }
  if (opts.level !== undefined) entries = entries.filter((e) => idOf(e.raw) === opts.level);
  if (!entries.length) throw new UsageError(opts.level !== undefined ? `no level with the id "${opts.level}"${opts.dir !== undefined ? ` in ${opts.dir}` : ''}` : `no levels found${opts.dir !== undefined ? ` in ${opts.dir}` : ''}`);
  return entries;
}
