// M20a acceptance: the words that send you to the toolbar name something that's there (AC-M20-25, the logic half). The labels themselves
// are checked in the browser by toolbar-places.spec.ts, which imports the same list.
//
// The first check passes before M20a, because no text mentions the Grid button; it guards the wording from then on. The second needs the
// message, so it fails until M20a is built.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { REPO_ROOT } from '../../support/repo';
import { NAMED_CONTROLS } from './support/toolbar-labels';

const files = (dir: string): string[] =>
  fs.readdirSync(path.join(REPO_ROOT, dir), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? files(`${dir}/${e.name}`) : /\.(ts|json)$/.test(e.name) ? [`${dir}/${e.name}`] : []));
const sources = [...files('src/learning'), ...files('src/levels'), ...files('src/ui')];
/** The text of a source file without its comments. */
const words = (f: string) =>
  fs
    .readFileSync(path.join(REPO_ROOT, f), 'utf8')
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/^\s*\/\/.*$/gm, '');

describe('AC-M20-25: the texts name controls that exist', () => {
  it('AC-M20-25: "Press X", "Tap X" and "the X tool" name a control by its own words, and nothing mentions a Grid button', () => {
    const found: string[] = [];
    for (const f of sources) {
      const text = words(f);
      for (const m of text.matchAll(/\b(?:[Pp]ress|[Tt]ap) (?:<b>)?([A-Z][A-Za-z]*(?: [A-Za-z]+)*)/g)) {
        const named = NAMED_CONTROLS.some((c) => m[1] === c || m[1].startsWith(`${c} `));
        expect(named, `${f}: "${m[0]}" names a control`).toBe(true);
        found.push(m[1]);
      }
      for (const m of text.matchAll(/\bthe ([A-Z][a-z]+) (tool|button)\b/g)) {
        expect(NAMED_CONTROLS, `${f}: "${m[0]}"`).toContain(m[1]);
        found.push(m[1]);
      }
      expect(text, `${f} mentions a Grid button`).not.toMatch(/\b[Gg]rid button\b|\bGrid 0\.\d+ m\b/);
    }
    expect(found.length, 'fixture check: texts that name a control').toBeGreaterThan(10);
  });

  it('AC-M20-25: the message about the grid points at Fit view, by its own words', () => {
    const all = sources.map(words).join('\n');
    expect(all).toMatch(/You can change it with the arrow beside (?:<b>|\*\*)?Fit view/);
  });
});
