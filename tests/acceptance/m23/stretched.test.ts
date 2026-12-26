// A piece is squeezed or stretched, never "pulled" (AC-M23-93): the 19 lines of docs/acceptance/M23-toolbar.md, read where the
// player's page gets them. "Pulled apart" stays (it says what stretching does), and so do cables that pull and supports that pull out.
// The full texts around these lines are held by the earlier tests, which tests/m23-updates/stretched-rest.patch changes.
import { describe, expect, it } from 'vitest';
import { diagnose } from '../../../src/learning/diagnosis';
import { BUILD_TIPS, BUTTONS, DEMOS, INTROS, MATERIAL_TIPS, WORDS } from '../../../src/learning/intros';
import { ALL_LEVELS } from '../../../src/levels/packs';
import { CARD_ROWS, cardInput } from '../../support/cards-m13';
import { playOut } from '../../support/diagnosis';
import { wrongAttempt, wrongDesign } from '../../support/wrong-attempts';
import type { SimResult } from '../../../src/physics/dynamic/simulation';
import { failureLine } from '../../../src/scoring/banner';

const levelOf = (id: string) => ALL_LEVELS.find((l) => l.id === id)!;
const card = (row: Parameters<typeof cardInput>[0]) => diagnose(cardInput(row)).card;
/** Stone arch's own wrong attempt: a stone snaps. */
const stone = () => {
  const level = levelOf('stone-arch');
  const design = wrongDesign(level, wrongAttempt('stone-arch'));
  return diagnose({ level, design, ...playOut(level, design as Parameters<typeof playOut>[1]) }).card;
};
const snapped = () => {
  const at = new Map([['a', { x: 0, y: 0 }], ['b', { x: 2, y: 0 }]]);
  const members = [{ id: 'X', a: 'a', b: 'b', material: 'road' }] as Parameters<typeof failureLine>[3]['members'];
  const failure = { memberId: 'X', anchorId: null, material: 'road', mode: 'tension', utilisation: 1.2, vehicleXRatio: 0.5 };
  return failureLine({ outcome: 'lose', reason: 'vehicle_fell', failure } as unknown as SimResult, [], (id) => id, { members, at, road: 0 });
};

const LINES: [n: number, where: string, read: () => string | null | undefined, says: string[]][] = [
  [1, 'after a fall', snapped, ['was stretched too far and snapped.']],
  [2, 'stone, the title', () => stone().title, ["Stone is weak when it's stretched"]],
  [3, 'a piece snapped', () => card('generic-pulled').why, ['This piece was stretched harder than its material can take', 'how hard each piece is stretched depends on the shape of your bridge.']],
  [4, 'the same, The physics', () => card('generic-pulled').physics, ['being pulled apart, and it broke because it was stretched harder than its material can take.']],
  [5, 'the road broke', () => card('deck-overload').why, ['it was stretched or squeezed harder than it can take.']],
  [6, 'the bottom broke, the title', () => card('bottom-chord-tension').title, ['A bridge is stretched hardest along the bottom']],
  [7, 'the bottom broke, the text', () => card('bottom-chord-tension').why, ["that's where its bottom edge is stretched hardest. A taller bridge is stretched much less"]],
  [8, 'the Stone card', () => INTROS.find((i) => i.level === 'stone-arch')!.text, ["Strong when it's squeezed, weak when it's stretched."]],
  [9, 'River crossing, Why?', () => levelOf('river-crossing').hints!.why![0], ['squeezed along the top and stretched along the bottom.']],
  [10, 'Heavy river, Why?', () => levelOf('heavy-river').hints!.why![0], ['squeezed along the top and stretched along the bottom.']],
  [11, 'Railway truss, Why?', () => levelOf('railway-truss').hints!.why![0], ['the less they are squeezed and stretched.']],
  [12, 'Railway truss, the next Why?', () => levelOf('railway-truss').hints!.why![1], ['The bottom of a bridge is stretched.']],
  [13, 'Railway truss, why it works', () => levelOf('railway-truss').why, ['the less they are squeezed and stretched.']],
  [14, 'Railway truss, the real bridge', () => levelOf('railway-truss').card!.why, ['each piece is only squeezed or stretched.']],
  [15, 'Stone arch, a hint', () => levelOf('stone-arch').hints!.text![0], ['Stone is strong when squeezed but weak when stretched.']],
  [16, 'Stone arch, Why?', () => levelOf('stone-arch').hints!.why![0], ['A flat stone frame gets stretched instead, and snaps.']],
  [17, 'Stone arch, why it works', () => levelOf('stone-arch').why, ['Stone holds only a little when stretched']],
  [18, 'Stone viaduct, Why?', () => levelOf('stone-viaduct').hints!.why![1], ['stone snaps when stretched.']],
  [19, 'Stone viaduct, why it works', () => levelOf('stone-viaduct').why, ['Stone holds only a little when stretched']],
];
/** "Pulled" said of a piece. */
const PULLED = /\bpulled\b(?! (apart|out)\b)/i;

describe('AC-M23-93: a piece is squeezed or stretched', () => {
  it.each(LINES)('AC-M23-93: line %i, %s', (_n, _where, read, says) => {
    const text = read();
    for (const words of says) expect(text).toContain(words);
    expect(text).not.toMatch(PULLED);
  });

  it('AC-M23-93: no level, card, tip or explanation says a piece is pulled; what a cable or the ground does stays', () => {
    const cards = [...CARD_ROWS.map(card), stone()];
    const all = [
      ...ALL_LEVELS.map((l) => [l.id, JSON.stringify([l.name, l.description, l.hints, l.why, l.card])]),
      ...cards.map((c) => [c.title, [c.title, c.what, c.why, c.physics].join(' ')]),
      ['cards and Help', JSON.stringify([INTROS, WORDS, BUILD_TIPS, MATERIAL_TIPS, BUTTONS, DEMOS])],
    ];
    expect(all.filter(([, text]) => PULLED.test(text)).map(([where, text]) => `${where}: ${PULLED.exec(text)!.input.slice(Math.max(0, PULLED.exec(text)!.index - 40), PULLED.exec(text)!.index + 30)}`)).toEqual([]);
    const text = all.map(([, t]) => t).join(' ');
    for (const kept of ['pulled apart', 'a small pull', "it can pull, but it can't push", 'pulls out']) expect(text, `kept: ${kept}`).toContain(kept);
  });
});
