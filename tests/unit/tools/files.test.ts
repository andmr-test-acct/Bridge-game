import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { findFiles } from '../../../tools/lib/files';

describe('findFiles', () => {
  it('finds matching files recursively, sorted, skipping node_modules', () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'files-'));
    for (const rel of ['b.test.ts', 'a/c.test.ts', 'a/readme.md', 'node_modules/x.test.ts']) {
      fs.mkdirSync(path.dirname(path.join(root, rel)), { recursive: true });
      fs.writeFileSync(path.join(root, rel), '');
    }
    expect(findFiles(root, /\.test\.ts$/).map((f) => path.relative(root, f))).toEqual([path.join('a', 'c.test.ts'), 'b.test.ts']);
  });

  it('returns nothing for a missing directory', () => {
    expect(findFiles(path.join(os.tmpdir(), 'does-not-exist-bridge'), /./)).toEqual([]);
  });
});
