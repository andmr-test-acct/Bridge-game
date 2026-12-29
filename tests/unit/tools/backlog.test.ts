import { describe, expect, it } from 'vitest';
import { backlogPage, parseCards } from '../../../tools/lib/backlog';

const line = (id: string, data: object) => JSON.stringify({ notice: 'data', id, version: 1, data: { cat: 'enjoy', type: 'idea', stage: 'next', rank: 1, title: id, ...data } });

describe('the backlog copy', () => {
  it('reads cards from a saved list and skips other lines', () => {
    expect(parseCards(['notice', line('B-001', {}), ''].join('\n')).map((c) => c.id)).toEqual(['B-001']);
  });
  it('keeps the board order, and escapes what would break a table', () => {
    const page = backlogPage(parseCards([line('B-001', { rank: 2 }), line('B-002', { title: 'a | b', deps: ['B-001'], note: 'one\ntwo' })].join('\n')), '2026-12-28');
    expect(page.indexOf('B-002 |')).toBeLessThan(page.indexOf('| B-001 |'));
    expect(page).toContain('| B-002 | a \\| b | Survive | idea |  |  | one two Waits for B-001. |');
    expect(page).toContain('## Now (0)\n\nNothing here.');
  });
  it('refuses a stage or category it does not know, so no card is dropped unseen', () => {
    expect(() => backlogPage(parseCards(line('B-009', { stage: 'soon' })), '2026-12-28')).toThrow('B-009');
  });
});
