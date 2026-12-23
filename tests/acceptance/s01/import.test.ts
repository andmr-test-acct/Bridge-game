import { expect, it } from 'vitest';
import type { Design } from '../../../src/core/design';
import { MATERIALS } from '../../../src/core/materials';
import { checkImport } from '../../../src/sandbox/import-check';
import { design, fixture, key, refused, remix, rules, save, scenario, success, unchanged } from './fixtures';

function check(input: unknown, json = JSON.stringify({ ...save(), design: input }), copy = scenario()) {
  const args = [input, copy, rules(), key('s1'), json] as const;
  const before = structuredClone(args);
  const result = checkImport(...args);
  expect(args).toStrictEqual(before);
  return result;
}

function accepts(label: string, d: Design) {
  it('AC-S1-04: accepts unchanged ' + label, () => {
    expect(check(d)).toStrictEqual({ ok: true, design: d });
  });
}

function rejects(label: string, d: unknown, reason: RegExp) {
  it('AC-S1-04: explains ' + label + ' without changing the input', () => {
    refused(check(d), reason);
  });
}

const joint = (x: number, y: number, id = 'j1') => ({ id, x, y });
const point = (x: number, y: number): Design => ({ schemaVersion: 1, joints: [joint(x, y)], members: [] });
const member = design().members[0];
const span = (length: number, material: 'steel' | 'road' = 'road'): Design => ({
  schemaVersion: 1, joints: [joint(0, 1), joint(length, 1, 'j2')], members: [{ ...member, a: 'j1', b: 'j2', material }],
});
const stone = { ...design(), members: [{ ...member, material: 'masonry' }] };
const unknownEnd = { ...member, b: 'missing' };
const bought: Design = {
  ...point(6, -2), members: [{ ...member, a: 'pier' }], piers: ['pier'],
};

accepts('an ordinary member from an anchor to a joint', design());
accepts('a member ending on a bought pier', bought);
accepts('a bridge with an origin and its original pier list', { ...bought, origin: 'solution' });

rejects('a non-object design', null, /design|object/i);
rejects('an unsupported schema', { ...design(), schemaVersion: 2 }, /schema|version|format/i);
for (const field of ['joints', 'members']) {
  rejects('a missing ' + field + ' array', { ...design(), [field]: undefined }, new RegExp(field, 'i'));
  rejects('a non-array ' + field, { ...design(), [field]: {} }, new RegExp(field, 'i'));
}
rejects('a missing joint ID', { ...design(), joints: [{ x: 1, y: 0 }] }, /joint.*(id|name)/i);
rejects('a non-string member ID', { ...design(), members: [{ ...member, id: 4 }] }, /member.*(id|name)/i);
rejects('a duplicate joint ID', { ...design(), joints: [joint(1, 0), joint(2, 0)] }, /duplicate|same id|already|twice/i);
rejects('a duplicate member ID', { ...design(), members: [member, { ...member, material: 'wood' }] }, /duplicate|same id|already|twice/i);
rejects('a non-finite x coordinate', point(Infinity, 0), /finite|coordinate|position|number/i);
rejects('a non-finite y coordinate', point(1, NaN), /finite|coordinate|position|number/i);
rejects('a self-member', { ...design(), members: [{ ...member, a: 'j1' }] }, /itself|same|both ends/i);
rejects('an unknown material', { ...design(), members: [{ ...member, material: 'ice' }] }, /unknown material|ice|unrecognised material/i);
rejects('invalid piers', { ...design(), piers: [1] }, /pier/i);
rejects('an invalid origin', { ...design(), origin: 'other' }, /origin/i);
for (const id of ['left', 'pier']) {
  rejects('a joint ID clashing with ' + id, { ...point(1, 0), joints: [joint(1, 0, id)] }, /duplicate|clash|already|conflict|reserved/i);
}
for (const end of ['a', 'b']) {
  rejects('a missing member end ' + end, { ...design(), members: [{ ...member, [end]: 'missing' }] }, /missing|unknown joint|end|connect/i);
}
rejects('an unbought pier end', { ...bought, piers: [] }, /pier|bought/i);
rejects('a bought pier absent from the scenario', { ...design(), piers: ['other'] }, /pier|slot/i);
rejects('a forbidden material by member ID and display name', stone, /(?=.*m12)(?=.*stone)(?=.*(?:unavailable|not |doesn.t|can.t|cannot|isn.t|allowed|without|no stone))/i);

// Faults at adjacent stages distinguish the first explanation from a generic refusal.
rejects('bad format before a missing end', { ...design(), members: [{ ...unknownEnd, material: 'ice' }] }, /ice|unknown material/i);
rejects('a missing end before an invalid pier purchase', { ...design(), members: [unknownEnd], piers: ['other'] }, /missing|unknown joint/i);
rejects('an invalid pier purchase before a forbidden material', { ...stone, piers: ['other'] }, /pier|slot/i);
rejects('a forbidden material before bad geometry', { ...stone, joints: [joint(8, 0)] }, /stone/i);

