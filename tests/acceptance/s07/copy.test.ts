// S7a: naming and saving a copy, and what "edited" means (AC-S7-02). Contract (docs/acceptance/S7a-save-a-copy.md, "Conventions"):
//   src/sandbox/save-copy.ts (DOM-free):
//     copyName(entries: readonly Entry[], base: string): string
//     saveCopy(store: Pick<SandboxStore, 'create'>, { level, packId, name, design, vehicle }): Result<{ id: string }>
//     edited(design: Design, original: Design): boolean
import { describe, expect, it } from 'vitest';
import type { Design } from '../../../src/core/design';
import { Editor } from '../../../src/core/editor';
import { copyName, edited, saveCopy } from '../../../src/sandbox/save-copy';
import type { SandboxStore } from '../../../src/sandbox/store';
import { STARTER } from '../../../src/sandbox/starter';
import { BACKUP, fixture, INDEX, key, load, save, success } from '../s01/fixtures';

const BASE = 'Starter bridge';
const COPY = { level: STARTER.level, packId: 'sandbox', name: 'Starter bridge copy 1', vehicle: 'truck' as const };
const input = (more: object = {}) => ({ ...COPY, design: structuredClone(STARTER.design), ...more });
/** A save on the Sandbox level (or, by default in S1's fixture, on another one). */
const named = (id: string, name: string) => ({ ...save(id), name });

describe('copyName', () => {
  const names = (store: SandboxStore) => copyName(load(store).saves, BASE);

  it('AC-S7-02: the first copy is "Starter bridge copy 1"', () => {
    expect(names(fixture().store)).toBe('Starter bridge copy 1');
  });

  it('AC-S7-02: a name used on any level is skipped', () => {
    expect(names(fixture(named('s1', 'Starter bridge copy 1')).store)).toBe('Starter bridge copy 2');
  });

  it('AC-S7-02: the first number is used again once its save is deleted', () => {
    const { store } = fixture(named('s1', 'Starter bridge copy 1'), named('s2', 'Starter bridge copy 2'));
    expect(names(store)).toBe('Starter bridge copy 3');
    success(store.remove('s1'));
    expect(names(store)).toBe('Starter bridge copy 1');
  });

  it('AC-S7-02: only exact trimmed names count', () => {
    expect(names(fixture(named('s1', 'starter bridge copy 1'), named('s2', 'Starter bridge copy 1!')).store)).toBe('Starter bridge copy 1');
  });

  it('AC-S7-02: unreadable rows don’t count', () => {
    const { store, memory } = fixture();
    memory.data.set(key('s1'), JSON.stringify({ ...named('s1', 'Starter bridge copy 1'), start: 'other' }));
    expect(load(store).saves).toMatchObject([{ id: 's1', status: 'unreadable' }]);
    expect(names(store)).toBe('Starter bridge copy 1');
  });

  it('AC-S7-02: a long base is cut so the name stays within 40 characters and still counts up', () => {
    const base = 'Abcdefghij'.repeat(4);
    const first = copyName([], base);
    expect(first.length).toBeLessThanOrEqual(40);
    expect(first.endsWith(' copy 1')).toBe(true);
    expect(base.startsWith(first.slice(0, -' copy 1'.length))).toBe(true);
    expect(first.length).toBeGreaterThanOrEqual(39);
    const second = copyName(load(fixture(named('s1', first)).store).saves, base);
    expect(second).not.toBe(first);
    expect(second.endsWith(' copy 2')).toBe(true);
    expect(second.length).toBeLessThanOrEqual(40);
  });
});

