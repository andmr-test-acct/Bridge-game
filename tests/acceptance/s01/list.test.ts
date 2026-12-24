import { expect, it } from 'vitest';
import { entry, fixture, INDEX, index, key, LATER, load, save, short, unchanged } from './fixtures';

for (const state of ['consistent', 'missing', 'stale']) {
  it(`AC-S1-26: list metadata comes from saved scenarios with a ${state} index`, () => {
    const absent = save();
    const renamed = save('s2');
    renamed.source = { ...renamed.source, packId: 'main', levelId: 'first-crossing' };
    renamed.scenario.name = 'The original crossing';
    renamed.updatedAt = LATER;
    const { memory, store } = fixture(absent, renamed);
    const damaged = [short('s3', 'unreadable', '{'), short('s4', 'newer', '{"version":2}')];
    memory.data.set(key('s3'), '{');
    memory.data.set(key('s4'), '{"version":2}');
    const complete = [entry(absent), entry(renamed), ...damaged];
    memory.json(INDEX, index(5, ...complete));
    if (state === 'missing') memory.data.delete(INDEX);
    if (state === 'stale') memory.json(INDEX, index(5, entry(save('s2'))));
    const before = new Map(memory.data);
    const { saves, reason } = load(store);
    expect(reason).toBeUndefined();
    if (state === 'consistent') unchanged(memory, before);
    expect(memory.index().saves).toEqual(expect.arrayContaining(complete));
    expect(saves).toHaveLength(4);
    for (const { id, status } of damaged) {
      expect(saves.find(s => s.id === id)).toEqual({ id, status, reason: expect.stringMatching(
        status === 'newer' ? /newer/i : /read/i,
      ) });
    }
    for (const { id, name, source, scenario, updatedAt } of [absent, renamed]) {
      expect(saves.find(s => s.id === id)).toMatchObject({
        id, name, packId: source.packId, levelId: source.levelId, levelName: scenario.name, updatedAt,
      });
    }
  });
}
