// DestroyRoom.choose(saveId, ready?) opens a sandbox-copy with bridge.ready set to its ID.
// Game.navigate accepts {kind:'sandbox-copy', ready?: string}.
import { expect, it } from 'vitest';
import { PROGRESS_KEY } from '../../../src/storage/progress';
import { newGame } from '../m22/support/game';
import { key, Memory } from '../s01/fixtures';
import { additions, bridges, type Bridge } from './table';

function setup() {
  const memory = new Memory();
  const game = newGame(memory);
  game.navigate('destroy', { kind: 'sandbox-copy' });
  const room = () => game.destroy!;
  const choose = (id?: string) => (room().choose as (save: null, ready?: string) => void).call(room(), null, id);
  function whole(b: Bridge) {
    expect(room().bridge).toMatchObject({ kind: 'starter', ready: b.id, name: b.name });
    expect(game.place.kind).toBe('sandbox-copy');
    expect(game.level.id).toBe(b.site.id);
    expect(game.editor.design).toEqual(b.design);
    expect(room().edited).toBe(false);
  }
  return { memory, game, room, choose, whole };
}

it('AC-S15-07: no design leaks from starter to towers or back', () => {
  const { choose, whole } = setup();
  choose('towers');
  whole(bridges[4]);
  choose();
  whole(bridges[0]);
});

for (const b of additions) {
  it(`AC-S15-03: opening, breaking, editing and saving ${b.name} leave campaign progress alone`, () => {
    const { game, memory, room, whole } = setup();
    const before = memory.data.get(PROGRESS_KEY);
    memory.calls.length = 0;
    const place = { kind: 'sandbox-copy' as const, ready: b.id };
    game.navigate('destroy', place);
    whole(b);
    room().shake();
    room().step(2200);
    expect(room().run.ending).toBe('fell');
    room().edit();
    expect(game.place.kind).toBe('sandbox-copy');
    expect(game.editor.addMember({ x: 0, y: 0 }, { x: 1, y: 1 }, 'steel').ok).toBe(true);
    expect(room().save(b.name + ' copy 1')).toMatchObject({ ok: true });
    expect(game.place.kind).toBe('sandbox-save');
    expect(memory.read().source).toMatchObject({ packId: 'sandbox', levelId: b.site.id });
    expect(memory.data.get(PROGRESS_KEY)).toBe(before);
    expect(memory.calls.filter(c => c.endsWith(' ' + PROGRESS_KEY))).toEqual([]);
  });

  it(`AC-S15-07: ${b.name} edits survive a visit to a starter save and clear on adoption`, () => {
    const { game, memory, room, choose, whole } = setup();
    expect(room().save('Earlier copy')).toMatchObject({ ok: true });
    const before = memory.data.get(key('s1'));
    choose(b.id);
    whole(b);
    room().edit();
    expect(game.editor.addMember({ x: 0, y: 0 }, { x: 1, y: 1 }, 'steel').ok).toBe(true);
    const edited = game.editor.design;
    room().leaveEdit();
    room().choose('s1');
    expect(room().bridge.saveId).toBe('s1');
    expect(game.editor.design).toEqual(bridges[0].design);
    expect(room().edited).toBe(true);
    choose(b.id);
    expect(game.editor.design).toEqual(edited);
    expect(room().edited).toBe(true);
    expect(room().save(b.name + ' copy 1')).toMatchObject({ ok: true });
    expect(memory.read('s2').design).toEqual(edited);
    expect(memory.data.get(key('s1'))).toBe(before);
    choose(b.id);
    whole(b);
  });
}
