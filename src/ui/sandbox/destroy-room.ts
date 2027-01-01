// Destroy it, behind its screen (S4): the bridge, the run, and which view of it shows: the live run, a replay from its kept frames, a
// card, or Edit. The game draws the run as it draws any replay: the player here gives the frame to show. DOM-free.
import type { EventStrength } from '../../core/event-plan';
import type { Design } from '../../core/design';
import { STARTER } from '../../sandbox/starter';
import { edited, saveCopy } from '../../sandbox/save-copy';
import type { Game } from '../../game';
import { diagnose, type Focus } from '../../learning/diagnosis';
import { DESTROY_WORDS as W, brokeLine, order } from '../../learning/destroy-words';
import type { Moment } from '../../learning/forces';
import { VEHICLE_CHOICES, vehicleWord, type VehicleChoice } from '../../core/vehicles';
import { ReplayPlayer, REPLAY_SLOW_MOTION } from '../../replay/player';
import type { ReplayFrame } from '../../replay/frame';
import { TestSession } from '../test-session';
import { COLLAPSE_FRAMES, DisasterRun, FLIGHT_SECONDS, LEAD_FRAMES } from './disaster-run';

/** Real time beyond this in one frame is dropped, as in a test. */
const MAX_FRAME_SECONDS = 0.25;
/** The run is waiting or shaking, or its card is closed; its replay; its end card; Why did it break?; Edit. */
export type RoomView = 'live' | 'replay' | 'card' | 'why' | 'edit';

/** A replay: its frames, when it began, and with Reduce Motion which still shows (1 to 3), else null. */
interface Clip {
  frames: ReplayFrame[];
  began: number;
  still: number | null;
  /** The moment it's about; `closest` for a closest call. */
  moment: number;
  closest: boolean;
}

/** Shows whatever frame the room gives it. */
class RoomPlayer extends ReplayPlayer {
  constructor(private readonly room: DestroyRoom, run: DisasterRun) {
    super({ make: () => run.sim, sim: run.sim, frames: run.history.frames, frameCount: 1, resultFrame: null, marks: [] });
  }
  override current(): ReplayFrame {
    return this.room.frame;
  }
  override advance(realSeconds: number): number {
    this.room.advance(realSeconds);
    return 0;
  }
}

type Source = NonNullable<ReturnType<Game['bringBridge']['ready']>>;
interface HeldCopy {
  source: Source;
  design: Design;
  vehicle: VehicleChoice;
}

export class DestroyRoom {
  run!: DisasterRun;
  view: RoomView = 'live';
  /** The strength the dock shows chosen: the next shake's. */
  chosen: EventStrength = 'severe';
  clip: Clip | null = null;
  /** The ready-made bridge with your edits, while another bridge is open. */
  private held: HeldCopy | null = null;
  private pending = 0;
  leaveTo: string | null = null;
  /** In Edit: whether Back to Destroy it still has a finished run to show (S18). A change to the bridge drops it. */
  private kept = false;
  /** What See it showed, kept until the bridge changes or the run goes (S18). */
  private seen: { moment: Moment; piece: string | null; anchor: string | null } | null = null;
  private stopWatching = () => {};

  get copy() {
    const { place, editor, vehicleChoice } = this.game;
    return place.kind === 'sandbox-copy' && this.source
      ? { source: this.source, design: editor.design, vehicle: vehicleChoice }
      : this.held;
  }

  get copyName() { return this.copy?.source.name ?? STARTER.name; }

  get edited(): boolean {
    const copy = this.copy;
    return !!copy && edited(copy.design, copy.source.design);
  }

  clearStarter(): void {
    this.held = null;
  }

  save(name: string) {
    const { game, copy } = this;
    const onShow = this.bridge.kind === 'starter';
    if (!copy || !game.sandboxStore) return { ok: false as const, reason: "This bridge can't be saved here." };
    const { level, packId } = copy.source;
    const result = saveCopy(game.sandboxStore, { level, packId, name, design: copy.design, vehicle: copy.vehicle });
    if (result.ok) {
      if (onShow) game.adoptSave(result.id, name.trim());
      else this.clearStarter();
    }
    return result;
  }

