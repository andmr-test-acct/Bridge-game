// The sandbox's read-only view of your campaign (M22, AC-M22-04). It calls only reads, and never gives a bundled solution:
// a design that's missing, doesn't fit its level, or came from the solution is null.
import type { Design } from '../core/design';
import { designFits } from '../core/level';
import { ALL_LEVELS, levelOpen } from '../levels/packs';
import type { CampaignView } from '../sandbox/campaign-view';
import type { Progress } from './progress';

export function campaignView(progress: Progress): CampaignView & { offered(id: string): Design | null } {
  const levelOf = (id: string) => ALL_LEVELS.find((l) => l.id === id);
  const offered = (id: string, design: Design | null | undefined) => {
    const level = levelOf(id);
    return level && design && design.origin !== 'solution' && designFits(design, level) ? design : null;
  };
  return {
    stars: (id) => (levelOf(id) ? progress.stars(id) : 0),
    ownStars: (id) => (levelOf(id) ? progress.ownStars(id) : 0),
    // Progress already hands out copies.
    best: (id) => offered(id, progress.best(id)?.design),
    last: (id) => offered(id, progress.last(id)),
    offered: (id) => progress.stars(id) > 0
      ? offered(id, progress.best(id)?.design ?? progress.lastPass(id) ?? (progress.assistedStars(id) ? progress.last(id) : null))
      : null,
    levelOpen: (id) => levelOpen(id, progress),
  };
}
