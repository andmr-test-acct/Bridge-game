// One bridge in Destroy it (S4, AC-S4-03 and 04): it waits, shakes as often as you press, and ends once. The same bridge and presses
// always give the same run. Nothing here is saved or scored. DOM-free.
import { positionsOf, type Design } from '../../core/design';
import type { EventStrength } from '../../core/event-plan';
import { roadLevel } from '../../core/ground';
import { anchorsWithPiers, type LevelSpec } from '../../core/level';
import { MATERIALS } from '../../core/materials';
import { hypot } from '../../core/trig';
import { choiceVehicles, vehicleWord, type VehicleChoice } from '../../core/vehicles';
import { createSimulation, levelRoad, type Simulation } from '../../physics/dynamic/simulation';
import { createEvents, type SimEvents } from '../../physics/events/engine';
import { EventHistory } from '../../replay/event-history';
import type { ReplayFrame } from '../../replay/frame';
import { failureLine } from '../../scoring/banner';

export type Phase = 'ready' | 'shaking' | 'settling' | 'ended';
export type Ending = 'fell' | 'cut' | 'damaged' | 'held' | 'held-extreme';

/** Presses this close to the last one don't count (frames). */
const PRESS_GAP = 60;
/** With no traffic, it has held this long after the shaking stops. */
const HELD_FRAMES = 60;
/** With traffic, a vehicle has this long after the shaking stops to cross. */
const CROSSING_FRAMES = 1800;
/** Once the road is cut, the run ends when nothing has broken for this long, */
const QUIET_FRAMES = 90;
/** and at the latest this long after the cut. */
const FALL_FRAMES = 300;
/** The replays: from this long before their moment, */
export const LEAD_FRAMES = 48;
/** to this long after the first break, or after the closest call. */
export const COLLAPSE_FRAMES = 120;
/** A road's end this far from its bank no longer joins it (m). */
const JOINED = 0.3;
/** A piece of road that has dropped this far has fallen (m). */
const DROPPED = 1;

export class DisasterRun {
  phase: Phase = 'ready';
  /** Of the last shake that counted. */
  strength: EventStrength | null = null;
  traffic: boolean;
  /** What broke first: `name` is the sentence that says so, as after a test. */
  firstBreak: { frame: number; piece: string | null; anchor: string | null; name: string } | null = null;
  ending: Ending | null = null;
  sim!: Simulation;
  history!: EventHistory;
  private events!: SimEvents;
  private readonly level: LevelSpec;
  private readonly road: Design['members'];
  private pressed!: number;
  /** The frame the shaking stopped at, the frame the road was cut at and the frame of the last break. */
  private stopped!: number | null;
  private cut!: number | null;
  private broke!: number;
  private seen!: number;
  private home!: number;
  /** Where every joint was before the first shake. */
  private built!: Float64Array;
  /** Each piece's highest share of its capacity while the ground shook, and when. */
  private peaks!: { share: number; frame: number }[];
  private highest!: number;
  /** The frames round the first break and round the closest call so far: the history drops its oldest, and these are for the replays. */
  private breakClip!: ReplayFrame[];
  private closeClip!: ReplayFrame[];

  constructor(level: LevelSpec, private readonly design: Design, { traffic, vehicle }: { traffic: boolean; vehicle: VehicleChoice }) {
    this.level = { ...level, vehicles: choiceVehicles(vehicle) };
    this.road = design.members.filter((m) => MATERIALS[m.material].deck);
    this.traffic = traffic;
    this.start();
  }

  get frame(): number {
    return this.sim.frameIndex;
  }

  /** Pieces broken of all pieces, and supports that came loose, so far. */
  get tally(): { broken: number; pieces: number; loose: number } {
    const { sim } = this;
    return {
      broken: sim.members.filter((id) => sim.member(id).broken).length,
      pieces: sim.members.length,
      loose: sim.supportIds.filter((id) => sim.released(id)).length,
    };
  }

  /** The whole piece that came nearest to its limit while the ground shook. */
  get closest(): { frame: number; piece: string; share: number } | null {
    const whole = this.sim.members.map((piece, i) => ({ piece, ...this.peaks[i] })).filter((p) => p.share > 0 && !this.sim.member(p.piece).broken);
    return whole.length ? whole.reduce((a, b) => (b.share > a.share ? b : a)) : null;
  }

  /** Shakes the bridge as it stands, damage and all, also after it has held. */
  shake(strength: EventStrength): void {
    if (this.cut !== null && this.phase === 'ended' || this.frame - this.pressed < PRESS_GAP) return;
    this.pressed = this.frame;
    this.strength = strength;
    this.phase = 'shaking';
    this.ending = this.stopped = null;
    this.events.command({ type: 'shake', strength });
    if (this.cut === null && !this.joined()) this.cut = this.frame;
  }

