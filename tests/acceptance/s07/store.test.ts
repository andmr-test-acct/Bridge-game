// S7a: the store takes a copy (AC-S7-01). Contract (docs/acceptance/S7a-save-a-copy.md, "Conventions"):
//   src/sandbox/store.ts: Remix['start'] gains 'copy'; Remix gains optional vehicle?: VehicleChoice.
//   src/sandbox/save-format.ts: readSave accepts start 'copy'; newSave writes rules.vehicle only when it is given.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { loadLevel } from '../../../src/core/level-schema';
import { readSave } from '../../../src/sandbox/save-format';
import type { SandboxStore } from '../../../src/sandbox/store';
import { STARTER } from '../../../src/sandbox/starter';
import { REPO_ROOT } from '../../support/repo';
import { BACKUP, CREATED, design, fixture, INDEX, key, refused, remix, save, success, type Memory } from '../s01/fixtures';

type Input = Parameters<SandboxStore['create']>[0];
// The two new inputs aren't in Remix's type until the build.
const copy = (more: object = {}): Input => ({ ...remix(), start: 'copy', ...more }) as unknown as Input;
const EMPTY = { schemaVersion: 1 as const, joints: [], members: [] };
const l01 = () => loadLevel(JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'src/levels/l01.json'), 'utf8')));

// Independent vectors: Python json.dumps(sort_keys=True, ensure_ascii=False, separators=(',', ':')) of the scenario fields,
// then bytewise FNV-1a, as tests/acceptance/s01/fixtures.ts does.
// Revised 2026-12-29 (the user agreed: the first site is Ravine, and there are six sites). The starter's hash covers its site's name.
const SITES = [
  { what: 'the starter’s site', level: () => STARTER.level, packId: 'sandbox', levelId: 'sandbox', levelHash: '29392fb3', design: STARTER.design },
  { what: 'a campaign level', level: l01, packId: 'main', levelId: 'first-crossing', levelHash: '8763092f', design: EMPTY },
];

describe('a copy round-trips', () => {
  for (const site of SITES) {
    it(`AC-S7-01: a copy of ${site.what} round-trips every field and reopens`, () => {
      const { store, memory, reload } = fixture();
      const input = { ...copy(), level: site.level(), packId: site.packId, design: structuredClone(site.design) };
      const { id } = success(store.create(input));
      // Every other field is what today's create writes for the same input (AC-S1-01).
      const today = fixture();
      success(today.store.create({ ...input, start: 'empty' }));
      const written = JSON.parse(memory.getItem(key(id))!);
      expect(written).toStrictEqual({ ...JSON.parse(today.memory.getItem(key(id))!), start: 'copy' });
      expect(written).toMatchObject({
        version: 1, id: 's1', name: 'Arch', start: 'copy', createdAt: CREATED, updatedAt: CREATED, design: site.design,
        source: { packId: site.packId, levelId: site.levelId, levelHash: site.levelHash },
      });
      const opened = success(reload().open(id));
      expect(opened).toMatchObject({ name: 'Arch', design: site.design, source: written.source, rules: written.rules });
      expect(readSave(id, memory.getItem(key(id))!).ok).toBe(true);
    });
  }
});

describe('the vehicle', () => {
  it('AC-S7-01: a given heavy truck is written in rules.vehicle and open() returns it', () => {
    const { store, memory, reload } = fixture();
    const { id } = success(store.create(copy({ vehicle: 'heavy-truck' })));
    expect(memory.read(id).rules).toMatchObject({ vehicle: 'heavy-truck' });
    expect(success(reload().open(id)).vehicle).toBe('heavy-truck');
  });

  // Captured from today's create on main (d3860df) with S1's fixture. A guard: it passes before the build and must still pass after it.
  const today = (start: string) =>
    `{"version":1,"id":"s1","name":"Arch","source":{"packId":"local","levelId":"bend","levelHash":"767471d5"},"start":"${start}",` +
    '"scenario":{"schemaVersion":2,"name":"Pont d’été 🌉","gridSpacing":1,"terrain":{"banks":[{"polygon":[{"x":-2,"y":0},{"x":-1,"y":0},{"x":-2,"y":-5}]}]},' +
    '"anchors":[{"id":"left","x":-1,"y":0,"type":"rock","support":"pin"},{"id":"right","x":11,"y":0,"type":"soil","capacity":90,"support":"roller"}],' +
    '"buildArea":{"minX":0,"minY":-2,"maxX":12,"maxY":4},"mirrorAxisX":5,"budget":1,"vehicles":["truck","truck"],"stallSeconds":4,"timeLimit":32,' +
    '"road":{"start":{"x":-1,"y":0},"end":{"x":11,"y":0}},"goal":{"x":12},"pierSlots":[{"id":"pier","x":6,"y":-3,"bottomY":-5,"cost":2500}],' +
    '"riverbed":{"points":[{"x":-1,"y":-5},{"x":11,"y":-5}]},"mood":"river-dusk"},' +
    '"rules":{"spending":"unlimited","vehicles":"choice","materials":["road","wood","steel","cable"]},' +
    '"design":{"schemaVersion":1,"joints":[{"id":"j1","x":1,"y":0}],"members":[{"id":"m12","a":"left","b":"j1","material":"road"}]},' +
    `"createdAt":"${CREATED}","updatedAt":"${CREATED}"}`;
  for (const start of ['empty', 'road', 'best', 'last'] as const) {
    it(`AC-S7-01: without a vehicle, the ${start} start is byte for byte what today's create writes`, () => {
      const { store, memory } = fixture();
      success(store.create({ ...remix(), start }));
      expect(memory.getItem(key('s1'))).toBe(today(start));
    });
  }
});

