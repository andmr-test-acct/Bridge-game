import { afterEach, describe, expect, it, vi } from 'vitest';
import { changeAnnouncement } from '../../../src/ui/toolbar';
import { FakeElement } from '../../support/fake-dom';

describe('material change announcements', () => {
  afterEach(() => vi.useRealTimers());

  it('reads identical edits separately, not refreshes, and quietens the budget only during the announcement', () => {
    vi.useFakeTimers();
    const hud = new FakeElement('div');
    const said = new FakeElement('div');
    const writes = vi.spyOn(said, 'textContent', 'set');
    hud.setAttribute('aria-live', 'polite');
    const announcement = changeAnnouncement(hud as unknown as HTMLElement, said as unknown as HTMLElement);
    const words = 'Changed to steel. $2,360 left.';
    announcement.update(0, '');
    expect(writes).not.toHaveBeenCalled();
    announcement.update(1, words);
    expect(hud.getAttribute('aria-live')).toBe('off');
    expect(said.textContent).toBe(words);
    announcement.update(1, words);
    expect(writes).toHaveBeenCalledTimes(1);
    vi.advanceTimersByTime(400);
    announcement.update(2, words);
    expect(writes).toHaveBeenCalledTimes(2);
    vi.advanceTimersByTime(100);
    expect(hud.getAttribute('aria-live')).toBe('off');
    vi.advanceTimersByTime(400);
    expect(hud.getAttribute('aria-live')).toBe('polite');
    announcement.dispose();
  });
});
