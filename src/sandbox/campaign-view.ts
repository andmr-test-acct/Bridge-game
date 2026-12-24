// What the sandbox may know of your campaign: reads only (M22; docs/architecture/2026-12-sandbox.md §5). A type, so that
// nothing here can reach the progress. The game supplies it (src/storage/campaign-view.ts).
import type { Design } from '../core/design';

export interface CampaignView {
  /** The most stars, with or without help. */
  stars(levelId: string): 0 | 1 | 2 | 3;
  ownStars(levelId: string): 0 | 1 | 2 | 3;
  /** Your best design: a copy, or null where there's none to offer. */
  best(levelId: string): Design | null;
  /** Your last design: a copy, or null where there's none to offer. */
  last(levelId: string): Design | null;
  levelOpen(levelId: string): boolean;
}
