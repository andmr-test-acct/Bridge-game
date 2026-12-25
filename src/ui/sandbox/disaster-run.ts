import type { Design } from '../../core/design';
import type { EventMoment, QuakeStrength } from '../../core/event-plan';
import { waterLineOf } from '../../core/moods';
import type { LevelSpec } from '../../core/level';
import { MATERIALS } from '../../core/materials';
import { createSimulation, FRAME_SECONDS, levelRoad } from '../../physics/dynamic/simulation';
import { EventEngine } from '../../physics/events/engine';
import { QUAKE_SECONDS } from '../../physics/events/quake';
import { frameOf, type ReplayFrame } from '../../replay/frame';
import { ReplayPlayer } from '../../replay/player';

const HISTORY = 1200;
export type Ending = 'fell' | 'cut' | 'damaged' | 'held' | 'extreme';
export type DisasterFrame = ReplayFrame & { traffic: boolean };
type Moment = { frame: number; member: string | null; anchor: string | null };

export class DisasterRun {
  readonly events = new EventEngine({ seed: 1, commands: [] }, FRAME_SECONDS);
  readonly sim;
  private readonly frames: DisasterFrame[] = [];
  private cursor = 0;
  private closest: Moment | null = null;
  private high = 0;
  private afterQuake: number | null = null;
  private downAt: number | null = null;
  private seenBreaks = 0;
  private started = false;
  private nextCrossing = 0;
  private fell = false;
  private cut = false;
  private begun = -Infinity;
  private smashing = false;
  private closestClip: DisasterFrame[] = [];
  private breakClip: DisasterFrame[] = [];
  first: Moment | null = null;
  strength: QuakeStrength | null = null;
  ending: Ending | null = null;

  constructor(readonly level: LevelSpec, readonly design: Design, readonly waits: boolean, traffic: boolean) {
    this.events.traffic.repeat = true;
    this.events.traffic.enabled = traffic;
    this.sim = createSimulation(level, design, { events: this.events });
    this.cut = !this.roadOpen();
    this.record();
  }

  get traffic() { return this.events.traffic.enabled; }
  set traffic(value: boolean) {
    this.events.traffic.enabled = value;
    if (value && this.afterQuake !== null) this.nextCrossing = this.sim.crossings + 1;
  }

  get quake(): EventMoment | undefined { return this.sim.eventMoment; }
  get ready() { return !this.waits || this.started; }

  shake(strength: QuakeStrength, keepSmashing = false): void {
    this.started = true;
    this.smashing = keepSmashing;
    this.strength = strength;
    this.begun = this.sim.time;
    this.afterQuake = this.downAt = null;
    this.ending = null;
    this.closest = null;
    this.closestClip = [];
    this.high = 0;
    this.events.enqueue({ kind: 'earthquake', strength, frame: this.sim.frameIndex });
  }

  get failure() { return this.sim.firstFailure; }

  step(): void {
    if (!this.ready || this.ending) return;
    this.sim.step();
    const shot = this.record();
    const { sim } = this;
    if (sim.breaks.length !== this.seenBreaks) {
      this.seenBreaks = sim.breaks.length;
      const first = sim.breaks[0];
      if (!this.first) {
        this.first = { frame: shot.index, member: first.member ?? null, anchor: first.anchor ?? null };
        this.breakClip = this.leadIn(shot.index);
      }
      this.cut = !this.roadOpen();
    }
    if (this.strength === null) return;
    if (shot.event) {
      shot.utilisation.forEach((value, i) => {
        if (value <= this.high) return;
        this.high = value;
        this.closest = { frame: shot.index, member: sim.members[i], anchor: null };
      });
    }
    if (this.closest?.frame === shot.index) this.closestClip = this.leadIn(shot.index);
    else if (this.closest && shot.index - this.closest.frame <= 48) this.closestClip.push(shot);
    if (this.first && shot.index > this.first.frame && shot.index - this.first.frame <= 120) this.breakClip.push(shot);
    const water = waterLineOf(this.level);
    const lostRoad = water !== null && this.design.members.some(m => MATERIALS[m.material].deck &&
      Math.min(sim.position(m.a).y, sim.position(m.b).y) <= water);
    this.fell ||= lostRoad;
    if (this.fell || this.cut || (this.traffic && sim.vehicles.some(v => v.fallen))) {
      if (this.smashing && sim.time - this.begun < QUAKE_SECONDS) return;
      this.downAt ??= sim.time;
      if (sim.time - this.downAt >= 1.4) this.ending = this.fell ? 'fell' : 'cut';
      return;
    }
    if (sim.time - this.begun < QUAKE_SECONDS) return;
    if (this.afterQuake === null) {
      this.afterQuake = sim.time;
      this.nextCrossing = sim.crossings + 1;
    }
    if (this.traffic && sim.crossings < this.nextCrossing) {
      if (sim.time - this.afterQuake > 30) this.ending = 'cut';
      return;
    }
    this.ending = this.first ? 'damaged' : this.strength === 'Extreme' ? 'extreme' : 'held';
  }

  get canKeepSmashing(): boolean {
    const water = waterLineOf(this.level) ?? -Infinity;
    const joined = new Set(this.sim.supportIds.filter(id => !this.sim.released(id)));
    const intact = this.design.members.filter(m => !this.sim.member(m.id).broken &&
      Math.max(this.sim.position(m.a).y, this.sim.position(m.b).y) > water);
    return intact.some(m => joined.has(m.a) || joined.has(m.b));
  }

  replay(closest = false) {
    const moment = (closest ? this.closest : this.first) ?? this.closest;
    const index = moment?.frame ?? this.sim.frameIndex;
    const clip = moment === this.first && this.first ? this.breakClip :
      moment ? this.closestClip : this.leadIn(index);
    const mark = Math.max(0, clip.findIndex(f => f.index >= index));
    const player = new ReplayPlayer({
      make: () => this.sim, sim: this.sim, frames: clip, frameCount: clip.length,
      resultFrame: null, marks: [{ kind: 'failure', frame: mark, member: moment?.member ?? null, anchor: moment?.anchor ?? null }],
    });
    return { player, mark, moment, high: this.high, frame: () => player.current() as DisasterFrame };
  }

  private leadIn(index: number): DisasterFrame[] {
    const frames: DisasterFrame[] = [];
    for (let distance = Math.min(this.frames.length - 1, 48); distance >= 0; distance--) {
      frames.push(this.frames[(this.cursor - 1 - distance + HISTORY) % HISTORY]);
    }
    return frames.filter(frame => frame.index <= index);
  }

  private record(): DisasterFrame {
    const shot = { ...frameOf(this.sim), traffic: this.traffic };
    this.frames[this.cursor] = shot;
    this.cursor = (this.cursor + 1) % HISTORY;
    return shot;
  }

  private roadOpen(): boolean {
    const road = levelRoad(this.level);
    if (!road) return false;
    const members = this.design.members.filter(m => MATERIALS[m.material].deck && !this.sim.member(m.id).broken);
    const nodes = new Set(members.flatMap(m => [m.a, m.b]));
    const reach = new Set([...nodes].filter(id => this.sim.position(id).x <= road.start.x + 0.05));
    let before = -1;
    while (reach.size !== before) {
      before = reach.size;
      for (const m of members) if (reach.has(m.a) || reach.has(m.b)) {
        reach.add(m.a);
        reach.add(m.b);
      }
    }
    return [...reach].some(id => this.sim.position(id).x >= road.end.x - 0.05);
  }
}
