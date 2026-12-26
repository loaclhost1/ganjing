# Run: blender -b -P make_assets.py   -> game/assets.glb   (metres, fronts face -Y; glTF turns that into +Z)
import bpy,bmesh,math,os
from mathutils import Vector,Matrix
bpy.ops.wm.read_factory_settings(use_empty=True)
pi=math.pi;cos=math.cos;sin=math.sin
COL=dict(mawn=(.9,.88,.84),mred=(.62,.04,.03),mwhite=(.88,.86,.82),brass=(.62,.42,.12),gold=(.72,.5,.16),sindoor=(.95,.25,.03),saffron=(1,.32,.02),flame=(1,.7,.2),spaint=(.7,.7,.7),sroof=(.8,.2,.2),wall=(.86,.62,.46),trim=(.93,.84,.70),walnut=(.09,.045,.025),iron=(.01,.10,.07),glass=(.05,.08,.10),shutter=(.10,.17,.27),dark=(.02,.02,.02),
 shade=(.55,.40,.30),stone=(.42,.32,.25),step=(.62,.58,.52),white=(.9,.9,.88),blue=(.1,.4,.7),black=(.015,.015,.018),lamp=(1,.8,.45),paint=(.8,.8,.8),chrome=(.6,.6,.62),
 rubber=(.02,.02,.02),head=(1,.95,.8),tail=(.6,.02,.02),yellow=(.9,.62,.03),green=(.02,.28,.12),red=(.6,.03,.03),orange=(.95,.2,.02),wood=(.28,.14,.07),leaf=(.09,.2,.05),leaf2=(.14,.27,.07),
 bark=(.16,.10,.07),skin=(.38,.2,.12),cloth=(.75,.72,.66),cloth2=(.09,.12,.22),hair=(.02,.015,.012),cream=(.88,.72,.44),ochre=(.68,.38,.07),chana=(.62,.42,.18),puri=(.8,.55,.22),marigold=(1,.42,.02),onion=(.55,.2,.28),kpaint=(.2,.45,.6),tarp=(.15,.3,.55),steel=(.35,.37,.4),mypaint=(.9,.86,.74),cglass=(.5,.6,.6),seat2=(.35,.08,.07),dial=(1,.8,.5),plate=(.9,.9,.9),mytail=(.6,.02,.02),stripe=(.8,.2,.15),seat=(.35,.03,.04),pot=(.5,.2,.1),brick=(.45,.2,.13))
M={}
for k,c in COL.items():
    m=bpy.data.materials.new(k);m.use_nodes=True;b=m.node_tree.nodes.get('Principled BSDF');b.inputs['Base Color'].default_value=(*c,1);b.inputs['Roughness'].default_value=.7;M[k]=m
