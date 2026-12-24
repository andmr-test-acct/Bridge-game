import { vi } from 'vitest';
import type { Design } from '../../../src/core/design';
import type { CampaignView } from '../../../src/sandbox/campaign-view';

// M22 owns CampaignView. Keep the fake inferred until its type lands.
// Deliberately return the supplied objects so a shared reference is observable.
export function campaign(best: Design | null = null, last: Design | null = null) {
  const stars = new Map<string, 0 | 1 | 2 | 3>();
  const closed = new Set<string>();
  const view = {
    levelOpen: (id: string) => !closed.has(id),
    stars: (id: string) => stars.get(id) ?? 0,
    ownStars: (_id: string) => 0 as const,
    best: vi.fn((_id: string) => best),
    last: vi.fn((_id: string) => last),
  } satisfies CampaignView;
  return { view, stars, closed };
}
