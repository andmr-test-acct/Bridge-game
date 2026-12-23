// The "Bridges of the world" pack (M18): its raw level JSON in play order. Each level's file lives beside this one
// (src/levels/world/<level-id>.json).
import stoneArch from './stone-arch.json';
import stoneViaduct from './stone-viaduct.json';
import railwayTruss from './railway-truss.json';

export const WORLD_LEVEL_JSON: readonly unknown[] = [stoneArch, stoneViaduct, railwayTruss];
