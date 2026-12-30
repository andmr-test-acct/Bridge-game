// One bridge in Destroy it (S4, AC-S4-03 and 04): it waits, takes a shake or the monster's visit (S5) as often as you press, and
// ends once. The same bridge and presses always give the same run. Nothing here is saved or scored. DOM-free.
import { positionsOf, type Design } from '../../core/design';
import type { EventKind, EventStrength, MonsterLook } from '../../core/event-plan';
import { roadLevel } from '../../core/ground';
import { anchorsWithPiers, type LevelSpec } from '../../core/level';
import { MATERIALS } from '../../core/materials';
import { atan2, hypot } from '../../core/trig';
import { choiceVehicles, vehicleWord, type VehicleChoice } from '../../core/vehicles';
import { createSimulation, levelRoad, type Simulation } from '../../physics/dynamic/simulation';
import { createEvents, type SimEvents, KINDS } from '../../physics/events/engine';
import { MONSTER_SECONDS, THUMP_TIMES } from '../../physics/events/monster';
import { ROCK_SECONDS } from '../../physics/events/rock';
import { PATH, TAKES, TORNADO_SECONDS } from '../../physics/events/tornado';
import { SNOW_SECONDS } from '../../physics/events/snow';
import { EventHistory } from '../../replay/event-history';
import type { ReplayFrame } from '../../replay/frame';
import { monsterSpot, nextSpot } from '../../sandbox/monster-spot';
import { failureLine } from '../../scoring/banner';
import { STRENGTHS, type Press } from '../../learning/destroy-words';

export type Phase = 'ready' | 'shaking' | 'settling' | 'ended';
export type Ending = 'fell' | 'cut' | 'damaged' | 'held' | 'held-extreme';

/** Presses this close to the last one don't count (frames). */
const PRESS_GAP = 60;
/** No call is taken until the monster has gone, the rocks have fallen or it has stopped snowing (frames). */
const VISIT_FRAMES = { monster: MONSTER_SECONDS * 60, rock: ROCK_SECONDS * 60, snow: SNOW_SECONDS * 60, tornado: TORNADO_SECONDS * 60 };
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
export const FLIGHT_SECONDS = 3;
const JOINED = 0.3;
/** A piece of road that has dropped this far has fallen (m). */
const DROPPED = 1;

export class DisasterRun {
  phase: Phase = 'ready';
  /** Of the last call that counted. */
  strength: EventStrength | null = null;
  /** What the next call sets off. */
  disaster: EventKind = 'quake';
  /** What came with the last call: null before one, and after an earthquake. */
  look: MonsterLook | 'rocks' | 'meteor' | 'snow' | 'avalanche' | 'tornado' | null = null;
  /** The monster's spot (m): the last hit, until a call or a button moves it. `aiming`: you chose it, not the seed. */
  aiming = false;
  private at!: number;
  private seed = 1;
  /** The ring at the spot: a surprise, so hidden; the last hit, shown once the road is cut; or shown. */
  private ring: 'surprise' | 'hit' | 'shown' = 'surprise';
  /** Where the last visit was called to, with its seed. */
  private struck!: { at: number; seed: number };
  /** Has the monster been called on this bridge? Until then no ring is earned. */
  private called = false;
  traffic: boolean;
  /** What broke first: `name` is the sentence that says so, as after a test. */
  firstBreak: { frame: number; piece: string | null; anchor: string | null; name: string } | null = null;
  /** For the first break (S13): was it any call's but a quake's, had that yet to reach the bridge, and was there little snow yet (S10)? */
  atBreak!: { called: boolean; early: boolean; unlanded: 'monster' | 'rock' | 'meteor' | 'tornado' | null };
  taken: { vehicle: number; frame: number; x: number; y: number; heading: number }[] = [];
  get cutAt(): number | null { return this.cut; }
  ending: Ending | null = null;
  sim!: Simulation;
  history!: EventHistory;
  private events!: SimEvents;
  private readonly level: LevelSpec;
  private readonly road: Design['members'];
  /** The road from bank to bank. */
  readonly span: { start: { x: number; y: number }; end: { x: number; y: number } };
  private pressed!: number;
  /** The frame the shaking (or the visit) stopped at, the frame the road was cut at and the frame of the last break. */
  private stopped!: number | null;
  private cut!: number | null;
  private broke!: number;
  private seen!: number;
  private home!: number;
  /** Where every joint was before the first call. */
  private built!: Float64Array;
  /** Each piece's highest share of its capacity while the last disaster was acting, and when. */
  private peaks!: { share: number; frame: number }[];
  private highest!: number;
  /** The frames round the first break and round the closest call so far: the history drops its oldest, and these are for the replays. */
  private breakClip!: ReplayFrame[];
  private closeClip!: ReplayFrame[];

