# Builds the light 2015 Jeep Wrangler Rubicon (JK, two doors) for the game from scratch: 4.16 m long with the spare wheel, 1.87 m wide, 1.84 m tall, wheels 2.42 m apart.
# Run from the project folder: blender -b --factory-startup -P tools/make_wrangler.py   -> game/wrangler.json
import sys,os;sys.path.insert(0,os.path.join(os.getcwd(),'tools'))
from carkit import *
bpy.ops.wm.read_factory_settings(use_empty=True)
AX,WR,WY=1.2115,.407,.786;L=np.linspace;TAU=math.tau
# ---- flat plates with real holes in them ----
def rnd(P,r,n=4): # rounds the corners of an outline; r is one size or one for each corner
    O=[];m=len(P);rr=r if isinstance(r,(list,tuple)) else [r]*m
    for i in range(m):
        p,a,b=Vector(P[i]),Vector(P[i-1]),Vector(P[(i+1)%m]);u,v=(a-p),(b-p);k=min(rr[i],u.length*.48,v.length*.48)
        if k<1e-4:O.append(tuple(p));continue
        s,e=p+u.normalized()*k,p+v.normalized()*k
        for j in range(n+1):
            t=j/n;O.append(tuple(s*(1-t)**2+p*2*t*(1-t)+e*t*t))
    return O
circ=lambda x,y,r,n=28:[(x+math.cos(a)*r,y+math.sin(a)*r) for a in L(0,TAU,n+1)[:-1]]
rect=lambda x0,x1,y0,y1,r=0,n=4:rnd([(x0,y0),(x1,y0),(x1,y1),(x0,y1)],r,n)
def prism(P,a,b,pl):
    f={'xz':lambda p,q:(p[0],q,p[1]),'yz':lambda p,q:(q,p[0],p[1]),'xy':lambda p,q:(p[0],p[1],q)}[pl];n=len(P);me=bpy.data.meshes.new('p')
    me.from_pydata([f(p,a) for p in P]+[f(p,b) for p in P],[],[tuple(range(n)),tuple(range(n,2*n))]+[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)])
    bm=bmesh.new();bm.from_mesh(me);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(me);bm.free();ob=bpy.data.objects.new('p',me);bpy.context.scene.collection.objects.link(ob);return ob
