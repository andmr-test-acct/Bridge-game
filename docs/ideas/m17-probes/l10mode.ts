import { parseDesign } from '/home/user/Bridge-game/src/core/design';
import { loadLevel } from '/home/user/Bridge-game/src/core/level-schema';
import { createSimulation, levelVehicles } from '/home/user/Bridge-game/src/physics/dynamic/simulation';
import { loadEntries } from '/home/user/Bridge-game/tools/lib/levels';
for (const id of ['last-crossing']) {
  const [e] = loadEntries({ level: id }); const base = loadLevel(e.raw);
  const anchorIds = [...base.anchors, ...(base.pierSlots ?? [])].map((a: any) => a.id);
  const d = parseDesign(JSON.stringify(base.calibration!.design), { anchorIds });
  const kinds = [...new Set(base.anchors.map((a: any) => a.kind))].join(',');
  for (const ids of [['heavy-truck'], ['heavy-truck','heavy-truck']]) {
    const level = { ...base, vehicles: ids as any };
    const r = createSimulation(level, d, { vehicles: levelVehicles(level).map((vehicle) => ({ vehicle })) }).runUntilDone();
    console.log(id, ids.join('+'), r.outcome, 'mode:', r.failure?.mode, 'anchor kinds on level:', kinds, 'failed part is anchor:', !!r.failure?.anchorId);
  }
}
