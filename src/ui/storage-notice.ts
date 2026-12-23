// The one notice about saving (M21, AC-M21-07): only the highest message that applies. No DOM.
import type { Progress } from '../storage/progress';

export type SaveState = Pick<Progress, 'newer' | 'available' | 'failed' | 'note'>;

/** `emptied`: the open level's saved bridge couldn't be used; `stars`: that level's. */
export function storageNotice(s: SaveState, emptied: boolean, stars: number): string {
  if (s.newer) return "Your progress is from a newer version of the game. It's safe, but nothing you do here will be saved.";
  if (!s.available) return "Progress can't be saved in this browser";
  if (s.failed) return "Your latest progress isn't saved. This browser's storage is full or blocked.";
  if (emptied) return `Your saved bridge here couldn't be read, so you're starting empty.${stars ? ' Your stars are safe.' : ''}`;
  if (s.note === 'records') return "Some saved progress couldn't be read. The rest is safe.";
  if (s.note) return "Your saved progress couldn't be read, so you're starting again. A copy has been kept.";
  return '';
}
