// Builds docs/design/mockups/m20c-mockup.html, one file you can open. Run from the repository root:
//   npx tsx docs/design/mockups/m20c-src/build.ts
// Only what a picture needs is taken from each level: no hints, references or calibration go into the page.
import { build, transform } from 'esbuild';
import { readFileSync, writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { loadLevel } from '../../../../src/core/level-schema';
import { PACKS } from '../../../../src/levels/packs';

const dir = 'docs/design/mockups/m20c-src/';
const KEEP = ['id', 'name', 'terrain', 'anchors', 'buildArea', 'road', 'goal', 'mood', 'riverbed', 'pierSlots', 'mirrorAxisX'];
const keep = (l: unknown) => Object.fromEntries(Object.entries(l as object).filter(([k]) => KEEP.includes(k)));
const bank = (x0: number, x1: number, y: number) => ({ polygon: [{ x: x0, y: 0 }, { x: x1, y: 0 }, { x: x1, y }, { x: x0, y }] });
// Levels that aren't built yet: their banks and moods, as approved in docs/acceptance/M18-real-bridges.md.
const standIn = (id: string, name: string, mood: string, w: number, type: string) => ({ id, name, mood, terrain: { banks: [bank(-6, 0, -6), bank(w, w + 6, -6)] }, anchors: [{ id: 'A1', x: 0, y: 0, type, support: 'pin' }, { id: 'A2', x: w, y: 0, type, support: 'roller' }], buildArea: { minX: -1, minY: -4, maxX: w + 1, maxY: 5 }, road: { start: { x: 0, y: 0 }, end: { x: w, y: 0 } }, goal: { x: w + 1 }, mirrorAxisX: w / 2 });
const main = PACKS[0].levels.map(keep);
const byId = new Map(PACKS[1].levels.map((l) => [l.id, keep(l)]));
void loadLevel;
const arch = byId.get('stone-arch'), viaduct = byId.get('stone-viaduct');
const covered = standIn('covered-truss', 'Covered wooden truss', 'meadow-morning', 16, 'rock');
const tied = standIn('tied-arch', 'Tied arch', 'farmland-afternoon', 20, 'soil');
const rail = standIn('railway-truss', 'Railway truss', 'farmland-afternoon', 24, 'rock');
const levels = { main, world3: [arch, viaduct, rail], world9: [arch, covered, viaduct, tied, rail] };

const page = await build({ entryPoints: [dir + 'page.js'], bundle: true, minify: true, write: false, format: 'iife', define: { __LEVELS__: JSON.stringify(levels), __BRIDGE_TEST_HOOK__: 'false' } });
const css = readFileSync(dir + 'page.css', 'utf8');
writeFileSync('docs/design/mockups/m20c-mockup.html', `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>M20c mock-up: opening and level selection</title><style>${css}</style><div id="ui"></div><script>${page.outputFiles[0].text.replaceAll('</script', '<\\/script')}</script></html>\n`);
const src = readFileSync(dir + 'scene.js', 'utf8');
const min = (await transform(src, { minify: true, format: 'esm' })).code;
console.log(`scene.js: ${Buffer.byteLength(src)} bytes, ${Buffer.byteLength(min)} minified, ${gzipSync(min).length} gzipped; page.css (minified) ${Buffer.byteLength((await transform(css, { minify: true, loader: 'css' })).code)}; page ${Buffer.byteLength(readFileSync('docs/design/mockups/m20c-mockup.html'))}`);
