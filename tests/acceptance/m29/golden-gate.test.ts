// M29 part B, the logic (criteria in docs/acceptance/M29-golden-gate.md).
// Contract the build must provide:
// - src/discover/bridges.ts: BRIDGES ids 'sydney', 'brooklyn', 'sea-link', 'golden-gate', in that order; COMING_SOON = [].
// - src/discover/golden-gate.json: { level, joints, members } as in the criteria's appendix (also docs/ideas/b090-golden-gate/);
//   level id 'discover-golden-gate'.
// - Changes are kept under 'bridge-game.discover.golden-gate'.
// - No new test IDs or hook methods.
import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import { serializeDesign, type Design } from '../../../src/core/design';
import { DEFAULT_LEVEL, insideTower } from '../../../src/core/level';
import { validateLevel } from '../../../src/core/level-schema';
import { choiceVehicles, VEHICLES, type VehicleChoice } from '../../../src/core/vehicles';
import { BRIDGES, COMING_SOON } from '../../../src/discover/bridges';
import { Game } from '../../../src/game';
import { diagnose } from '../../../src/learning/diagnosis';
import { ALL_LEVELS } from '../../../src/levels/packs';
import { createSimulation } from '../../../src/physics/dynamic/simulation';
import { analyseDesign } from '../../../src/physics/static/analyse';
import { PROGRESS_KEY, Progress } from '../../../src/storage/progress';
import { costOf } from '../../../src/validation/robustness';
import { overLengthMembers } from '../../../tools/lib/over-length';
import { memory } from '../m24/support/continue';

const ID = 'golden-gate';
const OTHERS = ['sydney', 'brooklyn', 'sea-link'] as const;
const CANT = "Highest stress: can't be worked out for this shape";
const CHOICES: VehicleChoice[] = ['car', 'truck', 'heavy-truck', 'monster-truck', 'truck-convoy'];

const bridge = (id: string = ID) => {
  const found = BRIDGES.find((b) => b.id === id);
  if (!found) throw new Error(`there is no "${id}" bridge in BRIDGES`);
  return found;
};

// ---- Parts, by joint name (the criteria's table) ----
type Member = Design['members'][number];
type Part = (m: Member) => boolean;
const ends = (m: Member) => [m.a, m.b];
const endsAt = (m: Member, re: RegExp) => ends(m).some((j) => re.test(j));
const hanger: Part = (m) => m.material !== 'road' && endsAt(m, /^C\d+$/) && endsAt(m, /^R\d+$/);
const cable: Part = (m) => m.material === 'cable' && !hanger(m);
/** Between the towers, which stand at x = 6 and x = 28. */
const middle: Part = (m) => {
  const all = [...bridge().design.joints, ...bridge().level.anchors];
  const x = (id: string) => all.find((j) => j.id === id)!.x;
  const at = (x(m.a) + x(m.b)) / 2;
  return at > 6 && at < 28;
};
const middleCable: Part = (m) => cable(m) && middle(m);
const sideCables: Part = (m) => cable(m) && !middle(m);
const truss: Part = (m) => m.material === 'steel' && endsAt(m, /^B\d+$/);
const arch: Part = (m) => m.material === 'steel' && endsAt(m, /^K\d+$/);

function without(design: Design, out: Part): Design {
  const members = design.members.filter((m) => !out(m));
  const used = new Set(members.flatMap(ends));
  return { ...design, members, joints: design.joints.filter((j) => used.has(j.id)) };
}

function run(design: Design, choice: VehicleChoice) {
  const vehicles = choiceVehicles(choice);
  const level = { ...bridge().level, vehicles };
  const sim = createSimulation(level, design, { vehicles: vehicles.map((v) => ({ vehicle: VEHICLES[v] })) });
  const result = sim.runUntilDone(60 * 60);
  const title = () => diagnose({ level, design, result, vehicles: sim.vehicles.map((v) => ({ id: v.id, state: v.state })) }).card.title;
  return { result, title };
}

const start = (storage = memory()) =>
  ({ storage, game: new Game(DEFAULT_LEVEL, new Progress(storage, ALL_LEVELS.map((l) => l.id)), storage) });
const open = (game: Game, id: string = ID) => game.navigate('build', { kind: 'discover', id: bridge(id).id });
const pieces = (game: Game) => serializeDesign(game.editor.design);
const KEY = (id: string) => `bridge-game.discover.${id}`;
/** The stress line for a design, as the result shows it (the game's own analysis, with the chosen vehicle). */
function stressLine(design: Design, choice: VehicleChoice = 'heavy-truck') {
  const { game } = start();
  open(game);
  game.setVehicleChoice(choice);
  game.editor.loadDesign(serializeDesign(design));
  return game.famous.stressLine();
}