describe('saveCopy', () => {
  it('AC-S7-02: calls create with start copy and nothing else, and returns its result', () => {
    const used: string[] = [];
    const calls: unknown[] = [];
    const store = new Proxy({} as Pick<SandboxStore, 'create'>, {
      get: (_, property) => {
        used.push(String(property));
        return (value: unknown) => {
          calls.push(value);
          return { ok: true, id: 's9' };
        };
      },
    });
    const given = input();
    expect(saveCopy(store, given)).toEqual({ ok: true, id: 's9' });
    expect(used).toEqual(['create']);
    expect(calls).toEqual([{ ...given, start: 'copy' }]);
  });

  it('AC-S7-02: makes exactly one save with start copy, the design, the vehicle and the site', () => {
    const { store, memory, reload } = fixture(save());
    const given = input();
    const { id } = success(saveCopy(store, given));
    expect(memory.index().saves.map((s) => s.id)).toEqual(['s1', id]);
    expect(JSON.parse(memory.getItem(key(id))!)).toMatchObject({
      name: 'Starter bridge copy 1', start: 'copy', design: STARTER.design, rules: { vehicle: 'truck' },
      source: { packId: 'sandbox', levelId: 'sandbox' },
    });
    expect(success(reload().open(id)).vehicle).toBe('truck');
  });

  it('AC-S7-02: the design given isn’t changed, and later changes to it don’t change the save', () => {
    const { store, reload } = fixture();
    const given = input();
    const { id } = success(saveCopy(store, given));
    expect(given.design).toEqual(STARTER.design);
    given.design.members.pop();
    given.design.joints[0].x += 1;
    expect(success(reload().open(id)).design).toEqual(STARTER.design);
  });

  it('AC-S7-02: the same inputs give the same save every time', () => {
    const run = () => {
      const { store, memory } = fixture();
      const { id } = success(saveCopy(store, input()));
      return memory.getItem(key(id));
    };
    expect(run()).toBe(run());
  });

  const padded = (n: number): Design => {
    const design = structuredClone(STARTER.design);
    design.joints.push({ id: 'p' + 'x'.repeat(n), x: 1, y: 1 });
    return design;
  };
  const starterSave = () => ({
    ...named('s1', 'Starter bridge copy 1'),
    source: { packId: 'sandbox', levelId: 'sandbox', levelHash: save().source.levelHash },
  });
  const full = 'The limit is 100 saves.';
  const refusals: [string, () => ReturnType<typeof fixture>, object, string | RegExp][] = [
    ['a blank name', () => fixture(), { name: '   ' }, 'Choose a name of 1 to 40 characters.'],
    ['a 41 character name', () => fixture(), { name: 'a'.repeat(41) }, 'Choose a name of 1 to 40 characters.'],
    ['a name this level already has', () => fixture(starterSave()), {}, 'This level already has a remix with that name.'],
    ['100 saves already', () => fixture(...Array.from({ length: 100 }, (_, i) => save('s' + (i + 1)))), {}, full],
    ['a copy over 25,000 characters', () => fixture(), { design: padded(25_000) }, /limit|size|large|characters|25,?000/i],
    ['a total over 500,000 characters', () => {
      const made = fixture();
      made.memory.data.set(BACKUP, 'x'.repeat(499_000));
      return made;
    }, {}, 'Saved bridge storage exceeds the 500,000 character limit.'], // M34 revision
    ['a setItem that throws', () => {
      const made = fixture();
      made.memory.blocked.set('set ' + key('s1'), 'QuotaExceededError');
      return made;
    }, {}, 'Storage is blocked or full.'],
    ['a read-only newer index', () => {
      const made = fixture(save());
      made.memory.data.set(INDEX, '{"version":2}');
      return made;
    }, {}, 'A newer version made this list. It is read-only.'],
  ];
  for (const [what, setup, more, reason] of refusals) {
    it(`AC-S7-02: refuses ${what} with S1’s words and writes nothing`, () => {
      const { store, memory } = setup();
      const before = new Map(memory.data);
      const result = saveCopy(store, input(more));
      expect(result.ok).toBe(false);
      const said = result.ok ? '' : result.reason;
      if (typeof reason === 'string') expect(said).toBe(reason);
      else expect(said).toMatch(reason);
      expect(memory.data).toEqual(before);
    });
  }
});

describe('edited', () => {
  const built = () => structuredClone(STARTER.design);
  const changed = (change: (d: Design) => void) => {
    const design = built();
    change(design);
    return edited(design, STARTER.design);
  };
  const editor = () => {
    const made = new Editor(STARTER.level);
    made.restore(STARTER.design);
    return made;
  };

  it('AC-S7-02: the starter as built isn’t edited, and a copy with a piece removed is', () => {
    expect([edited(built(), STARTER.design), changed((d) => void d.members.pop())]).toEqual([false, true]);
  });

  it('AC-S7-02: undoing back to the starter as built isn’t edited', () => {
    const e = editor();
    expect(e.addMember({ x: 0, y: 0 }, { x: 1, y: -1 }, 'steel').ok, 'fixture check: the piece was added').toBe(true);
    expect(edited(e.design, STARTER.design)).toBe(true);
    expect(e.undo()).toBe(true);
    expect(edited(e.design, STARTER.design)).toBe(false);
  });

  const changes: [string, (d: Design) => void][] = [
    ['adding a piece', (d) => void d.members.push({ id: 'M99', a: 'A1', b: 'T1', material: 'wood' })],
    ['removing a piece', (d) => void d.members.splice(3, 1)],
    ['moving a joint', (d) => void (d.joints.find((j) => j.id === 'T3')!.y = 2.5)],
    ['changing a material', (d) => void (d.members[0].material = 'steel')],
    ['changing where a piece ends', (d) => void (d.members[12].b = 'T3')],
    ['buying a pier', (d) => void (d.piers = ['P1'])],
  ];
  for (const [what, change] of changes) {
    it(`AC-S7-02: ${what} is an edit`, () => {
      expect(changed(change)).toBe(true);
    });
  }

  // Not the highest-numbered piece: the editor numbers a new piece one above the highest, so redrawing the highest one gives it its
  // old ID back (see the S7a tests report).
  it('AC-S7-02: deleting a piece and drawing it again is an edit', () => {
    const e = editor();
    const piece = STARTER.design.members.find((m) => m.id === 'M13')!;
    const at = (id: string) => STARTER.design.joints.find((j) => j.id === id)!;
    expect(e.deleteMember(piece.id).ok).toBe(true);
    expect(e.addMember(at(piece.a), at(piece.b), piece.material).ok).toBe(true);
    expect(e.design.members, 'fixture check: the same number of pieces').toHaveLength(STARTER.design.members.length);
    expect(e.design.members.map((m) => m.id), 'fixture check: a new ID').not.toContain('M13');
    expect(edited(e.design, STARTER.design)).toBe(true);
  });
});
