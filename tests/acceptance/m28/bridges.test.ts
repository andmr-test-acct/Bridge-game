// M28 slice A, the logic (criteria in docs/acceptance/M28-discover-bridges.md).
// Contract the build must provide:
// - src/discover/bridges.ts: BRIDGES with ids 'sydney', 'brooklyn', 'sea-link' in that order; COMING_SOON = [].
// - src/discover/brooklyn.json and sea-link.json: { level, joints, members } as in sydney.json, from the appendix;
//   level ids 'discover-brooklyn' and 'discover-sea-link'.
// - Changes are kept under 'bridge-game.discover.<bridge id>'.
// - game.famous.stressLine(): 'Highest stress N%', or CANT when there is no stable answer or no finite number.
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

const CANT = "Highest stress: can't be worked out for this shape";
const NEW = ['brooklyn', 'sea-link'] as const;
/** Every choice except the train, in this order. // Revised 2026-12-30 (play-test) */
const CHOICES: VehicleChoice[] = ['car', 'truck', 'heavy-truck', 'monster-truck', 'truck-convoy'];
type Id = 'sydney' | (typeof NEW)[number];
type VehicleId = 'car' | 'truck' | 'heavy-truck';

const bridge = (id: Id) => {
  const found = BRIDGES.find((b) => b.id === id);
  if (!found) throw new Error(`there is no "${id}" bridge in BRIDGES`);
  return found;
};

// ---- Parts, by joint name (the criteria's table) ----
type Member = Design['members'][number];
type Part = (m: Member) => boolean;
const ends = (m: Member) => [m.a, m.b];
const endsAt = (m: Member, re: RegExp) => ends(m).some((j) => re.test(j));
const between = (a: string, b: string): Part => (m) => ends(m).includes(a) && ends(m).includes(b);
const any = (...parts: Part[]): Part => (m) => parts.some((p) => p(m));

const stays: Part = (m) => m.material === 'cable' && endsAt(m, /^[WE][567]$/);
const mainCables: Part = (m) => m.material === 'cable' && !stays(m);
const hangers: Part = (m) => m.material === 'steel' && endsAt(m, /^C\d+$/);
const brooklynTruss: Part = (m) => m.material === 'steel' && !hangers(m);
const cables: Part = (m) => m.material === 'cable';
const pierProps: Part = (m) => m.material === 'steel' && endsAt(m, /^[QR]$/);
const seaTruss: Part = (m) => m.material === 'steel' && !pierProps(m);

/** The design with those pieces out; joints left with no piece go too. */
function without(design: Design, out: Part): Design {
  const members = design.members.filter((m) => !out(m));
  const used = new Set(members.flatMap(ends));
  return { ...design, members, joints: design.joints.filter((j) => used.has(j.id)) };
}

function run(id: Id, design: Design, vehicle: VehicleId) {
  const level = { ...bridge(id).level, vehicles: [vehicle] };
  const sim = createSimulation(level, design, { vehicles: [{ vehicle: VEHICLES[vehicle] }] });
  const result = sim.runUntilDone(60 * 60);
  const title = () => diagnose({ level, design, result, vehicles: sim.vehicles.map((v) => ({ id: v.id, state: v.state })) }).card.title;
  return { result, title };
}

const stress = (id: Id, design: Design, vehicle: VehicleId) => {
  const u = analyseDesign({ ...bridge(id).level, vehicles: [vehicle] }, design, { loadCase: 'envelope' }).critical!.utilisation;
  return Math.round(u * 100);
};

const start = (storage = memory()) =>
  ({ storage, game: new Game(DEFAULT_LEVEL, new Progress(storage, ALL_LEVELS.map((l) => l.id)), storage) });
const open = (game: Game, id: Id) => game.navigate('build', { kind: 'discover', id: bridge(id).id });
const pieces = (game: Game) => serializeDesign(game.editor.design);
const KEY = (id: Id) => `bridge-game.discover.${id}`;

