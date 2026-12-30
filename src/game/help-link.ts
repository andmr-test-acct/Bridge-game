// "What does this mean?" (M32): Help, opened on Reading the forces with one entry outlined. Unlike the Help button's, it also opens over a
// result. DOM-free.
import type { Game } from '../game';

export const HELP_LINK = 'What does this mean?';

export class HelpLink {
  /** The title of the entry to outline, while Help is open from a link. */
  entry: string | null = null;

  constructor(private readonly game: Game) {}

  open(entry: string): void {
    this.entry = entry;
    this.game.setHelp(true);
    if (!this.game.helpOpen) this.entry = null;
  }
}
