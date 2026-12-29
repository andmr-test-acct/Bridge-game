// The "Bridges of the world" pack (M18): its raw level JSON in play order. Each level's file lives beside this one
// (src/levels/world/<level-id>.json).
import stoneArch from './stone-arch.json';
import coveredTruss from './covered-truss.json';
import stoneViaduct from './stone-viaduct.json' with { type: 'json' };
import tiedArch from './tied-arch.json';
import railwayTruss from './railway-truss.json';
import steelArch from './steel-arch.json' with { type: 'json' };

import cableStayed from './cable-stayed.json';

import cantilever from './cantilever.json';
import suspension from './suspension.json';

export const WORLD_LEVEL_JSON: readonly unknown[] = [stoneArch, coveredTruss, stoneViaduct, tiedArch, railwayTruss, steelArch, cableStayed, cantilever, suspension];