describe('refusals and writes', () => {
  it('AC-S7-01: readSave accepts a copy start and still refuses an unknown start', () => {
    const read = (start: string) => readSave('s1', JSON.stringify({ ...save(), start })).ok;
    expect({ copy: read('copy'), other: read('other') }).toEqual({ copy: true, other: false });
  });

  it('AC-S7-01: a copy writes its save, then the index, and only bridge-game.sandbox. keys', () => {
    const { store, memory } = fixture();
    memory.data.set('bridge-game.progress', 'untouched');
    success(store.create(copy()));
    expect(memory.calls).toEqual(['set ' + key('s1'), 'set ' + INDEX]);
    expect(memory.getItem('bridge-game.progress')).toBe('untouched');
  });

  it('AC-S7-01: a copy with a name already on that level is refused before any write', () => {
    const { store, memory } = fixture(save());
    const before = new Map(memory.data);
    refused(store.create(copy({ name: '  Arch ' })), /This level already has a remix with that name\./);
    expect(memory.data).toEqual(before);
    success(store.create(copy({ name: 'Arch 2' })));
  });

  it('AC-S7-01: a copy may be the 100th save and not the 101st', () => {
    const saves = Array.from({ length: 99 }, (_, i) => save('s' + (i + 1)));
    const { store, memory } = fixture(...saves);
    success(store.create(copy({ name: 'Hundredth' })));
    expect(memory.index().saves).toHaveLength(100);
    const before = new Map(memory.data);
    refused(store.create(copy({ name: 'One more' })), /100/);
    expect(memory.data).toEqual(before);
  });

  const padded = (n: number) => {
    const d = design();
    d.joints.push({ id: 'p' + 'x'.repeat(n), x: 2, y: 1 });
    return d;
  };

  it('AC-S7-01: a copy of 25,000 characters is accepted and 25,001 refused with nothing written', () => {
    const probe = fixture();
    success(probe.store.create(copy({ design: padded(0) })));
    const base = key('s1').length + probe.memory.getItem(key('s1'))!.length;
    const fits = fixture();
    success(fits.store.create(copy({ design: padded(25_000 - base) })));
    expect(key('s1').length + fits.memory.getItem(key('s1'))!.length).toBe(25_000);
    const over = fixture();
    const before = new Map(over.memory.data);
    refused(over.store.create(copy({ design: padded(25_001 - base) })), /size|large|limit|characters|25,?000/i);
    expect(over.memory.data).toEqual(before);
  });

  it('AC-S7-01: a copy may bring the total to 500,000 characters and not 500,001', () => {
    const fill = (memory: Memory, total: number) => {
      memory.data.set(BACKUP, 'x'.repeat(total - memory.total() - BACKUP.length));
    };
    const probe = fixture(save());
    const initial = probe.memory.total();
    success(probe.store.create(copy({ name: 'Second' })));
    const delta = probe.memory.total() - initial;
    for (const [total, ok] of [[500_000, true], [500_001, false]] as const) {
      const { store, memory } = fixture(save());
      fill(memory, total - delta);
      const before = new Map(memory.data);
      const result = store.create(copy({ name: 'Second' }));
      expect(result.ok, `total ${total}`).toBe(ok);
      if (ok) expect(memory.total()).toBe(500_000);
      else {
        refused(result, /500,000/);
        expect(memory.data).toEqual(before);
      }
    }
  });

});
