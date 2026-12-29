// M25 (AC-M25-10): tests and tools still check every level, whatever the shipped builds leave out.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { LevelError, loadLevel } from '../../../src/core/level-schema';
import { compactLevelJson } from '../../../tools/lib/strip-calibration';

const dir = path.resolve(__dirname, '../../../src/levels');
const files = (fs.readdirSync(dir, { recursive: true }) as string[]).filter((f) => f.endsWith('.json'));

describe('AC-M25-10: levels are still checked', () => {
  it('every level passes as the shipped builds carry it', () => {
    expect(files.length).toBeGreaterThanOrEqual(10);
    for (const f of files) expect(() => loadLevel(JSON.parse(compactLevelJson(fs.readFileSync(path.join(dir, f), 'utf8')))), f).not.toThrow();
  });

  it('a broken level still fails', () => {
    const raw = JSON.parse(fs.readFileSync(path.join(dir, files[0]), 'utf8'));
    raw.gridSpacing = -1;
    expect(() => loadLevel(raw)).toThrow(LevelError);
  });
});
