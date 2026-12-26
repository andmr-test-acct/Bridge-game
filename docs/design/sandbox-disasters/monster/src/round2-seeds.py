import re,sys,math
def rnd(n):
    M=0xffffffff
    mul=lambda a,b:(a*b)&M
    n=(n+0x6d2b79f5)&M
    b=mul(n^(n>>15),n|1)
    b^=(b+mul(b^(b>>7),b|61))&M
    return ((b^(b>>14))&M)/4294967296
rows={}
name=None
for f in sys.argv[1:]:
    for line in open(f):
        if not line.startswith(' '): name=line.split(' |')[0]; continue
        m=re.match(r'\s+(\d+) waiting ([.Xd]+)\s+midway ([.Xd]+)',line)
        if m: rows.setdefault(name,{})[int(m[1])]=(m[2],m[3])
for name,r in rows.items():
    out=[]
    for kn in (20,30,48,60):
        if kn not in r: out.append('-'); continue
        w,mid=r[kn]; n=len(w)
        stand=lambda s:sum(s[int(rnd(k)*n)]!='X' for k in range(1,21))
        out.append(f'{stand(w)}/{stand(mid)}')
    print(f'{name[:60]:60s}',' | '.join(out))
print('starter seed1 index',int(rnd(1)*15), [2.5+int(rnd(k)*15)/2 for k in range(1,6)])
