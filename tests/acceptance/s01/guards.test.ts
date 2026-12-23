// S1 campaign-protection guards, written by Claude (the S1 criteria's "Written by Claude"; docs/architecture/2026-12-sandbox.md
// §11 and §13). The sandbox team doesn't change this file.
//
// Contract (AC-S1-06: the store only writes or removes keys under `bridge-game.sandbox.` and never clears storage, through
// an injected storage):
// - Import guard: no file under src/sandbox/ imports anything outside src/sandbox, src/core and src/levels (so never
//   src/storage, src/game, src/app, src/ui, src/render or src/physics, nor a package); none uses browser storage or the DOM
//   directly; none names a campaign key; none calls clear().
// - Storage guard: GuardedStorage (support/guarded-storage.ts) catches every write, removal or clear outside the
//   sandbox's keys and any change to the campaign's. The real store is driven through it: create, edit, rename, open,
//   list, a damaged save, a damaged index that is backed up and rebuilt, and delete.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { GUIDE_KEY, PROGRESS_KEY } from '../../../src/storage/progress';
import { REPO_ROOT } from '../../support/repo';
import { SandboxStore } from '../../../src/sandbox/store';
import { design, remix } from './fixtures';
import { GuardedStorage, SANDBOX_PREFIX } from './support/guarded-storage';

const SANDBOX_DIR = path.join(REPO_ROOT, 'src/sandbox');
const ALLOWED = ['src/sandbox', 'src/core', 'src/levels'].map((d) => path.join(REPO_ROOT, d));

function walk(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : /\.ts$/.test(e.name) ? [path.join(dir, e.name)] : []));
}

