import type { Place, Screen } from '../game';
import type { Progress } from '../storage/progress';
import { signsOpen } from '../ui/start-state';

export const WHATS_NEW_KEY = 'bridge-game.whats-new';
export const NEW_SECTIONS = ['discover', 'create', 'survive'] as const;
type Section = (typeof NEW_SECTIONS)[number];

export class WhatsNew {
  card = false;
  // One character per section visited, plus ! once the card has been shown.
  private seen = '';
  private shown: boolean;

  constructor(private progress: Pick<Progress, 'stars'>, private storage: Pick<Storage, 'getItem' | 'setItem'> | null) {
    try {
      this.seen = storage?.getItem(WHATS_NEW_KEY) ?? '';
    } catch {
      // The session can still remember visits.
    }
    this.shown = signsOpen(progress) || this.seen.includes('!');
  }

  passed(): void {
    if (this.shown || !signsOpen(this.progress)) return;
    this.shown = this.card = true;
    this.remember('!');
  }

  closeCard(): void {
    this.card = false;
  }

  isNew(section: Section): boolean {
    return signsOpen(this.progress) && !this.seen.includes(section[0]);
  }

  opened(section: Section): void {
    if (this.isNew(section)) this.remember(section[0]);
  }

  visit(screen: Screen, place: Place): void {
    if (screen === 'destroy') this.opened('survive');
    if (screen === 'discover' || (screen === 'build' && place.kind === 'discover')) this.opened('discover');
    if (screen === 'sandbox' || (screen === 'build' && (place.kind === 'sandbox' || place.kind === 'sandbox-save'))) this.opened('create');
  }

  private remember(mark: string): void {
    this.seen += mark;
    try {
      this.storage?.setItem(WHATS_NEW_KEY, this.seen);
    } catch {
      // Keep the mark in memory if it can't be saved.
    }
  }
}
