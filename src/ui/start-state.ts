// What the opening and the level selection say, worked out from saved progress (M20c, AC-M20-01, 03, 08). No DOM, no browser globals; reading
// it never writes to the save. It follows the levels in the game: no level count is typed here.
import { PACKS, levelOpen, type PackDef } from '../levels/packs';
import type { Progress } from '../storage/progress';

export interface StartState {
  /** `new`: no star and no saved bridge; `complete`: no open level without a star is left. */
  kind: 'new' | 'continue' | 'complete';
  /** The level Continue opens: `index` counts across the packs (what `openLevel` takes), `number` within its pack. */
  next: { index: number; id: string; number: number; name: string; pack: string } | null;
  stars: { earned: number; withHelp: number; total: number };
  master: boolean;
}

export function startState(progress: Progress, packs: readonly PackDef[] = PACKS): StartState {
  let next: StartState['next'] = null;
  let index = 0;
  let earned = 0;
  let withHelp = 0;
  let played = false;
  for (const pack of packs) {
    pack.levels.forEach((level, i) => {
      const { id, name } = level;
      const stars = progress.stars(id);
      earned += stars;
      withHelp += stars - progress.ownStars(id);
      const saved = progress.last(id);
      if (stars || saved?.members.length || saved?.piers?.length) played = true;
      if (!next && !stars && levelOpen(id, progress, packs)) next = { index, id, number: i + 1, name, pack: pack.id };
      index++;
    });
  }
  const total = 3 * index;
  const kind = !next ? 'complete' : played ? 'continue' : 'new';
  return { kind, next, stars: { earned, withHelp, total }, master: kind === 'complete' && earned === total && !withHelp };
}

/** Discover, Create and Survive open once levels 1 and 2 each have a star (M27, AC-M27-08). */
export const signsOpen = (progress: Pick<Progress, 'stars'>, packs: readonly PackDef[] = PACKS): boolean =>
  packs.find((p) => p.id === 'main')!.levels.slice(0, 2).every((l) => progress.stars(l.id));

/** What Continue goes back to: the last bridge you changed (M24). */
export type Resume =
  | ({ kind: 'level' } & NonNullable<StartState['next']>)
  | { kind: 'free'; site?: string }
  | { kind: 'save'; saveId: string; name: string };

/** Null without one, or when it can't be opened. `saveName` is null for a sandbox save that can't be. */
export function resumeTarget(progress: Progress, saveName: (id: string) => string | null, packs: readonly PackDef[] = PACKS): Resume | null {
  const last = progress.lastBridge;
  if (!last) return null;
  if (last.kind === 'free') return last;
  if (last.kind === 'save') {
    const name = saveName(last.id);
    return name === null ? null : { kind: 'save', saveId: last.id, name };
  }
  let index = 0;
  for (const pack of packs) {
    for (const [i, { id, name }] of pack.levels.entries()) {
      if (id === last.id) return levelOpen(id, progress, packs) ? { kind: 'level', index, id, number: i + 1, name, pack: pack.id } : null;
      index++;
    }
  }
  return null;
}

/** Golden Hour once every level of the main pack has a star, with or without help (AC-M20-08). */
export const selectorLight = (progress: Progress, packs: readonly PackDef[] = PACKS): 'morning' | 'golden' =>
  packs.find((p) => p.id === 'main')!.levels.every((l) => progress.stars(l.id)) ? 'golden' : 'morning';

/** The words once every open level is passed (AC-M20-03); `how` is empty when it isn't shown. */
export function startMessage({ stars: { earned, withHelp, total }, master }: StartState): { title: string; stars: string; how: string } {
  if (master) return { title: 'Master builder!', stars: `All ${total} stars earned on your own`, how: '' };
  return {
    title: 'Every bridge built!',
    stars: `${earned} of ${total} stars${withHelp ? ` · ${withHelp} earned with help` : ''}`,
    how: earned === total && withHelp ? `Earn the half-filled ${withHelp === 1 ? 'one' : 'ones'} on your own to become a Master builder.` : '',
  };
}