class A:
    """One asset: collects geometry in a bmesh with named materials."""
    def __init__(s,n):s.n=n;s.b=bmesh.new();s.m=[];s.X=Matrix()
    def mi(s,k):
        if k not in s.m:s.m.append(k)
        return s.m.index(k)
    def faces(s,vs,fs,mat,smooth=False):
        v=[s.b.verts.new(s.X@Vector(p)) for p in vs];i=s.mi(mat);o=[]
        for f in fs:
            try:F=s.b.faces.new([v[j] for j in f]);F.material_index=i;F.smooth=smooth;o.append(F)
            except ValueError:pass
        return o
    def box(s,x0,x1,y0,y1,z0,z1,mat,skip=''):
        v=[(x,y,z) for z in(z0,z1) for y in(y0,y1) for x in(x0,x1)]
        f=dict(b=(0,2,3,1),t=(4,5,7,6),f=(0,1,5,4),k=(2,6,7,3),l=(0,4,6,2),r=(1,3,7,5));s.faces(v,[f[k] for k in f if k not in skip],mat)
    def rev(s,prof,mat,n=12,c=(0,0),cap=True,smooth=True,axis='z'):
        """lathe: prof=[(r,z)..]"""
        vs=[];fs=[]
        for r,z in prof:
            for i in range(n):
                a=2*pi*i/n;p=(r*cos(a),r*sin(a),z)
                if axis=='x':p=(p[2],p[0],p[1])
                if axis=='y':p=(p[0],p[2],-p[1])
                vs.append((p[0]+c[0],p[1]+c[1],p[2]+(c[2] if len(c)>2 else 0)))
        for j in range(len(prof)-1):
            for i in range(n):k=(i+1)%n;fs.append((j*n+i,j*n+k,(j+1)*n+k,(j+1)*n+i))
        s.faces(vs,fs,mat,smooth)
        if cap:
            for j,rv in((0,1),(len(prof)-1,0)):
                q=[vs[j*n+i] for i in range(n)];s.faces(q[::-1] if rv else q,[tuple(range(n))],mat)
    def ball(s,c,r,mat,n=10,m=7,sq=(1,1,1)):
        vs=[];fs=[]
        for j in range(m+1):
            t=pi*j/m
            for i in range(n):a=2*pi*i/n;vs.append((c[0]+sq[0]*r*sin(t)*cos(a),c[1]+sq[1]*r*sin(t)*sin(a),c[2]-sq[2]*r*cos(t)))
        for j in range(m):
            for i in range(n):k=(i+1)%n;fs.append((j*n+i,j*n+k,(j+1)*n+k,(j+1)*n+i))
        s.faces(vs,fs,mat,True)
    def tube(s,a,b,r,mat,n=8,r2=None):
        a,b=Vector(a),Vector(b);d=(b-a);q=d.to_track_quat('Z','Y').to_matrix();r2=r if r2 is None else r2;vs=[]
        for p,R in((a,r),(b,r2)):
            for i in range(n):t=2*pi*i/n;vs.append(p+q@Vector((R*cos(t),R*sin(t),0)))
        s.faces(vs,[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)],mat,True);s.faces(vs[:n][::-1],[tuple(range(n))],mat);s.faces(vs[n:],[tuple(range(n))],mat)
    def ring(s,c,R,r,mat,n=20,m=6,axis='x'):
        vs=[];fs=[]
        for i in range(n):
            a=2*pi*i/n
            for j in range(m):
                t=2*pi*j/m;q=(R+r*cos(t));p=(r*sin(t),q*cos(a),q*sin(a));vs.append((c[0]+p[0],c[1]+p[1],c[2]+p[2]))
        for i in range(n):
            for j in range(m):fs.append((i*m+j,((i+1)%n)*m+j,((i+1)%n)*m+(j+1)%m,i*m+(j+1)%m))
        s.faces(vs,fs,mat,True)
    def arch(s,w,z0,z1,ow,sp,y,dep,mat,reveal='trim',n=10,cx=0):
        """wall x in +-w/2, z0..z1 with a round-headed opening: width ow, springing height sp"""
        r=ow/2;P=[(cx-r*cos(pi*i/n),sp+r*sin(pi*i/n)) for i in range(n+1)]
        L,R=cx-w/2,cx+w/2
        q=lambda a,b,c,d:s.faces([(p[0],y,p[1]) for p in(a,b,c,d)],[(0,1,2,3)],mat)
        q((L,z0),(cx-r,z0),(cx-r,sp),(L,sp));q((cx+r,z0),(R,z0),(R,sp),(cx+r,sp))
        T=[(L+(R-L)*i/n,z1) for i in range(n+1)];q((L,sp),P[0],T[0],T[0]) if 0 else None
        s.faces([(L,y,sp),(P[0][0],y,sp),(L,y,z1)],[(0,1,2)],mat);s.faces([(P[n][0],y,sp),(R,y,sp),(R,y,z1)],[(0,1,2)],mat)
        for i in range(n):q(P[i],P[i+1],T[i+1],T[i])
        E=[(cx-r,z0)]+P+[(cx+r,z0)]
        for a,b in zip(E,E[1:]):s.faces([(a[0],y,a[1]),(a[0],y+dep,a[1]),(b[0],y+dep,b[1]),(b[0],y,b[1])],[(0,1,2,3)],reveal)
    def vouss(s,ow,sp,y,mat='trim',k=9,t=.32,p=.05,cx=0):
        r=ow/2
        for i in range(k):
            a0=pi*(i+.07)/k;a1=pi*(i+.93)/k;R=r+t*(1.35 if i==k//2 else 1)
            o=[(cx-r*cos(a0),sp+r*sin(a0)),(cx-r*cos(a1),sp+r*sin(a1)),(cx-R*cos(a1),sp+R*sin(a1)),(cx-R*cos(a0),sp+R*sin(a0))]
            v=[(q[0],y-p,q[1]) for q in o]+[(q[0],y,q[1]) for q in o];s.faces(v,[(0,1,2,3),(0,4,5,1),(1,5,6,2),(2,6,7,3),(3,7,4,0)],mat)
    def done(s,fix=False,subs=0):
        me=bpy.data.meshes.new(s.n)
        bmesh.ops.remove_doubles(s.b,verts=s.b.verts,dist=1e-5)
        if fix:bmesh.ops.recalc_face_normals(s.b,faces=s.b.faces)
        uv=s.b.loops.layers.uv.new('UVMap')
        for f in s.b.faces:
            n=f.normal
            if s.m[f.material_index]=='plate':
                for l,q in zip(f.loops,((0,0),(1,0),(1,1),(0,1))):l[uv].uv=q
                continue
            for l in f.loops:
                c=l.vert.co;l[uv].uv=(c.x,c.y) if abs(n.z)>.7 else ((c.y,c.z) if abs(n.x)>abs(n.y) else (c.x,c.z))
        s.b.to_mesh(me)
        for k in s.m:me.materials.append(M[k])
        o=bpy.data.objects.new(s.n,me);bpy.context.scene.collection.objects.link(o);print('%-12s %5d tris'%(s.n,sum(len(p.vertices)-2 for p in me.polygons)))
W=4.0
# ---------- street-front kit: every bay is 4 m wide, wall line at y=0, arcade recessed to y=2.6 ----------
def column(a,x,y,z1,mat='iron'):
    a.rev([(.2,0),(.2,.12),(.16,.16),(.16,.55),(.19,.6),(.12,.66),(.095,z1-.55),(.13,z1-.5),(.11,z1-.45),(.2,z1-.16),(.22,z1-.12)],mat,8,(x,y),cap=False);a.box(x-.22,x+.22,y-.22,y+.22,z1-.12,z1,mat)
a=A('g_arcade')          # heritage arcade: iron columns, walnut signboard, stone arch behind
column(a,-2,.25,3.35)
a.box(-2,2,-.12,.35,3.35,4.35,'walnut','lr');a.box(-2,2,-.2,.35,4.35,4.5,'trim','lr');a.box(-2,2,-.16,.0,3.3,3.38,'trim','lr')
a.faces([(-2,.35,3.6),(2,.35,3.6),(2,2.6,3.6),(-2,2.6,3.6)],[(3,2,1,0)],'shade')
a.box(-2,2,1.4,1.5,3.5,3.6,'walnut','t')
a.arch(4,0,3.6,2.5,2.0,2.6,.25,'wall');a.vouss(2.5,2.0,2.6,k=9)
a.box(-2,-1.25,2.52,2.6,0,.5,'trim','k');a.box(1.25,2,2.52,2.6,0,.5,'trim','k')
for x in(-1.42,1.42):a.box(x-.17,x+.17,2.48,2.6,1.88,2.05,'trim','k')
a.done()
a=A('g_modern')          # glass shopfront between plastered piers
for x in(-2,1.72):a.box(x,x+.28,-.05,.5,0,3.3,'wall','k')
a.box(-2,2,-.22,.5,3.3,4.3,'walnut','lrk');a.box(-2,2,-.3,.5,4.3,4.5,'trim','lrk');a.box(-1.72,1.72,.38,.5,0,.35,'black','k');a.box(-1.72,1.72,.4,.5,2.75,3.3,'black','k')
for x in(-1.7,-.55,.55,1.66):a.box(x,x+.05,.38,.5,.35,2.75,'chrome','k')
a.box(-1.0,1.0,-.42,-.02,0,.1,'step','b')
for x in(-.09,.09):a.tube((x,.3,1.0),(x,.3,1.75),.018,'chrome',6);a.box(x-.012,x+.012,.3,.4,1.05,1.08,'chrome');a.box(x-.012,x+.012,.3,.4,1.68,1.71,'chrome')
a.box(-.02,.02,.37,.42,.35,2.75,'chrome','k');a.box(-1.72,1.72,.36,.42,1.0,1.03,'chrome','k')
a.done()
def shutters(a,ow,z0,sp,y):
    r=ow/2
    a.faces([(-r,y,z0),(r,y,z0),(r,y,sp),(-r,y,sp)],[(0,1,2,3)],'shutter')
    n=10;a.faces([(-r*cos(pi*i/n),y,sp+r*sin(pi*i/n)) for i in range(n+1)][::-1],[tuple(range(n+1))],'glass')
    for x0,x1 in((-r+.06,-.04),(.04,r-.06)):
        k=int((sp-z0)/.17)
        for i in range(k):z=z0+.06+i*.17;a.faces([(x0,y-.05,z),(x1,y-.05,z),(x1,y-.005,z+.13),(x0,y-.005,z+.13)],[(0,1,2,3)],'shutter')
    a.box(-r,r,y-.06,y,sp-.05,sp+.04,'trim','k');a.box(-.035,.035,y-.06,y,z0,sp,'trim','k')
a=A('u_arch')            # upper floor: arched shuttered window, 3.8 m high
a.arch(4,0,3.8,1.5,2.05,0,.28,'wall');a.vouss(1.5,2.05,0,k=9,t=.3);shutters(a,1.5,.55,2.05,.24)
a.box(-.75,.75,0,.28,0,.55,'wall','bk');a.box(-1.0,1.0,-.2,0,.42,.56,'trim','k')
for x in(-.7,.7):a.box(x-.09,x+.09,-.15,0,.16,.42,'trim','k')
a.box(-2,-1.72,-.1,0,0,3.45,'trim','k');a.box(-2,-1.66,-.15,0,3.2,3.45,'trim','k');a.box(-2,-1.66,-.15,0,0,.25,'trim','k');a.box(-2,2,-.16,0,3.5,3.8,'trim','lrk')
a.done()
a=A('u_flat')            # upper floor: rectangular pair windows with chajja (sun-shade)
for x0,x1 in((-2,-1.5),(-.12,.12),(1.5,2)):a.box(x0,x1,0,.02,0,3.8,'wall','lrkbt')
a.box(-2,2,0,.02,0,1.0,'wall','lrkb');a.box(-2,2,0,.02,2.6,3.8,'wall','lrkt')
for c in(-.81,.81):
    a.faces([(c-.69,.2,1),(c+.69,.2,1),(c+.69,.2,2.6),(c-.69,.2,2.6)],[(0,1,2,3)],'glass')
    for v in((c-.69,.0,1),(c+.69,0,1)):a.faces([(v[0],0,1),(v[0],.2,1),(v[0],.2,2.6),(v[0],0,2.6)],[(0,1,2,3),(3,2,1,0)],'trim')
    a.box(c-.72,c+.72,.12,.18,1.75,1.8,'walnut','k')
    for x in(c-.69,c-.23,c+.2,c+.65):a.box(x,x+.05,.12,.18,1,2.6,'walnut','k')
    a.box(c-.75,c+.75,-.08,.2,.92,1.0,'trim','k')
a.box(-1.75,1.75,-.55,0,2.68,2.78,'trim','k');a.box(-2,2,-.1,0,3.62,3.8,'trim','lrk');a.done()
a=A('u_modern')          # upper floor: ribbon window
a.box(-2,2,0,.02,0,.95,'wall','lrkb');a.box(-2,2,0,.02,3.0,3.8,'wall','lrkt');a.faces([(-2,.15,.95),(2,.15,.95),(2,.15,3),(-2,.15,3)],[(0,1,2,3)],'glass')
for x in(-2,-1.0,0,1.0):a.box(x,x+.07,.02,.15,.95,3,'chrome','k')
a.box(-2,-1.7,-.12,.15,0,3.8,'trim','k');a.box(-2,2,-.1,.15,.85,.95,'trim','lrk');a.box(-2,2,-.25,.15,3.0,3.12,'trim','lrk');a.done()
a=A('p_balus')           # bracketed cornice + Victorian balustrade
a.box(-2,2,-.12,0,0,.3,'wall','lrk')
for i in range(6):x=-1.67+i*.667;a.box(x-.12,x+.12,-.42,-.12,.18,.45,'trim','k');a.box(x-.09,x+.09,-.3,-.12,.05,.18,'trim','k')
a.box(-2,2,-.55,.05,.45,.62,'trim','lr');a.box(-2,2,-.2,.1,.62,.76,'trim','lr');a.box(-2,2,-.2,.1,1.42,1.56,'trim','lr');a.box(-2,-1.7,-.24,.14,.62,1.68,'trim')
for i in range(9):a.rev([(.05,.76),(.09,.92),(.04,1.12),(.05,1.28),(.075,1.42)],'trim',6,(-1.5+i*.39,-.05),cap=False)
a.done()
a=A('p_plain');a.box(-2,2,-.12,.12,0,.8,'wall','lr');a.box(-2,2,-.3,.16,.0,.14,'trim','lr');a.box(-2,2,-.18,.18,.8,.92,'trim','lr');a.done()
# ---------- Halwasiya Market crest (Art Deco stepped tower front), 14 m wide ----------
a=A('halwasiya')
a.box(-7,7,-.6,.2,0,16.2,'wall','bk')
for x0,x1,h in((-7,-5.4,17.2),(5.4,7,17.2),(-4.4,4.4,17.4),(-2.8,2.8,18.2),(-1.1,1.1,19.4)):a.box(x0,x1,-.75,.3,16.1 if h<18 else 17.3,h,'trim')
for sx in(-1,1):
    a.box(sx*6.2-.8,sx*6.2+.8,-.8,-.6,4.4,16.2,'brick','k')
    for i in range(28):a.box(sx*6.2-.85,sx*6.2+.85,-.92,-.8,4.6+i*.41,4.8+i*.41,'trim','k')
for z in(5.3,8.8,12.2):
    for x in(-3.4,0,3.4):
        a.box(x-1.35,x+1.35,-.62,-.58,z,z+1.9,'glass','k')
        for i in range(5):a.box(x-1.35+i*.66,x-1.29+i*.66,-.68,-.62,z,z+1.9,'walnut','k')
        a.box(x-1.35,x+1.35,-.68,-.62,z+.93,z+.99,'walnut','k');a.box(x-1.5,x+1.5,-.95,-.6,z+2.0,z+2.1,'trim','k')
a.ball((0,-.2,19.9),.5,'trim');a.box(-7.1,7.1,-1.0,-.6,3.3,4.3,'walnut');a.box(-7,-6.5,-.6,2,0,3.3,'wall');a.done()
# ---------- St Joseph's Cathedral: crescent wall, tower and cross, Christ on the globe, grand stair ----------
a=A('cathedral');H=lambda x:14.6+5.4*(abs(x)/12.2)**1.9
N=28;xs=[-12.2+24.4*i/N for i in range(N+1)];cy=lambda x:.9*(1-(x/12.2)**2)   # plan is gently concave
for u,v in zip(xs,xs[1:]):
    a.faces([(u,cy(u),6.6),(v,cy(v),6.6),(v,cy(v),H(v)),(u,cy(u),H(u))],[(0,1,2,3)],'stone');a.faces([(u,cy(u),H(u)),(v,cy(v),H(v)),(v,cy(v)+.9,H(v)),(u,cy(u)+.9,H(u))],[(0,1,2,3)],'step');a.faces([(u,cy(u)+.9,6.6),(v,cy(v)+.9,6.6),(v,cy(v)+.9,H(v)),(u,cy(u)+.9,H(u))],[(3,2,1,0)],'stone')
hs=lambda t:20-9*sin(min(1,t*1.25)*pi/2)+3*t
for sx in(-1,1):
    for i in range(16):
        t0,t1=i/16,(i+1)/16;p=lambda t:(sx*(12.2+3.5*t),30*t);u,v=p(t0),p(t1);f=[(u[0],u[1],6.6),(v[0],v[1],6.6),(v[0],v[1],hs(t1)),(u[0],u[1],hs(t0))];a.faces(f,[(0,1,2,3),(3,2,1,0)],'stone')
        if i%3==1:x=u[0]+sx*.06;a.box(min(x,x+sx*.1),max(x,x+sx*.1),u[1]+.4,u[1]+1.1,8.2,11,'dark')
a.faces([(-12.2,.5,13),(12.2,.5,13),(15.7,30,11.5),(-15.7,30,11.5)],[(0,1,2,3)],'step');a.box(-15.7,15.7,29.6,30,6,13.9,'stone')
a.box(-16.5,16.5,-2.2,30,0,6,'stone');a.box(-17.4,17.4,-3.6,30.4,6,6.6,'step');a.box(-17.4,-4.6,-3.6,-3.3,6.6,7.3,'step');a.box(4.6,17.4,-3.6,-3.3,6.6,7.3,'step')
for sx in(-1,1):
    for x in(9.4,11.8,14.2):a.box(sx*x-.45,sx*x+.45,-2.28,-2.1,2.2,4.9,'dark');a.box(sx*x-.6,sx*x+.6,-2.4,-2.2,4.9,5.1,'step')
ST=26
for i in range(ST):
    t=i/ST;w=9.2-4.6*t;y=-15+11.4*t;a.box(-w,w,y,y+11.4/ST+.02,0,6.6*(i+1)/ST,'step','bk')
for sx in(-1,1):
    v=[(sx*(9.2+d),-15.2,z) for d,z in((0,0),(.6,0),(.6,1.3),(0,1.3))]+[(sx*(4.6+d),-3.4,z) for d,z in((0,0),(.6,0),(.6,7.9),(0,7.9))]
    f=[(0,1,2,3),(3,2,6,7),(1,5,6,2),(4,0,3,7),(5,4,7,6)];a.faces(v,f+[q[::-1] for q in f],'stone')
a.box(-2.6,2.6,.5,1.0,6.6,9.2,'red');a.box(-3.6,3.6,.2,.9,6.6,9.3,'dark','f')
for x in(-2.0,-.7,.65,1.95):a.box(x,x+.07,.42,.5,6.6,9.2,'yellow')
a.box(-5.2,5.2,-1.4,.9,9.3,9.9,'step');a.box(-5.1,5.1,-1.46,-1.4,9.35,9.85,'red')
v=[(-1.35,.5,13),(1.35,.5,13),(1.35,2.3,13),(-1.35,2.3,13),(-.9,.6,23),(.9,.6,23),(.9,2,23),(-.9,2,23)];a.faces(v,[(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7),(4,5,6,7)],'stone')
a.box(-.13,.13,1.1,1.36,23,26.4,'white');a.box(-.95,.95,1.1,1.36,25,25.26,'white')
# statue: robe, mantle, open arms
a.ball((0,-.5,11),.85,'blue',14,9)
a.rev([(.62,11.7),(.66,12.0),(.55,13.2),(.46,14.3),(.52,15.0),(.56,15.3),(.36,15.6),(.15,15.72),(.14,15.9)],'white',14,(0,-.5));a.ball((0,-.52,16.2),.3,'white',12,8,(.85,.95,1.15));a.ball((0,-.42,16.28),.33,'white',12,8,(.95,.9,1.05))
for sx in(-1,1):a.tube((sx*.42,-.5,15.25),(sx*1.0,-.85,14.95),.2,'white',8,.2);a.tube((sx*1.0,-.85,14.95),(sx*1.55,-1.15,15.5),.24,'white',8,.1);a.ball((sx*1.62,-1.2,15.6),.11,'white',8,5);a.faces([(sx*.45,-.45,15.2),(sx*1.45,-1.0,15.3),(sx*1.2,-.8,14.0),(sx*.5,-.5,12.8)],[(0,1,2,3),(3,2,1,0)],'white')
a.ring((0,-.38,16.35),.42,.03,'yellow',20,5,);a.done()
# ---------- street furniture ----------
a=A('lamp')              # multi-head Victorian lamp from the reference photo
a.rev([(.3,0),(.3,.15),(.22,.22),(.2,.8),(.25,.86),(.13,1.0),(.08,1.6),(.06,4.2),(.1,4.3),(.05,4.4),(.045,5.3)],'black',10,(0,0));LH=[]
def lantern(x,y,z):
    a.rev([(.05,z-.1),(.13,z)],'black',6,(x,y));a.rev([(.12,z),(.21,z+.5)],'lamp',6,(x,y),smooth=False);a.rev([(.26,z+.5),(.2,z+.58),(.07,z+.74),(.03,z+.8),(.04,z+.86),(0.005,z+.95)],'black',6,(x,y),smooth=False)
    for i in range(6):t=2*pi*i/6;a.tube((x+.125*cos(t),y+.125*sin(t),z),(x+.215*cos(t),y+.215*sin(t),z+.5),.012,'black',4)
for x,y in((.95,0),(-.95,0),(0,.95),(0,-.95)):
    a.tube((0,0,4.0),(x*.55,y*.55,3.92),.035,'black',6);a.tube((x*.55,y*.55,3.92),(x,y,4.35),.03,'black',6);lantern(x,y,4.42)
lantern(0,0,5.3);a.done()
a=A('railing')           # green pavement railing, 2 m
for z in(.12,.92):a.box(-1,1,-.025,.025,z,z+.05,'green')
for i in range(13):x=-.95+i*.158;a.box(x-.011,x+.011,-.011,.011,.12,1.05,'green')
a.rev([(.055,0),(.055,1.08),(.08,1.12),(.03,1.2)],'green',6,(-1,0));a.done()
a=A('bench')
for x in(-.75,.75):a.box(x-.04,x+.04,-.25,.25,0,.05,'iron');a.box(x-.035,x+.035,-.03,.03,0,.42,'iron');a.box(x-.035,x+.035,-.25,.25,.4,.45,'iron');a.box(x-.035,x+.035,.2,.25,.45,.9,'iron')
for i in range(4):a.box(-.9,.9,-.25+i*.12,-.15+i*.12,.45,.49,'wood')
for i in range(3):a.box(-.9,.9,.18,.21,.56+i*.13,.65+i*.13,'wood')
a.done()
a=A('bollard');a.rev([(.1,0),(.1,.05),(.045,.07),(.045,.75),(.03,.78)],'orange',8,(0,0));a.rev([(.048,.42),(.048,.5)],'white',8,(0,0),cap=False);a.rev([(.048,.58),(.048,.66)],'white',8,(0,0),cap=False);a.done()
a=A('planter');a.rev([(.24,0),(.34,.5),(.38,.5),(.38,.58),(.3,.58),(.3,.52)],'pot',12,(0,0))
import random;random.seed(4)
for i in range(9):a.ball((random.uniform(-.22,.22),random.uniform(-.22,.22),.75+random.uniform(0,.5)),random.uniform(.17,.28),'leaf' if i%2 else 'leaf2',7,5)
a.done()
a=A('bin');a.rev([(.2,.15),(.24,.85),(.26,.9),(.2,1.0),(.02,1.05)],'iron',10,(0,0));a.rev([(.05,0),(.05,.2)],'black',6,(0,0));a.done()
a=A('barricade')         # police-style barrier, blank panel
for x in(-1.1,1.1):a.box(x-.03,x+.03,-.35,.35,0,.05,'yellow');a.box(x-.03,x+.03,-.03,.03,0,1.25,'yellow')
a.box(-1.2,1.2,-.03,.03,.45,1.15,'yellow')
for i in range(6):a.faces([(-1.2+i*.4,-.035,.45),(-1.0+i*.4,-.035,.45),(-.8+i*.4 if i<5 else 1.2,-.035,1.15),(-1.0+i*.4,-.035,1.15)],[(0,1,2,3)],'black')
a.done()
a=A('metro')             # entrance pavilion with a stair going down
a.box(-5,5,-2.2,-2,0,1.1,'steel');a.box(-5,5,2,2.2,0,1.1,'steel');a.box(4.8,5,-2,2,0,3,'steel')
for i in range(12):a.box(-4.6+i*.7,-3.9+i*.7,-2,2,-.02-i*.001,.02,'dark')
for x in(-4.8,-1.6,1.6,4.8):
    for y in(-2.1,2.1):a.tube((x,y,1.1),(x,y,3.1),.06,'chrome',8)
v=[];n=8
for x in(-5.6,5.6):
    for i in range(n+1):t=-1+2*i/n;v.append((x,t*2.8,3.0+.75*(1-t*t)))
f=[(i,i+1,n+2+i,n+1+i) for i in range(n)];a.faces(v,f+[q[::-1] for q in f],'white',True)
for y in(-2.1,2.1):a.faces([(-4.8,y,1.1),(4.8,y,1.1),(4.8,y,3),(-4.8,y,3)],[(0,1,2,3),(3,2,1,0)],'glass')
a.box(-5.7,-5.55,-2.8,2.8,2.75,3.35,'red');a.done()
# ---------- trees ----------
def tree(n,seed,h,r,k,mat2):
    random.seed(seed);a=A(n);a.tube((0,0,0),(.1,.05,h*.5),.2,'bark',8,.13)
    for i in range(5):t=2*pi*i/5;a.tube((.1,.05,h*.42),(cos(t)*r*.55,sin(t)*r*.55,h*.68),.09,'bark',5,.03)
    for i in range(k):
        t=random.uniform(0,2*pi);q=r*math.sqrt(random.random())*.8;z=h*.62+random.uniform(0,h*.34)*(1-q/r*.5);R=r*random.uniform(.28,.42);c=(q*cos(t),q*sin(t),z)
        # lumpy leaf clusters rather than smooth balls
        vs=[];fs=[];n1,m1=8,6
        for j in range(m1+1):
            for i2 in range(n1):p=pi*j/m1;b=2*pi*i2/n1;w=R*random.uniform(.78,1.18);vs.append((c[0]+w*sin(p)*cos(b),c[1]+w*sin(p)*sin(b),c[2]-.75*w*cos(p)))
        for j in range(m1):
            for i2 in range(n1):l=(i2+1)%n1;fs.append((j*n1+i2,j*n1+l,(j+1)*n1+l,(j+1)*n1+i2))
        a.faces(vs,fs,'leaf' if i%3 else mat2,False)
    a.done()
tree('tree1',2,7.5,2.8,20,'leaf2');tree('tree2',7,9.5,3.4,24,'leaf2')
a=A('palm');a.rev([(.24,0),(.2,.5),(.17,4),(.16,8),(.19,8.3)],'bark',8,(0,0))
for i in range(16):
    t=2*pi*i/16+.2*(i%2);up=.9 if i%2 else .25;P=[(0,0,8.3)]
    for j in range(1,6):q=j/5;P.append((cos(t)*2.9*q,sin(t)*2.9*q,8.3+up*2.4*q-2.9*q*q))
    for j in range(5):
        w0=.32*sin(pi*(j/5*.8+.12));w1=.32*sin(pi*((j+1)/5*.8+.12)) if j<4 else .02;n=(-sin(t),cos(t))
        for sd in(1,-1):a.faces([P[j],P[j+1],(P[j+1][0]+sd*n[0]*w1,P[j+1][1]+sd*n[1]*w1,P[j+1][2]-w1*.6),(P[j][0]+sd*n[0]*w0,P[j][1]+sd*n[1]*w0,P[j][2]-w0*.6)],[(0,1,2,3),(3,2,1,0)],'leaf2' if i%2 else 'leaf')
a.done()
# ---------- vehicles: front faces -Y ----------
def wheel(a,x,y,r,w,hub='chrome'):
    a.rev([(r*.72,-w/2),(r*.95,-w/2),(r,-w/2+.03),(r,w/2-.03),(r*.95,w/2),(r*.72,w/2)],'rubber',16,(x,y,r),axis='x');a.rev([(r*.6,-w/2-.008),(r*.18,-w/2-.02),(r*.18,w/2+.02),(r*.6,w/2+.008)],hub,10,(x,y,r),axis='x')
def car(n,S,wb,wr,z0=.24):
    a=A(n);R=[];hwm=max(q[1] for q in S)
    for y,hw,rw,belt,roof in S:
        mid=min(.62,belt-.06);h=[(0,z0),(hw-.12,z0),(hw-.02,z0+.12),(hw,mid),(hw-.03,belt),(rw,roof),(rw*.55,roof+.035),(0,roof+.045)];R.append([(x,y,z) for x,z in h])
    for i in range(len(S)-1):
        tall0=S[i][4]-S[i][3]>.25;tall1=S[i+1][4]-S[i+1][3]>.25
        for j in range(7):
            g='paint'
            if j==4 and(tall0 or tall1):g='glass'
            if j>=5 and tall0!=tall1:g='glass'
            if j<2:g='black'
            q=[R[i][j],R[i+1][j],R[i+1][j+1],R[i][j+1]]
            a.faces(q,[(0,1,2,3)],g,True);a.faces([(-p[0],p[1],p[2]) for p in q][::-1],[(0,1,2,3)],g,True)
    for i in(0,-1):
        q=R[i];w=q+[(-p[0],p[1],p[2]) for p in q[1:-1]][::-1];a.faces(w,[tuple(range(len(w)))],'paint')
    f,b=S[0][0],S[-1][0];hw=S[0][1]
    for sx in(-1,1):
        a.box(sx*(hw-.17)-.15,sx*(hw-.17)+.15,f-.03,f+.12,.56,.7,'head');a.box(sx*(S[-1][1]-.12)-.11,sx*(S[-1][1]-.12)+.11,b-.08,b+.03,S[-1][3]-.2,S[-1][3]-.02,'tail')
        x=sx*(S[2][1]+.09);a.box(x-.09,x+.09,S[2][0]+.12,S[2][0]+.22,S[2][3]+.02,S[2][3]+.15,'paint')
        for y in wb:
            wheel(a,sx*(S[2][1]-.09),y,wr,.2);xx=sx*(S[2][1]+.004);n2=12
            a.faces([(xx,y+(wr+.07)*cos(pi*i/n2),wr+(wr+.07)*sin(pi*i/n2)) for i in range(n2+1)],[tuple(range(n2+1)),tuple(range(n2+1))[::-1]],'black')
        for k in range(3,len(S)-2):   # door pillars
            s0=S[k];a.tube((sx*(s0[1]-.03),s0[0],s0[3]),(sx*(s0[2]+.005),s0[0],s0[4]),.028,'black',5)
    a.box(-.38,.38,f-.035,f,.42,.56,'black')
    for i in range(3):a.box(-.36,.36,f-.045,f-.035,.44+i*.04,.452+i*.04,'chrome','k')
    P=lambda y,z,d:a.faces([(-d*.26,y,z),(d*.26,y,z),(d*.26,y,z+.11),(-d*.26,y,z+.11)],[(0,1,2,3)],'plate')
    P(f-.05,.3,1);P(b+.035,.42,-1);a.box(-S[1][1]+.06,S[1][1]-.06,f-.03,f+.1,.26,.32,'black')
    m=S[len(S)//2][0]
    for sx in(-1,1):
        x=sx*(hwm+.004);o=sorted((x-sx*.012,x+sx*.004))
        for y in(m-.95,m-.02,m+.85):a.box(o[0],o[1],y,y+.012,.36,S[3][3]-.03,'black')
        for y in(m-.2,m+.68):a.box(o[0],o[1]+(.02 if sx>0 else 0),y,y+.15,S[3][3]-.13,S[3][3]-.1,'chrome')
        a.box(o[0],o[1],m-.98,m+.9,S[3][3]-.035,S[3][3]-.015,'chrome')
    c=S[2]
    for x in(-.32,.22):a.tube((x,c[0]+.05,c[4]+.035),(x+.38,c[0]+.13,c[4]+.09),.011,'black',4)
    a.done()
car('hatch',[(-1.86,.66,.56,.66,.70),(-1.72,.79,.68,.80,.83),(-1.0,.83,.72,.92,.97),(-.35,.84,.62,.95,1.44),(.35,.84,.62,.96,1.50),(1.15,.84,.60,.98,1.47),(1.62,.82,.56,1.0,1.36),(1.84,.78,.62,.98,1.03),(1.9,.72,.6,.7,.74)],(-1.2,1.22),.3)
car('sedan',[(-2.15,.68,.58,.64,.68),(-2.0,.82,.70,.78,.82),(-1.05,.86,.74,.90,.95),(-.3,.87,.62,.93,1.38),(.4,.87,.62,.94,1.44),(1.0,.87,.60,.95,1.38),(1.62,.86,.70,.97,1.02),(2.05,.82,.72,.96,1.0),(2.14,.76,.66,.72,.76)],(-1.35,1.3),.31)
car('suv',[(-2.2,.76,.66,.82,.88),(-2.08,.88,.76,.98,1.03),(-1.05,.92,.80,1.10,1.15),(-.5,.93,.72,1.12,1.74),(.3,.93,.72,1.13,1.80),(1.2,.93,.72,1.14,1.78),(1.85,.92,.70,1.15,1.70),(2.1,.9,.76,1.12,1.18),(2.18,.84,.74,.8,.86)],(-1.38,1.38),.38,.32)
def sitter(a,y,z,cl,x=0,arms=.45,leg=True,helmet=None,back=0):
    """seated person facing -Y"""
    a.rev([(.17,z),(.19,z+.2),(.2,z+.42),(.13,z+.55),(.06,z+.6),(.06,z+.66)],cl,8,(x,y));a.ball((x,y-.02,z+.77),.115,'skin',9,7,(.9,1,1.15))
    if helmet: # full motorcycle helmet: shell, dark visor, a stripe over the top
        a.ball((x,y+.015,z+.795),.158,helmet,12,9,(.95,1.08,1.08));a.ball((x,y-.05,z+.79),.128,'cglass' if helmet=='black' else 'black',12,7,(.98,1,.46));a.ball((x,y+.018,z+.8),.163,'white',10,8,(.16,1.08,1.08))
    else:a.ball((x,y+.02,z+.82),.118,'hair',9,6,(1,1.05,1))
    for sx in(-1,1):
        a.tube((x+sx*.2,y,z+.47),(x+sx*.27,y-.12,z+.22),.055,cl,6);a.tube((x+sx*.27,y-.12,z+.22),(x+sx*.24,y-arms,z+.3),.042,'skin',6)
        if leg:a.tube((x+sx*.1,y,z+.06),(x+sx*.14,y-.42,z+.04),.085,'cloth2',7,.07);a.tube((x+sx*.14,y-.42,z+.04),(x+sx*.14,y-.38,z-.4),.065,'cloth2',7,.05);a.box(x+sx*.14-.05,x+sx*.14+.05,y-.56,y-.32,z-.46,z-.39,'black')
a=A('auto')              # CNG auto-rickshaw: green body, yellow hood
wheel(a,0,-1.02,.22,.12,'paint');wheel(a,-.55,.85,.22,.12);wheel(a,.55,.85,.22,.12)
S=[(-1.28,.12,.45,.85),(-1.1,.3,.3,1.02),(-.75,.5,.26,1.05),(-.5,.62,.26,.55),(.1,.66,.26,.5),(.35,.67,.26,.95),(1.25,.66,.28,.98),(1.32,.6,.35,.9)]
for (y0,w0,b0,t0),(y1,w1,b1,t1) in zip(S,S[1:]):
    r=lambda y,w,b,t:[(-w,y,t),(-w,y,b),(w,y,b),(w,y,t)];p,q=r(y0,w0,b0,t0),r(y1,w1,b1,t1);v=p+q;a.faces(v,[(0,1,5,4),(1,2,6,5),(2,3,7,6)]+([(3,0,4,7)]),'green',False)
a.faces([(-.12,-1.28,.45),(.12,-1.28,.45),(.12,-1.28,.85),(-.12,-1.28,.85)],[(0,1,2,3)],'green');a.box(-.6,.6,1.3,1.34,.4,.9,'green')
a.faces([(-.5,-.88,1.05),(.5,-.88,1.05),(.48,-.62,1.62),(-.48,-.62,1.62)],[(0,1,2,3),(3,2,1,0)],'glass')
H=[(-.72,1.6,.5),(-.5,1.74,.6),(.3,1.8,.66),(1.0,1.76,.66),(1.3,1.5,.64),(1.34,.95,.62)]
for (y0,z0,w0),(y1,z1,w1) in zip(H,H[1:]):f=[(-w0,y0,z0),(w0,y0,z0),(w1,y1,z1),(-w1,y1,z1)];a.faces(f,[(0,1,2,3),(3,2,1,0)],'yellow',True)
for sx in(-1,1):
    a.faces([(sx*.66,.45,.95),(sx*.62,1.34,.95),(sx*.64,1.3,1.5),(sx*.66,1.0,1.76),(sx*.66,.45,1.8)],[(0,1,2,3,4),(4,3,2,1,0)],'yellow');a.tube((sx*.5,-.86,1.03),(sx*.5,-.62,1.64),.02,'black',5);a.tube((sx*.66,.42,.9),(sx*.66,.42,1.8),.022,'black',5);a.faces([(sx*.5,-.72,1.6),(sx*.66,.42,1.8),(sx*.66,.42,1.7),(sx*.5,-.72,1.52)],[(0,1,2,3),(3,2,1,0)],'yellow');a.ball((sx*.33,-1.06,.78),.08,'head',8,5)
    a.box(sx*.5-.06,sx*.5+.06,1.33,1.37,.6,.75,'tail')
a.box(-.55,.55,.55,1.05,.5,.72,'black');a.box(-.55,.55,1.05,1.2,.72,1.3,'black');a.box(-.3,.3,-.25,.05,.5,.72,'black');sitter(a,-.12,.72,'cloth',0,.42);a.done()
a=A('erick')             # e-rickshaw
wheel(a,0,-1.2,.24,.09);wheel(a,-.45,.75,.24,.09);wheel(a,.45,.75,.24,.09)
a.box(-.48,.48,-.75,1.25,.33,.42,'black');a.box(-.4,.4,-1.0,-.78,.33,1.02,'red');a.faces([(-.4,-1.0,1.02),(.4,-1.0,1.02),(.46,-.85,1.7),(-.46,-.85,1.7)],[(0,1,2,3),(3,2,1,0)],'glass');a.box(-.5,.5,-.05,.3,.42,.72,'red');a.box(-.5,.5,.85,1.22,.42,.72,'red');a.box(-.5,.5,.3,.36,.72,1.15,'seat');a.box(-.5,.5,1.2,1.27,.42,1.2,'red');a.box(-.25,.25,-.5,-.25,.42,.68,'seat')
for x in(-.48,.48):
    for y in(-.85,.33,1.25):a.tube((x,y,.4),(x,y,1.74),.02,'chrome',6)
a.box(-.54,.54,-1.0,1.35,1.74,1.8,'red');a.box(-.56,.56,-1.02,1.37,1.70,1.75,'yellow');a.ball((0,-1.02,.85),.1,'head',8,5);sitter(a,-.38,.68,'cloth',0,.4);sitter(a,1.0,.72,'cloth2',-.2,.3);a.done()
def bike(n,scooter,cl,hel,pill):
    a=A(n);r=.24 if scooter else .3;f=-.62 if scooter else -.68;b=.6 if scooter else .66
    for y in(f,b):a.ring((0,y,r),r-.045,.045,'rubber',18,6);a.rev([(r*.7,-.03),(r*.1,-.05),(r*.1,.05),(r*.7,.03)],'chrome',10,(0,y,r),axis='x')
    if scooter:a.box(-.16,.16,-.25,.2,.24,.3,'black');a.box(-.17,.17,.12,.78,.34,.68,'paint');a.faces([(-.2,-.5,.35),(.2,-.5,.35),(.15,-.42,.95),(-.15,-.42,.95)],[(0,1,2,3),(3,2,1,0)],'paint');a.box(-.13,.13,-.72,-.5,.45,.55,'paint');a.box(-.14,.14,.1,.8,.68,.77,'black')
    else:a.ball((0,-.15,.78),.2,'paint',10,7,(.75,1.5,.8));a.box(-.12,.12,-.3,.3,.3,.6,'steel');a.box(-.12,.12,.1,.82,.72,.81,'black');a.tube((0,.2,.55),(0,b,r),.03,'black');a.tube((.14,.0,.3),(.14,.8,.36),.04,'chrome',8)
    a.tube((0,f,r),(0,-.42,.98),.035,'chrome');a.tube((-.33,-.36,1.03),(.33,-.36,1.03),.018,'black');a.ball((0,-.5,.92),.09,'head',8,5);a.box(-.06,.06,.8,.84,.6,.68,'tail');sitter(a,.18,.76,cl,0,.5,True,hel)
    if pill:sitter(a,.52,.8,'red',0,.25,True,'black')
    a.done()
bike('scooter',True,'cloth','blue',True);bike('bike',False,'cloth2','black',False)
a=A('cycle')             # cycle-rickshaw
for x,y in((0,-1.25),(-.5,.55),(.5,.55)):
    a.ring((x,y,.36),.34,.022,'rubber',22,5)
    for i in range(8):t=pi*i/8;a.tube((x,y-.33*cos(t),.36-.33*sin(t)),(x,y+.33*cos(t),.36+.33*sin(t)),.004,'chrome',3)
a.tube((0,-1.25,.36),(0,-1.0,1.0),.02,'black');a.tube((0,-1.05,.85),(0,-.35,.8),.02,'black');a.tube((0,-.35,.8),(0,-.55,.3),.02,'black');a.tube((0,-.55,.3),(0,.55,.36),.02,'black');a.tube((-.5,.55,.36),(.5,.55,.36),.02,'black');a.tube((-.28,-.95,1.05),(.28,-.95,1.05),.014,'chrome');a.box(-.1,.1,-.45,-.2,.84,.9,'black')
a.box(-.45,.45,.0,.8,.5,.56,'blue');a.box(-.45,.45,.3,.8,.56,.86,'seat');a.box(-.45,.45,.75,.85,.86,1.3,'seat')
for i in range(5):
    t0,t1=pi*.52*i/5,pi*.52*(i+1)/5;p=lambda t:(.85-.95*sin(t),1.25+.62*(1-cos(t))+.3*sin(t));u,v=p(t0),p(t1);a.faces([(-.5,u[0],u[1]),(.5,u[0],u[1]),(.5,v[0],v[1]),(-.5,v[0],v[1])],[(0,1,2,3),(3,2,1,0)],'blue',True)
sitter(a,-.3,.92,'cloth',0,.55);a.done()
# ---------- extra street detail ----------
a=A('u_balc')            # upper floor: tall arched door with an iron balcony
a.arch(4,0,3.8,1.5,2.2,0,.28,'wall');a.vouss(1.5,2.2,0,k=9,t=.3);shutters(a,1.5,.05,2.2,.24)
a.box(-1.35,1.35,-.85,0,-.12,.03,'trim');a.box(-2,-1.72,-.1,0,0,3.45,'trim','k');a.box(-2,-1.66,-.15,0,3.2,3.45,'trim','k');a.box(-2,-1.66,-.15,0,0,.25,'trim','k');a.box(-2,2,-.16,0,3.5,3.8,'trim','lrk')
for x in(-1.05,1.05):a.box(x-.09,x+.09,-.6,0,-.42,-.12,'trim','k');a.box(x-.07,x+.07,-.32,0,-.66,-.42,'trim','k')
for p,q in(((-1.3,-.8),(1.3,-.8)),((-1.3,-.8),(-1.3,0)),((1.3,-.8),(1.3,0))):
    for z in(.1,.92):a.tube((*p,z),(*q,z),.022,'iron',5)
    k=16 if p[1]==q[1] else 5
    for i in range(k+1):t=i/k;x=p[0]+(q[0]-p[0])*t;y=p[1]+(q[1]-p[1])*t;a.tube((x,y,.05),(x,y,.92),.011,'iron',4)
for x in(-.95,.0,.95):a.rev([(.09,.03),(.13,.25)],'pot',8,(x,-.62));a.ball((x,-.62,.4),.19,'leaf2',7,5)
a.done()
a=A('ac');a.box(-.42,.42,-.42,-.08,0,.58,'white');a.rev([(.23,-.43),(.23,-.42)],'black',14,(-.1,0,.29),axis='y',smooth=False)
for i in range(5):a.box(-.33,.13,-.445,-.435,.09+i*.095,.1+i*.095,'chrome')
for x in(-.34,.3):a.box(x,x+.04,-.42,0,-.06,0,'steel')
a.tube((.4,-.1,.1),(.4,-.02,-1.0),.015,'black',5);a.done()
a=A('pipe');a.tube((0,-.09,0),(0,-.09,3.8),.055,'trim',7);a.box(-.09,.09,-.16,0,1.8,1.86,'steel');a.done()
a=A('awning')
for i in range(8):
    x0=-2+i*.5;v=[(x0,-.25,3.32),(x0+.5,-.25,3.32),(x0+.5,-1.45,2.78),(x0,-1.45,2.78),(x0+.5,-1.47,2.55),(x0,-1.47,2.55)];a.faces(v,[(0,3,2,1),(1,2,3,0),(3,5,4,2),(2,4,5,3)],'stripe' if i%2 else 'white')
for x in(-1.95,1.95):a.tube((x,-1.42,2.78),(x,-.02,2.6),.016,'chrome',5)
a.done()
a=A('signal');a.rev([(.16,0),(.16,.1),(.07,.14),(.06,4.2)],'black',8,(0,0));a.box(-.17,.17,-.13,.13,3.1,4.15,'black')
for z,m in((3.92,'tail'),(3.62,'yellow'),(3.32,'green')):a.rev([(.11,-.17),(.11,-.13)],m,12,(0,0,z),axis='y',smooth=False);a.box(-.13,.13,-.28,-.13,z+.11,z+.13,'black')
a.done()
a=A('board');a.tube((-.8,0,0),(-.8,0,3.3),.045,'steel',8);a.tube((.8,0,0),(.8,0,3.3),.045,'steel',8);a.box(-1.25,1.25,-.03,.03,2.3,3.35,'white');a.done()
a=A('manhole');a.rev([(.36,0),(.36,.012),(.3,.018)],'steel',16,(0,0),smooth=False)
for i in range(5):a.box(-.2,.2,-.2+i*.09,-.17+i*.09,.018,.024,'black')
a.done()
a=A('pigeon');a.ball((0,0,.12),.07,'steel',8,6,(.8,1.5,.85));a.ball((0,-.1,.2),.035,'steel',7,5);a.tube((0,-.07,.14),(0,-.1,.2),.028,'green',6);a.faces([(-.03,.08,.13),(.03,.08,.13),(.04,.2,.1),(-.04,.2,.1)],[(0,1,2,3),(3,2,1,0)],'black')
for sx in(-1,1):a.tube((sx*.02,0,.07),(sx*.02,0,0),.005,'red',4)
a.done()
a=A('pigeonfly');a.ball((0,0,0),.07,'steel',8,6,(.8,1.6,.75));a.ball((0,-.13,.03),.034,'steel',7,5)
for sx in(-1,1):a.faces([(sx*.04,-.05,.02),(sx*.3,-.03,.12),(sx*.32,.06,.12),(sx*.04,.08,.02)],[(0,1,2,3),(3,2,1,0)],'steel')
a.done()
# ---------- the walker's own car: a classic rounded Indian saloon, right-hand drive, with an interior ----------
def lerp(T,y,k):
    for u,v in zip(T,T[1:]):
        if y<=v[0]:
            t=(y-u[0])/(v[0]-u[0]);t=max(0,min(1,t));t=t*t*(3-2*t)*.5+t*.5;return u[k]+(v[k]-u[k])*t
    return T[-1][k]
a=A('mycar');T=[(-2.14,.60,.60,.63),(-2.06,.70,.73,.80),(-1.85,.775,.82,.93),(-1.4,.81,.88,1.0),(-1.0,.825,.91,1.035),(-.6,.83,.935,1.05),(.3,.835,.95,1.05),(1.2,.825,.94,1.0),(1.6,.80,.90,.96),(1.92,.75,.83,.88),(2.1,.66,.72,.76),(2.16,.58,.62,.65)]
Y=[-2.14+4.30*i/44 for i in range(45)];CAB=lambda y:-.62<y<1.2
def rg(y):
    h,b,t=(lerp(T,y,k) for k in(1,2,3));z0=.25
    return[(0,z0),(h*.86,z0),(h*.965,z0+.05),(h,z0+.2),(h*1.0,z0+.34),(h*.985,b-.12),(h*.945,b-.03),(h*.87,b+.012),(h*.66,t-(t-b)*.42),(h*.36,t-.012),(0,t)]
G=[[(x,y,z) for x,z in rg(y)] for y in Y]
for i in range(44):
    c=CAB((Y[i]+Y[i+1])/2)
    for j in range(10):
        if c and j>=7:continue
        q=[G[i][j],G[i+1][j],G[i+1][j+1],G[i][j+1]];m='black' if j<2 else 'mypaint'
        a.faces(q,[(0,1,2,3)],m,True);a.faces([(-p[0],p[1],p[2]) for p in q][::-1],[(0,1,2,3)],m,True)
for q in(G[0],G[-1]):
    w=q+[(-p[0],p[1],p[2]) for p in q[1:-1]][::-1];a.faces(w,[tuple(range(len(w)))],'mypaint')
for y in(-1.33,1.3):
    for sx in(-1,1):   # full round wings over the wheels
        a.ball((sx*.7,y,.52),.5,'mypaint',18,12,(.31,1.18,.80));xx=sx*.862;n=14
        a.faces([(xx,y+.37*cos(pi*i/n),.33+.37*sin(pi*i/n)) for i in range(n+1)]+[(xx,y-.37,.2),(xx,y+.37,.2)],[tuple(range(n+3)),tuple(range(n+3))[::-1]],'black')
        for i in range(n):p=lambda k:(xx,y+.375*cos(pi*k/n),.33+.375*sin(pi*k/n));a.tube(p(i),p(i+1),.014,'chrome',5)
A0,A1,B0,B1,C0,C1=(.735,-.60,.95),(.585,-.08,1.47),(.765,.30,.955),(.625,.30,1.5),(.735,1.2,.95),(.57,.76,1.47)
fl=lambda p,s:(p[0]*s,p[1],p[2])
for sx in(-1,1):
    for p,q,rr in((A0,A1,.028),(B0,B1,.03),(C0,C1,.05)):a.tube(fl(p,sx),fl(q,sx),rr,'mypaint',7)
    a.tube(fl(A1,sx),fl(B1,sx),.03,'mypaint',7);a.tube(fl(B1,sx),fl(C1,sx),.03,'mypaint',7)
    for f in((A0,B0,B1,A1),(B0,C0,C1,B1)):v=[fl(p,sx) for p in f];a.faces(v,[(0,1,2,3)],'cglass')
    a.tube(fl((.8,-.62,.955),sx),fl((.8,1.22,.955),sx),.012,'chrome',5)
a.faces([(-.735,-.6,.95),(.735,-.6,.95),(.585,-.08,1.47),(-.585,-.08,1.47)],[(0,1,2,3)],'cglass');a.faces([(-.735,1.2,.95),(.735,1.2,.95),(.57,.76,1.47),(-.57,.76,1.47)],[(0,1,2,3)],'cglass')
n=10;R=[]
for i in range(n+1):
    v=-1+2*i/n;y=.34+.47*v
    R.append([((.60+.03*(1-v*v))*u,y,1.475+.11*(1-u*u)*(1-v**4)+.012*(1-v*v)) for u in[-1+2*j/n for j in range(n+1)]])
for i in range(n):
    for j in range(n):a.faces([R[i][j],R[i][j+1],R[i+1][j+1],R[i+1][j]],[(0,1,2,3)],'mypaint',True)
a.box(-.76,.76,-.62,-.5,.9,1.0,'mypaint');a.box(-.76,.76,1.12,1.25,.9,.985,'mypaint')
# nose and tail
a.box(-.36,.36,-2.2,-2.08,.40,.66,'chrome');a.box(-.33,.33,-2.21,-2.19,.425,.635,'black','k')
for i in range(6):a.box(-.33,.33,-2.225,-2.205,.44+i*.034,.452+i*.034,'chrome','k')
a.box(-.02,.02,-2.23,-2.2,.4,.68,'chrome','k');a.ball((0,-1.98,.90),.035,'chrome',8,6,(.6,2,1))
for y,o in((-2.27,-1),(2.27,1)):
    P=[(-.86,y-o*.24,.37),(-.74,y-o*.07,.37),(-.4,y,.37),(.4,y,.37),(.74,y-o*.07,.37),(.86,y-o*.24,.37)]
    for p,q in zip(P,P[1:]):a.tube(p,q,.055,'chrome',9)
    for x in(-.42,.42):a.box(x-.03,x+.03,y-.07,y+.07,.29,.5,'chrome')
for sx in(-1,1):
    a.rev([(.135,-2.12),(.135,-1.9)],'chrome',18,(sx*.55,0,.71),axis='y');a.rev([(.02,-2.165),(.075,-2.15),(.112,-2.122)],'head',18,(sx*.55,0,.71),axis='y')
    a.rev([(.045,-2.13),(.045,-2.0)],'orange',12,(sx*.6,0,.50),axis='y');a.box(sx*.62-.055,sx*.62+.055,2.03,2.15,.55,.78,'mytail');a.box(sx*.62-.065,sx*.62+.065,2.02,2.135,.535,.795,'chrome')
    x=sx*.842;o=sorted((x-sx*.02,x+sx*.004))
    for y in(-.60,.31,1.16):a.box(o[0],o[1],y,y+.012,.36,.93,'black')
    a.box(o[0],o[1]+(0 if sx<0 else .006),-1.0,.98,.60,.625,'chrome')
    for y in(.1,.98):a.tube((sx*.85,y,.83),(sx*.85,y+.16,.83),.014,'chrome',6)
    a.tube((sx*.78,-.45,.97),(sx*.93,-.5,1.06),.012,'chrome',5);a.ball((sx*.95,-.5,1.09),.075,'chrome',10,7,(1,.45,.8))
    a.tube((sx*.1,-.62,1.055),(sx*.1+.42,-.5,1.10),.01,'black',4)
a.faces([(-.26,-2.34,.31),(.26,-2.34,.31),(.26,-2.34,.42),(-.26,-2.34,.42)],[(0,1,2,3)],'plate');a.faces([(.26,2.2,.5),(-.26,2.2,.5),(-.26,2.2,.61),(.26,2.2,.61)],[(0,1,2,3)],'plate')
# cabin
a.box(-.76,.76,-.62,1.2,.27,.31,'black')
for y0,y1,b in((.12,.62,.62),(.80,1.12,1.10)):
    for x0,x1 in((-.68,-.04),(.04,.68)):a.box(x0,x1,y0,y1,.31,.54,'seat2');a.box(x0,x1,b,b+.13,.5,1.06 if b<1 else 1.0,'seat2')
    for x in(-.52,-.36,-.2,.2,.36,.52):a.box(x-.006,x+.006,b-.008,b,.56,1.0,'black')
a.box(-.76,.76,-.62,-.40,.70,.935,'walnut');a.box(-.77,.77,-.62,-.38,.935,.965,'black')
for x,rr in((-.36,.075),(-.55,.045),(-.17,.045)):a.rev([(rr+.008,-.40),(rr+.008,-.386),(rr,-.386)],'chrome',20,(x,0,.85),axis='y',smooth=False,cap=False);a.ring((x,-.388,.85),rr+.006,.008,'chrome',18,5,axis='x') if 0 else None
a.box(.2,.6,-.405,-.392,.76,.88,'black');a.box(-.05,.12,-.41,-.392,.77,.87,'chrome');a.tube((-.36,-.42,.78),(-.36,-.14,.92),.022,'black',7)
a.tube((0,.02,.31),(0,-.05,.62),.013,'chrome',6);a.ball((0,-.05,.64),.028,'black',8,6);a.box(-.13,.13,-.16,-.13,1.36,1.42,'black');a.done()
a=A('mysteer')           # steering wheel in its own plane, facing the driver (+Y)
a.rev([(.185+.014*cos(2*pi*i/10),.014*sin(2*pi*i/10)) for i in range(11)],'black',40,(0,0,0),cap=False,axis='y')
for t in(0,pi,-pi/2):a.tube((0,0,0),(.18*cos(t),0,.18*sin(t)),.012,'chrome',5)
a.ball((0,0,0),.04,'chrome',10,6,(1,.5,1));a.done()
a=A('mywheel');a.rev([(.21,-.09),(.305,-.09),(.33,-.06),(.33,.06),(.305,.09),(.21,.09)],'rubber',22,(0,0,0),cap=False,axis='x');a.rev([(.21,-.085),(.17,-.065),(.12,-.075),(.09,-.11),(.03,-.125),(.03,.125),(.09,.11),(.12,.075),(.17,.065),(.21,.085)],'chrome',20,(0,0,0),axis='x')
for i in range(8):
    t=2*pi*i/8
    for sx in(-1,1):a.ball((sx*.07,.15*cos(t),.15*sin(t)),.02,'black',6,4)
a.done()
# ================= landmarks and small carts (from photo references) =================
import random
# ---------- Sahu Cinema: cream Art Deco front, three ochre lattice panels, balcony porch ----------
a=A('sahu')
a.box(-9,9,0,16,0,13.7,'cream','f');a.box(-11.4,-9,1.2,15,0,9.4,'cream');a.box(9,11.4,1.2,15,0,9.4,'cream')
a.box(-9,9,-.001,0,4.4,13.7,'cream','k')
for x0,x1 in((-9,-8.75),(-4.95,-4.55),(4.55,4.95),(8.75,9)):a.box(x0,x1,0,.4,0,4.4,'cream')
for q in(-1,1):   # ground-floor shops either side, black fascia
    x0,x1=sorted((q*4.95,q*8.75));a.box(x0,x1,-.28,.05,3.15,4.15,'black');a.box(x0,x1,-.1,.2,.0,.32,'step');a.box(q*6.85-.04,q*6.85+.04,.1,.18,.3,3.15,'chrome')
    x0,x1=sorted((q*4.75,q*8.45));a.box(x0,x1,-.16,.02,5.9,12.4,'cream');a.box(x0+.2,x1-.2,-.2,-.15,6.1,12.2,'black')
    for z in(4.5,12.9):a.box(min(q*4,q*9.1),max(q*4,q*9.1),-.24,.02,z,z+.22,'trim')
    for k in range(4):x=q*(9.55+k*.5);a.box(x-.12,x+.12,1.1,1.25,5.4,7.2,'glass')
a.box(-9.12,-4,-.22,1,13.6,13.95,'trim');a.box(4.7,9.1,-.12,5,13.7,15.5,'cream');a.box(4.6,9.2,-.24,5.1,15.5,15.75,'trim')
a.box(-4.1,4.1,-.75,.1,4.5,14.5,'cream');a.box(-4.25,4.25,-.92,.2,12.7,12.95,'trim');a.box(-4.25,4.25,-.92,.2,14.4,14.7,'trim');a.box(-2.6,2.6,-.8,.2,14.7,15.15,'cream')
for x in(-3.75,-1.12,1.12,3.75):   # fluted pilasters
    for d in(-.16,0,.16):a.tube((x+d,-.78,5.6),(x+d,-.78,12.7),.075,'cream',6)
for cx in(-2.45,0,2.45):           # carved lattice strips
    a.box(cx-.78,cx+.78,-.8,-.74,5.9,12.4,'ochre');a.box(cx-.86,cx-.76,-.92,-.74,5.8,12.5,'cream');a.box(cx+.76,cx+.86,-.92,-.74,5.8,12.5,'cream');a.box(cx-.86,cx+.86,-.92,-.74,12.4,12.55,'cream');a.box(cx-.86,cx+.86,-.92,-.74,5.75,5.9,'cream')
    for k in range(10):
        z=6.22+k*.64;P=[(cx,z-.3),(cx+.36,z),(cx,z+.3),(cx-.36,z)]
        for u,v in zip(P,P[1:]+P[:1]):a.tube((u[0],-.83,u[1]),(v[0],-.83,v[1]),.035,'cream',4)
        a.rev([(.1,-.87),(.1,-.8)],'cream',8,(cx,0,z),axis='y',smooth=False)
        for q in(-1,1):a.tube((cx+q*.7,-.82,z-.3),(cx+q*.4,-.82,z),.028,'cream',4);a.tube((cx+q*.4,-.82,z),(cx+q*.7,-.82,z+.3),.028,'cream',4)
for x in(-3.45,-1.15,1.15,3.45):    # urn finials carrying S A H U
    z=15.1 if abs(x)<2 else 14.7;a.box(x-.34,x+.34,-.75,-.1,z,z+.35,'cream');a.rev([(.2,z+.35),(.32,z+.62),(.3,z+.8),(.16,z+.95),(.22,z+1.05),(.05,z+1.1)],'cream',12,(x,-.42))
# porch with bracketed balcony
for q in(-1,1):
    x0,x1=sorted((q*2.0,q*4.3));a.box(x0,x1,-3.5,0,0,3.9,'cream');a.box(min(q*1.8,q*4.4),max(q*1.8,q*4.4),-3.62,-3.4,0,.5,'step');a.box(min(q*2.3,q*4.0),max(q*2.3,q*4.0),-3.56,-3.5,.9,3.2,'trim')
    for k in range(3):a.box(q*(2.4+k*.8)-.09,q*(2.4+k*.8)+.09,-4.0,-3.5,3.85,4.3,'cream')
a.box(-2,2,-3.5,0,3.45,3.9,'cream');a.box(-4.7,4.7,-4.1,0,4.25,4.55,'trim');a.box(-4.5,4.5,-3.9,0,3.9,4.25,'cream');a.box(-4.6,4.6,-4.02,-3.92,5.42,5.5,'iron')
for x in(-4.5,-1.5,1.5,4.5):a.box(x-.12,x+.12,-4.08,-3.86,4.55,5.6,'cream')
for i in range(37):
    x=-4.4+i*.244;a.tube((x,-3.97,4.55),(x,-3.97,5.42),.016,'iron',4)
    if i%3==1:a.ring((0,0,0),.1,.014,'iron',10,4) if 0 else a.tube((x-.24,-3.97,4.7),(x+.24,-3.97,5.3),.012,'iron',4)
for q in(-1,1):a.box(q*4.55-.05,q*4.55+.05,-3.95,-.7,5.42,5.5,'iron');[a.tube((q*4.55,-3.7+i*.3,4.55),(q*4.55,-3.7+i*.3,5.42),.016,'iron',4) for i in range(10)]
a.box(-4.4,4.4,-4.3,0,-.02,.14,'step');a.done()
# ---------- Moti Mahal front: lit sweet counters and garlands ----------
def swag(a,x0,x1,y,z,dip,n,r=.055,m='marigold'):
    for i in range(n+1):t=i/n;a.ball((x0+(x1-x0)*t,y,z-dip*4*t*(1-t)),r,m if i%5 else 'white',6,4)
a=A('garland')
for k in range(4):swag(a,-2+k,-1+k,-.05,0,.32,13)
for k in range(5):[a.ball((-2+k,-.05,-.09*j),.05,'marigold',6,4) for j in range(1,8)]
a.done()
a=A('mithai')            # glass sweet counter with trays
a.box(-1.5,1.5,-.35,.35,0,.55,'red');a.box(-1.52,1.52,-.37,.37,.55,.6,'chrome');a.box(-1.48,1.48,-.33,.33,.6,1.2,'cglass','b');a.box(-1.52,1.52,-.36,.36,1.2,1.24,'chrome')
random.seed(4)
for sh in(.62,.9):
    for i in range(6):
        x=-1.22+i*.49;a.box(x-.21,x+.21,-.28,.28,sh,sh+.025,'steel');m=('marigold','white','chana','puri','green','onion')[(i+(sh>.7)*2)%6]
        for p in range(3):
            for q in range(3):a.ball((x-.13+p*.13,-.17+q*.17,sh+.075),.06,m,6,4)
a.done()
# ---------- small hand-carts (thela) ----------
def thela(a,m='yellow',L=.95):
    a.box(-L,L,-.52,.52,.76,.82,'wood');a.box(-L-.04,L+.04,-.57,-.52,.68,.96,m);a.box(-L-.04,L+.04,.52,.57,.68,.96,m);a.box(-L-.04,-L,-.52,.52,.68,.96,m);a.box(L,L+.04,-.52,.52,.68,.96,m)
    for y in(-.42,.42):a.tube((-L,y,.72),(L+.62,y,.92),.03,'wood',6)
    a.tube((L+.6,-.5,.92),(L+.6,.5,.92),.025,'wood',6)
    for x in(-.58,.58):
        a.tube((x,-.62,.36),(x,.62,.36),.022,'steel',6);a.box(x-.03,x+.03,-.45,-.39,.36,.72,'steel');a.box(x-.03,x+.03,.39,.45,.36,.72,'steel')
        for y in(-.6,.6):
            n=18
            for i in range(n):t,u=2*pi*i/n,2*pi*(i+1)/n;a.tube((x+.34*cos(t),y,.36+.34*sin(t)),(x+.34*cos(u),y,.36+.34*sin(u)),.022,'rubber',5)
            for i in range(10):t=2*pi*i/10;a.tube((x,y,.36),(x+.33*cos(t),y,.36+.33*sin(t)),.007,'chrome',3)
def para(a,x=0,y=0,h=2.45,r=1.25,n=12):
    a.tube((x,y,.8),(x,y,h+.1),.022,'steel',6)
    for i in range(n):
        t,u=2*pi*i/n,2*pi*(i+1)/n;p,q=(x+r*cos(t),y+r*sin(t)),(x+r*cos(u),y+r*sin(u));m='stripe' if i%2 else 'white'
        a.faces([(x,y,h),(*p,h-.42),(*q,h-.42),(*p,h-.57),(*q,h-.57)],[(0,1,2),(2,1,0),(1,3,4,2),(2,4,3,1)],m)
def heap(a,x,y,r,h,m,z=.82,n=12):a.rev([(r,z),(r*.8,z+h*.45),(r*.42,z+h*.85),(.02,z+h)],m,n,(x,y))
def pile(a,x,y,m,r=.045,n=3,z=.82,sq=(1,1,1)):
    for k in range(n):
        for i in range(n-k):
            for j in range(n-k):a.ball((x+(i-(n-k-1)/2)*r*2,y+(j-(n-k-1)/2)*r*2,z+r+k*r*1.5),r,m,7,5,sq)
def pot(a,x,y,r,h,z=.82,m='chrome'):a.rev([(r*.8,z),(r,z+h*.35),(r*.95,z+h*.8),(r*1.08,z+h),(r*.9,z+h)],m,14,(x,y))
def jar(a,x,y,z,m,r=.065,h=.2):a.rev([(r,z),(r,z+h)],m,9,(x,y));a.rev([(r*.9,z+h),(r*.9,z+h+.04)],'red',9,(x,y))
random.seed(9)
a=A('t_chana');thela(a)          # chana / bhelpuri cart with heaps and tomatoes
heap(a,-.62,.12,.3,.26,'chana');heap(a,0,.2,.3,.3,'puri');heap(a,.6,.14,.28,.24,'white')
for i in range(20):a.ball((-.86+i*.09,-.4+random.random()*.05,.87),.043,'red',7,5)
pile(a,-.3,-.18,'red',.043,3);pile(a,.32,-.18,'onion',.045,3);pile(a,.78,-.2,'green',.03,3)
for i in range(16):a.ball((-.02+random.random()*.18,-.28+random.random()*.12,.86+random.random()*.08),.05,'leaf2',5,4)
for x in(-.8,-.66,-.52):jar(a,x,.42,.82,'marigold')
for i in range(4):a.rev([(.055,.98),(.004,.82)],'white',7,(.4+i*.12,.42))
a.done()
a=A('t_pani');thela(a,'red')       # pani-puri: glass case of puris, steel pots
a.box(-.85,.02,-.32,.4,.82,.86,'chrome');a.box(-.84,.01,-.31,.39,.86,1.42,'cglass','b');a.box(-.87,.04,-.34,.42,1.42,1.46,'red')
for i in range(70):a.ball((-.78+random.random()*.72,-.25+random.random()*.58,.9+random.random()*.36),.045,'puri',6,4)
pot(a,.34,.14,.2,.4);pot(a,.74,.16,.17,.32);heap(a,.34,.14,.17,.06,'green',1.2);pile(a,.5,-.3,'puri',.045,3);jar(a,.86,-.3,.82,'chana');para(a,.1,.44);a.done()
a=A('t_fruit');thela(a,'green')    # fruit cart
pile(a,-.68,-.12,'red',.055,4);pile(a,-.2,-.12,'marigold',.058,4);pile(a,.27,-.12,'green',.055,4)
for k in range(5):
    for i in range(5):
        t=.5+i*.32;a.tube((.62+k*.07,-.2+.2*cos(t),.84+.17*sin(t)),(.62+k*.07,-.2+.2*cos(t+.32),.84+.17*sin(t+.32)),.027,'yellow',6)
for i in range(9):a.ball((-.72+i*.17,.32,.93),.1,'leaf' if i%2 else 'yellow',8,6,(1,1,1.15))
para(a,0,.46);a.done()
a=A('t_kulfi');thela(a,'blue')      # matka kulfi: big pot wrapped in red cloth
a.rev([(.24,.82),(.38,1.02),(.38,1.2),(.25,1.4),(.29,1.46)],'red',16,(-.35,.05));a.rev([(.27,1.46),(.27,1.5),(.02,1.54)],'wood',16,(-.35,.05))
a.box(.2,.85,-.3,.3,.82,1.2,'white');a.box(.18,.87,-.32,.32,1.2,1.24,'blue');[jar(a,.3+i*.15,.1,1.24,('marigold','green','red','chana')[i]) for i in range(4)];swag(a,-.95,.95,-.6,.95,.1,22,.03);para(a,.1,.46);a.done()
a=A('t_chai');thela(a,'kpaint')     # tea cart
a.box(-.75,-.15,-.2,.3,.82,.98,'black');a.rev([(.15,.98),(.19,1.06),(.17,1.2),(.07,1.27),(.02,1.31)],'steel',14,(-.55,.05));a.tube((-.4,.05,1.1),(-.24,.05,1.24),.022,'steel',6);pot(a,-.28,.08,.14,.17,.98)
for i in range(6):
    for j in range(3):a.rev([(.024,.82),(.031,.92)],'chana',7,(.05+i*.09,-.36+j*.09))
for i in range(5):jar(a,.15+i*.17,.3,.82,('puri','chana','marigold','white','red')[i],.075,.26)
for x in(-.9,.9):
    for y in(-.48,.48):a.tube((x,y,.82),(x,y,2.2),.02,'wood',5)
a.faces([(-1.15,-.95,2.12),(1.15,-.95,2.12),(1.1,.7,2.42),(-1.1,.7,2.42),(1.15,-.96,1.94),(-1.15,-.96,1.94)],[(0,1,2,3),(3,2,1,0),(5,4,1,0),(0,1,4,5)],'tarp');a.done()
a=A('t_phool');thela(a,'wood')      # flower cart
heap(a,-.55,0,.36,.34,'marigold');heap(a,.1,.1,.3,.28,'red');heap(a,.62,0,.28,.26,'white')
for x in(-.9,.9):a.tube((x,.45,.82),(x,.45,2.05),.02,'wood',5)
a.tube((-.95,.45,2.05),(.95,.45,2.05),.02,'wood',5)
for i in range(9):[a.ball((-.82+i*.205,.45,2.0-.085*j),.042,'marigold' if i%3 else 'white',5,4) for j in range(10)]
a.done()
a=A('t_bhutta');thela(a,'yellow')   # roasted corn
a.box(-.6,-.02,-.25,.3,.82,.95,'black');a.box(-.55,-.07,-.2,.25,.95,.97,'orange')
for i in range(4):a.tube((-.5+i*.12,-.2,1.0),(-.5+i*.12,.2,1.0),.032,'yellow',7)
for i in range(7):
    for j in range(2-i//5):a.tube((.1+i*.12,-.3,.86+j*.07),(.1+i*.12,.02,.86+j*.07),.033,'yellow',7);a.tube((.1+i*.12,.02,.86+j*.07),(.1+i*.12,.25,.87+j*.07),.03,'leaf2',5,.012)
pile(a,.6,.38,'green',.035,3);para(a,0,.46);a.done()
# ---------- small painted lane kiosks ----------
def kiosk(n,chaat):
    a=A(n);w=2.2
    a.box(-w,w,3.4,3.5,0,3.2,'wall');a.box(-w,-w+.1,0,3.5,0,3.2,'wall');a.box(w-.1,w,0,3.5,0,3.2,'wall');a.box(-w+.1,w-.1,0,.55,0,.92,'wall');a.box(-w-.02,w+.02,-.08,.62,.92,.97,'steel')
    a.box(-w,w,-.05,.3,2.45,3.25,'wood');a.box(-w+.1,w-.1,0,.35,2.28,2.45,'steel')
    a.faces([(-w-.15,-1.15,2.5),(w+.15,-1.15,2.5),(w+.15,-.03,2.42+.0),(-w-.15,-.03,2.42)],[(0,1,2,3),(3,2,1,0)],'steel') if 0 else None
    a.faces([(-w-.2,-1.25,2.28),(w+.2,-1.25,2.28),(w+.2,-.04,2.5),(-w-.2,-.04,2.5),(w+.2,-1.26,2.1),(-w-.2,-1.26,2.1)],[(0,1,2,3),(3,2,1,0),(5,4,1,0),(0,1,4,5)],'stripe')
    for x in(-w,w):a.tube((x,-1.2,2.27),(x,-.02,1.95),.015,'steel',5)
    a.box(-w-.12,w+.12,-.15,3.65,3.25,3.33,'steel');a.box(-w+.1,w-.1,.1,3.4,0,.05,'step')
    for z in(1.15,1.6,2.05):
        a.box(-w+.1,w-.1,3.1,3.4,z,z+.03,'wood')
        for i in range(17):
            m=('red','marigold','white','green','chana','blue','yellow','puri')[(i*3+int(z*7))%8]
            if (i+int(z*10))%4:jar(a,-w+.3+i*.235,3.22,z+.03,m,.07,.22)
            else:a.box(-w+.2+i*.235,-w+.4+i*.235,3.14,3.34,z+.03,z+.3,m)
    if chaat:
        a.rev([(.0,.99),(.5,1.0),(.62,1.05),(.63,1.03),(.5,.97)],'black',26,(-.9,.22),cap=False)
        for k in range(2):
            for i in range(13-k*5):t=2*pi*i/(13-k*5);a.ball((-.9+(.47-k*.19)*cos(t),.22+(.47-k*.19)*sin(t),1.04),.075,'puri',8,5,(1,1,.5))
        for i in range(4):pot(a,.05+i*.34,.3,.14,.2,.97)
        for i in range(4):heap(a,.05+i*.34,.3,.11,.05,('green','red','white','chana')[i],1.15)
        for i in range(3):a.rev([(.15,0),(.15,.42),(.1,.5),(.1,.56)],'steel',12,(2.0-i*.36,-.35))
        for i in range(6):a.rev([(.07,.97),(.1,1.0+i*.004)],'white',9,(1.6,.05+i*.06))
    else:
        for i in range(9):jar(a,-1.9+i*.24,.3,.97,('red','puri','green','marigold','white')[i%5],.085,.26)
        for i in range(9):a.box(.4+i*.18,.54+i*.18,.1,.4,.97,1.05+.05*(i%3),('blue','red','yellow','green')[i%4])
        for i in range(7):[a.box(-1.7+i*.55,-1.52+i*.55,-.02,0,2.0-.12*j,2.1-.12*j,('red','green','yellow','blue')[(i+j)%4]) for j in range(4)]
    a.done()
kiosk('k_shop',False);kiosk('k_chaat',True)
a=A('pole');a.rev([(.13,0),(.1,4),(.075,8.4)],'steel',9,(0,0));a.box(-.9,.9,-.04,.04,7.6,7.68,'steel');a.box(-.7,.7,-.04,.04,7.0,7.07,'steel');a.box(-.22,.22,-.35,-.08,2.6,3.3,'steel')
for x in(-.8,-.3,.3,.8):a.rev([(.04,7.68),(.06,7.75),(.03,7.85)],'white',7,(x,0))
a.tube((0,0,6.2),(0,-1.6,6.6),.03,'steel',6);a.box(-.14,.14,-2.0,-1.5,6.53,6.62,'lamp');a.done()
a=A('gpost');a.box(-.42,.42,-.42,.42,0,3.0,'stone');a.box(-.52,.52,-.52,.52,3.0,3.18,'trim');a.box(-.5,.5,-.5,.5,0,.3,'trim');a.ball((0,0,3.42),.27,'white',12,8);a.done()
a=A('gleaf')              # one open wrought-iron gate leaf, 3 m
for z in(.2,1.2,2.2):a.tube((0,0,z),(3.0,0,z),.03,'black',6)
for i in range(16):x=.1+i*.193;h=2.35+.4*sin(pi*i/30);a.tube((x,0,.1),(x,0,h),.015,'black',4);a.tube((x,0,h),(x,0,h+.12),.028,'yellow',4,.002)
a.done()
a=A('stool');a.rev([(.17,.0),(.13,.42),(.16,.44),(.16,.46)],'red',10,(0,0));a.done()
a=A('crate');a.box(-.25,.25,-.18,.18,0,.28,'blue');[a.rev([(.035,.28),(.035,.4),(.014,.47),(.014,.52)],m,7,(-.16+i*.11,-.08+j*.16)) for i in range(4) for j,m in enumerate(('orange','black'))];a.done()
# ---------- Hanuman Mandir: roadside shrine, 6.4 m wide, front at y=0, back at y=2.9 ----------
a=A('mandir')
a.box(-3.2,3.2,-.35,2.9,0,.14,'step');a.box(-3.05,3.05,0,2.9,.14,.28,'mwhite')
a.box(-3.1,3.1,2.75,2.9,.28,3.5,'mred');a.box(-3.1,-2.95,.5,2.8,.28,3.4,'mred');a.box(2.95,3.1,.5,2.8,.28,3.4,'mred')
a.box(-2.95,2.95,2.7,2.75,.28,1.2,'mwhite')
for i in range(12):a.box(-2.9+i*.49,-2.88+i*.49,2.69,2.7,.28,1.2,'steel')
for x in(-1.72,1.72):                                   # the two red pillars with white inscribed slabs
    a.box(x-.3,x+.3,-.1,.5,.28,3.5,'mred');a.box(x-.36,x+.36,-.16,.56,.28,.5,'mwhite');a.box(x-.23,x+.23,-.125,-.1,.7,2.3,'mwhite')
    for k in range(15):a.box(x-.18,x+.18-(k%4)*.03,-.13,-.125,.8+k*.095,.835+k*.095,'mred')
    a.box(x-.35,x+.35,-.15,.55,3.1,3.2,'marigold')
for x in(-2.95,2.95):a.box(x-.12,x+.12,-.05,.2,.28,3.2,'mred')
a.box(-3.15,3.15,-.1,.45,3.2,3.55,'mred');a.box(-3.25,3.25,-.2,2.95,3.55,3.68,'mwhite')
a.box(-2.3,2.3,-.3,-.18,3.45,4.75,'mred');a.box(-2.36,2.36,-.32,-.16,3.4,3.46,'marigold');a.box(-2.36,2.36,-.32,-.16,4.74,4.8,'marigold')
for s in(-1,1):                                         # red and white awnings either side
    n=8
    for i in range(n):
        x0,x1=s*(2.02+i*.17),s*(2.02+(i+1)*.17);m='mred' if i%2 else 'mawn'
        a.faces([(x0,-.1,3.25),(x1,-.1,3.25),(x1,-1.05,2.7),(x0,-1.05,2.7),(x0,-1.05,2.5),(x1,-1.05,2.5)],[(0,1,2,3),(3,2,1,0),(3,2,5,4),(4,5,2,3)],m)
def bell(x,y,z,r):
    a.tube((x,y,3.22),(x,y,z+r*1.7),.012,'steel',5);a.rev([(r*1.05,z),(r*.86,z+r*.35),(r*.68,z+r),(r*.5,z+r*1.4),(r*.12,z+r*1.7)],'brass',14,(x,y));a.ball((x,y,z-.02),r*.2,'brass',6,4)
for i,x in enumerate((-1.2,-.82,-.44,.44,.82,1.2)):bell(x,.12,2.62+(i%2)*.1,.15)
bell(0,-.02,2.3,.2)
# sanctum: gilded panel, arch and the murti in sindoor orange with silver crown and garlands
a.box(-1.5,1.5,2.35,2.7,.28,3.2,'gold');a.arch(2.4,.95,3.0,1.5,1.9,2.3,.05,'brass','gold',12);a.box(-.75,.75,2.32,2.36,.95,2.6,'mred')
a.box(-.95,.95,1.75,2.4,.28,.95,'mwhite');a.box(-1.0,1.0,1.7,2.4,.92,.98,'marigold')
O='sindoor';y=2.1
a.rev([(.3,.98),(.34,1.1),(.25,1.3),(.22,1.5),(.25,1.68),(.12,1.8)],O,14,(0,y));a.ball((0,y-.02,1.92),.15,O,12,9,(1,1,1.1));a.ball((0,y-.14,1.87),.075,O,9,6,(1.15,.9,.8))
for s in(-1,1):
    a.ball((s*.05,y-.145,1.96),.018,'white',7,5);a.ball((s*.05,y-.16,1.96),.009,'black',6,4);a.ball((s*.15,y,1.92),.045,O,7,5,(.5,1,1.2))
    a.tube((s*.23,y,1.66),(s*.38,y-.05,1.42),.065,O,8,.055);a.tube((s*.14,y-.12,1.1),(s*.3,y-.3,1.02),.1,O,8,.07)
a.tube((-.38,y-.05,1.42),(-.2,y-.2,1.5),.055,O,8,.045);a.tube((.38,y-.05,1.42),(.4,y-.06,1.78),.055,O,8,.045)
a.tube((.4,y-.06,1.55),(.4,y-.06,1.95),.022,'brass',7);a.ball((.4,y-.06,2.05),.12,'brass',12,8);a.tube((.4,y-.06,2.14),(.4,y-.06,2.24),.03,'brass',7,.005)
a.rev([(.155,2.0),(.165,2.06),(.13,2.12),(.15,2.18),(.08,2.28),(.03,2.36),(.005,2.42)],'chrome',14,(0,y))
for R,z0,m in((.17,1.36,'marigold'),(.22,1.2,'mred'),(.26,1.08,'marigold')):
    for i in range(17):t=pi*i/16;a.ball((R*cos(t),y-.24-.03*sin(t),z0+.36-(.36)*sin(t)),.034,m,6,4)
for i in range(16):a.ball((-.7+i*.093,1.78,1.0),.045,('marigold','mred','white')[i%3],6,4)
for s in(-1,1):
    a.rev([(.16,.28),(.05,.34),(.04,.95),(.12,1.0),(.13,1.04)],'brass',12,(s*1.25,1.55));a.rev([(.03,1.04),(.035,1.09),(.004,1.18)],'flame',7,(s*1.25,1.55))
    a.tube((s*2.95,.1,3.55),(s*2.95,.1,5.6),.025,'wood',6);z=5.55;a.faces([(s*2.95,.1,z),(s*2.95,.1,z-.6),(s*2.95-s*.95,.2,z-.36)],[(0,1,2),(2,1,0)],'saffron')
a.tube((0,1.5,3.68),(0,1.5,6.3),.03,'wood',6);a.faces([(0,1.5,6.25),(0,1.5,5.5),(1.2,1.6,5.8)],[(0,1,2),(2,1,0)],'saffron')
a.box(-1.0,-.55,1.05,1.35,.28,.95,'mred');a.box(-.88,-.67,1.1,1.3,.95,.96,'black');a.rev([(.24,.98),(.26,1.0)],'brass',16,(.8,1.2));a.box(.55,1.05,1.0,1.4,.28,.98,'mwhite')
for i in range(9):a.ball((.8+.13*cos(i*.7),1.2+.13*sin(i*.7),1.03),.045,'puri',6,4)
swag(a,-1.4,1.4,-.12,3.16,.22,26,.05);a.done()
# ---------- the three stalls people can choose: front at y=0, keeper stands at y=.78 ----------
def signboard(a,z=2.62):a.box(-1.22,1.22,-.05,.0,z-.36,z+.36,'spaint','')
def goods(a,z,y0=.12,n=7):
    for i in range(n):
        x=-.85+i*1.7/(n-1);k=i%4
        if k==0:a.box(x-.1,x+.1,y0,y0+.17,z,z+.2,'wood');a.box(x-.105,x+.105,y0+.07,y0+.1,z,z+.203,'marigold')
        elif k==1:jar(a,x,y0+.09,z,'puri',.07,.2)
        elif k==2:a.box(x-.09,x+.09,y0+.02,y0+.16,z,z+.12,'white');a.box(x-.07,x+.07,y0+.03,y0+.15,z+.12,z+.22,'spaint')
        else:a.rev([(.045,z),(.05,z+.17),(.02,z+.22),(.02,z+.27)],'green',9,(x,y0+.09))
a=A('s_thela')
Q=a.X;a.X=Matrix.Translation((0,.42,0))@Matrix.Diagonal((1.08,.72,1,1));thela(a,'spaint');a.X=Q
for x in(-.98,.98):
    for y in(.06,.76):a.tube((x,y,.82),(x,y,2.5),.022,'wood',7)
for i in range(10):
    x0,x1=-1.2+i*.24,-.96+i*.24;m='sroof' if i%2 else 'white'
    P=[(x0,-.1,2.28),(x1,-.1,2.28),(x1,.42,2.6),(x0,.42,2.6),(x1,.95,2.28),(x0,.95,2.28),(x0,.95,2.14),(x1,.95,2.14)];a.faces(P,[(0,1,2,3),(3,2,1,0),(3,2,4,5),(5,4,2,3),(5,4,7,6),(6,7,4,5)],m)
signboard(a);goods(a,.82);a.done()
a=A('s_tent')
for x in(-1.12,1.12):
    for y in(.02,1.0):a.tube((x,y,0),(x,y,2.35),.025,'chrome',8);a.box(x-.07,x+.07,y-.07,y+.07,0,.03,'steel')
n=12;top=(0,.5,3.35);E=[]
for i in range(n):E.append((-1.25+2.5*i/n,-.08))
for i in range(5):E.append((1.25,-.08+1.18*i/5))
for i in range(n):E.append((1.25-2.5*i/n,1.1))
for i in range(5):E.append((-1.25,1.1-1.18*i/5))
for i in range(len(E)):
    p,q=E[i],E[(i+1)%len(E)];m='sroof' if i%2 else 'white';a.faces([top,(*p,2.36),(*q,2.36),(*p,2.2),(*q,2.2),((p[0]+q[0])/2,(p[1]+q[1])/2,2.12)],[(0,1,2),(2,1,0),(1,3,5,4,2),(2,4,5,3,1)],m)
a.box(-1.0,1.0,.02,.52,.84,.88,'white');n=20
V=[];F=[]
for i in range(n+1):x=-1.02+2.04*i/n;w=.022*(1 if i%2 else -1);V+=[(x,.0+w,.02),(x,.0,.88)]
for i in range(n):F+=[(2*i,2*i+2,2*i+3,2*i+1),(2*i+1,2*i+3,2*i+2,2*i)]
a.faces(V,F,'spaint');a.box(-1.02,-1.0,0,.54,.02,.88,'spaint');a.box(1.0,1.02,0,.54,.02,.88,'spaint')
signboard(a);goods(a,.88);a.done()
a=A('s_kiosk')
a.box(-1.1,1.1,.04,.5,0,.92,'spaint');a.box(-1.14,1.14,0,.55,.92,.97,'wood');a.box(-1.12,1.12,.02,.5,0,.09,'black')
for x in(-1.1,1.02):a.box(x,x+.08,.06,1.05,0,2.36,'spaint')
a.box(-1.2,1.2,-.04,1.1,2.36,2.44,'sroof');a.box(-1.2,1.2,-.05,.0,2.2,2.36,'sroof')
a.box(-1.02,1.02,.0,.05,2.17,2.2,'lamp')
for x in(-1.02,.72):
    for z in(1.35,1.75):
        a.box(x,x+.3,.35,.75,z,z+.025,'wood')
        for k in range(3):jar(a,x+.06+k*.09,.5,z+.025,('red','marigold','green')[(k+int(z*4))%3],.036,.17)
signboard(a,2.8);goods(a,.97);a.done()
# ---------- Sharma Chai: a real shop you can stand at, front at y=0, seller at y=1.05 ----------
random.seed(31)
def kulhad(a,x,y,z,r=.036,h=.08,full=True):
    a.rev([(r*.68,z),(r*.8,z+h*.3),(r*.86,z+h*.62),(r,z+h*.93),(r*1.02,z+h)],'pot',9,(x,y),cap=False)
    if full:a.rev([(r*.93,z+h*.86),(.001,z+h*.865)],'chana',9,(x,y),cap=False)
def bun(a,x,y,z,r=.062):
    a.ball((x,y,z+r*.42),r,'puri',9,6,(1,1,.62));a.box(x-r*.8,x+r*.8,y-r*1.02,y-r*.55,z+r*.3,z+r*.52,'white')
def samosa(a,x,y,z,r,t):
    P=[(x+r*cos(t+2*pi*i/3),y+r*sin(t+2*pi*i/3),z) for i in range(3)];a.faces(P+[(x,y,z+r*1.25)],[(0,2,1),(0,1,3),(1,2,3),(2,0,3)],'puri')
a=A('k_chai');w=2.8
a.box(-w-.1,w+.1,-.12,2.35,0,.1,'step');a.box(-w,w,2.15,2.3,.1,3.3,'cream');a.box(-w,-w+.12,.1,2.2,.1,3.3,'cream');a.box(w-.12,w,.1,2.2,.1,3.3,'cream')
for x in(-w+.02,w-.3):a.box(x,x+.28,-.02,.24,.1,3.3,'mred');a.box(x-.04,x+.32,-.06,.28,.1,.3,'step');a.box(x-.04,x+.32,-.06,.28,3.0,3.12,'marigold')
a.box(-w-.1,w+.1,-.1,2.4,3.3,3.42,'step');a.box(-w-.05,w+.05,-.2,-.06,3.12,4.12,'mred');a.box(-w-.1,w+.1,-.22,-.05,4.1,4.17,'marigold');a.box(-w-.1,w+.1,-.22,-.05,3.07,3.14,'marigold')
n=14                                                       # striped awning with a scalloped edge
for i in range(n):
    x0,x1=-w-.1+i*(2*w+.2)/n,-w-.1+(i+1)*(2*w+.2)/n;m='mred' if i%2 else 'mawn'
    a.faces([(x0,-.06,3.06),(x1,-.06,3.06),(x1,-1.25,2.58),(x0,-1.25,2.58),(x0,-1.25,2.42),(x1,-1.25,2.42),((x0+x1)/2,-1.25,2.33)],[(0,1,2,3),(3,2,1,0),(3,2,5,6,4),(4,6,5,2,3)],m)
for x in(-w+.05,w-.05):a.tube((x,-1.22,2.6),(x,-.05,2.2),.016,'steel',6)
# the counter: stove side in steel, sweets side in wood
a.box(-w+.32,-.55,.12,.72,.1,.86,'kpaint');a.box(-w+.3,-.5,.06,.78,.86,.92,'chrome');a.box(-.5,w-.32,.12,.72,.1,.92,'wood');a.box(-.52,w-.3,.06,.78,.92,.98,'chrome')
for i in range(6):a.box(-.36+i*.47,-.02+i*.47,.1,.12,.22,.8,'walnut')
for i in range(4):a.box(-w+.42+i*.44,-w+.78+i*.44,.1,.12,.22,.76,'blue')
for x in(-1.95,-1.12):
    a.box(x-.27,x+.27,.18,.68,.92,.99,'black')
    for k in range(8):t=2*pi*k/8;a.rev([(.017,.99),(.021,1.015),(.002,1.07)],'flame',5,(x+.1*cos(t),.43+.1*sin(t)))
    for k in range(4):t=2*pi*k/4+.4;a.tube((x+.2*cos(t),.43+.2*sin(t),.99),(x+.15*cos(t),.43+.15*sin(t),1.07),.012,'black',5)
# big open pan of simmering tea with a ladle, and a brass kettle
a.rev([(.18,1.07),(.27,1.11),(.29,1.33),(.315,1.35),(.3,1.35),(.275,1.31)],'chrome',22,(-1.95,.43),cap=False);a.rev([(.277,1.29),(.001,1.295)],'chana',22,(-1.95,.43),cap=False)
for i in range(16):t=2*pi*i/16;a.ball((-1.95+.255*cos(t),.43+.255*sin(t),1.293),.013+.006*(i%3),'puri',5,3)
a.tube((-1.85,.38,1.25),(-1.58,.24,1.66),.011,'chrome',6);a.ball((-1.86,.385,1.26),.05,'chrome',8,5,(1,1,.6))
a.rev([(.13,1.07),(.2,1.12),(.21,1.24),(.17,1.36),(.09,1.42),(.095,1.45),(.03,1.47),(.03,1.5),(.001,1.52)],'brass',18,(-1.12,.43));a.tube((-1.28,.4,1.2),(-1.43,.36,1.4),.032,'brass',8,.018)
for i in range(8):t,u=pi*i/8,pi*(i+1)/8;a.tube((-1.12+.15*cos(t),.43,1.42+.17*sin(t)),(-1.12+.15*cos(u),.43,1.42+.17*sin(u)),.012,'wood',6)
a.box(-.92,-.62,.14,.66,.92,.94,'steel')
for i in range(4):
    for j in range(2):kulhad(a,-.88+i*.077,.24+j*.09,.94)
# a pyramid of clean kulhads, plates of bun makkhan, a lit case of samosas, biscuit jars
a.box(-.42,.24,.16,.62,.98,1.0,'steel')
for k in range(4):
    for i in range(7-k):
        for j in range(3):kulhad(a,-.36+k*.042+i*.084,.24+j*.13,1.0+k*.083,full=False)
for i in range(4):
    x=.42+(i%2)*.24;y=.26+(i//2)*.26;a.rev([(.09,.98),(.115,1.0)],'white',14,(x,y));bun(a,x,y,1.0)
a.box(.86,1.86,.14,.66,.98,1.02,'chrome');a.box(.87,1.85,.15,.65,1.02,1.5,'cglass','b');a.box(.84,1.88,.12,.68,1.5,1.54,'chrome');a.box(.92,1.8,.17,.19,1.47,1.5,'lamp');a.box(.89,1.83,.18,.62,1.25,1.265,'steel')
for sh in(1.03,1.27):
    for i in range(9):
        for j in range(3):samosa(a,.96+i*.1,.25+j*.13,sh,.052,random.random()*6)
for i in range(4):jar(a,2.0+(i%2)*.2,.26+(i//2)*.24,.98,('puri','chana','marigold','red')[i],.082,.27)
for z in(1.45,1.95,2.45):                                   # shelves of tins and cups behind
    a.box(-w+.14,w-.14,1.9,2.15,z,z+.035,'wood')
    for i in range(20):
        x=-w+.34+i*.262
        if (i*7+int(z*10))%5<3:a.rev([(.082,z+.035),(.082,z+.27),(.06,z+.29)],('red','marigold','green','yellow','kpaint')[(i+int(z*4))%5],9,(x,2.02))
        else:[kulhad(a,x-.04+.08*(k%2),2.02,z+.035+.083*(k//2),full=False) for k in range(4)]
for x in(-1.55,0,1.55):a.tube((x,-.55,2.82),(x,-.55,2.5),.007,'black',4);a.rev([(.012,2.5),(.13,2.4),(.14,2.37)],'black',12,(x,-.55),cap=False);a.ball((x,-.55,2.37),.055,'lamp',10,7)
a.box(-w+.4,w-.4,1.86,1.9,2.98,3.02,'lamp');swag(a,-w+.1,-.0,-.24,3.12,.16,22,.045);swag(a,0,w-.1,-.24,3.12,.16,22,.045)
a.rev([(.2,.1),(.25,.62),(.26,.64)],'blue',12,(2.55,-.35));[kulhad(a,2.45+.07*(i%3),-.42+.07*(i//3),.6,full=False) for i in range(7)]
a.done()
a=A('wbench')               # a plank bench, long side along x
a.box(-.85,.85,-.17,.17,.42,.47,'wood')
for x in(-.68,.68):[a.box(x-.035,x+.035,y-.03,y+.03,0,.42,'walnut') for y in(-.12,.12)];a.box(x-.03,x+.03,-.12,.12,.16,.2,'walnut')
a.box(-.68,.68,-.02,.02,.16,.2,'walnut');a.done()
a=A('chaitable')            # a standing table with tea and bun makkhan on it
a.rev([(.24,0),(.24,.03),(.05,.06),(.035,.1),(.035,1.0),(.09,1.02)],'black',14,(0,0));a.rev([(.36,1.02),(.375,1.035),(.37,1.05),(.001,1.052)],'chrome',26,(0,0))
for x,y in((-.2,.09),(.18,.14),(.03,-.24)):kulhad(a,x,y,1.05)
a.rev([(.09,1.05),(.12,1.07)],'white',16,(0,.0));bun(a,0,0,1.07);a.done()
a=A('kulhad');kulhad(a,0,0,0,.038,.086);a.done()
# ---------- the phool mala seller beside the temple: front at y=0, seller at y=1.05 ----------
def ring_mala(a,x,y,z,w,d,mats,r=.036):
    """a garland hung over a rail: two strands that meet below in a tassel"""
    n=int((d*2.15)/(r*1.75))
    for i in range(n+1):
        t=pi*i/n;m=mats[i%len(mats)];a.ball((x-w*cos(t),y-.012*(i%2),z-d*max(0,sin(t))**.62),r,m,5,3)
    for j in range(3):a.ball((x,y,z-d-.055-.055*j),r*(1.05-.16*j),mats[(j+1)%len(mats)],5,3)
a=A('k_mala');w=1.75
for x in(-w,w):
    for y in(-.05,1.45):a.tube((x,y,0),(x,y,2.62 if y<1 else 2.9),.033,'wood',7)
a.tube((-w-.12,-.05,2.2),(w+.12,-.05,2.2),.026,'wood',7);a.tube((-w-.1,-.05,2.62),(w+.1,-.05,2.62),.028,'wood',7);a.tube((-w-.1,1.45,2.9),(w+.1,1.45,2.9),.028,'wood',7)
for x in(-w,w):a.tube((x,-.05,2.62),(x,1.45,2.9),.026,'wood',7)
n=10
for i in range(n):
    x0,x1=-w-.22+i*(2*w+.44)/n,-w-.22+(i+1)*(2*w+.44)/n;m='marigold' if i%2 else 'mred';m='saffron' if m=='marigold' else m
    a.faces([(x0,-.5,2.56),(x1,-.5,2.56),(x1,1.6,2.98),(x0,1.6,2.98),(x0,-.5,2.4),(x1,-.5,2.4),((x0+x1)/2,-.5,2.31)],[(0,1,2,3),(3,2,1,0),(4,6,5,1,0),(0,1,5,6,4)],m)
for k,(y0,y1,z) in enumerate(((.02,.4,.5),(.4,.78,.8))):    # two cloth-covered steps of baskets
    a.box(-w+.06,w-.06,y0,y1,.02,z,'mred');a.box(-w+.04,w-.04,y0-.015,y1,z-.05,z+.012,'gold')
    for i in range(6):
        x=-w+.34+i*.57;m=('marigold','red','white','yellow','red','marigold')[(i+k*2)%6];a.rev([(.15,z),(.205,z+.1),(.215,z+.11)],'wood',14,(x,(y0+y1)/2),cap=False)
        for q in range(15):t=q*2.4;R=.165*((q+.5)/15)**.5;a.ball((x+R*cos(t),(y0+y1)/2+R*sin(t),z+.1+.07*(1-(R/.17)**2)),.043,m,5,3)
for i in range(14):ring_mala(a,-w+.16+i*.265,-.05,2.2,.075,.62+.16*(i%3),(('marigold',),('marigold','marigold','red'),('white','white','red'),('red','red','leaf2'),('yellow','marigold'))[i%5])
for s in(-1,1):                                             # strings of marigold down both posts and along the canopy
    for j in range(24):a.ball((s*w,-.1,.5+j*.085),.038,('marigold','yellow')[j%2],6,4)
swag(a,-w-.1,-.58,-.52,2.4,.14,12,.036);swag(a,-.58,.58,-.52,2.4,.14,12,.036);swag(a,.58,w+.1,-.52,2.4,.14,12,.036)
a.rev([(.14,.81),(.17,.83)],'brass',16,(1.5,.6))
for i in range(4):a.ball((1.42+.09*(i%2),.55+.09*(i//2),.88),.05,'bark',8,6,(1,1,1.15))
a.tube((0,.5,2.72),(0,.5,2.42),.007,'black',4);a.ball((0,.5,2.38),.055,'lamp',10,7)
a.done()
bpy.ops.export_scene.gltf(filepath=os.path.join(os.getcwd(),'assets.glb'),export_format='GLB',export_yup=True,export_apply=True,export_materials='EXPORT',export_cameras=False,export_lights=False)
