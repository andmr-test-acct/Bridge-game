import { PACKS } from '../levels/packs';
import type { CampaignView } from './campaign-view';

export function eligible(view: CampaignView, levelId: string): boolean {
  return view.levelOpen(levelId) && view.stars(levelId) >= 1;
}

export function catalogue(view: CampaignView) {
  return PACKS.flatMap(pack => pack.levels.flatMap(({ id, name }, index) =>
    eligible(view, id) ? [{ packId: pack.id, levelId: id, name, position: index + 1 }] : []));
}