  leave(to: 'menu' | 'sandbox' | 'result'): boolean {
    if (this.edited) {
      this.leaveTo = to;
      return true;
    }
    this.game.bringBridge.leaveSurvive(to);
    return false;
  }

  /** `home`: the screen Back returns to, the opening after Survive (M27). */
  constructor(private readonly game: Game, readonly home: 'menu' | 'sandbox' | 'result', private readonly source: Source | null = null) {
    this.fresh();
  }

  get bridge(): { kind: 'starter' | 'save'; saveId: string | null; name: string; ready?: string } {
    const { place, level } = this.game;
    return { kind: place.kind === 'sandbox-save' ? 'save' : 'starter', saveId: place.kind === 'sandbox-save' ? place.saveId : null, name: level.name ?? '', ...(place.kind === 'sandbox-copy' && { ready: this.source!.id }) };
  }

  /** The frame on show. */
  get frame(): ReplayFrame {
    const { clip, run } = this;
    const last = run.history.frames[run.history.frames.length - 1];
    if (!clip) return last;
    const { frames, still, moment } = clip;
    if (still !== null) return (still === 1 ? frames.find((f) => f.index >= moment - LEAD_FRAMES / 4) : still === 2 ? frames.find((f) => f.index >= moment) : null) ?? frames[frames.length - 1];
    return frames[Math.min(frames.length - 1, Math.floor(this.played))];
  }

  /** How far the replay has played, in frames. */
  private get played(): number {
    return ((performance.now() - this.clip!.began) / 1000) * 60 * REPLAY_SLOW_MOTION;
  }

  /** What the scene outlines: the first break until the bridge is put back, or a closest call in its replay. */
  get mark(): Focus | null {
    const { clip, run, view } = this;
    const at = clip?.closest ? { piece: run.closest!.piece, anchor: null } : run.firstBreak;
    if (!at || view === 'edit') return null;
    return at.piece ? { kind: 'member', ids: [at.piece] } : { kind: 'anchor', ids: [at.anchor!] };
  }

  /** The bridge as it's drawn in the editor now, whole and waiting. */
  private fresh(): void {
    const { game, run: old } = this;
    this.seen = null;
    this.run = new DisasterRun(game.level, game.editor.design, { traffic: old?.traffic ?? true, vehicle: game.vehicleChoice });
    if (old) this.run.carry(old);
    this.show('live');
    this.attach();
  }

  /** Hands the run to the drawing. */
  private attach(): void {
    const { game, run } = this;
    const player = new RoomPlayer(this, run);
    game.test = new TestSession(game.vehicleLevel, game.editor.design);
    game.replay = { player, highlight: null, banner: null, info: () => null! /* only the replay bar and tests of it ask */ };
  }

  private show(view: RoomView): void {
    this.view = view;
    this.clip = null;
    this.pending = 0;
  }

  /** The big button: the chosen disaster. After a collapse the bridge is put back first. `keep` holds the monster's spot. */
  shake(strength = this.chosen, keep = false): void {
    const { run } = this;
    if (run.visiting) return;
    this.chosen = strength;
    // A stronger try on an unbroken bridge starts on a whole one, at the same spot (S19).
    const fresh = run.ready && run.startsFresh(strength);
    if (fresh || run.ending === 'fell' || run.ending === 'cut') this.putBack();
    else this.show('live');
    if (run.ready) this.seen = null; // another disaster: the earlier moment goes with its card
    run.call(strength, keep || fresh);
  }

  /** A card's Try button: the same disaster again, stronger, at the same spot. */
  again(strength: EventStrength): void {
    this.run.choose(this.run.lastKind);
    this.shake(strength, true);
  }

  /** The next vehicle after the one on the bridge, in the picker's order; none after the train (S16). */
  get nextVehicle(): VehicleChoice | undefined {
    return VEHICLE_CHOICES[VEHICLE_CHOICES.indexOf(this.game.vehicleChoice) + 1];
  }