def plate(P,a,b,pl,mat,holes=(),bevel=.006,seg=2,warp=None,part='body',both=False,angle=32):
    ob=prism(P,a,b,pl);C=[];lo,hi=min(a,b)-.05,max(a,b)+.05
    for h in holes:
        c=prism(h,lo,hi,pl);C.append(c);m=ob.modifiers.new('b','BOOLEAN');m.object=c;m.operation='DIFFERENCE';m.solver='EXACT'
    if bevel:m=ob.modifiers.new('v','BEVEL');m.width=bevel;m.segments=seg;m.limit_method='ANGLE';m.angle_limit=math.radians(40)
    bpy.context.view_layer.update();src=bpy.data.meshes.new_from_object(ob.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    for s in((1,-1) if both else (1,)):
        me=src.copy()
        for v in me.vertices:
            q=Vector(v.co);q=Vector(warp(q)) if warp else q;v.co=(q.x,q.y*s,q.z)
        if s<0:me.flip_normals()
        keep(me,[mat],part,angle)
    for o in C+[ob]:bpy.data.objects.remove(o)
def sheet(P,at,pl,mat,warp=None,both=False): # one thin pane
    f={'xz':lambda p:(p[0],at,p[1]),'yz':lambda p:(at,p[0],p[1])}[pl];V=[Vector(f(p)) for p in P];V=[Vector(warp(v)) if warp else v for v in V]
    for s in((1,-1) if both else (1,)):shell([(v.x,v.y*s,v.z) for v in V],[tuple(range(len(V)))],mat,'body',ref=lambda c:Vector((-.6,0,1.1)))
def ring(c,r,t,mat,ax='x',n=24,part='body'):
    f={'x':lambda u,v:(c[0],c[1]+u,c[2]+v),'y':lambda u,v:(c[0]+u,c[1],c[2]+v)}[ax];rod([f(math.cos(a)*r,math.sin(a)*r) for a in L(0,TAU,n+1)],t,mat,part,n=6)
def disc(c,r,d,mat,n=28,bev=.004): # a round plate that faces forward or, with a negative depth, backward
    plate([(c[1]+math.cos(a)*r,c[2]+math.sin(a)*r) for a in L(0,TAU,n+1)[:-1]],c[0],c[0]+d,'yz',mat,bevel=bev)
SD=Matrix(((-1,0,0,0),(0,0,1,0),(0,1,0,0),(0,0,0,1)));SR=Matrix(((1,0,0,0),(0,0,-1,0),(0,1,0,0),(0,0,0,1))) # lettering on the left and on the right side
BELT=1.17
low=lambda q:(q.x,q.y-q.x*.020,q.z)                                  # the tub is a little narrower at the front
up=lambda q:(q.x,q.y-q.x*.020-(q.z-BELT)*.125,q.z)                    # above the belt the sides lean in
# ---- the tub ----
ar=lambda x,a,b,h:rnd([(x+a,.40),(x+a-.02,.74),(x+a-.17,h),(x-b+.17,h),(x-b+.02,.74),(x-b,.40)],[0,.12,.12,.12,.12,0],5)
plate([(.80,.56),(.80,1.185),(.70,1.195),(.62,BELT),(-1.80,BELT),(-1.80,.56)],.70,.765,'xz','Paint',[ar(-AX,.50,.50,.95)],bevel=.012,warp=low,both=True)
box(-1.795,0,.865,.15,1.60,.61,'Paint',bevel=.062,seg=4)                                                  # back wall with round corners
plate([(.60,-.735),(.60,.735),(.84,.72),(.84,-.72)],.95,1.195,'xy','Paint',bevel=.012)                    # the cowl under the windscreen
box(.70,0,1.198,.17,1.30,.014,'Black',bevel=.005)
for i in range(15):box(.70,(i-7)*.08,1.206,.13,.012,.006,'Dark',bevel=.001,seg=1)
# doors, standing a touch proud of the body, with their outside hinges and handles
DO=rnd([(.56,.60),(.56,1.165),(-.42,1.165),(-.42,.74),(-.30,.60)],[.06,.012,.012,.10,.10],5)
plate(DO,.74,.778,'xz','Paint',bevel=.009,seg=3,warp=low,both=True)
for k in range(len(DO)):
    a,b=DO[k],DO[(k+1)%len(DO)]
    if a[1]<1.16 or b[1]<1.16:rod([(a[0]*1.0,.764-a[0]*.02,a[1]),(b[0],.764-b[0]*.02,b[1])],.006,'Dark',n=4,both=True)
for z in(.745,1.045):
    box(.60,.775,z,.17,.030,.055,'Paint',bevel=.011,both=True);rod([(.565,.795,z-.04),(.565,.795,z+.04)],.0145,'Paint',n=10,both=True)
    for x in(.62,.66):ball(x,.790,z,.0085,'Black',both=True)
for s in(1,-1):
    box(-.315,s*.786,1.075,.155,.012,.062,'Black',bevel=.014,seg=3);box(-.32,s*.803,1.082,.135,.022,.026,'Black',bevel=.010,seg=3);ball(-.255,s*.794,1.052,.0095,'Steel')
# the crease under the belt line, the rock rails, the seam behind the door
rod([(x,.7645-x*.02,1.125) for x in(-.46,-1.72)],.005,'Paint',n=5,both=True)
plate([(.64,.47),(.64,.575),(-.70,.575),(-.70,.47)],.70,.805,'xz','Black',bevel=.02,seg=3,both=True);rod([(.58,.80,.475),(-.64,.80,.475)],.026,'Black',n=10,both=True)
# ---- bonnet: narrower at the nose, raised in the middle, with sides that go down to the fenders ----
def bon(x):
    k=(1.66-x)/(1.66-.80);w=.585+.118*k;e=1.115+.062*k-.02*max(0,(x-1.55)/.11)**2;return w,e
V=[];F=[];S=[(-1,-.20),(-1,-.035),(-.992,-.012),(-.965,.004),(-.90,.013),(-.74,.021),(-.66,.030),(-.60,.043),(-.52,.050),(-.26,.056),(0,.058)];S=S+[(-a,b) for a,b in S[-2::-1]]
X=[1.668,1.66,1.64,1.60,1.5,1.35,1.2,1.05,.92,.80]
for i,x in enumerate(X):
    w,e=bon(x);dr=[.030,.013,.004,0,0,0,0,0,0,0][i]
    for v,h in S:V.append((x-.012*abs(v)**4*(i<3),w*v,e+h*(1 if h<0 else min(1,.55+.45*(1.68-x)/.35))-(dr if h>-.1 else 0)))
m=len(S)
for i in range(len(X)-1):
    for j in range(m-1):F.append((i*m+j,i*m+j+1,(i+1)*m+j+1,(i+1)*m+j))
shell(V,F,'Paint','body',34,ref=lambda c:Vector((1.2,0,.9)))
rod([(1.662-.012*abs(v)**4,bon(1.66)[0]*v,bon(1.66)[1]-.018+.03*(1-abs(v)**2)) for v in L(-.97,.97,15)],.0045,'Dark',n=4)
for s in(1,-1):
    y,e=bon(1.50);box(1.50,s*(y+.008),e-.030,.060,.030,.105,'Black',bevel=.011,seg=3);box(1.50,s*(y+.022),e-.004,.034,.020,.040,'Black',bevel=.008)              # rubber latches
    box(1.50,s*(y+.016),e-.095,.045,.030,.025,'Black',bevel=.008)
    for x in(.90,):box(x,s*.44,1.235,.08,.055,.018,'Paint',bevel=.007)
    # RUBICON on both sides of the bonnet
    x=1.125;y,e=bon(x);an=math.atan2(bon(.9)[0]-bon(1.35)[0],.45);t=Matrix.Translation((x,s*(y+.0018),e-.066))@Matrix.Rotation(-s*an,4,'Z')@(SD if s>0 else SR);word('RUBICON',.080,'Decal',t@Matrix.Diagonal((1.15,1,1,1)),.0012,'body',3)
    box(1.03,s*.30,1.244,.05,.035,.012,'Black',bevel=.004)
# ---- the face: seven slots, two round lamps ----
GX=1.655;gw=lambda q:(q.x-(q.z-.72)*.035-.05*(abs(q.y)/.6)**4,q.y,q.z)
G=rnd([(-.565,.70),(.565,.70),(.625,.80),(.625,1.045),(.575,1.150),(-.575,1.150),(-.625,1.045),(-.625,.80)],[.05,.05,.05,.09,.06,.06,.09,.05],5)
slot=lambda y:rect(y-.0285,y+.0285,.765,1.040,.027,5)
SL=[(i-3)*.0935 for i in range(7)];LY,LZ,LR=.475,.955,.092
plate(G,GX-.045,GX+.012,'yz','Paint',[slot(y) for y in SL]+[circ(LY,LZ,LR+.013,36),circ(-LY,LZ,LR+.013,36)],bevel=.009,seg=3,warp=gw,angle=40)
box(GX-.085,0,.93,.02,1.12,.44,'Dark',bevel=.004)
for z in L(.79,1.06,10):rod([(GX-.05,-.33,z),(GX-.05,.33,z)],.0035,'Black',n=4)
for s in(1,-1):
    c=(GX-.035,s*LY,LZ);disc((GX-.06,s*LY,LZ),LR+.012,.01,'Black');ball(c[0]-.02,c[1],c[2],LR*.93,'Lamp',sc=(.36,1,1));ring((GX-.012,s*LY,LZ),LR+.004,.0085,'Chrome',n=36);ball(c[0]+.004,c[1],c[2],.030,'Chrome',sc=(.7,1,1))
    P=[];n=22
    for r,o in((LR+.002,.004),(LR*.8,.020),(LR*.5,.030),(LR*.15,.034)):P+=[(GX-.016+o,s*LY+math.cos(a)*r,LZ+math.sin(a)*r) for a in L(0,TAU,n+1)[:-1]]
    shell(P,[(k*n+j,k*n+(j+1)%n,(k+1)*n+(j+1)%n,(k+1)*n+j) for k in range(3) for j in range(n)]+[tuple(range(3*n,4*n))],'Lens','body',50,ref=lambda c:Vector((1,c.y,c.z)))
word('Jeep',.058,'Decal',Matrix.Translation((GX+.0005,0,1.078))@Matrix.Rotation(-.035,4,'Y')@FR,.003,'body',4)
# ---- flat black fender flares ----
def flare(P,y0,y1,both=True):
    # P: the outline seen from the side; the section goes out, rounds over and turns down
    P=[Vector((a,0,b)) for a,b in open_rnd(P,.11)]
    N=[]
    for i,p in enumerate(P):
        d=(P[min(i+1,len(P)-1)]-P[max(i-1,0)]).normalized();N.append(Vector((-d.z,0,d.x)))
    c=sum(P,Vector())/len(P);N=[n if n.dot(p-Vector((c.x,0,.45)))>0 else -n for p,n in zip(P,N)]
    sec=[(y0,.0),(y1-.045,.0),(y1-.016,-.006),(y1-.003,-.020),(y1,-.040),(y1-.004,-.078),(y1-.018,-.088),(y1-.034,-.080),(y1-.036,-.036),(y0,-.030)];m=len(sec)
    for s in(1,-1):
        V=[(p+n*o)+Vector((0,s*y,0)) for p,n in zip(P,N) for y,o in sec];F=[(i*m+j,i*m+(j+1)%m,(i+1)*m+(j+1)%m,(i+1)*m+j) for i in range(len(P)-1) for j in range(m)]+[tuple(range(m)),tuple(range((len(P)-1)*m,len(P)*m))];chunk(V,F,'Flare',angle=40)
def open_rnd(P,r,n=6):
    O=[P[0]]
    for i in range(1,len(P)-1):
        p,a,b=Vector(P[i]),Vector(P[i-1]),Vector(P[i+1]);u,v=a-p,b-p;k=min(r,u.length*.46,v.length*.46);s,e=p+u.normalized()*k,p+v.normalized()*k
        O+=[tuple(s*(1-t)**2+p*2*t*(1-t)+e*t*t) for t in L(0,1,n+1)]
    return O+[P[-1]]
flare([(1.735,.735),(1.725,.895),(1.60,1.005),(1.21,1.045),(.90,1.020),(.72,.80),(.655,.575)],.612,.936)
flare([(-.665,.585),(-.72,.80),(-.895,1.0),(-1.21,1.030),(-1.53,1.005),(-1.70,.83),(-1.745,.665)],.745,.936)
# the wells behind the wheels
for s in(1,-1):
    for ax,yi in((AX,.44),(-AX,.50)):
        V=[];F=[]
        for i in range(15):
            a=math.radians(-8+196*i/14)
            for y in(yi,.76):V.append((ax+math.cos(a)*.505,s*y,.50+math.sin(a)*.485))
        F=[(i*2,i*2+1,i*2+3,i*2+2) for i in range(14)]+[tuple(range(0,30,2))];chunk(V,F,'Dark',angle=60)
    # amber lamps on the front of the fenders, small lamps on their sides
    plate(circ(s*.735,.885,.052,24),1.715,1.742,'yz','Amber',bevel=.010,seg=3);ring((1.735,s*.735,.885),.054,.0065,'Black')
    box(1.30,s*.937,.990,.075,.010,.022,'Amber',bevel=.004);box(-1.30,s*.937,.975,.070,.010,.022,'Tail',bevel=.004)
    plate([(1.62,.70),(1.62,.98),(1.70,.90),(1.71,.70)],s*.64,s*.86,'xz','Flare',bevel=.008)
# ---- front bumper with fog lamps, red hooks and a number plate ----
BU=[(1.69,-.90),(1.76,-.905),(1.815,-.86),(1.885,-.60),(1.925,-.48),(1.93,0),(1.925,.48),(1.885,.60),(1.815,.86),(1.76,.905),(1.69,.90)]
plate(BU,.505,.700,'xy','Black',bevel=.026,seg=3);plate([(1.68,-.47),(1.875,-.44),(1.89,0),(1.875,.44),(1.68,.47)],.68,.725,'xy','Black',bevel=.014,seg=2);box(1.76,0,.475,.22,.92,.10,'Clad',bevel=.03,rot=(0,.35,0))
for s in(1,-1):
    plate(circ(s*.525,.602,.066,26),1.895,1.922,'yz','Dark',bevel=.004);ball(1.905,s*.525,.602,.048,'Lamp',sc=(.5,1,1));ring((1.921,s*.525,.602),.056,.007,'Black')
    rod([(1.80,s*.345,.715),(1.83,s*.345,.765),(1.88,s*.345,.782),(1.925,s*.345,.765),(1.935,s*.345,.730),(1.915,s*.345,.712)],.0135,'Red',n=8);box(1.80,s*.345,.722,.07,.045,.02,'Red',bevel=.006)
box(1.936,0,.602,.012,.50,.112,'Plate',bevel=.004);word('UP 32 JK 2015',.066,'Ink',Matrix.Translation((1.9425,0,.602))@FR,.002,'body',3)
# ---- windscreen frame, folding forward on two hinges ----
ws=lambda q:(q.x-(q.z-1.19)*.475,q.y*(1-(q.z-1.19)*.14),q.z);W0=[(-.735,1.185),(.735,1.185),(.735,1.775),(-.735,1.775)]
WH=rnd([(-.665,1.262),(.665,1.262),(.665,1.715),(-.665,1.715)],.045,4)
plate(rnd(W0,[.02,.02,.05,.05],4),.66,.705,'yz','Paint',[WH],bevel=.010,seg=3,warp=ws);sheet(WH,.688,'yz','Glass',ws);
for s in(1,-1):
    box(.725,s*.60,1.205,.09,.075,.022,'Black',bevel=.008,rot=(0,.25,0));box(.675,s*.60,1.245,.022,.075,.06,'Black',bevel=.007,rot=(0,-.44,0))
wq=lambda y,z,o=.0:Vector(ws(Vector((.700+o,y,z))))
for a,b in(((.02,1.215),(-.56,1.300)),((.60,1.215),(.05,1.300))):
    rod([wq(*a,.02),wq((a[0]*2+b[0])/3,1.262,.030),wq((a[0]+b[0])/2,1.285,.018)],.0075,'Black',n=5);rod([wq(a[0]+(b[0]-a[0])*k,1.262+.040*k,.006) for k in(.12,1.0)],.007,'Black',n=5)
rod([(.84,-.735,1.12),(.80,-.742,1.32),(.70,-.755,1.92)],.0032,'Black',n=5);ball(.845,-.735,1.12,.018,'Black')
# ---- black hard top ----
DF=[(.668,1.170),(.392,1.742),(-.425,1.742),(-.425,1.170)];DW=rnd([(.545,1.215),(.330,1.690),(-.375,1.690),(-.375,1.215)],[.02,.05,.045,.03],4)
plate(rnd(DF,[.01,.035,.03,.01],3),.745,.772,'xz','Paint',[DW],bevel=.007,warp=up,both=True);sheet(DW,.758,'xz','Glass',up,both=True);rod([(.52,.775-.0104,1.193),(-.42,.783,1.193)],.009,'Black',n=6,both=True)
QW=rnd([(-.560,1.250),(-.560,1.672),(-1.665,1.672),(-1.700,1.250)],.055,5)
plate(rnd([(-.436,1.172),(-.436,1.775),(-1.80,1.775),(-1.852,1.172)],[0,.02,.05,.02],4),.735,.775,'xz','Top',[QW],bevel=.012,seg=3,warp=up,both=True);sheet(QW,.764,'xz','Tint',up,both=True)
for k in range(len(QW)):a,b=QW[k],QW[(k+1)%len(QW)];rod([Vector(up(Vector((a[0],.775,a[1])))),Vector(up(Vector((b[0],.775,b[1]))))],.006,'Black',n=4,both=True)
bk=lambda q:(q.x+(q.z-BELT)*.085,q.y*(1-(q.z-BELT)*.165),q.z);RH=rnd([(-.600,1.235),(.600,1.235),(.600,1.672),(-.600,1.672)],.05,5)
plate(rnd([(-.785,1.172),(.785,1.172),(.785,1.775),(-.785,1.775)],.05,4),-1.862,-1.822,'yz','Top',[RH],bevel=.012,seg=3,warp=bk);sheet(RH,-1.855,'yz','Tint',bk)
rod([bk(Vector((-1.868,-.02,1.25))),bk(Vector((-1.888,-.02,1.30))),bk(Vector((-1.878,.20,1.50)))],.0075,'Black',n=5);box(-1.862,-.02,1.215,.05,.13,.06,'Black',bevel=.015)
for s in(1,-1):box(-1.835,s*.46,1.70,.05,.05,.075,'Black',bevel=.010)
RF=rnd([(.425,-.655),(.425,.655),(-1.805,.690),(-1.805,-.690)],[.05,.05,.08,.08],5);plate(RF,1.735,1.828,'xy','Top',bevel=.036,seg=4,angle=40)
plate(rnd([(.385,-.60),(.385,.60),(-.40,.615),(-.40,-.615)],.05,4),1.80,1.838,'xy','Top',[rect(-.41,.40,-.0045,.0045)],bevel=.008);rod([(-.425,-.66,1.822),(-.425,.66,1.822)],.007,'Dark',n=5)
for y in(-.36,0,.36):box(-1.10,y,1.829,1.18,.11,.014,'Top',bevel=.006)
rod([(.445,-.65,1.748),(.445,.65,1.748)],.011,'Black',n=6)
# mirrors: upright and square
for s in(1,-1):
    box(.475,s*.815,1.215,.055,.14,.040,'Black',bevel=.014,seg=3);box(.500,s*.925,1.305,.085,.175,.215,'Black',bevel=.032,seg=4);box(.452,s*.925,1.308,.010,.140,.170,'Chrome',bevel=.004)
# badges on the sides
for s in(1,-1):
    word('Jeep',.085,'Decal',Matrix.Translation((.715,s*.7535,1.115))@(SD if s>0 else SR),.0015,'body',4)
    spin([(0,.003),(.026,.003),(.028,0)],'Steel','body',20,c=(.735,s*.752,.955)) if s>0 else None
# fuel cap (left)
spin([(0,.002),(.070,.002),(.076,.012),(.092,.012),(.096,.0)],'Black','body',28,c=(-1.655,.802,1.075));spin([(0,.014),(.030,.014),(.034,.002)],'Black','body',18,c=(-1.655,.802,1.075))
# ---- the back: swing gate, spare wheel on its carrier, upright lamps, bumper ----
TG=rnd([(-.565,.625),(.565,.625),(.565,1.160),(-.565,1.160)],[.05,.05,.01,.01],4);plate(TG,-1.884,-1.850,'yz','Paint',bevel=.009,seg=3)
for k in range(len(TG)):a,b=TG[k],TG[(k+1)%len(TG)];rod([(-1.871,a[0],a[1]),(-1.871,b[0],b[1])],.006,'Dark',n=4)
for z in(.76,1.04):box(-1.89,-.60,z,.030,.17,.050,'Paint',bevel=.010);rod([(-1.905,-.575,z-.036),(-1.905,-.575,z+.036)],.0135,'Paint',n=10)
box(-1.892,.455,1.060,.022,.145,.055,'Black',bevel=.012,seg=3);box(-1.93,-.04,.98,.10,.36,.34,'Black',bevel=.04,seg=3);box(-1.92,-.04,1.33,.045,.055,.34,'Black',bevel=.012);box(-1.96,-.04,1.500,.040,.30,.036,'Black',bevel=.012);box(-1.982,-.04,1.500,.008,.26,.022,'Tail',bevel=.003)
for s in(1,-1):
    box(-1.893,s*.688,.995,.060,.140,.262,'Black',bevel=.014,seg=3);box(-1.921,s*.688,1.045,.022,.112,.130,'Tail',bevel=.010,seg=3);box(-1.921,s*.688,.940,.022,.112,.052,'Rev',bevel=.008);box(-1.921,s*.688,.893,.022,.112,.034,'Tail',bevel=.006)
box(-1.893,.600,.755,.018,.33,.130,'Black',bevel=.008);box(-1.906,.600,.755,.010,.300,.106,'Plate',bevel=.003);word('UP 32',.050,'Ink',Matrix.Translation((-1.912,.600,.780))@BK,.002,'body',3);word('JK 2015',.050,'Ink',Matrix.Translation((-1.912,.600,.728))@BK,.002,'body',3)
plate([(-1.80,-.80),(-1.93,-.78),(-1.965,-.66),(-1.965,.66),(-1.93,.78),(-1.80,.80)],.475,.625,'xy','Black',bevel=.024,seg=3)
rod([(-1.92,.42,.50),(-1.985,.42,.475),(-2.02,.42,.50),(-2.015,.42,.545)],.0135,'Red',n=8);rod([(-1.92,-.42,.50),(-1.985,-.42,.475),(-2.02,-.42,.50),(-2.015,-.42,.545)],.0135,'Red',n=8)
for s in(1,-1):ball(-1.966,s*.60,.555,.020,'Tail',sc=(.3,1.6,1))
# ---- under the body: frame, two solid axles, springs, shock absorbers, exhaust ----
box(0,0,.505,3.35,1.36,.05,'Dark',bevel=.01)
for s in(1,-1):
    box(0,s*.40,.445,3.45,.075,.11,'Dark',bevel=.01)
    for ax in(AX,-AX):
        rod([(ax+math.cos(a*TAU*5)*.055+.03,s*.46+math.sin(a*TAU*5)*.055,.44+a*.30) for a in L(0,1,56)],.009,'Under',n=5);rod([(ax-.10,s*.50,.40),(ax-.17,s*.47,.80)],.024,'Under',n=8);rod([(ax,s*.42,.375),(ax-(.72 if ax>0 else -.72),s*.36,.44)],.022,'Under',n=6)
for ax,y in((AX,-.17),(-AX,0)):rod([(ax,-.70,WR),(ax,.70,WR)],.040,'Under',n=10);ball(ax,y,WR,.135,'Under',sc=(.95,.8,1))
rod([(AX+.13,-.62,.40),(AX+.13,.62,.40)],.016,'Under',n=6);box(.05,0,.40,.85,.50,.05,'Under',bevel=.02);rod([(-1.35,-.52,.43),(-1.87,-.52,.42)],.030,'Steel',n=12);rod([(-1.45,.30,.45),(-1.45,-.30,.45)],.10,'Under',n=12)
# ---- inside: right-hand drive, round vents, roll cage ----
box(-.55,0,.60,2.45,1.40,.05,'Trim',bevel=.01);box(.655,0,.86,.06,1.42,.56,'Dark',bevel=.01)
box(.545,0,1.085,.22,1.42,.19,'Trim',bevel=.045,seg=3);box(.50,0,.95,.20,1.36,.13,'Trim',bevel=.04,seg=3);box(.425,0,1.085,.03,.42,.155,'Trim',bevel=.012);box(.406,0,1.115,.012,.215,.105,'Screen',bevel=.004);box(.408,0,1.015,.012,.24,.030,'Black',bevel=.004)
for y in(-.64,-.17,.17,.64):ring((.424,y,1.115),.043,.0075,'Steel',n=20);disc((.425,y,1.115),.040,.006,'Black',18,.002)
box(.415,.40,1.055,.02,.30,.10,'Trim',bevel=.02);rod([(.405,.29,1.10),(.375,.31,1.105),(.375,.49,1.105),(.405,.51,1.10)],.011,'Black',n=6);box(.49,-.40,1.185,.20,.35,.075,'Trim',bevel=.032,seg=3);box(.408,-.40,1.145,.010,.27,.090,'Dial',bevel=.004)
box(.12,0,.74,.70,.21,.24,'Trim',bevel=.04,seg=3);box(-.33,0,.86,.30,.21,.14,'Seat',bevel=.03,seg=3)
for x,y,h in((.26,.035,.17),(.12,-.055,.11)):rod([(x,y,.85),(x-.02,y,.85+h)],.010,'Steel',n=6);ball(x-.022,y,.86+h,.027,'Black')
for y in(-.385,.385):
    x,w=-.30,.50;box(x,y,.80,.50,w,.17,'Seat',bevel=.06,seg=3);box(x-.27,y,1.10,.14,w-.02,.60,'Seat',bevel=.055,rot=(0,-.20,0),seg=3);box(x-.355,y,1.475,.095,.26,.17,'Seat',bevel=.04,rot=(0,-.2,0),seg=3)
    for e in(-1,1):box(x-.235,y+e*.185,1.10,.12,.085,.44,'Seat',bevel=.035,rot=(0,-.20,0),seg=3);box(x+.02,y+e*.20,.865,.40,.075,.07,'Seat',bevel=.03,seg=3);rod([(x-.02,y+e*.155,.892),(x-.175,y+e*.140,.93),(x-.275,y+e*.130,1.36)],.0045,'Red',n=5)
    word('RUBICON',.040,'Red',Matrix.Translation((x-.236,y,1.285))@Matrix.Rotation(-.20,4,'Y')@FR,.0012,'body',2);box(x,y,.68,.40,.36,.10,'Dark',bevel=.02)
box(-1.20,0,.84,.42,1.0,.15,'Seat',bevel=.05,seg=3);box(-1.44,0,1.10,.13,1.0,.44,'Seat',bevel=.05,rot=(0,-.16,0),seg=3)
for s in(1,-1):
    P=[(-.56,.655,.62),(-.56,.648,1.30),(-.56,.610,1.655),(-.62,.590,1.70),(-1.10,.590,1.70),(-1.42,.595,1.675),(-1.66,.63,1.40),(-1.72,.65,1.17)];rod([(a,b*s,c) for a,b,c in P],.030,'Black',n=10);rod([(.40,.585*s,1.70),(-.05,.590*s,1.71),(-.60,.590*s,1.70)],.026,'Black',n=10)
    plate([(.50,.62),(.50,1.16),(-.38,1.16),(-.38,.62)],s*.690,s*.725,'xz','Trim',bevel=.015);box(.02,s*.665,.965,.36,.055,.055,'Seat',bevel=.02);box(-.10,s*.672,1.06,.12,.012,.028,'Steel',bevel=.004);rod([(.12+math.cos(a)*.075,s*.688,.76+math.sin(a)*.075) for a in L(0,TAU,17)],.006,'Steel',n=5)
    box(.24,s*.33,1.727,.13,.36,.010,'Trim',bevel=.004);box(-1.22,s*.66,.86,.98,.10,.34,'Trim',bevel=.03)
for y in(.590,):rod([(-.60,-y,1.70),(-.60,y,1.70)],.028,'Black',n=10);rod([(.36,-y,1.722),(.36,y,1.722)],.016,'Black',n=8)
rod([(-1.42,-.595,1.675),(-1.42,.595,1.675)],.026,'Black',n=10);rod([(-.80,-.12,1.70),(-.80,.12,1.70)],.045,'Trim',n=12);box(-.80,0,1.712,.30,.60,.05,'Trim',bevel=.02);box(.37,0,1.655,.030,.19,.055,'Black',bevel=.014)
for y,w in((-.29,.05),(-.39,.075),(-.50,.065)):box(.52,y,.74,.02,w,.09,'Steel',bevel=.005,rot=(0,-.5,0))
# steering wheel, drawn round its own centre and leaning back
T=Matrix.Rotation(-.40,4,'Y');V=[];F=[]
for i in range(36):
    a=i/36*TAU
    for j in range(10):b=j/10*TAU;q=.186+.0165*math.cos(b);V.append(T@Vector((.0165*math.sin(b),math.cos(a)*q,math.sin(a)*q)))
for i in range(36):
    for j in range(10):F.append((i*10+j,i*10+(j+1)%10,((i+1)%36)*10+(j+1)%10,((i+1)%36)*10+j))
chunk(V,F,'Black','steer',60);sb=lambda S,O,mat,b:solid(lambda bm:bmesh.ops.create_cube(bm,size=1,matrix=Matrix.Diagonal((*S,1))),T@Matrix.Translation(O),mat,'steer',b)
sb((.05,.15,.115),(0,0,0),'Trim',.022);word('Jeep',.034,'Steel',T@Matrix.Translation((-.0262,0,.0))@BK,.001,'steer',2)
for a in(.12,math.pi-.12,-math.pi/2-.32,-math.pi/2+.32):rod([tuple(T@Vector((0,math.cos(a)*.05,math.sin(a)*.05))),tuple(T@Vector((0,math.cos(a)*.18,math.sin(a)*.18)))],.0125,'Steel','steer',n=6)
# ---- a wheel: 17 inch Rubicon alloy, mud tyre; the outside faces +y ----
spin([(.218,-.118),(.262,-.130),(.335,-.128),(.374,-.118),(.392,-.092),(.394,0),(.392,.092),(.374,.118),(.335,.128),(.262,.130),(.218,.118)],'Tyre','wheel',44)
for k in range(22):
    a=k/22*TAU;b=a+TAU/44
    for q,y,w,d,ro in((a,.094,.062,.064,.10),(b,-.094,.062,.064,.10),(b,.031,.052,.056,-.32),(a,-.031,.052,.056,.32)):
        Mx=Matrix.Rotation(q,4,'Y')@Matrix.Translation((0,y,.3975))@Matrix.Rotation(ro,4,'Z');solid(lambda bm:bmesh.ops.create_cube(bm,size=1,matrix=Matrix.Diagonal((d,w,.020,1))),Mx,'Tyre','wheel',.004,1)
    for s in(1,-1):Mx=Matrix.Rotation(a if s>0 else b,4,'Y')@Matrix.Translation((0,s*.1215,.372))@Matrix.Rotation(s*.45,4,'X');solid(lambda bm:bmesh.ops.create_cube(bm,size=1,matrix=Matrix.Diagonal((.050,.014,.052,1))),Mx,'Tyre','wheel',.004,1)
for q in(.275,.318):spin([(q-.004,.1285),(q,.1335),(q+.004,.1285)],'Tyre','wheel',44,angle=60)
spin([(.219,.116),(.231,.127),(.224,.131),(.212,.124),(.204,.100),(.198,.040),(.198,-.10),(.218,-.118)],'Alloy','wheel',44);spin([(0,.030),(.200,.030)],'Dark','wheel',28);spin([(.07,.045),(.155,.045),(.155,.057),(.07,.057)],'Steel','wheel',28)
for k in range(5):
    a=k/5*TAU;Mx=Matrix.Rotation(a,4,'Y')
    P=[(-.034,.055),(.034,.055),(.040,.130),(.066,.205),(.024,.208),(.013,.140),(-.013,.140),(-.024,.208),(-.066,.205),(-.040,.130)] # a spoke that opens into two
    V=[Mx@Vector((x,y,z)) for y in(.112,.062) for x,z in P];n=len(P);chunk(V,[(0,1,2,5,6,9),(2,3,4,5),(6,7,8,9),(n+9,n+6,n+5,n+2,n+1,n),(n+5,n+4,n+3,n+2),(n+9,n+8,n+7,n+6)]+[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)],'Alloy','wheel',30)
    c=(a+TAU/10);ball(math.sin(c)*.057,.108,math.cos(c)*.057,.0115,'Steel','wheel')
spin([(0,.118),(.030,.117),(.034,.110),(.074,.106),(.080,.060)],'Alloy','wheel',28);spin([(0,.123),(.026,.121),(.029,.116)],'Black','wheel',18);word('Jeep',.020,'Steel',Matrix.Translation((0,.1235,0))@SD,.0008,'wheel',2)
# the spare: the same wheel, turned to face backward
S=np.array(Matrix.Rotation(math.pi/2,3,'Z'));o=np.array((-2.092,-.04,.985))
for (p,k),Q in list(B.items()):
    if p=='wheel':B.setdefault(('body',k),[]).extend([(P@S.T+o,N@S.T) for P,N in Q])
P=np.concatenate([a for (p,_),Q in B.items() if p=='body' for a,_ in Q]);print('size',np.round(P.min(0),3),np.round(P.max(0),3))
write('game/wrangler.json')
