// M33 [Logic]: what each load case says (AC-M33-02), a joint's forces on the panel (AC-M33-04), and the numbers behind the words
// (AC-M33-06). Contract: support/words.ts.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { parseLevelSpec } from '../../../src/core/level';
import { Game } from '../../../src/game';
import today from '../../fixtures/m23/forces-today.json';
import numbers from '../../fixtures/m33/forces-numbers.json';
import kingPost from '../../fixtures/designs/m4-king-post.json';
import kingLevel from '../../fixtures/levels/m4-analysis.json';
import { BRIDGES, levelOf, type Bridge } from './support/bridges';
import { mount, shownUnder, stubDocument, type El } from './support/panel';
import { BALANCED, OWN_WEIGHT, PIECE_WORDS, SELF_TEXT, over, wholeCrossing } from './support/words';

function open(b: Bridge) {
  const game = new Game();
  game.openCustom(levelOf(b.level));
  game.editor.loadDesign(JSON.stringify(b.design()));
  game.analysis.setOpen(true);
  game.analysis.setView('all');
  return game;
}

describe('AC-M33-02: each choice says what it shows', () => {
  for (const [name, b] of Object.entries(BRIDGES))
    it(`AC-M33-02: ${name}: Whole crossing, Just its own weight and Vehicle in one place`, () => {
      const game = open(b);
      const v = game.analysis;
      const critical = v.stableResult!.critical!;
      expect(critical.kind === 'anchor', 'fixture check: what is hardest').toBe(b.support);
      expect(v.stableResult!.vehicleS, 'fixture check: a vehicle is on it').not.toBeNull();
      expect(v.explainer()).toBe(wholeCrossing(b.the, critical.utilisation, b.support));
      if (!b.support) expect(v.explainer()).not.toMatch(/soft ground/i);
      v.setLoadCase('self-weight');
      expect(v.explainer()).toBe(SELF_TEXT);
      v.setLoadCase('vehicle');
      v.setPosition(0.4);
      const where = v.positionText(0.4);
      expect(where, 'fixture check').toMatch(/^front wheels/);
      // Two trucks: the criteria don't say "its" or "their".
      const its = b.the === 'trucks' ? '(its|their)' : 'its';
      expect(v.explainer()).toMatch(new RegExp(`^The bridge's own weight, and the ${b.the} with ${its} ${where}\\.$`));
    });

  it('AC-M33-02: (fixture check) the worked example: a car, the hardest piece at 132% of its limit', () => {
    expect(Math.round(open(BRIDGES['a car, a piece hardest']).analysis.stableResult!.critical!.utilisation * 100)).toBe(132);
  });

  it('AC-M33-02: (fixture check) the worked example: a soft ground support at 122%', () => {
    expect(Math.round(open(BRIDGES['a truck, a support hardest']).analysis.stableResult!.critical!.utilisation * 100)).toBe(122);
  });
});

