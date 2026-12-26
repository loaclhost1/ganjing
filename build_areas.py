# OpenStreetMap -> game/areas.json for Purana Lucknow, University Road and Shaheed Path (metres; x east, z south)
import json,math
Z={'purana':(26.8720,80.9085,1.35,1500,1100),'univ':(26.8605,80.9375,.95,1100,1500),'path':(26.798,81.002,.33,1700,2000)}
# centre lines, read off the mapped carriageways (map pixels of maps/plot.py)
LINE={'purana':[(1500,740),(1395,706),(1345,690),(1310,678),(1248,658),(1198,630),(1150,606),(1045,553),(905,488),(790,438),(664,378),(590,335),(430,255),(355,218),(250,170),(133,118),(60,86)],
 'univ':[(752,215),(742,243),(698,345),(640,520),(612,592),(565,688),(505,795),(487,835),(490,850),(520,1000),(531,1078),(523,1106),(486,1150),(427,1228),(398,1272)],
 'path':[(1258,430),(1252,455),(1210,515),(1168,575),(1120,620)]}
LULU=[(545,1362),(515,1410),(470,1485),(425,1560),(405,1585)] # joined on: the 2.5 km between the stadium and the mall are left out
def res(L,st):
    S=[0]
    for a,b in zip(L,L[1:]):S.append(S[-1]+math.dist(a,b))
    out=[];j=0
    for i in range(int(S[-1]//st)+1):
        s=i*st
        while j<len(L)-2 and S[j+1]<s:j+=1
        t=(s-S[j])/max(1e-6,S[j+1]-S[j]);out.append((L[j][0]+t*(L[j+1][0]-L[j][0]),L[j][1]+t*(L[j+1][1]-L[j][1])))
    return out
def smooth(c,n):
    for _ in range(n):c=[c[0]]+[tuple((c[i-1][k]+2*c[i][k]+c[i+1][k])/4 for k in(0,1)) for i in range(1,len(c)-1)]+[c[-1]]
    return c
out={}
for f,(la,lo,k,w,h) in Z.items():
    kx=111320*math.cos(math.radians(la));ky=110800
    M=lambda p:((p[0]-w/2)/k,(p[1]-h/2)/k);G=lambda g:((g['lon']-lo)*kx,-(g['lat']-la)*ky)
    L=[M(p) for p in LINE[f]]
    if f=='path':
        B=[M(p) for p in LULU];ang=lambda a,b:math.atan2(b[1]-a[1],b[0]-a[0]);r=ang(L[-2],L[-1])-ang(B[0],B[1]);c0,s0=math.cos(r),math.sin(r);o=B[0]
        d=(math.cos(ang(L[-2],L[-1])),math.sin(ang(L[-2],L[-1])));e=(L[-1][0]+d[0]*30,L[-1][1]+d[1]*30)
        L=L+[(e[0]+(p[0]-o[0])*c0-(p[1]-o[1])*s0,e[1]+(p[0]-o[0])*s0+(p[1]-o[1])*c0) for p in B]
    c=res(smooth(res(L,6),30 if f=='path' else 9),6)
    def proj(p):
        best=(9e9,)
        for i in range(len(c)-1):
            u,v=c[i],c[i+1];dx,dz=v[0]-u[0],v[1]-u[1];l=math.hypot(dx,dz);t=max(0,min(1,((p[0]-u[0])*dx+(p[1]-u[1])*dz)/l/l));D=math.hypot(p[0]-u[0]-t*dx,p[1]-u[1]-t*dz)
            if D<best[0]:best=(D,i*6+t*l,1 if dx*(p[1]-u[1])-dz*(p[0]-u[0])>0 else -1,math.degrees(math.atan2(dx,dz)))
        return best
    bl=[];marks={}
    for e in json.load(open(f'maps/{f}.json',encoding='utf8'))['elements']:
        t=e.get('tags',{});n=t.get('name:en') or t.get('name')
        if e['type']=='node':
            if n:q=proj(G(e));marks[n]=(round(q[1]),round(q[2]*q[0]));
            continue
        if 'geometry' not in e:continue
        g=[G(q) for q in e['geometry']];g=g[:-1] if g[0]==g[-1] else g
        if len(g)<3 or 'highway' in t:continue
        best=None
        for a in range(0,90):
            ca,sa=math.cos(math.radians(a)),math.sin(math.radians(a));U=[p[0]*ca-p[1]*sa for p in g];V=[p[0]*sa+p[1]*ca for p in g];A=(max(U)-min(U))*(max(V)-min(V))
            if best is None or A<best[0]:u,v=(max(U)+min(U))/2,(max(V)+min(V))/2;best=(A,a,max(U)-min(U),max(V)-min(V),u*ca+v*sa,-u*sa+v*ca)
        q=proj(best[4:]);info=f"id {e['id']} s={q[1]:.0f} l={q[2]*q[0]:.0f} x={best[4]:.0f} z={best[5]:.0f} ry={best[1]} w={best[2]:.0f} d={best[3]:.0f} roadry={q[3]:.0f}"
        if n or(f=='purana' and 'building' in t):print(f,(n or '-').encode('ascii','ignore').decode()[:34],info)
        if 'building' in t and not n:
            m=min(proj(p) for p in g)
            if m[0]<330 and m[0]>9:bl.append(dict(p=[[round(v,1) for v in p] for p in g],d=round(m[2]*m[0],1),s=round(m[1]),lv=int(float(t.get('building:levels',0)))))
    out[f]=dict(c=[[round(v,2) for v in p] for p in c],b=bl)
    print('==',f,'length',(len(c)-1)*6,'buildings',len(bl),{k:v for k,v in marks.items() if abs(v[1])<260 and k.isascii()})
json.dump(out,open('game/areas.json','w'),separators=(',',':'))