const EPS = 1e-9;
for (const [side, at] of Object.entries({
  left: (d: number) => point(-d, 2), right: (d: number) => point(12 + d, 2),
  bottom: (d: number) => point(3, -2 - d), top: (d: number) => point(3, 4 + d),
})) {
  accepts('a joint on the ' + side + ' boundary', at(0));
  accepts('a joint EPS beyond the ' + side + ' boundary', at(EPS));
  rejects('a joint 2 EPS beyond the ' + side + ' boundary', at(2 * EPS), /area|outside|bounds|edge/i);
}

accepts('a joint on an outside anchor', point(-1, 0));
accepts('an outside anchor match within EPS independently on both axes', point(-1 + 0.8e-9, 0.8e-9));
rejects('an outside anchor mismatch at exactly EPS on one axis', point(-1, EPS), /area|outside|bounds|edge/i);
accepts('a joint on a bought outside pier', { ...point(6, -3), piers: ['pier'] });
rejects('a joint on an unbought outside pier', point(6, -3), /area|outside|bounds|edge/i);
for (const material of ['road', 'steel'] as const) {
  const max = MATERIALS[material].maxLength;
  accepts(material + ' at its maximum plus half EPS', span(max + 0.5e-9, material));
  accepts(material + ' at its maximum plus EPS', span(max + EPS, material));
  rejects(material + ' at its maximum plus 2 EPS', span(max + 2e-9, material), /long|length|metres|maximum/i);
}

function sized(d: Design, chars: number) {
  const s = { ...save(), design: d };
  const extra = chars - key(s.id).length - JSON.stringify(s).length;
  s.scenario.name += 'x'.repeat(extra);
  const raw = JSON.stringify(s);
  expect(raw.length + key(s.id).length).toBe(chars);
  return check(d, raw, s.scenario);
}

it('AC-S1-04: accepts exactly 25,000 characters including the key and scenario', () => {
  expect(sized(design(), 25_000)).toStrictEqual({ ok: true, design: design() });
});
it('AC-S1-04: rejects a small design whose full save plus key is one character over', () => {
  refused(sized(design(), 25_001), /size|large|limit|space|25,?000/i);
});
it('AC-S1-04: reports bad geometry before excess size', () => {
  refused(sized(point(20, 0), 25_001), /area|outside|bounds|edge/i);
});

for (const start of ['empty', 'road', 'best', 'last'] as const) {
  it(`AC-S1-04: checks the supplied ${start} design before creating anything`, () => {
    const { store, memory } = fixture();
    const before = new Map(memory.data);
    const input = { ...remix(), start, design: span(3) };
    const original = structuredClone(input);
    refused(store.create(input), /long|length|maximum/i);
    expect(input).toStrictEqual(original);
    unchanged(memory, before);
  });
}

it('AC-S1-04: checks again on every open and never replaces the refused bridge', () => {
  const { store, memory } = fixture(save());
  expect(success(store.open('s1')).design).toStrictEqual(design());
  // Same length and metadata, so even a cached, apparently current index must not bypass the check.
  const raw = JSON.stringify({ ...save(), design: design(9) });
  expect(raw.length).toBe(memory.getItem(key('s1'))!.length);
  memory.data.set(key('s1'), raw);
  const before = new Map(memory.data);
  refused(store.open('s1'), /long|length|maximum/i);
  unchanged(memory, before);
});

it('AC-S1-04: refuses a stored member outside the material rules without rewriting the save', () => {
  const invalid = save();
  invalid.design.members[0].material = 'masonry';
  const { store, memory } = fixture(invalid);
  const before = new Map(memory.data);
  refused(store.open('s1'), /(?=.*stone)(?=.*m12)/i);
  expect(memory.getItem(key('s1'))).toBe(before.get(key('s1')));
  expect(memory.calls).not.toContain('set ' + key('s1'));
  expect(memory.calls).not.toContain('remove ' + key('s1'));
});

it('AC-S1-04: refuses an oversized stored scenario before returning a usable bridge', () => {
  const invalid = save();
  invalid.scenario.name += 'x'.repeat(25_001 - key('s1').length - JSON.stringify(invalid).length);
  const { store, memory } = fixture(invalid);
  const raw = memory.getItem(key('s1'))!;
  expect(raw.length + key('s1').length).toBe(25_001);
  refused(store.open('s1'), /size|large|limit|space|25,?000/i);
  expect(memory.getItem(key('s1'))).toBe(raw);
});
