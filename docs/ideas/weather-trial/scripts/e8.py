import json
rows = [json.loads(l[1:]) for l in open('/tmp/claude-0/s/888930961864/scratchpad/w/e8.all.txt') if l.startswith('J')]
print(len(rows), 'runs;', sum(r['broke'] for r in rows), 'broke something')
for v in ('full', 'code', 'side'):
    b = [r for r in rows if r['broke']]; ok = [r for r in rows if not r['broke']]
    missed = [r for r in b if r['v'][v]['max'] < 1]
    partcold = [r for r in b if r['v'][v]['u'] < 1]
    print(v, '| broke: view all under 100%:', len(missed), '| the broken part shown under 100%:', len(partcold), sorted({(r['key'], r['g']) for r in partcold}),
          '| broken part ranked 1st:', sum(r['v'][v]['rank'] == 1 for r in b), 'top 3:', sum(r['v'][v]['rank'] <= 3 for r in b), 'of', len(b),
          '| nothing broke but view shows over 100%:', sum(r['v'][v]['max'] >= 1 for r in ok), 'of', len(ok))
