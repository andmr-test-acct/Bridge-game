// The scene of interest (M13, Conventions "Framing"): what the camera frames in the free scene rectangle. DOM-free.
// The build area, every anchor, every pier slot's top, the road's ends and the vehicles' starting positions (the front
// axle 1 m before the road), with a 1 m margin.
import type { Bounds } from '../core/geometry';
import type { LevelSpec } from '../core/level';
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
    ...(level.pierSlots ?? []).map((p) => ({ x: p.x, y: p.y })),
  ];
  const road = levelRoad(level);
  if (road) {
    pts.push(road.start, road.end);
    const vehicles = (level.vehicles?.length ? level.vehicles : (['car'] as const)).map((id) => VEHICLES[id]).filter(Boolean);
    if (vehicles.length) {
      const front = road.start.x - VEHICLE_RUN_UP_M;
      pts.push({ x: front - wheelbase(combinedVehicle(vehicles)), y: road.start.y }, { x: front, y: road.start.y });
    }
  }
  return {
    minX: Math.min(...pts.map((p) => p.x)) - SCENE_MARGIN_M,
    maxX: Math.max(...pts.map((p) => p.x)) + SCENE_MARGIN_M,
    minY: Math.min(...pts.map((p) => p.y)) - SCENE_MARGIN_M,
    maxY: Math.max(...pts.map((p) => p.y)) + SCENE_MARGIN_M,
  };
}
