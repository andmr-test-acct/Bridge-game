// The engineer's badge: a gold hard hat on a purple rosette (M17a; the drawing is docs/design/mockups/m17a-badge.svg).
import { el } from './opening';

const DRAWING =
  '<svg viewBox="0 0 64 64" aria-hidden="true" stroke="#1d1a33" stroke-linejoin="round" stroke-linecap="round"><path d="M20 41l-7 17 8-2 5 6 6-16zM44 41l7 17-8-2-5 6-6-16z" fill="#5a2d82" stroke-width="2.8"/><g transform="translate(0 3)"><path d="M55 26Q60 33.5 51.9 37.5Q52.5 46.5 43.5 45.9Q39.5 54 32 49Q24.5 54 20.5 45.9Q11.5 46.5 12.1 37.5Q4 33.5 9 26Q4 18.5 12.1 14.5Q11.5 5.5 20.5 6.1Q24.5 -2 32 3Q39.5 -2 43.5 6.1Q52.5 5.5 51.9 14.5Q60 18.5 55 26z" fill="#5a2d82" stroke-width="3"/><circle cx="32" cy="26" r="19.5" fill="#fff7e6" stroke-width="2"/></g><g transform="translate(32 31) scale(0.84)"><path d="M-16 7C-16-8-10-15 0-15S16-8 16 7z" fill="#ffd36b" stroke-width="2.8"/><path d="M-9.5-7.5q-2 6-2 13.5M9.5-7.5q2 6 2 13.5" fill="none" stroke-width="2.4"/><path d="M-4.8 6V-16q0-3 4.8-3t4.8 3V6z" fill="#f5a623" stroke-width="2.6"/><path d="M-20 6.5Q0 2 20 6.5q2.5 6-2.5 7Q0 17-17.5 13.5q-5-1-2.5-7z" fill="#f5a623" stroke-width="2.8"/></g></svg>';

/** The words beside it, or the card's spoken name, say what it is, so a screen reader skips the picture. */
export function badge(testId: string): HTMLElement {
  const b = el('span', { class: 'badge', 'data-testid': testId });
  b.innerHTML = DRAWING;
  return b;
}
