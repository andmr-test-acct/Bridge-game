// The scene of interest (M13, Conventions "Framing"): what the camera frames in the free scene rectangle. DOM-free.
// The build area, every anchor, every pier slot's top, the road's ends and the vehicles' starting positions (the front
// axle 1 m before the road), with a 1 m margin. Levels with a picker use the car's start (M36).
// Of a fixed train, only the locomotive's start (M18b2, AC-M18-58).
// Also where a train's land is drawn to (AC-M18-59).
import type { Bounds } from '../core/geometry';
import type { LevelSpec } from '../core/level';
import type { TerrainBank } from '../core/scene';
import { VEHICLES, combinedVehicle, wheelbase } from '../core/vehicles';
import { levelRoad } from '../physics/dynamic/simulation';

export const SCENE_MARGIN_M = 1;
/** The front axle starts this far before the road (M5). */
const VEHICLE_RUN_UP_M = 1;

export function sceneOfInterest(level: LevelSpec): Bounds {
  const pts = [
    { x: level.buildArea.minX, y: level.buildArea.minY },
    { x: level.buildArea.maxX, y: level.buildArea.maxY },
    ...level.anchors.map((a) => ({ x: a.x, y: a.y })),
    ...(level.towers ?? []).flatMap(t => [{ x: t.x - t.width / 2, y: t.bottomY }, { x: t.x + t.width / 2, y: t.topY }]),
    ...(level.pierSlots ?? []).map((p) => ({ x: p.x, y: p.y })),
  ];
  const road = levelRoad(level);
  if (road) {
    pts.push(road.start, road.end);
    const ids = level.vehicleChoice || !level.vehicles?.length ? ['car'] as const : level.vehicles;
    const vehicles = ids.map((id) => VEHICLES[id]).filter(Boolean);
    if (vehicles.length) {
      const front = road.start.x - VEHICLE_RUN_UP_M;
      // All 30 m of a train would shrink the bridge to a strip.
      const framed = vehicles[0].id === 'locomotive' ? vehicles.slice(0, 1) : vehicles;
      pts.push({ x: front - wheelbase(combinedVehicle(framed)), y: road.start.y }, { x: front, y: road.start.y });
    }
  }
  return {
    minX: Math.min(...pts.map((p) => p.x)) - SCENE_MARGIN_M,
    maxX: Math.max(...pts.map((p) => p.x)) + SCENE_MARGIN_M,
    minY: Math.min(...pts.map((p) => p.y)) - SCENE_MARGIN_M,
    maxY: Math.max(...pts.map((p) => p.y)) + SCENE_MARGIN_M,
  };
}

/** A train reaches 30 m behind its front and runs as far past the goal: for it, the banks' outer ends are drawn this much further. */
const RUNOFF_M = 60;

/** The banks as drawn: the level's own, or for a train with the land going on past both ends. Physics and props keep the level's. */
export function drawnBanks(level: LevelSpec): TerrainBank[] {
  const banks = level.terrain.banks;
  if (level.vehicles?.[0] !== 'locomotive') return banks;
  const xs = banks.flatMap((b) => b.polygon.map((p) => p.x));
  const lo = Math.min(...xs);
  const hi = Math.max(...xs);
  return banks.map((b) => ({ polygon: b.polygon.map((p) => ({ x: p.x === lo ? lo - RUNOFF_M : p.x === hi ? hi + RUNOFF_M : p.x, y: p.y })) }));
}
