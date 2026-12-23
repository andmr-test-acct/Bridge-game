// The shipped world pack's level IDs, in play order, for browser specs and Node helpers. Playwright can't load the JSON modules that
// src/levels/world/index.ts imports, so this reads the file's imports and its WORLD_LEVEL_JSON list as text. Unit and logic tests
// import WORLD_LEVEL_JSON itself; m18c-saves.test.ts checks that the two agree.
import fs from 'node:fs';
import path from 'node:path';
import { REPO_ROOT } from './repo';

const DIR = path.join(REPO_ROOT, 'src/levels/world');

export function worldFiles(): { id: string; name: string; json: Record<string, unknown> }[] {
  const text = fs.readFileSync(path.join(DIR, 'index.ts'), 'utf8');
  const files = new Map([...text.matchAll(/import\s+(\w+)\s+from\s+'\.\/([\w-]+\.json)'/g)].map((m) => [m[1], m[2]]));
  const list = /WORLD_LEVEL_JSON[^=]*=\s*\[([^\]]*)\]/.exec(text)?.[1];
  if (!list) throw new Error('src/levels/world/index.ts: no WORLD_LEVEL_JSON list found');
  return list
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
    .map((name) => {
      const file = files.get(name);
      if (!file) throw new Error(`src/levels/world/index.ts: "${name}" isn't an imported level file`);
      const json = JSON.parse(fs.readFileSync(path.join(DIR, file), 'utf8')) as Record<string, unknown>;
      return { id: String(json.id), name: String(json.name), json };
    });
}
export const worldLevelIds = (): string[] => worldFiles().map((l) => l.id);