describe('AC-M33-04: a joint’s forces', () => {
  beforeEach(() => void stubDocument());
  afterEach(() => vi.unstubAllGlobals());

  const king = () => {
    const game = new Game(parseLevelSpec(kingLevel));
    game.editor.loadDesign(JSON.stringify(kingPost));
    game.analysis.setOpen(true);
    game.analysis.setView('all');
    game.analysis.setLoadCase('vehicle');
    game.analysis.setPosition(0.3); // the car's front axle presses on J1
    return game;
  };
  /** Select a joint with a press on it, and give the panel. */
  const select = (game: Game, id: string) => {
    const at = game.editor.positions().get(id)!;
    game.builder.setTool('select');
    game.builder.pointerDown({ world: at, pxToWorld: 0.01, pointerType: 'mouse' });
    game.builder.pointerUp({ world: at, pxToWorld: 0.01, pointerType: 'mouse' });
    const m = mount(game);
    m.panel.update();
    expect(game.analysis.info().fbd?.joint, 'fixture check').toBe(id);
    return m;
  };
  const rows = (m: ReturnType<typeof mount>, kind: string) => m.all('fbd-row').filter((r) => r.getAttribute('data-kind') === kind);
  const balanced = (m: ReturnType<typeof mount>) => shownUnder(m.one('fbd-panel')).filter((e) => e.textContent === BALANCED);

  it('AC-M33-04: the title, the weight and its parts, and a piece’s row', () => {
    const game = king();
    const m = select(game, 'J1');
    const fbd = game.analysis.info().fbd!;
    expect((m.one('fbd-panel').children[0] as El).textContent).toBe('Forces at joint J1');
    const load = rows(m, 'load');
    expect(load).toHaveLength(1);
    const arrow = fbd.arrows.find((a) => a.kind === 'load')!;
    expect(load[0].textContent).toMatch(new RegExp(`^Weight here: ${Math.hypot(arrow.fx, arrow.fy).toFixed(2)} kN, acts down `));
    const parts = m.all('fbd-load-part').map((e) => e.textContent);
    expect(fbd.loadParts.map((p) => p.kind), 'fixture check').toEqual(['self-weight', 'wheel']);
    expect(parts).toEqual([`${OWN_WEIGHT}: ${Math.abs(fbd.loadParts[0].fy).toFixed(2)} kN`, `Car, front axle: ${Math.abs(fbd.loadParts[1].fy).toFixed(2)} kN`]);
    const members = rows(m, 'member');
    expect(members.length).toBeGreaterThan(1);
    for (const row of members) {
      const id = row.getAttribute('data-id')!;
      const state = game.analysis.memberInfo(id)!.state;
      expect(row.textContent).toMatch(new RegExp(`^${id} \\([A-Za-z ]+, ${PIECE_WORDS[state]}\\): \\d+\\.\\d\\d kN, (pulls J1 toward|pushes J1 away from|carries no force).*\\[Fx -?\\d+\\.\\d\\d, Fy -?\\d+\\.\\d\\d\\]$`));
    }
    expect([m.one('fbd-sum-x').textContent, m.one('fbd-sum-y').textContent]).toEqual(['ΣFx = 0.00 kN', 'ΣFy = 0.00 kN']);
  });

  it('AC-M33-04: a slack piece is loose', () => {
    const game = king();
    const real = game.analysis.memberInfo.bind(game.analysis);
    game.analysis.memberInfo = (id) => (id === 'M1' ? { ...real(id)!, state: 'slack' } : real(id));
    const m = select(game, 'J1');
    expect(rows(m, 'member').find((r) => r.getAttribute('data-id') === 'M1')!.textContent).toMatch(/^M1 \([A-Za-z ]+, loose\): /);
  });

  it('AC-M33-04: a support’s row starts "From the support"', () => {
    const game = king();
    const m = select(game, 'A1');
    const support = rows(m, 'reaction');
    expect(support).toHaveLength(1);
    expect(support[0].textContent).toMatch(/^From the support: \d+\.\d\d kN, pushes [a-z ]+ +\[Fx /);
  });

  it('AC-M33-04: "These forces cancel out" shows under the sums, only when both read 0.00', () => {
    const at = (sumFx: number, sumFy: number) => {
      const game = king();
      const real = game.analysis.freeBody.bind(game.analysis);
      game.analysis.freeBody = (j) => {
        const f = real(j);
        return f && { ...f, sumFx, sumFy };
      };
      return select(game, 'J1');
    };
    for (const [x, y] of [[0, 0], [0.004, -0.004]]) {
      const m = at(x, y);
      expect(balanced(m), `${x}, ${y}`).toHaveLength(1);
      const order = shownUnder(m.one('fbd-panel'));
      expect(order.indexOf(balanced(m)[0]), 'under the sums').toBeGreaterThan(order.indexOf(m.one('fbd-sum-y')));
    }
    for (const [x, y] of [[0.006, 0], [0, -0.02], [1, 1]]) expect(balanced(at(x, y)), `${x}, ${y}`).toHaveLength(0);
  });

  it('AC-M33-04: above 100% the bar counts the pieces "over the limit (drawn thick)"', () => {
    const game = open(BRIDGES['a car, a piece hardest']);
    const m = mount(game);
    m.panel.update();
    const n = game.analysis.info().members.filter((p) => p.utilisation > 1).length;
    expect(n, 'fixture check').toBeGreaterThan(0);
    expect(m.one('analysis-overloaded').textContent).toBe(over(n));
  });
});

describe('AC-M33-06: nothing else changes', () => {
  it('AC-M33-06: every number fingerprint in forces-today.json is the one recorded before M33, however the words are recorded again', () => {
    const now = Object.fromEntries(Object.entries(today as Record<string, { numbers: string }>).map(([k, v]) => [k, v.numbers]));
    expect(Object.keys(now)).toHaveLength(35);
    expect(now).toEqual(numbers);
  });
});