  /** One 1/60 s frame. Nothing moves before the first shake or after the end. */
  step(): void {
    if (this.phase === 'ready' || this.phase === 'ended') return;
    const { sim } = this;
    sim.step();
    this.history.capture();
    const frame = this.frame;
    const shot = this.history.frames[this.history.frames.length - 1];

    if (sim.breaks.length > this.seen) {
      this.seen = sim.breaks.length;
      this.broke = frame;
      if (!this.firstBreak) {
        this.nameBreak();
        this.breakClip = this.history.frames.slice(-1 - LEAD_FRAMES, -1);
      }
    }
    if (this.firstBreak && frame - this.firstBreak.frame <= COLLAPSE_FRAMES) this.breakClip.push(shot);
    if (shot.event!.acting) {
      shot.utilisation.forEach((share, i) => {
        if (share > this.peaks[i].share) this.peaks[i] = { share, frame };
        if (share > this.highest) {
          this.highest = share;
          this.closeClip = this.history.frames.slice(-1 - LEAD_FRAMES, -1);
        }
      });
    } else if (this.stopped === null) {
      this.stopped = frame;
      this.phase = 'settling';
    }
    this.closeClip.push(shot);
    if (this.closeClip.length > 2 * LEAD_FRAMES + 1) this.closeClip.pop();
    const home = sim.vehicles.filter((v) => v.finished).length;
    const crossed = home > this.home;
    this.home = home;

    if (this.cut === null && !this.joined()) this.cut = frame;
    if (this.cut !== null) {
      if (frame - Math.max(this.cut, this.broke) > QUIET_FRAMES || frame - this.cut >= FALL_FRAMES) this.end(this.fell() ? 'fell' : 'cut');
    } else if (this.stopped !== null) {
      const since = frame - this.stopped;
      if (this.traffic ? crossed : since >= HELD_FRAMES) {
        const { broken, loose } = this.tally;
        this.end(broken || loose ? 'damaged' : this.traffic && this.strength === 'extreme' ? 'held-extreme' : 'held');
      } else if (since >= CROSSING_FRAMES) this.end('cut');
    }
  }

  /** The whole bridge again, waiting. The strength stays. */
  putBack(): void {
    this.phase = 'ready';
    this.firstBreak = this.ending = null;
    this.start();
  }

  /** The frames kept from one to another, in order. */
  clip(from: number, to: number): ReplayFrame[] {
    const kept = new Map([...this.breakClip, ...this.closeClip, ...this.history.frames].map((f) => [f.index, f]));
    return [...kept.values()].filter((f) => f.index >= from && f.index <= to).sort((a, b) => a.index - b.index);
  }

  setTraffic(on: boolean): void {
    if (this.phase !== 'ready') return;
    this.traffic = on;
    this.start();
  }

  private start(): void {
    // The plan's own shake never comes: the first press starts the first one, with the plan's seed.
    this.events = createEvents({ version: 1, kind: 'quake', strength: this.strength ?? 'severe', startFrame: Infinity, seed: 1 });
    this.events.traffic.repeat = true;
    this.sim = createSimulation(this.level, this.design, { events: this.events, ...(this.traffic ? {} : { vehicles: [] }) });
    this.history = new EventHistory(this.sim);
    this.built = this.history.frames[0].joints;
    this.pressed = this.broke = -Infinity;
    this.stopped = this.cut = null;
    this.seen = this.home = this.highest = 0;
    this.breakClip = [];
    this.closeClip = [];
    this.peaks = this.sim.members.map(() => ({ share: 0, frame: 0 }));
  }

  private end(ending: Ending): void {
    this.ending = ending;
    this.phase = 'ended';
  }

  private nameBreak(): void {
    const { sim, level, design } = this;
    const result = sim.result();
    const tested = { members: design.members, at: positionsOf(design, anchorsWithPiers(level, design.piers)), road: roadLevel(level) };
    this.firstBreak = {
      frame: this.frame,
      piece: result.failure!.memberId,
      anchor: result.failure!.anchorId,
      name: failureLine({ ...result, outcome: 'lose' }, sim.vehicles, vehicleWord, tested)!,
    };
  }

  /** Does whole road still run from one bank to the other? */
  private joined(): boolean {
    const { sim } = this;
    const ends = levelRoad(this.level);
    if (!ends) return false;
    const near = (id: string, end: { x: number; y: number }) => {
      const p = sim.position(id);
      return hypot(p.x - end.x, p.y - end.y) <= JOINED;
    };
    const whole = this.road.filter((m) => !sim.member(m.id).broken);
    const reached = new Set(whole.flatMap((m) => [m.a, m.b]).filter((id) => near(id, ends.start)));
    for (let before = -1; reached.size !== before; ) {
      before = reached.size;
      for (const m of whole) if (reached.has(m.a) || reached.has(m.b)) reached.add(m.a).add(m.b);
    }
    return [...reached].some((id) => near(id, ends.end));
  }

  /** Did a vehicle, or part of the road, go into the gap? */
  private fell(): boolean {
    const { sim, history } = this;
    const at = (id: string) => sim.nodes.indexOf(id) * 2 + 1;
    const now = history.frames[history.frames.length - 1].joints;
    return sim.vehicles.some((v) => v.state === 'falling') || this.road.some((m) => [m.a, m.b].some((id) => this.built[at(id)] - now[at(id)] > DROPPED));
  }
}