  /** A held card's vehicle button: the next vehicle, Traffic on, and the same disaster again on the bridge put back whole (S16). */
  heavier(): void {
    const { game, run, nextVehicle } = this;
    if (!nextVehicle) return;
    run.traffic = true;
    run.choose(run.lastKind);
    game.test = null; // the vehicle can't change while a test is set
    game.setVehicleChoice(nextVehicle);
    this.fresh();
    this.shake(run.strength!, true);
  }

  putBack(): void {
    this.seen = null;
    this.run.putBack();
    this.show('live');
    this.attach();
  }

  setTraffic(on: boolean): void {
    this.run.setTraffic(on);
    this.attach();
  }

  /** Whole frames of the live run. */
  step(frames: number): void {
    const { run } = this;
    for (let i = 0; i < frames && this.view === 'live' && !run.ending; i++) {
      run.step();
      if (!run.ending) continue;
      if (run.ending === 'fell' || run.ending === 'cut') this.watch();
      else this.show('card');
    }
  }

  /** The frame loop: real seconds since the last call. */
  advance(realSeconds: number): void {
    if (this.clip) {
      if (this.clip.still === null && this.played >= this.clip.frames.length) this.show('card');
    } else if (this.view === 'live') {
      const { dt } = this.run.sim;
      this.pending += Math.min(realSeconds, MAX_FRAME_SECONDS);
      const frames = Math.floor(this.pending / dt + 1e-9);
      this.pending -= frames * dt;
      this.step(frames);
    }
  }

  /** The replay of the first break, or of the closest call when the road held. With nothing broken, a collapse shows its end. */
  watch(): void {
    const { run } = this;
    const closest = run.ending !== 'fell' && run.ending !== 'cut';
    if (closest && !run.closest) return;
    const moment = (closest ? run.closest : run.firstBreak)?.frame ?? Math.max(0, run.frame - COLLAPSE_FRAMES);
    let from = moment - LEAD_FRAMES, to = moment + (closest ? LEAD_FRAMES : COLLAPSE_FRAMES);
    if (run.lastKind === 'tornado' && (!closest || run.taken.length)) {
      const flights = run.taken.map((t) => t.frame);
      from = Math.max(0, Math.min(...flights, ...(closest ? [] : [run.firstBreak?.frame ?? Infinity, run.cutAt ?? Infinity])) - LEAD_FRAMES);
      to = Math.min(from + 420, run.frame, Math.max(...flights.map((f) => f + FLIGHT_SECONDS * 60), ...(closest ? [] : [(run.firstBreak?.frame ?? moment) + COLLAPSE_FRAMES])));
    }
    const frames = run.clip(from, to);
    if (!frames.length) return this.show('card');
    this.view = 'replay';
    this.clip = { frames, moment, closest, began: performance.now(), still: this.game.reducedMotion() ? 1 : null };
  }

  nextStill(): void {
    if (!this.clip?.still) return;
    if (this.clip.still === 3) this.show('card');
    else this.clip.still++;
  }

  /** From the replay or from Why did it break? to the end card. */
  toCard(): void {
    this.show('card');
  }

  why(): void {
    this.show('why');
  }

  /** Why did it break?, in order: what happened and why in everyday words, then the figures (S13). Once something has broken. */
  whyWords(): { lines: string[]; figures: string } {
    const { game, run } = this;
    const { sim, atBreak } = run;
    const { card } = diagnose({ level: game.vehicleLevel, design: game.editor.design, result: sim.result(), vehicles: sim.vehicles, offBank: run.cutAt !== null && run.cutAt < run.firstBreak!.frame });
    const lines = [run.firstBreak!.name, atBreak.early ? W.early : atBreak.unlanded ? W.before[atBreak.unlanded] : card.why];
    if (this.instant) lines.push(atBreak.called ? W.instantCalled : W.instant);
    const earlier = brokeLine(run.presses, run.brokeIn);
    if (earlier) lines.splice(1, 0, earlier);
    return { lines, figures: `${order(run.presses)}. ${W.tally(run.tally)}` };
  }

  /** It broke on the first frame, so there's none with any force in it to show. */
  get instant(): boolean {
    return this.run.firstBreak?.frame === 1;
  }

