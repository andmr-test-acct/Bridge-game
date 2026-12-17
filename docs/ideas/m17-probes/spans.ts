import { loadLevel } from '/home/user/Bridge-game/src/core/level-schema';
import { loadEntries } from '/home/user/Bridge-game/tools/lib/levels';
import { levelRoad } from '/home/user/Bridge-game/src/physics/dynamic/simulation';
for (const e of loadEntries({})) { const l = loadLevel(e.raw); try { const r = (levelRoad as any)(l); console.log(e.index, l.id, 'road', r.start.x, '->', r.end.x, 'len', (r.end.x - r.start.x).toFixed(1), 'piers', (l.pierSlots??[]).map((p:any)=>p.id+'@'+p.x).join(' ')); } catch (err) { console.log(e.index, l.id, String(err).slice(0,80)); } }