describe('M29 part B: the Golden Gate', () => {
  it('AC-M29-04: there are four bridges, the Golden Gate last, and nothing is "coming soon"', () => {
    expect(BRIDGES.map((b) => b.id)).toEqual([...OTHERS, ID]);
    expect([bridge().name, bridge().place]).toEqual(['Golden Gate Bridge', 'San Francisco, USA']);
    expect(COMING_SOON).toEqual([]);
  });

  it('AC-M29-05: the bridge is the appendix’s, legal, 143 pieces and $32,880', () => {
    const file = JSON.parse(fs.readFileSync(`src/discover/${ID}.json`, 'utf8')) as { level: object };
    const appendix = JSON.parse(fs.readFileSync('docs/ideas/b090-golden-gate/golden-gate.json', 'utf8')) as object;
    expect(file).toEqual(appendix);
    // A Discover level has no stars, so give it some for the validator.
    expect(validateLevel({ ...file.level, stars: { two: 2_000_000, three: 1_000_000 } })).toEqual([]);
    const { level, design } = bridge();
    expect(level.id).toBe(`discover-${ID}`);
    expect(design.members).toHaveLength(143);
    expect(overLengthMembers(level, design)).toEqual([]);
    expect(level.towers, 'fixture check: two towers').toHaveLength(2);
    for (const j of design.joints) {
      expect(Number.isInteger(j.x * 4) && Number.isInteger(j.y * 4), `${j.id} on the 0.25 m grid`).toBe(true);
      expect(insideTower(level, j), `${j.id} outside the towers`).toBeNull();
    }
    expect(Math.round(costOf(level, design))).toBe(32_880);
    expect(bridge().vehicles).toEqual(CHOICES);
    expect(level.vehicles).toEqual(['heavy-truck']);
  });

  it('AC-M29-05: it carries all five vehicle choices at the probed stresses, with no slack cable', { timeout: 30_000 }, () => {
    const { level, design } = bridge();
    for (const loadCase of ['self-weight', 'envelope'] as const) {
      const a = analyseDesign({ ...level, vehicles: ['heavy-truck'] }, design, { loadCase });
      expect(a.stable, loadCase).toBe(true);
      expect(a.slack, loadCase).toEqual([]);
    }
    for (const [choice, peak] of [['car', 23], ['truck', 36], ['heavy-truck', 55], ['monster-truck', 63], ['truck-convoy', 42]] as const) {
      expect(run(design, choice).result.outcome, choice).toBe('win');
      // "within 1 point"
      const shown = Number(/^Highest stress (\d+)%$/.exec(stressLine(design, choice))?.[1]);
      expect(Math.abs(shown - peak), `${choice}: ${shown}%`).toBeLessThanOrEqual(1);
    }
  });

  it('AC-M29-06: fixture check: the parts are the sizes the criteria give', () => {
    const parts: Part[] = [middleCable, sideCables, hanger, truss, arch, (m) => m.material === 'road'];
    expect(parts.map((p) => bridge().design.members.filter(p).length)).toEqual([11, 6, 14, 65, 10, 37]);
    expect(bridge().design.members.filter((m) => hanger(m) && middle(m))).toHaveLength(10);
  });

  it('AC-M29-06: without the middle cable and its hangers the car crosses (74%) and everything heavier falls', { timeout: 30_000 }, () => {
    const design = without(bridge().design, (m) => middleCable(m) || (hanger(m) && middle(m)));
    expect(design.members).toHaveLength(122);
    expect(run(design, 'car').result.outcome).toBe('win');
    expect(stressLine(design, 'car')).toBe('Highest stress 74%');
    for (const choice of CHOICES.slice(1)) expect(run(design, choice).result.outcome, choice).toBe('lose');
    expect(run(design, 'heavy-truck').title()).toBe('The road was doing too much');
  });

  it('AC-M29-06: the other parts out, with the heavy truck', { timeout: 30_000 }, () => {
    type Row = [string, Part, number, 'crosses' | 'falls', string?];
    const table: Row[] = [
      ['middle cable, hangers left', middleCable, 132, 'falls', "Squares fold, triangles don't"],
      ['side cables and their hangers', (m) => sideCables(m) || (hanger(m) && !middle(m)), 133, 'crosses'],
      ['one middle hanger (C18)', (m) => hanger(m) && endsAt(m, /^C18$/), 142, 'falls', 'A cable can pull, but not push'],
      ['all hangers', hanger, 129, 'falls', "Squares fold, triangles don't"],
      ['truss', truss, 78, 'falls', 'Road pieces swing where they join'],
      ['fort arch', arch, 133, 'falls', 'Road pieces swing where they join'],
    ];
    for (const [what, out, left, outcome, card] of table) {
      const design = without(bridge().design, out);
      expect(design.members, what).toHaveLength(left);
      const { result, title } = run(design, 'heavy-truck');
      expect(result.outcome, what).toBe(outcome === 'falls' ? 'lose' : 'win');
      if (card) expect(title(), what).toBe(card);
      if (outcome === 'crosses') expect(stressLine(design), what).toBe('Highest stress 55%');
    }
  });

  it('AC-M29-06: one side-cable piece out, the heavy truck crosses and the stress can’t be worked out', () => {
    const design = without(bridge().design, (m) => ends(m).includes('A1') && ends(m).includes('C2'));
    expect(design.members).toHaveLength(142);
    expect(run(design, 'heavy-truck').result.outcome).toBe('win');
    expect(stressLine(design)).toBe(CANT);
  });

  it('AC-M29-08: it keeps its own changes, and the other bridges keep theirs, after a reload too', () => {
    const storage = memory();
    // Changes saved to the other three before M29.
    const old = Object.fromEntries(OTHERS.map((id) => {
      const design = serializeDesign(without(bridge(id).design, (m) => m.id === 'm20'));
      storage.setItem(KEY(id), design);
      return [id, design];
    }));
    const { game } = start(storage);
    const before = storage.getItem(PROGRESS_KEY);
    open(game);
    expect(pieces(game)).toBe(serializeDesign(bridge().design));
    expect(game.vehicleChoice).toBe('heavy-truck');
    game.editor.deleteMember(game.editor.design.members[40].id);
    const mine = pieces(game);
    expect(mine).not.toBe(serializeDesign(bridge().design));
    expect(storage.getItem(KEY(ID))).toBeTruthy();
    game.navigate('menu');
    const again = start(storage).game;
    for (const id of OTHERS) {
      open(again, id);
      expect(pieces(again), id).toBe(old[id]);
      again.famous.restore();
      expect(pieces(again), id).toBe(serializeDesign(bridge(id).design));
    }
    open(again);
    expect(pieces(again), 'restoring the others leaves it').toBe(mine);
    open(again, 'brooklyn');
    again.editor.deleteMember(again.editor.design.members[0].id);
    const brooklyn = pieces(again);
    open(again);
    again.famous.restore();
    expect(pieces(again)).toBe(serializeDesign(bridge().design));
    open(again, 'brooklyn');
    expect(pieces(again), 'restoring it leaves the others').toBe(brooklyn);
    expect(storage.getItem(PROGRESS_KEY)).toBe(before);
    expect(again.resume).toBeNull();
  });

  it('AC-M29-08: saved changes that can’t be read open the original bridge', () => {
    const storage = memory();
    storage.setItem(KEY(ID), 'not a design');
    const { game } = start(storage);
    open(game);
    expect(pieces(game)).toBe(serializeDesign(bridge().design));
  });

  it('AC-M29-08: an exported copy keeps its pieces, towers and vehicle, and leaves every bridge alone', () => {
    const { game, storage } = start();
    open(game);
    game.setVehicleChoice('truck');
    game.editor.deleteMember(game.editor.design.members[0].id);
    game.editor.undo();
    const mine = pieces(game);
    const saved = game.famous.export('My gate');
    expect(saved.ok).toBe(true);
    const id = (saved as { id: string }).id;
    const save = game.sandboxStore!.open(id);
    if (!save.ok) throw new Error(save.reason);
    expect(serializeDesign(save.design)).toBe(mine);
    expect(save.vehicle).toBe('truck');
    expect(save.level.towers).toEqual(bridge().level.towers);
    game.navigate('build', { kind: 'sandbox-save', saveId: id });
    expect(game.level.name).toBe('My gate');
    game.editor.deleteMember(game.editor.design.members[5].id);
    open(game);
    expect(pieces(game)).toBe(mine);
    for (const other of OTHERS) expect(storage.getItem(KEY(other)), other).toBeNull();
    expect(storage.getItem(PROGRESS_KEY) ?? '').not.toContain('discover');
  });
});
