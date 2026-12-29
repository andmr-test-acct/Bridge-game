// The toolbar’s prices, cues and one-time Mirror introduction. No page or DOM.
import { memberLength } from '../core/design';
import { MATERIAL_IDS, MATERIALS, type MaterialId } from '../core/materials';
import type { Game } from '../game';
import { FIX_WORDS } from './fix-words';
import { money } from '../scoring/best';
import type { LevelSpec } from '../core/level';
import { packOf } from '../levels/packs';

/** The main pack's toolbar: every material, the level's unavailable ones locked (as before M18). */
const MAIN_BUTTONS: readonly MaterialId[] = ['road', 'wood', 'steel', 'cable'];

/**
 * The material buttons a level's toolbar shows, in material-table order (M18a1, AC-M18-06). A pack with 'all-materials' (main,
 * the sandbox, a custom level) shows the four, and the level's unavailable ones are locked; one with 'own-materials' shows only
 * the level's own, and always Road, since wheels roll only on Road.
 */
export function toolbarMaterials(level: Pick<LevelSpec, 'id' | 'materials'>): MaterialId[] {
  // A free-build site or a sandbox save: its own, Stone included (M22, AC-M22-09; S14).
  if (level.id.startsWith('sandbox')) return MATERIAL_IDS.filter((id) => level.materials.includes(id));
  if (packOf(level.id)?.toolbar !== 'own-materials') return [...MAIN_BUTTONS];
  return MATERIAL_IDS.filter((id) => id === 'road' || level.materials.includes(id));
}

type Kind = '' | 'place' | 'erase' | 'piece' | 'joint' | 'pick';

export class ToolState {
  private readonly done = new Set<Kind>();
  private count = 0;
  private kind: Kind = '';
  /** The picked piece's material and ID, as last seen. */
  private name?: string;
  private pickedId?: string;
  private joints = '';
  fixing: '' | 'on' | 'end' = '';
  private until = 0;
  undoing = false;
  mirrorDue = false;
  private last: { flip: string; plain: string; revision: number } | null = null;
  saidChange = '';
  changeNumber = 0;
  constructor(private readonly game: Game) {}

  reset(): void {
    this.done.clear();
    this.fixing = '';
    this.last = null;
    this.mirrorDue = false;
    this.count = this.game.editor.design.members.length;
    this.kind = '';
  }

  private get picked() {
    const { builder: b, editor: e } = this.game;
    return b.tool === 'select' && b.selection?.kind === 'member' ? e.design.members.find((m) => m.id === b.selection!.id) : undefined;
  }

  private get kindNow(): Kind {
    const { builder: b } = this.game;
    if (b.placing) return 'place';
    if (b.tool === 'erase') return 'erase';
    if (this.picked) return 'piece';
    if (b.selection?.kind === 'joint') return 'joint';
    return b.tool === 'select' && !b.selection ? 'pick' : '';
  }

  get prices() {
    const { builder: b, editor: e, level } = this.game;
    const p = this.picked;
    const len = p ? memberLength(p, e.positions()) : 0;
    return toolbarMaterials(level).map((id) => {
      const m = MATERIALS[id];
      const locked = !level.materials.includes(id);
      const on = !locked && (p ? p.material === id : b.tool === 'build' && b.material === id);
      const tooLong = !locked && !!p && !on && len > m.maxLength + 1e-6;
      const by = p ? e.costWithMaterial(p.id, id) - e.cost() : 0;
      let text = `$${m.costPerMetre}/m`;
      if (locked) text = 'Locked';
      else if (p) text = on ? 'Current' : tooLong ? 'Too long' : `${by < 0 ? '−' : '+'}$${Math.abs(by)}`;
      return { id, on, locked, tooLong, text };
    });
  }