describe('M28 slice A', () => {
  it('AC-M28-01: the bridges are Sydney, Brooklyn, the Sea Link and the Golden Gate, and nothing is "coming soon"', () => { // M29 revision
    expect(BRIDGES.map((b) => [b.id, b.name, b.place])).toEqual([
      ['sydney', 'Sydney Harbour Bridge', 'Sydney, Australia'],
      ['brooklyn', 'Brooklyn Bridge', 'New York, USA'],
      ['sea-link', 'Bandra-Worli Sea Link', 'Mumbai, India'],
      ['golden-gate', 'Golden Gate Bridge', 'San Francisco, USA'], // M29 revision
    ]);
    expect(COMING_SOON).toEqual([]);
  });

  it('AC-M28-02: both new bridges are legal, at the probed cost', () => {
    for (const [id, grid, cost, size] of [['brooklyn', 0.25, 31_194, 98], ['sea-link', 0.5, 17_021, 66]] as const) { // Revised 2026-12-30 (play-test)
      const file = JSON.parse(fs.readFileSync(`src/discover/${id}.json`, 'utf8')) as { level: unknown };
      // A Discover level has no stars (nor has Sydney's), so give it some for the validator.
      expect(validateLevel({ ...(file.level as object), stars: { two: 2_000_000, three: 1_000_000 } }), id).toEqual([]);
      const { level, design } = bridge(id);
      expect(level.id).toBe(`discover-${id}`);
      expect(level.gridSpacing, id).toBe(grid);
      expect(design.members, id).toHaveLength(size);
      expect(overLengthMembers(level, design), id).toEqual([]);
      for (const j of design.joints) {
        expect(Number.isInteger(j.x / grid) && Number.isInteger(j.y / grid), `${id} ${j.id} on the grid`).toBe(true);
        expect(insideTower(level, j), `${id} ${j.id} outside the towers`).toBeNull();
      }
      expect(Math.round(costOf(level, design)), id).toBe(cost);
      expect(bridge(id).vehicles, id).toEqual(CHOICES); // Revised 2026-12-30 (play-test)
      expect(level.vehicles).toEqual(['heavy-truck']);
    }
  });

  it('AC-M28-02: the car, truck and heavy truck all cross, at the probed stresses', () => {
    for (const [id, peaks] of [['brooklyn', [14, 26, 42]], ['sea-link', [19, 35, 54]]] as const) { // Revised 2026-12-30 (play-test)
      (['car', 'truck', 'heavy-truck'] as const).forEach((vehicle, i) => {
        const { design } = bridge(id);
        expect(stress(id, design, vehicle), `${id} ${vehicle}`).toBe(peaks[i]);
        expect(run(id, design, vehicle).result.outcome, `${id} ${vehicle}`).toBe('win');
      });
    }
  });

  it('AC-M28-04: all three bridges offer every vehicle but the train, start on the heavy truck and cross with each', () => { // Revised 2026-12-30 (play-test)
    const { game } = start();
    for (const [id, monster, convoy] of [['sydney', 64, 58], ['brooklyn', 46, 29], ['sea-link', 61, 40]] as const) {
      expect(bridge(id).vehicles, id).toEqual(CHOICES);
      open(game, id);
      expect(game.vehicleChoice, id).toBe('heavy-truck');
      for (const choice of CHOICES) {
        const ids = choiceVehicles(choice);
        const level = { ...bridge(id).level, vehicles: ids };
        const sim = createSimulation(level, bridge(id).design, { vehicles: ids.map((v) => ({ vehicle: VEHICLES[v] })) });
        expect(sim.runUntilDone(60 * 60).outcome, `${id} ${choice}`).toBe('win');
      }
      for (const [choice, peak] of [['monster-truck', monster], ['truck-convoy', convoy]] as const) {
        game.setVehicleChoice(choice);
        expect(game.famous.stressLine(), `${id} ${choice}`).toBe(`Highest stress ${peak}%`);
      }
      game.setVehicleChoice('heavy-truck');
    }
  });

  // [parts out, pieces left, heavy truck: stress % of a crossing, null for no number, or 'falls'; the card's title]
  type Row = [string, Part, number, number | null | 'falls', string?];
  const table: Record<(typeof NEW)[number], Row[]> = {
    brooklyn: [
      ['no stays', stays, 86, 92],
      ['no main cables or hangers', any(mainCables, hangers), 73, 53],
      ['the middle hanger out', (m) => hangers(m) && endsAt(m, /^C16$/), 97, 54],
      ['no hangers, main cables left', hangers, 87, null],
      ['no truss', brooklynTruss, 53, 'falls', 'Road pieces swing where they join'],
      ['no cables or hangers', any(cables, hangers), 61, 'falls', 'The road was doing too much'],
      ['no cables, hangers left', cables, 72, 'falls', "Squares fold, triangles don't"],
    ],
    'sea-link': [
      ['the middle pair of cables out', (m) => cables(m) && endsAt(m, /^T4$/), 64, 90], // Revised 2026-12-30 (play-test)
      ['the top and bottom pairs out', (m) => cables(m) && endsAt(m, /^T[35]$/), 62, 97], // Revised 2026-12-30 (play-test): it now crosses
      ['no cables', cables, 60, 'falls', "A long piece bends when it's squeezed"],
      ['cables on the left only', any(between('T5', 'R20'), between('T4', 'R18'), between('T3', 'R16')), 63, 'falls', "A long piece bends when it's squeezed"],
      ["one pier's props out", (m) => pierProps(m) && endsAt(m, /^Q$/), 63, 77],
      ['no truss', seaTruss, 26, 89], // Revised 2026-12-30 (play-test)
      ['no steel at all', (m) => m.material === 'steel', 20, 'falls', 'Road pieces swing where they join'],
    ],
  };

  it('AC-M28-03: fixture check: the parts are the sizes the criteria give', () => {
    const count = (id: Id, part: Part) => bridge(id).design.members.filter(part).length;
    expect([stays, mainCables, hangers, brooklynTruss, (m: Member) => m.material === 'road'].map((p) => count('brooklyn', p))).toEqual([12, 14, 11, 45, 16]);
    expect([cables, pierProps, seaTruss, (m: Member) => m.material === 'road'].map((p) => count('sea-link', p))).toEqual([6, 6, 40, 14]);
  });

  for (const id of NEW) {
    it(`AC-M28-03: taking parts out of ${id} gives the probed results with the heavy truck`, () => {
      for (const [what, out, left, heavy, card] of table[id]) {
        const design = without(bridge(id).design, out);
        expect(design.members, what).toHaveLength(left);
        const { result, title } = run(id, design, 'heavy-truck');
        expect(result.outcome, what).toBe(heavy === 'falls' ? 'lose' : 'win');
        if (typeof heavy === 'number') expect(stress(id, design, 'heavy-truck'), what).toBe(heavy);
        if (card) expect(title(), what).toBe(card);
      }
    });
  }

  it('AC-M28-03: without cables the Sea Link still carries the car at 53%; without its truss Brooklyn drops the car too', () => {
    const sea = without(bridge('sea-link').design, cables);
    expect(run('sea-link', sea, 'car').result.outcome).toBe('win');
    expect(stress('sea-link', sea, 'car')).toBe(53); // Revised 2026-12-30 (play-test)
    expect(run('brooklyn', without(bridge('brooklyn').design, brooklynTruss), 'car').result.outcome).toBe('lose');
  });

  it('AC-M28-05: the stress line gives a number for each whole bridge', () => {
    const { game } = start();
    for (const [id, peak] of [['sydney', 60], ['brooklyn', 42], ['sea-link', 54]] as const) { // Revised 2026-12-30 (play-test)
      open(game, id);
      expect(game.famous.stressLine(), id).toBe(`Highest stress ${peak}%`);
    }
  });

  it("AC-M28-05: Brooklyn crosses with C22 to E8 out, or every hanger out, and the line says it can't be worked out", () => {
    for (const [what, out, left] of [['C22 to E8', between('C22', 'E8'), 97], ['all hangers', hangers, 87]] as const) {
      const { game } = start();
      open(game, 'brooklyn');
      const design = without(bridge('brooklyn').design, out);
      expect(design.members, what).toHaveLength(left);
      expect(run('brooklyn', design, 'heavy-truck').result.outcome, `fixture check: ${what} crosses`).toBe('win');
      game.editor.loadDesign(serializeDesign(design));
      expect(game.famous.stressLine(), what).toBe(CANT);
    }
  });

  it('AC-M28-06: each bridge keeps its own changes, after a reload too, and Restore leaves the others alone', () => {
    const storage = memory();
    // Changes saved to Sydney before M28.
    const oldSydney = without(bridge('sydney').design, (m) => m.id === 'm20');
    storage.setItem(KEY('sydney'), serializeDesign(oldSydney));
    const { game } = start(storage);
    const before = storage.getItem(PROGRESS_KEY);
    const mine = {} as Record<Id, string>;
    for (const id of NEW) {
      open(game, id);
      expect(pieces(game), id).toBe(serializeDesign(bridge(id).design));
      expect(game.vehicleChoice, id).toBe('heavy-truck');
      game.editor.deleteMember(game.editor.design.members[20].id);
      mine[id] = pieces(game);
      expect(mine[id], id).not.toBe(serializeDesign(bridge(id).design));
      expect(storage.getItem(KEY(id)), id).toBeTruthy();
      game.navigate('menu');
    }
    const again = start(storage).game; // after a reload
    open(again, 'sydney');
    expect(pieces(again)).toBe(serializeDesign(oldSydney));
    for (const id of NEW) {
      open(again, id);
      expect(pieces(again), id).toBe(mine[id]);
    }
    open(again, 'brooklyn');
    again.famous.restore();
    expect(pieces(again)).toBe(serializeDesign(bridge('brooklyn').design));
    again.editor.undo();
    expect(pieces(again)).toBe(mine.brooklyn);
    again.famous.restore();
    open(again, 'sea-link');
    expect(pieces(again)).toBe(mine['sea-link']);
    open(again, 'sydney');
    expect(pieces(again)).toBe(serializeDesign(oldSydney));
    expect(storage.getItem(PROGRESS_KEY)).toBe(before);
    expect(again.resume).toBeNull();
  });

  it('AC-M28-06: saved changes that can’t be read open the original bridge', () => {
    const storage = memory();
    for (const id of NEW) storage.setItem(KEY(id), 'not a design');
    const { game } = start(storage);
    for (const id of NEW) {
      open(game, id);
      expect(pieces(game), id).toBe(serializeDesign(bridge(id).design));
    }
  });

  it('AC-M28-06: an exported copy keeps its pieces, towers and vehicle, carries the heavy truck and changes nothing else', () => {
    for (const id of NEW) {
      const { game, storage } = start();
      open(game, id);
      game.editor.deleteMember(game.editor.design.members[0].id);
      game.editor.undo();
      const mine = pieces(game);
      const saved = game.famous.export(`My ${id}`);
      expect(saved.ok, id).toBe(true);
      const copy = (saved as { id: string }).id;
      const save = game.sandboxStore!.open(copy);
      if (!save.ok) throw new Error(save.reason);
      expect(serializeDesign(save.design), id).toBe(mine);
      expect(save.vehicle, id).toBe('heavy-truck');
      expect(save.level.towers, id).toEqual(bridge(id).level.towers);
      const sim = createSimulation({ ...save.level, vehicles: ['heavy-truck'] }, save.design, { vehicles: [{ vehicle: VEHICLES['heavy-truck'] }] });
      expect(sim.runUntilDone(60 * 60).outcome, id).toBe('win');
      game.navigate('build', { kind: 'sandbox-save', saveId: copy });
      expect(game.level.name).toBe(`My ${id}`);
      game.editor.deleteMember(game.editor.design.members[5].id);
      open(game, id);
      expect(pieces(game), id).toBe(mine);
      expect(storage.getItem(PROGRESS_KEY) ?? '').not.toContain('discover');
      for (const other of ['sydney', ...NEW]) if (other !== id) expect(storage.getItem(KEY(other as Id)), `${id} leaves ${other}`).toBeNull();
    }
  });

  it('AC-M28-07: the pier columns are drawing only: you can build where they are drawn', () => {
    for (const x of [4, 24]) {
      const { game } = start();
      open(game, 'sea-link');
      expect(bridge('sea-link').level.towers?.map((t) => t.x), 'the only tower is the middle one').toEqual([14]);
      const before = game.editor.design.members.length;
      // From the pier's anchor straight down, through where the column is drawn. // Revised 2026-12-30 (play-test): the anchor is at -1.5, not -3.
      expect(bridge('sea-link').level.anchors.filter((a) => a.x === x).map((a) => a.y)).toEqual([-1.5]);
      const added = game.editor.addMember({ x, y: -1.5 }, { x, y: -2.5 }, 'steel');
      expect(added.ok, `x = ${x}`).toBe(true);
      expect(game.editor.design.members.length).toBe(before + 1);
    }
  });
});
