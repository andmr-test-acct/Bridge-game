R = '/tmp/claude-0/s/888930961864/scratchpad/wt/'
s = open(R + 'src/validation/optimiser.ts').read()
a = "import { checkReference } from './robustness';"
assert a in s
s = s.replace(a, "import { quakeMargin as checkReference } from '../../rq';\nimport { quakeStatic } from '../../quakestatic';")
a = "    const e: Evaluation = { stable: a.stable, util, members: a.members };\n"
assert a in s
s = s.replace(a, """    const kq = Number(process.env.KEFF ?? 0);
    let e: Evaluation = { stable: a.stable, util, members: a.members };
    if (a.stable && kq) {
      const q = quakeStatic(work as never, d, kq, 0.8);
      if (!q.stable) e = { stable: false, util: Infinity, members: {} };
      else {
        const mats = new Map(d.members.map((m) => [m.id, MATERIALS[m.material]]));
        const merged = Object.entries(a.members).map(([id, m]) => {
          const x = q.members[id];
          if (x.u <= m.utilisation) return [id, m];
          const pulled = x.t / tensionCapacity(mats.get(id)!) >= x.u - 1e-9;
          return [id, pulled ? { force: x.t, state: 'tension', utilisation: x.u } : { force: -x.c, state: 'compression', utilisation: x.u }];
        });
        e = { stable: true, util: Math.max(util, q.util), members: Object.fromEntries(merged) };
      }
    }
""")
open(R + 'src/validation/optquake.ts', 'w').write(s)