  /** A piece placed by hand. */
  placed(): void {
    const { editor: e, progress } = this.game;
    if (e.mirror) return;
    const m = e.design.members.at(-1)!;
    if (m.material === 'road') return;
    const pos = e.positions();
    const key = (flip: boolean) =>
      [m.a, m.b]
        .map((id) => pos.get(id)!)
        .map((p) => `${(flip ? 2 * e.mirrorAxisX - p.x : p.x).toFixed(3)},${p.y.toFixed(3)}`)
        .sort()
        .join() + m.material;
    const now = { flip: key(true), plain: key(false), revision: e.replacement };
    const was = this.last;
    if (was && was.revision === now.revision && was.flip === now.plain && now.flip !== now.plain && !progress.hasSeen('mirror')) this.mirrorDue = true;
    this.last = now;
  }

  update(): void {
    const { builder: b, editor: e, progress, level } = this.game;
    if (e.mirror || this.game.mirrorIntro) {
      if (!progress.hasSeen('mirror')) progress.see('mirror');
    }
    if (e.mirror || this.game.tourShown) this.mirrorDue = false;
    if (this.last?.revision !== e.replacement) {
      this.last = null;
      this.mirrorDue = false;
    }
    const p = this.picked;
    const kind = this.kindNow;
    const { members, joints: at } = e.design;
    const count = members.length;
    const name = p?.material;
    const joints = JSON.stringify(at);
    const id = p?.id;
    const swapped = !this.undoing && this.kind === 'piece' && !!p && this.pickedId === id && this.name !== name;
    if (this.kind === 'place' && count > this.count) this.done.add('place');
    if (this.kind === 'erase' && count < this.count) this.done.add('erase');
    if (this.kind === 'pick' && b.selection && b.tool === 'select') this.done.add('pick');
    if (this.kind === 'joint' && kind === 'joint' && joints !== this.joints) this.done.add('joint');
    if (swapped) {
      this.done.add('piece');
      this.changeNumber++;
      const left = level.budget - e.cost();
      // Spending is unlimited in free build and your saved bridges: the cost alone (AC-S14-05).
      const spent = this.game.place.kind.startsWith('sandbox') ? `Cost ${money(e.cost())}` : left < 0 ? `Over by ${money(-left)}` : `${money(left)} left`;
      this.saidChange = `Changed to ${MATERIALS[p.material].name.toLowerCase()}. ${spent}.`;
    }
    const gone = b.tool !== 'select' || this.undoing || this.game.analysis.open || !!this.game.test;
    if (this.fixing === 'on') {
      if (swapped) {
        this.fixing = 'end';
        this.until = Date.now() + 3000;
        setTimeout(() => this.game.poke(), 3010);
      } else if (gone) this.fixing = '';
    } else if (this.fixing === 'end' && (gone || swapped || this.pickedId !== id || Date.now() >= this.until)) this.fixing = '';
    this.kind = kind;
    this.count = count;
    this.name = name;
    this.pickedId = id;
    this.joints = joints;
  }

  get line(): { text: string; at: 'top' | 'bottom' } | null {
    const g = this.game;
    const { builder: b, editor: e } = g;
    if (g.screen !== 'build' || g.test || g.analysis.open || g.quietNews) return null;
    const tap = b.pointerType === 'mouse' ? 'Click' : 'Tap';
    const p = this.picked;
    const name = p ? MATERIALS[p.material].name : '';
    const pickedLine = `${name} picked. Choose a material to change it.`;
    if (this.fixing) return { at: 'bottom', text: this.fixing === 'end' ? `Changed to ${name.toLowerCase()}.` : p ? pickedLine : `${tap} a piece to change its material.` };
    if (b.telling) return null;
    const kind = this.kindNow;
    if (!kind || this.done.has(kind)) return null;
    const text = {
      place: `${tap} where the ${MATERIALS[b.material].name.toLowerCase()} ends.${e.mirror ? ' Mirror copies it across the middle.' : ''}`,
      erase: `${tap} a piece to remove it.`,
      piece: pickedLine,
      joint: 'Joint picked. Drag it to move it.',
      pick: `${tap} a piece or a joint to pick it.`,
    }[kind];
    return { at: 'top', text };
  }
}

export const offersPick = (tip: { title: string; text: string }): boolean => tip.text === 'Try a stronger material.' || tip.text === FIX_WORDS.budget[1];
