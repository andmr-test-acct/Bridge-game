// M2 acceptance: build outputs (docs/acceptance/M02-scaffold.md).
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { OUTPUTS, runScript, tail } from '../../support/repo';

/** All src/href attribute values in an HTML document. */
function refs(html: string): string[] {
  return [...html.matchAll(/\b(?:src|href)\s*=\s*["']([^"']*)["']/gi)].map((m) => m[1]);
}

describe('M2 build outputs', () => {
  it('AC-M2-02: npm run build produces dist/index.html with only relative references', () => {
    const r = runScript('build');
    expect(r.code, `npm run build failed:\n${tail(r.output)}`).toBe(0);

    const indexPath = path.join(OUTPUTS.prod, 'index.html');
    expect(fs.existsSync(indexPath), 'dist/index.html should exist').toBe(true);
    const html = fs.readFileSync(indexPath, 'utf8');

    const all = refs(html);
    expect(all.length, 'index.html should reference at least one script').toBeGreaterThan(0);
    for (const ref of all) {
      if (ref.startsWith('data:') || ref.startsWith('#')) continue;
      expect(ref, `reference "${ref}" must be relative`).not.toMatch(/^(\/|https?:|\/\/)/i);
      const onDisk = path.join(OUTPUTS.prod, ref.split(/[?#]/)[0]);
      expect(fs.existsSync(onDisk), `referenced file "${ref}" should exist in dist/`).toBe(true);
    }
  });

  it('AC-M2-03: npm run build:single produces exactly one self-contained bridge-game.html', () => {
    const r = runScript('build:single');
    expect(r.code, `npm run build:single failed:\n${tail(r.output)}`).toBe(0);

    expect(fs.existsSync(OUTPUTS.singleDir), 'dist-single/ should exist').toBe(true);
    expect(fs.readdirSync(OUTPUTS.singleDir)).toEqual(['bridge-game.html']);

    const html = fs.readFileSync(OUTPUTS.singleFile, 'utf8');
    expect(html, 'should contain inlined script').toMatch(/<script\b[^>]*>[\s\S]+?<\/script>/i);
    for (const ref of refs(html)) {
      expect(
        ref.startsWith('data:') || ref.startsWith('#') || ref === '',
        `bridge-game.html must not reference external file "${ref}"`,
      ).toBe(true);
    }
    // No dynamically imported chunks either: they would fail from file://.
    expect(html, 'no dynamic imports of separate chunks').not.toMatch(/import\(\s*["'`]\.{0,2}\//);
  });
});
