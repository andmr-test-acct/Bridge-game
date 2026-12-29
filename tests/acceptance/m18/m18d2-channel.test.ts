// AC-M18-38: the ship channel. Proposed contract (docs/ideas/m18d2-criteria-check.md):
//   LevelSpec.shipChannel?: { minX: number; maxX: number; topY: number }
//   validateLevel messages: 'shipChannel: minX must be less than maxX', 'shipChannel: topY must be below the road',
//     'shipChannel: must be over the gap', 'shipChannel: the build area reaches into the channel'.
//   Editor.pointRefusal(p): 'Keep the ship channel clear' for a point outside the build area, between minX and maxX and below topY.
// The criterion gives only the build-area message and the refusal; the other three are proposals for the user.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { Editor } from '../../../src/core/editor';
import { loadLevel, validateLevel } from '../../../src/core/level-schema';
import { ALL_LEVELS } from '../../../src/levels/packs';
import { SandboxStore } from '../../../src/sandbox/store';
import { npmScript, tempDir, writeLevels } from '../../support/validation';
import draft from '../../fixtures/m18/suspension-draft.json';
import { Memory } from '../s01/fixtures';

const keepClear = 'Keep the ship channel clear';
const outside = 'Outside the build area';
const reaches = 'shipChannel: the build area reaches into the channel';
const channel = draft.shipChannel;
const { shipChannel: _channel, ...open } = draft;
// Points by where they are: in the channel, and refused for another reason or not at all.
const inChannel = [{ x: 16, y: -2 }, { x: 9, y: -0.75 }, { x: 23, y: -3 }];
const belowOutside = [{ x: 3, y: -2 }, { x: 29, y: -2 }, { x: 16, y: -0.25 }, { x: 16, y: 10 }, { x: -3, y: 0 }];

it('AC-M18-38: loadLevel keeps the channel, and levels without one load as before', () => {
  expect(validateLevel(draft)).toEqual([]);
  expect(loadLevel(draft)).toMatchObject({ shipChannel: channel });
  expect(ALL_LEVELS.length).toBeGreaterThan(10);
  for (const l of ALL_LEVELS.filter(l => l.id !== draft.id)) expect(l, l.id).not.toHaveProperty('shipChannel');
});

for (const [change, error] of [
  [{ minX: 24, maxX: 8 }, 'shipChannel: minX must be less than maxX'],
  [{ minX: 8, maxX: 8 }, 'shipChannel: minX must be less than maxX'],
  [{ topY: 0 }, 'shipChannel: topY must be below the road'],
  [{ topY: 1 }, 'shipChannel: topY must be below the road'],
  [{ minX: -2 }, 'shipChannel: must be over the gap'],
  [{ maxX: 34 }, 'shipChannel: must be over the gap'],
] as const) {
  it(`AC-M18-38: ${JSON.stringify(change)} is refused with "${error}"`, () => {
    const raw = { ...draft, shipChannel: { ...channel, ...change } };
    expect(validateLevel(raw)).toContain(error);
    expect(() => loadLevel(raw)).toThrow(error);
  });
}

it('AC-M18-38: a build area with its floor at the channel top is allowed, one that dips into it is not', () => {
  const floor = (minY: number) => ({ ...draft, buildArea: { ...draft.buildArea, minY } });
  expect(validateLevel(floor(channel.topY))).toEqual([]);
  expect(validateLevel(floor(channel.topY - 0.25))).toContain(reaches);
  // The same low floor is fine where it doesn't pass over the channel.
  const beside = { ...floor(-2), buildArea: { ...draft.buildArea, minY: -2, maxX: 7 }, shipChannel: channel, reference: undefined, hints: undefined, why: undefined };
  expect(validateLevel(JSON.parse(JSON.stringify(beside)))).not.toContain(reaches);
});

it('AC-M18-38: validate-levels fails a level whose build area reaches into its channel', () => {
  const dir = tempDir();
  try {
    writeLevels(dir, { 'suspension.json': { ...draft, buildArea: { ...draft.buildArea, minY: -2 } } });
    const r = npmScript('validate-levels', ['--dir', dir], 30000);
    expect(r.stdout + r.stderr).toContain(reaches);
    expect(r.status).toBe(1);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
}, 35000);

it('AC-M18-38: only a point in the channel gets the new words; every other refusal is unchanged', () => {
  const e = new Editor(loadLevel(draft));
  for (const p of inChannel) expect(e.pointRefusal(p), JSON.stringify(p)).toBe(keepClear);
  for (const p of belowOutside) expect(e.pointRefusal(p), JSON.stringify(p)).toBe(outside);
  expect(e.pointRefusal({ x: 5, y: 3 })).toBe("That's a tower: join to its anchors");
  expect(e.pointRefusal({ x: 16, y: 0 })).toBeNull();
  expect(e.addMember({ x: 16, y: 0 }, { x: 16, y: -2 }, 'steel')).toMatchObject({ ok: false, reason: keepClear });
  expect(e.design.members).toEqual([]);
});

it('AC-M18-38: the channel changes no placement: the same points are accepted with and without it', () => {
  const withIt = new Editor(loadLevel(draft));
  const without = new Editor(loadLevel(open));
  let refused = 0;
  for (let x = -2; x <= 34; x += 0.5) {
    for (let y = -5; y <= 10; y += 0.5) {
      const a = withIt.pointRefusal({ x, y });
      const b = without.pointRefusal({ x, y });
      expect(a === null, `(${x}, ${y})`).toBe(b === null);
      if (a !== null) refused++;
      if (a !== b) expect([a, b]).toEqual([keepClear, outside]);
    }
  }
  expect(refused).toBeGreaterThan(0);
});

// The user's M18d1 rule: Remix a level keeps a level's scenery and rules.
it('AC-M18-38: Remix a level keeps the ship channel and its words across a save and reload', () => {
  const memory = new Memory();
  const store = () => new SandboxStore(memory, () => new Date('2026-12-29T00:00:00Z'));
  const first = store();
  const copy = first.create({ level: loadLevel(draft), packId: 'world', start: 'empty', name: 'Channel copy', design: { schemaVersion: 1, joints: [], members: [] } });
  if (!copy.ok) throw new Error(copy.reason);
  for (const session of [first, store()]) {
    const saved = session.open(copy.id);
    if (!saved.ok) throw new Error(saved.reason);
    expect(saved.level).toMatchObject({ shipChannel: channel, towers: draft.towers });
    expect(new Editor(saved.level).pointRefusal({ x: 16, y: -2 })).toBe(keepClear);
  }
});