/** Source without comments, so prose may mention localStorage or a campaign key. */
function code(source: string): string {
  return source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`])\/\/.*$/gm, '$1');
}

const SPECIFIER = /(?:\bfrom\s*|\bimport\s*\(\s*|\bimport\s+|\brequire\s*\(\s*)['"]([^'"]+)['"]/g;

/** Every import in a file that reaches outside src/sandbox, src/core and src/levels, as written. */
export function badImports(file: string, source: string): string[] {
  return [...code(source).matchAll(SPECIFIER)]
    .map((m) => m[1])
    .filter((spec) => {
      if (!spec.startsWith('.')) return true; // a package, or a path alias
      const target = path.resolve(path.dirname(file), spec);
      return !ALLOWED.some((dir) => target === dir || target.startsWith(dir + path.sep));
    });
}

const BROWSER = /\b(?:localStorage|sessionStorage|indexedDB|window|document|navigator)\b/;
const CAMPAIGN_KEY = new RegExp(`['"\`](?:${[PROGRESS_KEY, GUIDE_KEY].map((k) => k.replace(/\./g, '\\.')).join('|')})`);
const CLEAR = /\.clear\s*\(/;

/** What a sandbox source file does that the guard forbids, as readable lines. */
export function problems(file: string, source: string): string[] {
  const body = code(source);
  return [
    ...badImports(file, source).map((s) => `imports ${s}`),
    ...(BROWSER.test(body) ? [`uses ${BROWSER.exec(body)![0]}`] : []),
    ...(CAMPAIGN_KEY.test(body) ? ['names a campaign key'] : []),
    ...(CLEAR.test(body) ? ['calls clear()'] : []),
  ];
}

describe('AC-S1-06: guard: sandbox code never reaches campaign storage or browser storage directly', () => {
  const at = (rel: string) => path.join(SANDBOX_DIR, rel);

  it('AC-S1-06: guard fixture check: each rule catches a planted violation and passes allowed code', () => {
    expect(problems(at('store.ts'), `import { Progress } from '../storage/progress';`)).toEqual(['imports ../storage/progress']);
    expect(problems(at('x/deep.ts'), `const g = await import("../../game");`)).toEqual(['imports ../../game']);
    expect(problems(at('store.ts'), `import { el } from '../ui/dom';`)).toEqual(['imports ../ui/dom']);
    expect(problems(at('store.ts'), `import { simulate } from '../physics/dynamic/simulation';`)).toEqual(['imports ../physics/dynamic/simulation']);
    expect(problems(at('store.ts'), `import x from 'idb-keyval';`)).toEqual(['imports idb-keyval']);
    expect(problems(at('store.ts'), `const s = window.localStorage;`)).toEqual(['uses window']);
    expect(problems(at('store.ts'), `const raw = localStorage.getItem(k);`)).toEqual(['uses localStorage']);
    expect(problems(at('store.ts'), `const KEY = 'bridge-game.progress';`)).toEqual(['names a campaign key']);
    expect(problems(at('store.ts'), "const KEY = `bridge-game.guide`;")).toEqual(['names a campaign key']);
    expect(problems(at('store.ts'), `storage.clear();`)).toEqual(['calls clear()']);
    // Allowed: the sandbox, core and level data; prose in comments; the sandbox's own keys.
    const fine = [
      `import { parseDesign } from '../core/design';`,
      `import { PACKS } from '../levels/packs';`,
      `import { hash } from './hash';`,
      `// Never touches localStorage or 'bridge-game.progress' directly.`,
      `/* window and document stay out */ const PREFIX = 'bridge-game.sandbox.';`,
    ].join('\n');
    expect(problems(at('store.ts'), fine)).toEqual([]);
  });

  it('AC-S1-06: guard fixture check: the guard looks at the sandbox store (src/sandbox/store.ts exists)', () => {
    const files = walk(SANDBOX_DIR).map((f) => path.relative(REPO_ROOT, f));
    expect(files).toContain(path.join('src', 'sandbox', 'store.ts'));
  });

  it('AC-S1-06: guard: no file under src/sandbox imports outside src/sandbox, src/core and src/levels, uses browser storage or the DOM, names a campaign key or calls clear()', () => {
    const offenders = walk(SANDBOX_DIR).flatMap((f) => problems(f, fs.readFileSync(f, 'utf8')).map((p) => `${path.relative(REPO_ROOT, f)}: ${p}`));
    expect(offenders).toEqual([]);
  });
});

describe('AC-S1-06: guard: the storage harness catches anything outside the sandbox keys', () => {
  it('AC-S1-06: guard fixture check: GuardedStorage reports foreign writes, removals, clear() and changed campaign keys', () => {
    const s = new GuardedStorage();
    // Allowed: reading anything, and writing or removing the sandbox's own keys.
    s.getItem(PROGRESS_KEY);
    s.setItem(`${SANDBOX_PREFIX}index`, '{}');
    s.setItem(`${SANDBOX_PREFIX}save.s1`, '{}');
    s.removeItem(`${SANDBOX_PREFIX}save.s1`);
    void s.length;
    s.key(0);
    expect(s.foreignCalls()).toEqual([]);
    expect(s.changedProtectedKeys()).toEqual([]);
    // Caught: each kind of violation, including a key that only looks like the sandbox's.
    s.setItem(PROGRESS_KEY, '{}');
    s.removeItem(GUIDE_KEY);
    s.setItem('bridge-game.sandboxed', 'x');
    s.clear();
    expect(s.foreignCalls()).toEqual([`setItem("${PROGRESS_KEY}")`, `removeItem("${GUIDE_KEY}")`, 'setItem("bridge-game.sandboxed")', 'clear()']);
    expect(s.changedProtectedKeys().sort()).toEqual([PROGRESS_KEY, `${PROGRESS_KEY}.corrupt`, GUIDE_KEY, 'another-site.settings'].sort());
  });

  it('AC-S1-06: guard fixture check: the seeded campaign save is a real one, with stars and a legacy sandbox bridge', () => {
    const s = new GuardedStorage();
    const doc = JSON.parse(s.getItem(PROGRESS_KEY)!);
    expect(doc.version).toBe(1);
    expect(Object.values(doc.levels as Record<string, { stars: number }>).filter((l) => l.stars > 0).length).toBeGreaterThanOrEqual(8);
    expect(doc.levels.sandbox.last.members.length).toBe(1);
  });
});

describe('AC-S1-06: guard: the sandbox store never writes, removes or clears outside its own keys', () => {
  it('AC-S1-06: guard: a full session of saves, a damaged save and a damaged index leave every campaign key byte for byte and touch only bridge-game.sandbox.*', () => {
    const storage = new GuardedStorage({
      [`${SANDBOX_PREFIX}save.s9`]: '{"version":1,"id":"s9",', // a damaged save, kept as it is
      [`${SANDBOX_PREFIX}index`]: '{"version":1,"nextId":', // a damaged index: backed up, then rebuilt
    });
    let now = new Date('2026-12-23T12:00:00.000Z');
    const open = () => new SandboxStore(storage, () => now);

    const store = open();
    store.load();
    const first = store.create(remix());
    const second = store.create({ ...remix(), name: 'Second' });
    const id = first?.ok ? first.id : 's1';
    now = new Date('2026-12-23T12:05:00.000Z');
    store.edit(id, design(0.25), 'train');
    store.rename(id, 'Renamed');
    store.open(id);
    store.open('s9');
    if (second?.ok) store.remove(second.id);
    store.remove('s9');
    open().load(); // a fresh store reads it all back

    // Fixture check: the store really used the storage, so the guard can't pass by watching nothing.
    const sandboxWrites = storage.calls.filter((c) => (c.op === 'setItem' || c.op === 'removeItem') && c.key!.startsWith(SANDBOX_PREFIX));
    expect(sandboxWrites.length, 'the store wrote its own keys').toBeGreaterThanOrEqual(4);
    // The guard.
    expect(storage.foreignCalls()).toEqual([]);
    expect(storage.changedProtectedKeys()).toEqual([]);
  });
});
