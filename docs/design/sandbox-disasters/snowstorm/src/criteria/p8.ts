import { all, go, SNOW } from './p1';
(SNOW as any).strong = 1e-9; const st = all[0];
for (const v of ['truck', 'heavy-truck', 'monster-truck', 'truck-convoy', 'train']) { const o = go(st, ['strong'], true, v); console.log('no snow', v, o.broke); }
