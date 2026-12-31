// Discover's part of the game (M26): the splash, the open bridge's About panel, your kept changes, Restore and Export.
// DOM-free.
import { parseDesign, serializeDesign, type Design } from '../core/design';
import { BRIDGES, type DiscoverBridge } from '../discover/bridges';
import type { Game } from '../game';
import { analyseDesign } from '../physics/static/analyse';
import { saveCopy } from '../sandbox/save-copy';
import type { Result, SandboxStorage } from '../sandbox/store';

export const DISCOVER_KEY = 'bridge-game.discover.';

export class Discover {
  /** The words over the three cards; up each time you come from the opening screen. */
  splash = false;
  aboutOpen = true;
  /** Your changes, kept here too for when storage can't be written. */
  private readonly kept = new Map<string, string>();

  constructor(private readonly game: Game, private readonly storage: SandboxStorage | undefined, private readonly emit: () => void) {}

  find(id: string): DiscoverBridge | undefined {
    return BRIDGES.find((b) => b.id === id);
  }

  /** The bridge that's open, or null. */
  get bridge(): DiscoverBridge | null {
    const { place } = this.game;
    return (place.kind === 'discover' && this.find(place.id)) || null;
  }

  /** From the opening screen: the cards, under the splash. */
  enter(): void {
    this.splash = true;
    this.game.navigate('discover');
  }

  closeSplash(): void {
    this.splash = false;
    this.emit();
  }

  open(id: string): void {
    this.game.navigate('build', { kind: 'discover', id });
  }

  setAbout(open: boolean): void {
    this.aboutOpen = open;
    this.emit();
  }

  /** Your version of a bridge, or null where you have none that can be read. */
  saved(bridge: DiscoverBridge): Design | null {
    try {
      const raw = this.kept.get(bridge.id) ?? this.storage?.getItem(DISCOVER_KEY + bridge.id);
      return raw ? parseDesign(raw, { anchorIds: bridge.level.anchors.map((a) => a.id) }) : null;
    } catch {
      return null;
    }
  }

  save(id: string, design: Design): void {
    const raw = serializeDesign(design);
    this.kept.set(id, raw);
    try {
      this.storage?.setItem(DISCOVER_KEY + id, raw);
    } catch {
      // Blocked or full: it's kept for this session.
    }
  }

  /** The bridge as it really stands, as one step that Undo takes back. */
  restore(): void {
    const { game, bridge } = this;
    if (!bridge || game.test) return;
    const original = serializeDesign(bridge.design);
    if (serializeDesign(game.editor.design) === original) return;
    game.builder.cancel();
    game.editor.loadDesign(original);
  }

  /** A named Sandbox bridge with your version and your vehicle. */
  export(name: string): Result<{ id: string }> {
    const { game, bridge } = this;
    if (!bridge || !game.sandboxStore) return { ok: false, reason: "Saved bridges can't be used here." };
    return saveCopy(game.sandboxStore, { level: bridge.level, packId: 'discover', name, design: game.editor.design, vehicle: game.vehicleChoice });
  }

  /** The result's second line: the piece under most strain with your vehicle, as Force Analysis works it out. */
  stressLine(): string {
    const worst = analyseDesign(this.game.vehicleLevel, this.game.editor.design, { loadCase: 'envelope' }).critical;
    const percent = (worst?.utilisation ?? NaN) * 100;
    return Number.isFinite(percent) ? `Highest stress ${Math.round(percent)}%` : "Highest stress: can't be worked out for this shape";
  }
}
