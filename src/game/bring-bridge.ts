import type { Game, Place, Screen } from '../game';
import { designFits } from '../core/level';
import { defaultChoice } from '../core/vehicles';
import { BRIDGES } from '../discover/bridges';
import { ALL_LEVELS, packOf } from '../levels/packs';
import { saveCopy } from '../sandbox/save-copy';
import { readyOf } from '../sandbox/starter';
import { signsOpen } from '../ui/start-state';

export class BringBridge {
  editing: Pick<Game, 'editor' | 'builder'> | null = null;
  private trip: { index: number; copy: NonNullable<ReturnType<BringBridge['resultCopy']>>; back: () => void } | null = null;

  constructor(private readonly game: Game, private readonly changed: () => void) {}

  private resultCopy() {
    if (!this.available) return null;
    const { level, test, vehicleChoice } = this.game;
    const design = test!.design;
    if (!designFits(design, level)) return null;
    return { id: 'result:' + level.id, level, name: level.name ?? level.id,
      packId: packOf(level.id)!.id, design, vehicle: vehicleChoice };
  }

  get available(): boolean {
    const { screen, place, result, test, progress } = this.game;
    return screen === 'build' && place.kind === 'level' && !!result?.passed &&
      !!test && test.design.origin !== 'solution' && signsOpen(progress);
  }

  saveCopy(name: string) {
    const copy = this.resultCopy();
    const store = this.game.sandboxStore;
    return copy && store ? saveCopy(store, { ...copy, name }) :
      { ok: false as const, reason: "This bridge can't be saved here." };
  }

  ready(id?: string) {
    if (id?.startsWith('level:')) {
      const level = ALL_LEVELS.find(level => 'level:' + level.id === id);
      const design = level && this.game.campaignView.offered(level.id);
      return level && design ? { id, level, design, name: level.name ?? level.id, packId: packOf(level.id)!.id,
        vehicle: defaultChoice(level) } : null;
    }
    if (id?.startsWith('discover:')) {
      const bridge = BRIDGES.find(bridge => 'discover:' + bridge.id === id);
      return bridge ? { ...bridge, id, packId: 'discover', vehicle: bridge.vehicles[0] } : null;
    }
    if (id?.startsWith('result:')) return this.trip?.copy.id === id ? this.trip.copy : null;
    return readyOf(id);
  }

  trySurvive(): void {
    const copy = this.resultCopy();
    if (!copy) return;
    const { game } = this;
    const { place, result, resultScene, test, visitAssisted, tour, guide, expanded, hintsCollapsed, gridNote, beforeTest, editor, builder } = game;
    if (place.kind !== 'level') return;
    const camera = game.keeper?.save();
    const state = { result, resultScene, test, visitAssisted, tour, guide, expanded, hintsCollapsed, gridNote, beforeTest };
    this.trip = { index: place.index, copy, back: () => {
      this.editing = { editor, builder };
      try {
        game.navigate('build', place);
      } finally {
        this.editing = null;
      }
      Object.assign(game, state);
      if (camera !== undefined) game.keeper?.restore(camera);
      this.changed();
    } };
    game.navigate('destroy', { kind: 'sandbox-copy', ready: copy.id });
  }

  /** The browser's Back can arrive through navigation instead of the room's Back button. */
  returnTo(screen: Screen, place: Place): boolean {
    if (!this.trip || !this.game.destroy || screen === 'destroy') return false;
    if (screen === 'build' && place.kind === 'level' && place.index === this.trip.index) {
      this.game.destroy.leave('result');
      this.changed();
      return true;
    }
    this.trip = null;
    return false;
  }

  get returning(): boolean { return !!this.trip; }

  leaveSurvive(to: 'menu' | 'sandbox' | 'result'): void {
    const trip = this.trip;
    this.trip = null;
    if (to === 'result' && trip) trip.back();
    else this.game.navigate(to === 'result' ? 'sandbox' : to);
  }
}
