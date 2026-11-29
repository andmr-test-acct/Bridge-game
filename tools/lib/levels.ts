// Finding the levels the validation tools work on: the bundled ones (in play order), or every *.json file in a folder,
// in file-name order (M10). Node only. Nothing here reads a level's JSON as anything but data.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { BUNDLED_LEVEL_JSON } from '../../src/levels';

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

/** The bundled levels' files, found by id in src/levels, so that --write can change them. */
function bundledFiles(): Map<string, string> {
  const dir = path.join(REPO, 'src/levels');
  const out = new Map<string, string>();
  for (const name of fs.readdirSync(dir).filter((f) => f.endsWith('.json')).sort()) {
    const file = path.join(dir, name);
    const id = idOf(JSON.parse(fs.readFileSync(file, 'utf8')));
    if (id) out.set(id, file);
  }
  return out;
}

/** The levels to work on. `dir` undefined: the bundled ones. Throws UsageError when there are none to work on. */
export function loadEntries(opts: { dir?: string; level?: string }): LevelEntry[] {
  let entries: LevelEntry[];
  if (opts.dir === undefined) {
    const files = bundledFiles();
    entries = BUNDLED_LEVEL_JSON.map((raw, i) => {
      const id = idOf(raw);
      const file = (id && files.get(id)) || null;
      return { index: i + 1, file, raw, problem: null, text: file ? fs.readFileSync(file, 'utf8') : null };
    });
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