  constructor(level: LevelSpec, private readonly design: Design, { traffic, vehicle }: { traffic: boolean; vehicle: VehicleChoice }) {
    this.level = { ...level, vehicles: choiceVehicles(vehicle) };
    this.road = design.members.filter((m) => MATERIALS[m.material].deck);
    this.traffic = traffic;
    this.span = levelRoad(this.level)!;
    this.at = monsterSpot(this.span, 1);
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

  /** The whole piece that came nearest to its limit while the last disaster was acting. */
  get closest(): { frame: number; piece: string; share: number } | null {
    const whole = this.sim.members.map((piece, i) => ({ piece, ...this.peaks[i] })).filter((p) => p.share > 0 && !this.sim.member(p.piece).broken);
    return whole.length ? whole.reduce((a, b) => (b.share > a.share ? b : a)) : null;
  }

  /** `at`, and whether the next call first moves it (`moves`) or the ring shows it now (`shown`). */
  get spot(): { at: number; moves: boolean; shown: boolean; seed: number | null; aiming: boolean } {
    const { at, aiming, ring, cut } = this;
    const hit = !aiming && ring === 'hit';
    const falling = this.lastKind === 'rock' && this.visiting;
    const shown = (this.disaster === 'monster' || this.disaster === 'rock') && (falling || aiming || ring === 'shown' || (hit && cut !== null));
    return { at, moves: !falling && hit && cut === null, shown, seed: aiming ? null : this.seed, aiming };
  }

  /** The last disaster, even when the next choice is different. */
  get lastKind(): EventKind {
    const { look } = this;
    return look === 'tornado' ? 'tornado' : look === 'rocks' || look === 'meteor' ? 'rock' : look === 'snow' || look === 'avalanche' ? 'snow' : look ? 'monster' : 'quake';
  }

  /** The call that produced a recorded frame, even in an earlier first-break replay. */
  strengthAt(frame: number): EventStrength {
    return this.events.commands.findLast((c) => c.frame < frame)?.command.strength ?? this.strength!;
  }

  /** Is the monster, the rock fall or the snowstorm still here? An ended snow run has let it go (S10). */
  get visiting(): boolean {
    const { lastKind } = this;
    return lastKind !== 'quake' && !(lastKind === 'snow' && this.ending) && this.frame - this.pressed < VISIT_FRAMES[lastKind];
  }

  /** Would a call now be taken? */
  get ready(): boolean {
    return !(this.cut !== null && this.phase === 'ended') && !this.visiting && this.frame - this.pressed >= PRESS_GAP;
  }

  /** Every press since the bridge was whole. */
  get presses(): Press[] {
    return this.events.commands.map(({ command }) => ({ kind: KINDS[command.type], strength: command.strength }));
  }

  /** Raising the same disaster on a bridge with nothing broken starts fresh, but never snow. */
  startsFresh(strength: EventStrength): boolean {
    const { presses, disaster } = this;
    const { broken, loose } = this.tally;
    return presses.length > 0 && disaster !== 'snow' && !broken && !loose
      && presses.every((p) => p.kind === disaster && STRENGTHS.indexOf(strength) > STRENGTHS.indexOf(p.strength));
  }

  /** Which press the first break came in, counted from 0. */
  get brokeIn(): number {
    return this.events.commands.filter((c) => c.frame < this.firstBreak!.frame).length - 1;
  }

  choose(disaster: EventKind): void {
    this.disaster = disaster;
  }

  shake(strength: EventStrength): void {
    this.choose('quake');
    this.call(strength);
  }

  /** Sets off the chosen disaster on the bridge as it stands, damage and all, also after it has held. `keep` holds the spot. */
  call(strength: EventStrength, keep = false): void {
    if (!this.ready) return;
    const { disaster } = this;
    const snow = disaster === 'snow';
    const tornado = disaster === 'tornado';
    const aimed = disaster === 'monster' || disaster === 'rock';
    const rock = disaster === 'rock';
    if (aimed && !keep && this.spot.moves) this.move();
    // The closest call is the last disaster's: only earthquake after earthquake adds up (S4).
    if (aimed || snow || tornado || this.look) this.forget();
    this.taken = [];
    this.pressed = this.frame;
    this.strength = strength;
    this.phase = 'shaking';
    this.ending = this.stopped = null;
    this.look = tornado ? 'tornado' : snow ? (strength === 'extreme' ? 'avalanche' : 'snow') : rock ? (strength === 'extreme' ? 'meteor' : 'rocks') : aimed ? (strength === 'extreme' ? 'rift' : 'rumble') : null;
    if (aimed) {
      this.ring = 'hit';
      this.called = true;
      this.struck = { at: this.at, seed: this.seed };
      this.events.command({ type: rock ? 'rocks' : 'thump', strength, aim: this.at });
    } else this.events.command({ type: tornado ? 'tornado' : snow ? 'snow' : 'shake', strength });
    if (this.cut === null && !this.joined()) this.cut = this.frame;
  }

  /** Your own spot, to the half metre. */
  aim(x: number): void {
    if (this.disaster === 'tornado') return;
    const { start, end } = this.span;
    this.at = Math.round(Math.min(end.x, Math.max(start.x, x)) * 2) / 2;
    this.aiming = true;
  }

  /** A surprise again. */
  aimOff(): void {
    this.aiming = false;
    this.move();
    this.ring = 'surprise';
  }

  newSpot(): void {
    this.move();
    this.ring = 'shown';
  }

  /** The same bridge built again after Edit: your disaster and spot stay, and a ring you've earned shows. */
  carry({ disaster, at, seed, aiming, called }: DisasterRun): void {
    Object.assign(this, { disaster, at, seed, aiming, called, ring: called ? 'shown' : 'surprise' });
  }

  /** One 1/60 s frame. Nothing moves before the first call or after the end. */
  step(): void {
    if (this.phase === 'ready' || this.phase === 'ended') return;
    const { sim } = this;
    const previous = this.history.frames.at(-1)!;
    sim.step();
    this.history.capture();
    const frame = this.frame;
    const shot = this.history.frames[this.history.frames.length - 1];

    const tornado = this.lastKind === 'tornado';
    if (tornado && frame - this.pressed >= PATH.at * 60 && frame - this.pressed <= (PATH.at + PATH.seconds) * 60) {
      sim.vehicles.forEach((v, vehicle) => {
        if (!TAKES[this.strength!].some((id) => id === v.id) || previous.vehicles[vehicle]?.state !== 'driving' && v.state !== 'taken') return;
        if (!(v.state === 'taken' || v.fallen) || this.taken.some((t) => t.vehicle === vehicle)) return;
        const a = v.wheels[0], b = v.wheels.at(-1)!;
        this.taken.push({ vehicle, frame, x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, heading: atan2(a.y - b.y, a.x - b.x) });
      });
    }
    if (sim.breaks.length > this.seen) {
      this.seen = sim.breaks.length;
      this.broke = frame;
      if (!this.firstBreak) {
        this.nameBreak();
        this.breakClip = this.history.frames.slice(-1 - LEAD_FRAMES, -1);
      }
    }
    if (this.firstBreak && frame - this.firstBreak.frame <= COLLAPSE_FRAMES) this.breakClip.push(shot);
    // Lying snow still weighs, so a storm's closest call runs to the ending (S10).
    const { acting } = shot.event!;
    const snow = this.lastKind === 'snow';
    if (acting || snow) {
      shot.utilisation.forEach((share, i) => {
        if (share > this.peaks[i].share) this.peaks[i] = { share, frame };
        if (share > this.highest) {
          this.highest = share;
          this.closeClip = this.history.frames.slice(-1 - LEAD_FRAMES, -1);
        }
      });
    }
    if (!acting && this.stopped === null) {
      this.stopped = frame;
      this.phase = 'settling';
    }
    this.closeClip.push(shot);
    if (this.closeClip.length > 2 * LEAD_FRAMES + 1) this.closeClip.pop();
    const home = sim.vehicles.filter((v) => v.finished).length;
    const crossed = home > this.home;
    this.home = home;

    if (this.cut === null && !this.joined()) {
      this.cut = frame;
      // The ring shows where the monster hit, even if you turned Aim off while it was thumping. Snow hits no spot (S10).
      if (snow || tornado) this.ring = 'surprise';
      else if (this.visiting && !this.aiming) Object.assign(this, this.struck, { ring: 'hit' });
    }
    if (this.cut !== null) {
      // Never before the monster has gone, so all three thumps are seen; a storm doesn't keep a cut run waiting.
      if ((snow || !this.visiting) && this.flightDone && (frame - Math.max(this.cut, this.broke) > QUIET_FRAMES || frame - this.cut >= FALL_FRAMES)) this.end(this.fell() ? 'fell' : 'cut');
    } else if (this.stopped !== null) {
      const since = frame - this.stopped;
      const taken = tornado && this.taken.length > 0;
      const held = taken ? since >= HELD_FRAMES && sim.vehicles.every((v) => v.finished || v.state === 'taken') : this.traffic ? crossed : since >= HELD_FRAMES;
      if (held && this.flightDone) {
        const { broken, loose } = this.tally;
        // The monster hits an empty road just as hard, and snow weighs the same, so their Extreme counts with traffic off; a quake's doesn't.
        this.end(broken || loose ? 'damaged' : this.strength === 'extreme' && (this.look || this.traffic) ? 'held-extreme' : 'held');
      } else if (since >= CROSSING_FRAMES) this.end('cut');
    }
  }

  private get flightDone(): boolean {
    return !this.taken.length || this.frame - this.taken.at(-1)!.frame >= FLIGHT_SECONDS * 60;
  }

  /** The whole bridge again, waiting. The strength, the disaster and the spot stay, and the ring shows where it hit. */
  putBack(): void {
    if (this.called) this.ring = 'shown';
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
    // The plan's own shake never comes: the first press starts the first disaster, a shake with the plan's seed or a visit.
    this.events = createEvents({ version: 1, kind: 'quake', strength: this.strength ?? 'severe', startFrame: Infinity, seed: 1 });
    this.events.traffic.repeat = true;
    this.sim = createSimulation(this.level, this.design, { events: this.events, ...(this.traffic ? {} : { vehicles: [] }) });
    this.history = new EventHistory(this.sim);
    this.built = this.history.frames[0].joints;
    this.pressed = this.broke = -Infinity;
    this.stopped = this.cut = this.look = null;
    this.seen = this.home = 0;
    this.taken = [];
    this.breakClip = [];
    this.forget();
  }

  private forget(): void {
    this.highest = 0;
    this.closeClip = [];
    this.peaks = this.sim.members.map(() => ({ share: 0, frame: 0 }));
  }

  private move(): void {
    let next = nextSpot(this.span, this.seed);
    // After aiming, the next seed's spot can be where you aimed.
    if (next.at === this.at) next = nextSpot(this.span, next.seed);
    this.seed = next.seed;
    this.at = next.at;
  }

  private end(ending: Ending): void {
    this.ending = ending;
    this.phase = 'ended';
  }

  private nameBreak(): void {
    const { sim, level, design } = this;
    const result = sim.result();
    const tested = { members: design.members, at: positionsOf(design, anchorsWithPiers(level, design.piers)), road: roadLevel(level) };
    // Only the first monster or rock call since the bridge was whole can have nothing there yet.
    const aimed = this.events.commands.filter((c) => 'aim' in c.command).length;
    const kind = this.lastKind;
    const landed = kind === 'rock' ? this.events.bodies.some((b) => b.hit >= 0) : this.frame - this.pressed > THUMP_TIMES[0] * 60;
    // Less than 1 s after the first call of any kind since then: no second call can come that soon.
    const early = kind === 'snow' && this.frame - this.events.commands[0].frame < 60;
    this.atBreak = { called: kind !== 'quake', early, unlanded: kind === 'tornado' ? (this.frame - this.pressed < PATH.at * 60 ? 'tornado' : null) : kind === 'quake' || kind === 'snow' || aimed > 1 || landed ? null : this.look === 'meteor' ? 'meteor' : kind };
    this.firstBreak = {
      frame: this.frame,
      piece: result.failure!.memberId,
      anchor: result.failure!.anchorId,
      name: failureLine({ ...result, outcome: 'lose' }, sim.vehicles, vehicleWord, tested)!,
    };
  }

  /** Does whole road still run from one bank to the other? */
  private joined(): boolean {
    const { sim, span: ends } = this;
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
