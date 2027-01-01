// AC-S11-02 and 03's rules, on the mounted screen with a stand-in DOM (mount.ts). The real controls are bar.spec.ts's job.
// CONTRACT for the build (docs/acceptance/S11-destroy-buttons.md):
//   "destroy-new-spot" is the Random button (words "Random", aria-label "Random spot"), shown whenever the monster is chosen.
//   "destroy-aim" and "destroy-new-spot" carry aria-pressed, exactly one "true".
//   "destroy-restore" reads "Reset" in the row and on the cards; in the row it has aria-disabled="true" (never `disabled`) while there's nothing to reset,
//   and is otherwise without it or "false". No new saved data, physics or seeds.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { mount, stubDom } from './mount';

beforeEach(stubDom);
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

const monster = () => {
  const m = mount();
  m.pick('monster');
  return m;
};
/** Which of the pair is chosen. */
const chosen = (m: ReturnType<typeof mount>) => [m.pressed('aim'), m.pressed('new-spot')];
const AIM = ['true', 'false'], RANDOM = ['false', 'true'];
const greyed = (m: ReturnType<typeof mount>) => m.q('restore').attrs['aria-disabled'] === 'true';

describe('AC-S11-02: Aim and Random', () => {
  it('AC-S11-02: Random is chosen before any call, shown with the monster only, and named "Random spot"', () => {
    const m = mount();
    expect([m.q('aim').hidden, m.q('new-spot').hidden]).toEqual([true, true]);
    m.pick('monster');
    expect([m.q('aim').hidden, m.q('new-spot').hidden, m.q('aim-slider').hidden]).toEqual([false, false, true]);
    expect(m.q('new-spot').textContent).toBe('Random');
    expect(m.q('new-spot').attrs['aria-label']).toBe('Random spot');
    expect(chosen(m)).toEqual(RANDOM);
    expect(m.run().spot).toMatchObject({ aiming: false, shown: false });
  });

  it('AC-S11-02: Aim turns aiming on and pressing it again changes nothing', () => {
    const m = monster();
    m.press('aim');
    expect(chosen(m)).toEqual(AIM);
    expect(m.q('aim-slider').hidden).toBe(false);
    const spot = { ...m.run().spot };
    expect(spot.aiming).toBe(true);
    m.press('aim');
    expect(chosen(m)).toEqual(AIM);
    expect([m.q('aim-slider').hidden, m.run().spot]).toEqual([false, spot]);
  });

  it('AC-S11-02: Random while aiming turns aiming off, so the next spot is a surprise', () => {
    const m = monster();
    m.press('aim');
    m.press('new-spot');
    expect(chosen(m)).toEqual(RANDOM);
    expect(m.run().spot).toMatchObject({ aiming: false, shown: false });
    expect(m.q('aim-slider').hidden).toBe(true);
    expect(m.run().frame).toBe(0);
  });

  it('AC-S11-02: tapping the scene still chooses Aim', () => {
    const m = monster();
    m.tap(5);
    expect(chosen(m)).toEqual(AIM);
    expect(m.run().spot).toMatchObject({ aiming: true, at: 5 });
  });

  it('AC-S11-02: Random again with no ring changes nothing and never fires', () => {
    const m = monster();
    const before = { ...m.run().spot };
    m.press('new-spot');
    m.press('new-spot');
    expect(m.run().spot).toEqual(before);
    expect(m.run()).toMatchObject({ phase: 'ready', frame: 0 });
    expect(chosen(m)).toEqual(RANDOM);
  });

  it('AC-S11-02: Random again with the ring showing moves it to the next spot, and fires nothing', () => {
    const m = monster();
    m.press('shake');
    m.toCard();
    m.press('restore');
    const before = m.run().spot;
    expect(before, 'fixture check: the ring shows').toMatchObject({ shown: true, aiming: false });
    m.press('new-spot');
    expect(m.run().spot).toMatchObject({ shown: true, aiming: false });
    expect(m.run().spot.at).not.toBe(before.at);
    expect(m.run()).toMatchObject({ phase: 'ready', frame: 0 });
    expect(chosen(m)).toEqual(RANDOM);
  });

  for (const [choice, id, expected] of [['Aim', 'aim', AIM], ['Random', 'new-spot', RANDOM]] as const)
    it(`AC-S11-02: ${choice} stays through Reset, Edit and a change of disaster, and a new bridge starts at Random`, () => {
      const m = monster();
      // Aim first, so that Random is a choice made and not only the start.
      m.press('aim');
      m.press(id);
      m.press('shake');
      m.step(60);
      m.press('restore');
      expect(chosen(m), 'after Reset').toEqual(expected);
      m.press('edit');
      m.press('done-edit');
      expect(chosen(m), 'after Edit').toEqual(expected);
      m.pick('quake');
      m.pick('monster');
      expect(chosen(m), 'after a change of disaster').toEqual(expected);
      m.press('bridge');
      // Revised 2027-01-01 (the user agreed)
      m.press('group-ready');
      const starter = m.q('group-ready-items').children.flatMap(c => c.children).find(c => c.textContent === 'Starter bridge')!;
      starter.dispatch('click');
      // Revised 2026-12-27 (a new bridge starts afresh; the user agreed)
      expect(chosen(m), 'after a change of bridge').toEqual(RANDOM);
      expect(m.run().spot.aiming).toBe(false);
    });

  it('AC-S11-02: the choice goes back to Random when you leave Destroy it', () => {
    const m = monster();
    m.press('aim');
    m.ui.back();
    m.ui.update();
    expect(m.game.destroy, 'fixture check: left').toBeNull();
    m.game.navigate('destroy', { kind: 'sandbox-copy' });
    m.ui.update();
    m.pick('monster');
    expect(chosen(m)).toEqual(RANDOM);
  });
});

describe('AC-S11-03: Reset', () => {
  it('AC-S11-03: reads Reset and is greyed before the first call, when a press does nothing', () => {
    const m = mount();
    expect(m.q('restore').textContent).toBe('Reset');
    expect(greyed(m)).toBe(true);
    expect(m.q('restore').disabled, 'still focusable').toBe(false);
    const test = m.game.test, run = m.run();
    m.press('restore');
    expect(m.game.test, 'it took the press: the bridge was rebuilt').toBe(test);
    expect(m.run()).toBe(run);
  });

  it('AC-S11-03: can be pressed from a call until Reset, then is greyed again, and does what Put it back did', () => {
    const m = mount();
    m.press('shake');
    expect(greyed(m), 'while it shakes').toBe(false);
    m.toCard();
    expect(m.all('restore').length, 'fixture check: the card has one too').toBe(2);
    for (const b of m.all('restore')) expect(b.textContent).toBe('Reset');
    expect(greyed(m), 'on the card').toBe(false);
    m.press('back');
    expect(greyed(m), 'after the card is closed').toBe(false);
    m.press('restore');
    expect(m.run()).toMatchObject({ phase: 'ready', frame: 0, tally: { broken: 0, pieces: 24 } });
    expect(greyed(m), 'after Reset').toBe(true);
  });

  it('AC-S11-03: is greyed after Edit, and can be pressed when Edit calls at once', () => {
    const m = mount();
    m.press('shake');
    m.step(30);
    m.press('edit');
    m.press('done-edit');
    expect(greyed(m)).toBe(true);
    m.press('shake');
    expect(greyed(m)).toBe(false);
  });
});
