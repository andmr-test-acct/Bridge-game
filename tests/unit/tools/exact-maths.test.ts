// Guard (a) of docs/ideas/same-physics-spec.md: the code that decides a result uses only maths that every browser
// rounds the same way (+ − × ÷, Math.sqrt, abs, min, max, round, floor ...). Math.sin, cos, atan2, hypot, exp, pow
// and ** may differ in the last digit between engines; use src/core/trig.ts instead.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = path.resolve(__dirname, '../../..');
const DIRS = ['src/core', 'src/physics', 'src/scoring', 'src/learning', 'src/validation'];
/** file → why it may use an inexact function (and which). */
const ALLOWED: Record<string, RegExp> = {
  // The annealing step runs only in Node (the optimiser), never in the game.
  'src/validation/optimiser.ts': /^Math\.exp$/,
};
const INEXACT = /\bMath\.(sin|cos|tan|asin|acos|atan|atan2|sinh|cosh|tanh|asinh|acosh|atanh|hypot|exp|expm1|log|log1p|log2|log10|pow|cbrt)\b|\*\*(?!\/)/g;

function files(dir: string): string[] {
  return fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true }).flatMap((e) => {
    const rel = `${dir}/${e.name}`;
    return e.isDirectory() ? files(rel) : rel.endsWith('.ts') ? [rel] : [];
  });
}

/** The code with comments blanked, keeping line numbers (the code base has no // or /* inside strings it checks). */
function code(text: string): string {
  return text.replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, ' ')).replace(/\/\/.*$/gm, '');
}

describe('exact maths in the code that decides results', () => {
  it('uses no Math function or ** whose last digit can differ between browsers', () => {
    const found: string[] = [];
    for (const dir of DIRS) {
      for (const file of files(dir)) {
        code(fs.readFileSync(path.join(ROOT, file), 'utf8'))
          .split('\n')
          .forEach((line, i) => {
            for (const m of line.matchAll(INEXACT)) if (!ALLOWED[file]?.test(m[0])) found.push(`${file}:${i + 1} ${m[0]}`);
          });
      }
    }
    expect(found, 'use sin, cos, atan2 and hypot from src/core/trig.ts, and x * x for squares').toEqual([]);
  });

  it('catches the patterns it is meant to', () => {
    const hits = (s: string) => [...code(s).matchAll(INEXACT)].map((m) => m[0]);
    expect(hits('const a = Math.hypot(x, y) + x ** 2; // Math.sin in a comment')).toEqual(['Math.hypot', '**']);
    expect(hits('/** Math.atan2 in a doc comment */ const b = Math.atan2(y, x);')).toEqual(['Math.atan2']);
    expect(hits('const c = Math.sqrt(x * x) + Math.abs(y);')).toEqual([]);
  });
});
