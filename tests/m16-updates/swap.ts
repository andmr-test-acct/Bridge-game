// Swaps the replacement copies in this folder into their live paths for the M16a build:
//   npx tsx tests/m16-updates/swap.ts            (every copy)
//   npx tsx tests/m16-updates/swap.ts acceptance/m11/calibration.test.ts   (named copies, paths as below tests/m16-updates/)
// Each copy sits one folder deeper than its target (tests/m16-updates/<path> replaces tests/<path>), so every relative import is
// re-pointed at the same file from the target's folder. Nothing else in a copy changes. Run it from the repository root, then delete
// the copies you've swapped in (or the whole folder, once all are).
import fs from 'node:fs';
import path from 'node:path';

const UPDATES = path.resolve('tests/m16-updates');
const TESTS = path.resolve('tests');

function walk(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]));
}

const wanted = process.argv.slice(2);
const files = walk(UPDATES).filter((f) => /\.test\.ts$/.test(f) && (!wanted.length || wanted.includes(path.relative(UPDATES, f))));
for (const file of files) {
  const rel = path.relative(UPDATES, file);
  const dest = path.join(TESTS, rel);
  const text = fs.readFileSync(file, 'utf8').replace(/from (['"])(\.[^'"]*)\1/g, (_m, q: string, spec: string) => {
    const target = path.resolve(path.dirname(file), spec);
    let back = path.relative(path.dirname(dest), target);
    if (!back.startsWith('.')) back = `./${back}`;
    return `from ${q}${back.split(path.sep).join('/')}${q}`;
  });
  fs.writeFileSync(dest, text);
  console.log(`swapped in ${rel}`);
}
