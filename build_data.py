# OSM -> compact street.json for the main market stretch only (metres; x east, z south)
import json,math
d=json.load(open('osm.json',encoding='utf8'))['elements']
O=(26.84675,80.94625);kx=111320*math.cos(math.radians(O[0]));ky=110800
P=lambda g:((g['lon']-O[1])*kx,-(g['lat']-O[0])*ky)
W={e['id']:e for e in d}
A=[P(g) for g in W[210669986]['geometry']];B=[P(g) for g in W[210669987]['geometry']][::-1]
def res(L,st):
    out=[];S=[0]
    for a,b in zip(L,L[1:]):S.append(S[-1]+math.dist(a,b))
    n=int(S[-1]//st);j=0
    for i in range(n+1):
        s=i*st
        while j<len(L)-2 and S[j+1]<s:j+=1
        t=(s-S[j])/max(1e-6,S[j+1]-S[j]);out.append((L[j][0]+t*(L[j+1][0]-L[j][0]),L[j][1]+t*(L[j+1][1]-L[j][1])))
    return out
a=res(A,4);b=res(B,1)
c=[]
for p in a:
    q=min(b,key=lambda q:math.dist(p,q));c.append(((p[0]+q[0])/2,(p[1]+q[1])/2))
# smooth so the 11 m carriageway gap and hand-drawn kinks become a clean centreline
for _ in range(6):c=[c[0]]+[tuple((c[i-1][k]+2*c[i][k]+c[i+1][k])/4 for k in(0,1)) for i in range(1,len(c)-1)]+[c[-1]]
c=res(c,6);c=c[:int(790/6)]
def proj(p):
    best=(9e9,)
    for i in range(len(c)-1):
        u,v=c[i],c[i+1];dx,dz=v[0]-u[0],v[1]-u[1];l=math.hypot(dx,dz);t=max(0,min(1,((p[0]-u[0])*dx+(p[1]-u[1])*dz)/l/l))
        D=math.hypot(p[0]-u[0]-t*dx,p[1]-u[1]-t*dz)
        if D<best[0]:best=(D,i*6+t*l,1 if dx*(p[1]-u[1])-dz*(p[0]-u[0])>0 else -1)
    return best
bl=[]
for e in d:
    t=e.get('tags',{})
    if e['type']!='way' or 'building' not in t:continue
    g=[P(q) for q in e['geometry']][:-1]
    pr=[proj(q) for q in g];m=min(pr)
    if m[0]>125 or m[1]>=(len(c)-1)*6-1 :continue
    bl.append(dict(id=e['id']%1000000,p=[[round(v,1) for v in q] for q in g],s=[round(min(q[1] for q in pr)),round(max(q[1] for q in pr))],d=round(m[2]*m[0],1),lv=int(t.get('building:levels',0)),n=t.get('name')))
bl.sort(key=lambda b:b['s'][0])
json.dump(dict(c=[[round(v,2) for v in q] for q in c],b=bl),open('street.json','w'),separators=(',',':'))
print(len(c),len(bl))
for q in bl:
    if abs(q['d'])<45:print(q['id'],q['s'],q['d'],q['lv'],len(q['p']))
