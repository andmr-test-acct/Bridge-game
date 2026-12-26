import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { expect, it } from 'vitest';
import { MATERIAL_IDS } from '../../../src/core/materials';
import { createSimulation } from '../../../src/physics/dynamic/simulation';
import { rain } from '../../../src/render/celebration';
import { CONFETTI_COLOURS } from '../../../src/render/effects';
import { frameOf } from '../../../src/replay/frame';
import { REPO_ROOT } from '../../support/repo';
import { firstCrossing, SITE, starter } from '../s03/support';

// Fixed on main 0e7ff73. Include the positions, colours and times, not just shape counts.
const digest = (value: unknown) => createHash('sha256').update(JSON.stringify(value)).digest('hex');
const old = {
  road: '2b41408141157c5e742df1c0439a344cc79eab7025cdffe6228774ec793e1536',
  wood: '5109460ca9986c627093fec7c77eea8a406ee0955bc4baef2a36c287e16cfdfe',
  steel: '470f8f07d7b485f4502cfda29dae654d9d680d017178b1ada38b5233801842be',
  cable: 'a7ecaf76b89347662ac4810ee47b82724ccac09507882472f7f54dd48c2d277b',
  masonry: '091a8d54b58ca4e94a7f40431adb25bd788b3fee808bbcd77a42b50b88a483f9',
  badge: 'c4f6065a905c4649a35a07d6e018b923b33a42a8ff86934f4f18c4aeba292378',
};
for (const kind of [...MATERIAL_IDS, 'badge'] as const) {
  it(`AC-S4-07: campaign rain for ${kind} stays identical`, () => {
    expect(digest([0.4, 1.25, 2.1].map(t => rain(kind, t, 1024, 768)))).toBe(old[kind]);
  });
}

it('AC-S4-07: paper rain contains only paper in the confetti palette', () => {
  const paper = (t: number) => rain('paper' as Parameters<typeof rain>[0], t, 1024, 768);
  expect(() => paper(1), 'rain accepts the paper kind').not.toThrow();
  const pieces = Array.from({ length: 24 }, (_, i) => paper((i + 1) / 10)).flat();
  expect(pieces.length).toBeGreaterThan(0);
  expect(pieces.every(p => p.shape === 'paper' && CONFETTI_COLOURS.includes(p.colour))).toBe(true);
  expect(paper(2.5)).toEqual([]);
});

for (const [label, bridge, hash] of [
  ['campaign', firstCrossing, '6257566762ac9e354162b31ff0562e6f9ba87f1fd164e6aabf49424a94558630'],
  ['free build', () => ({ level: SITE, design: starter() }), '07f65b37ff952777f37651678a8aa28f8b2a6af88e5e92560bab23829fa579ef'],
  ['remix', () => ({ ...firstCrossing(), level: { ...firstCrossing().level, id: 'sandbox:s1', vehicleChoice: true } }),
    '6257566762ac9e354162b31ff0562e6f9ba87f1fd164e6aabf49424a94558630'],
] as const) {
  it(`AC-S4-06: ordinary ${label} frames have the original keys and values`, () => {
    const { level, design } = bridge();
    const sim = createSimulation(level, design);
    const frames = Array.from({ length: 300 }, () => { sim.step(); return frameOf(sim); });
    // Revised 2026-12-26 (Force Analysis added `pull` to every frame after these were recorded: it's expected and checked, and left out of the hash; the user agreed)
    const keys = ['index', 'time', 'joints', 'utilisation', 'pull', 'broken', 'released', 'vehicles'];
    expect(frames.every(f => Object.keys(f).join() === keys.join())).toBe(true);
    expect(frames.every(f => f.pull!.length === design.members.length && f.pull!.every(p => p === -1 || p === 0 || p === 1))).toBe(true);
    expect(digest(frames.map(({ pull: _pull, ...f }) => f))).toBe(hash);
  });
}

it('AC-S4-05: the decided traffic warning lives with the DOM-free Destroy it words', async () => {
  const file = path.join(REPO_ROOT, 'src/learning/destroy-words.ts');
  expect(fs.existsSync(file), 'destroy-words.ts exists').toBe(true);
  const words = await import(file);
  expect(JSON.stringify(words)).toContain('A quake does much less to an empty road.');
  expect(fs.readFileSync(file, 'utf8')).not.toMatch(/\b(?:window|document|performance)\s*\./);
});