  /** Force Analysis, in Edit, on the frame of the first break. What broke shows as it was just before. */
  seeIt(): void {
    const { run } = this;
    const { frame, piece, anchor } = run.firstBreak!;
    const [before, at] = run.clip(frame - 1, frame);
    const states = ['compression', 'slack', 'tension'] as const;
    const { members, vehicles } = run.sim;
    const moment: Moment | null = this.instant ? null : {
      members: new Map(members.map((id, i) => {
        const f = at.broken[i] ? before : at;
        return [id, { utilisation: f.utilisation[i], state: states[f.pull![i] + 1] }];
      })),
      vehicles: at.vehicles.flatMap((v, i) => v.state === 'taken' ? [] : [{ id: vehicles[i].id, wheels: v.wheels }]),
      broke: (piece ?? anchor)!,
      vehicle: vehicleWord(vehicles[0]?.id ?? 'car'),
      disaster: true,
    };
    this.seen = null;
    this.edit();
    this.showMoment(moment, piece, anchor);
    if (moment) this.seen = { moment, piece, anchor };
  }

  private showMoment(moment: Moment | null, piece: string | null, anchor: string | null): void {
    this.game.analysis.simpleOnce();
    this.game.openMoment(moment, piece, anchor);
  }

  edit(): void {
    this.kept = !!this.run.ending;
    this.show('edit');
    this.game.editDestroy(true);
    this.watchEdit();
  }

  /** While you're in Edit: a change drops the finished run and its moment, and opening Force Analysis shows the moment again (S18). */
  private watchEdit(): void {
    const { game } = this;
    const { editor, analysis } = game;
    const vehicle = game.vehicleChoice;
    let open = analysis.open;
    const drop = () => {
      this.kept = false;
      this.seen = null;
    };
    const offs = [
      editor.subscribe(drop),
      game.subscribe(() => {
        if (game.vehicleChoice !== vehicle) drop();
      }),
      analysis.subscribe(() => {
        const opened = analysis.open && !open;
        open = analysis.open;
        if (game.destroy !== this) this.stopWatching(); // you left from Edit
        else if (opened && this.seen) this.showMoment(this.seen.moment, this.seen.piece, this.seen.anchor);
      }),
    ];
    this.stopWatching = () => offs.forEach((off) => off());
  }

  /**
   * Back from Edit. With nothing changed, a finished run shows its end card again (S18). Otherwise, and for Edit's Shake it!,
   * the bridge is whole and waiting, called at once if asked. A visit left unfinished ends with its run.
   */
  leaveEdit(call = false): void {
    this.stopWatching();
    if (!call && this.kept) {
      this.show('card');
      this.attach();
    } else this.fresh();
    if (call) this.shake();
    this.game.editDestroy(false);
  }

  /** Another bridge. Only a visit to a save or a return to the same ready-made bridge holds edits. */
  choose(saveId: string | null, ready?: string, discard = false): void {
    const { game, chosen, copy } = this;
    const target = game.bringBridge.ready(ready)?.id;
    if (!saveId && !target) return;
    if (!saveId && !discard && copy && copy.source.id !== target && this.edited) {
      this.leaveTo = target!;
      return;
    }
    const held = !discard && copy && this.edited ? copy : null;
    game.navigate('destroy', saveId ? { kind: 'sandbox-save', saveId } : { kind: 'sandbox-copy', ready });
    const room = game.destroy!;
    if (room === this) return; // it couldn't be opened, and game.sandboxMessage says why
    room.chosen = chosen;
    room.run.choose(this.run.disaster);
    if (saveId) {
      room.held = held && { ...held, vehicle: held.source.id === STARTER.id ? STARTER.vehicle : held.vehicle };
    } else if (held && held.source.id === target) {
      game.editor.restore(held.design);
      game.vehicleChoice = held.source.id === STARTER.id ? STARTER.vehicle : held.vehicle;
      room.fresh();
    }
  }

  /** One layer back; false when there was none left, and Destroy it has closed. */
  back(): boolean {
    if (this.view === 'edit') this.leaveEdit();
    else if (this.view === 'why' || this.view === 'replay') this.toCard();
    else if (this.view === 'card') this.show('live');
    else {
      return this.leave(this.home);
    }
    return true;
  }
}
