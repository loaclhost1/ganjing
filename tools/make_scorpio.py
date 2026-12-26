# Builds the light Scorpio N for the game from scratch: 4.66 m long, 1.92 m wide, 1.86 m tall, wheels 2.75 m apart.
# Run from the project folder: blender -b --factory-startup -P tools/make_scorpio.py   -> game/scorpio.json
import sys,os;sys.path.insert(0,os.path.join(os.getcwd(),'tools'))
from carkit import *
bpy.ops.wm.read_factory_settings(use_empty=True)
AX,WR,WY=1.375,.385,.80
# ---- the lower body, one slice above another ----
Z0=.27
TOP=[(2.34,1.03),(2.2,1.075),(2.0,1.125),(1.7,1.165),(1.3,1.195),(1.02,1.205),(0,1.2),(-1.2,1.215),(-2.35,1.245)]
XF=[(.27,2.17),(.36,2.27),(.48,2.325),(.62,2.33),(.72,2.305),(.86,2.285),(.98,2.26),(1.04,2.225),(1.08,2.17)]
XR=[(.27,-2.2),(.36,-2.3),(.5,-2.335),(.64,-2.33),(.72,-2.27),(.9,-2.255),(1.25,-2.215)]
HW=[(.27,.86),(.36,.915),(.5,.94),(.62,.945),(.8,.957),(.93,.955),(1.0,.948),(1.1,.93),(1.2,.9),(1.25,.885)]
def side_y(x,z,hw=None):
    y=lerp(HW,z) if hw is None else hw
    for s in(1,-1):y+=.014*math.exp(-((x-s*AX)/.46)**2)*max(0,1-abs(z-.72)/.45)
    y+=max(0,1-abs(x+.05)/1.5)*(-.017*math.exp(-((z-.80)/.10)**2)+.006*math.exp(-((z-1.0)/.035)**2))+.005*math.exp(-((z-.56)/.05)**2)*max(0,1-abs(x)/.95)
    f=max(0,(x-1.72)/.46);r=max(0,(-x-1.82)/.42);return y*(1-.105*min(1.15,f)**2.3-.085*min(1.15,r)**2.3)
YB=[1,.93,.86,.78,.70,.62,.52,.40,.28,.14,0];YB=YB+[-v for v in YB[-2::-1]]
XB=np.unique(np.concatenate([np.linspace(0,1,61),[.0]])) # along the side, front to back
TB=[0,.05,.11,.17,.22,.27,.32,.38,.44,.5,.55,.6,.66,.72,.755,.78,.8,.85,.9,.935,.965,.985,1]
def low(t,edge,p):
    zg=.27+t*.79
    if edge=='front':
        xf=lerp(XF,zg);yc=side_y(2.12,zg);y=yc*p;x=xf-.17*abs(p)**2.6;return Vector((x,y,Z0+t*(lerp(TOP,x)-Z0)))
    if edge=='rear':
        zr=.27+t*.96;xr=lerp(XR,zr);yc=side_y(-2.12,zr);y=yc*p;x=xr+.12*abs(p)**3;return Vector((x,y,Z0+t*(lerp(TOP,x)-Z0)))
    a=low(t,'front',1);b=low(t,'rear',1);x=a.x+(b.x-a.x)*p;z=Z0+t*(lerp(TOP,x)-Z0);return Vector((x,side_y(x,z) if 0<p<1 else (a.y if p==0 else b.y),z))
V=[];F=[];M=[]
def grid(rows,mat,skip=None):
    o=len(V);m=len(rows[0])
    for r in rows:V.extend(r)
    for i in range(len(rows)-1):
        for j in range(m-1):
            q=(o+i*m+j,o+i*m+j+1,o+(i+1)*m+j+1,o+(i+1)*m+j);c=(V[q[0]]+V[q[1]]+V[q[2]]+V[q[3]])/4
            if skip and skip(c):continue
            F.append(q);M.append(mat((TB[i]+TB[i+1])/2 if rows is not None else 0,j,c))
def mf(t,j,c):
    v=abs(YB[j]+YB[j+1])/2
    if t<.17:return 'Clad'
    if .6<t<.935 and v<.62:return 'Grille'
    if .72<t<.935 and v>.62:return 'Lampbox'
    if .27<t<.5 and v>.7:return 'Grille'
    if .22<t<.5 and v<.62:return 'Mesh'
    return 'Paint'
def mr(t,j,c):
    v=abs(YB[j]+YB[j+1])/2
    if t<.4:return 'Clad'
    if .72<t and v>.8:return 'Black'
    return 'Paint'
grid([[low(t,'front',p) for p in YB] for t in TB],mf);grid([[low(t,'rear',p) for p in YB] for t in TB],mr)
arch=lambda c:min(math.hypot(c.x-AX,c.z-WR),math.hypot(c.x+AX,c.z-WR))<.462
for s in(1,-1):
    rows=[[Vector((q.x,q.y*s,q.z)) for q in(low(t,'side',p) for p in XB)] for t in TB]
    grid(rows,lambda t,j,c:'Clad' if t<.22 or(c.x<-1.9 and t<.4) else 'Lampbox' if .72<t<.935 and c.x>1.93 else 'Paint',arch)
# bonnet: joins the two sides and the nose, with a raised centre
hx=[p for p in XB if low(1,'side',p).x>1.0];hx=hx+[XB[len(hx)]];rows=[]
for i,p in enumerate(hx):
    a=low(1,'side',p);row=[]
    for v in YB:
        e=low(1,'front',v);k=i/(len(hx)-1);x=a.x+(e.x-low(1,'front',1).x)*(1-k)**1.5;y=a.y*v;row.append(Vector((x,y,lerp(TOP,x)+.045*(1-abs(v)**2.6)*min(1,k*5+.0)-(0 if abs(v)>.99 else 0)+(.03*math.exp(-((abs(v)-.60)/.10)**2)-.006*math.exp(-((abs(v)-.40)/.10)**2))*min(1,k*4))))
    rows.append(row)
grid(rows,lambda *a:'Paint');chunk(V,F,M,angle=33)
# ---- the cabin ----
V=[];F=[];M=[]
UB=[0,.02,.045,.1,.16,.22,.28,.34,.40,.418,.435,.49,.55,.61,.66,.70,.718,.735,.78,.83,.87,.905,.93,.95,.975,1]
GT=[0,.03,.075,.16,.26,.36,.46,.56,.66,.76,.84,.875,.93,.97,1]
def cab(t,edge,p):
    hw=.892-.172*t**1.18;xf=1.115-.80*t+.035*math.sin(t*math.pi);xr=-2.2+.215*t**1.3;yc=hw*.955
    zr=lambda x:1.79+.045*math.exp(-((x+.75)/.95)**2)-.012*max(0,(-x-1.6)/.4)
    f=lambda x,y:Vector((x,y,(lerp(TOP,x)-.012)*(1-t)+zr(x)*t))
    if edge=='front':return f(xf-.13*abs(p)**2.4,yc*p)
    if edge=='rear':return f(xr+.10*abs(p)**2.8,yc*p)
    a=xf-.13;b=xr+.10;x=a+(b-a)*p;return f(x,hw*(1-.045*max(0,1-p/.05)**2-.045*max(0,(p-.95)/.05)**2))
def G(rows,mat):
    o=len(V);m=len(rows[0])
    for r in rows:V.extend(r)
    for i in range(len(rows)-1):
        for j in range(m-1):F.append((o+i*m+j,o+i*m+j+1,o+(i+1)*m+j+1,o+(i+1)*m+j));M.append(mat(i,j))
tm=lambda i:(GT[i]+GT[i+1])/2;vm=lambda j:abs(YB[j]+YB[j+1])/2
G([[cab(t,'front',p) for p in YB] for t in GT],lambda i,j:'Glass' if .03<tm(i)<.93 and vm(j)<.93 else 'Black' if tm(i)<.93 and vm(j)<.93 else 'Paint')
G([[cab(t,'rear',p) for p in YB] for t in GT],lambda i,j:'Glass' if .16<tm(i)<.84 and vm(j)<.78 else 'Black' if tm(i)<.95 and vm(j)>.86 else 'Black' if tm(i)<.875 and vm(j)<.86 else 'Paint')
def ms(i,j):
    u=(UB[j]+UB[j+1])/2;t=tm(i)
    if u>.965 and t<.95:return 'Black'
    if .075<t<.84:
        if .045<u<.40 or .435<u<.70:return 'Glass'
        if .735<u<.905:return 'Glass'
    if .02<u<.905 and t<.875:return 'Black'
    return 'Paint'
for s in(1,-1):G([[Vector((q.x,q.y*s,q.z)) for q in(cab(t,'side',p) for p in UB)] for t in GT],ms)
rows=[]
for p in UB:
    a=cab(1,'side',p);row=[]
    for v in YB:
        k=p;e=cab(1,'front',v).x-cab(1,'front',1).x;g=cab(1,'rear',v).x-cab(1,'rear',1).x;x=a.x+e*(1-k)**6+g*k**6;row.append(Vector((x,(a.y if 0<p<1 else cab(1,'front' if p==0 else 'rear',1).y)*v,a.z*0+(1.79+.045*math.exp(-((x+.75)/.95)**2)-.012*max(0,(-x-1.6)/.4))+.036*(1-abs(v)**2.4))))
    rows.append(row)
G(rows,lambda i,j:'Sunroof' if .09<UB[i]<.6 and vm(j)<.70 else 'Paint') # with a big sunroof
chunk(V,F,M,angle=33)
# ---- black cladding round the wheels, and the dark wheel wells ----
for s in(1,-1):
    for ax in(AX,-AX):
        V=[];F=[];n=30;R=[(.425,-.16),(.425,.012),(.44,.022),(.53,.02),(.548,-.004)]
        for i in range(n+1):
            a=math.radians(-24+228*i/n)
            for r,o in R:
                x=ax+math.cos(a)*r;z=WR+math.sin(a)*r;V.append((x,s*(side_y(x,min(max(z,.3),1.1))+o),z))
        m=len(R)
        for i in range(n):
            for j in range(m-1):F.append((i*m+j,i*m+j+1,(i+1)*m+j+1,(i+1)*m+j))
        chunk(V,F,'Clad',angle=40);V=[];F=[]
        for i in range(17):
            a=math.radians(-30+240*i/16)
            for y in(.6,.9):V.append((ax+math.cos(a)*.455,s*y,WR+math.sin(a)*.455))
        for i in range(16):F.append((i*2,i*2+1,i*2+3,i*2+2))
        F.append(tuple(range(0,34,2)));chunk(V,F,'Dark',angle=60)
# lines on the body: doors, chrome strip that kicks up at the back like a scorpion's tail, handles, side steps
def on(x,z,o=.004):return(x,side_y(x,z)+o,z)
for x,z0,z1 in((.93,.52,1.19),(-.12,.5,1.19),(-1.06,.93,1.2)):rod([on(x+(.1*(1.2-z)/.7 if x<-1 else 0),z,.001) for z in np.linspace(z0,z1,8)],.0045,'Black',n=4,both=True)
rod([on(x,.5,.001) for x in np.linspace(.9,-.88,8)],.0045,'Black',n=4,both=True)
rod([on(x,.95+.02*(x<0),.0) for x in np.linspace(1.75,-1.95,16)],.007,'Paint',n=6,both=True)
C=[(.045,u) for u in np.linspace(.03,.885,18)]+[(.055,.9),(.09,.912),(.16,.917),(.4,.918),(.66,.917),(.78,.911),(.835,.897),(.852,.875),(.855,.84),(.853,.80),(.85,.765)]
rod([tuple(cab(t,'side',u)+Vector((0,.008,0))) for t,u in C],.0145,'Chrome',n=6,both=True,flat=.6);rod([tuple(cab(t,'side',u)+Vector((0,.008,0))) for t,u in((.845,.80),(.835,.775),(.825,.745),(.835,.732))],.021,'Chrome',n=6,both=True,flat=.5)
for x in(-.0,-.98):box(x,.952,1.035,.2,.03,.032,'Chrome',bevel=.012,both=True)
box(-.02,.93,.3,1.72,.13,.05,'Clad',bevel=.02,both=True);box(0,.952,.455,1.62,.022,.035,'Rail',bevel=.009,both=True)
# roof rails, shark fin, spoiler
rod([(.24,.672,1.79),(.14,.676,1.846),(-.1,.68,1.874),(-.8,.68,1.888),(-1.5,.675,1.872),(-1.78,.67,1.845),(-1.9,.667,1.79)],.024,'Rail',both=True)
box(-1.62,0,1.885,.17,.028,.07,'Black',bevel=.012,rot=(0,.25,0));box(-2.05,0,1.80,.32,1.3,.045,'Paint',bevel=.018,rot=(0,-.13,0));box(-2.165,0,1.772,.03,.46,.022,'Glow',bevel=.005,rot=(0,-.13,0))
# mirrors
for s in(1,-1):
    box(.80,s*1.03,1.26,.13,.2,.15,'Paint',bevel=.045,seg=3);box(.80,s*1.03,1.19,.12,.18,.04,'Black',bevel=.015);box(.735,s*1.035,1.262,.012,.16,.115,'Chrome',bevel=.004);box(.84,s*.93,1.2,.07,.1,.035,'Black',bevel=.012);box(.868,s*1.06,1.28,.012,.1,.018,'Amber',bevel=.004)
# ---- face: six upright chrome slats, two round projectors a side, C-shaped day lights, skid plate ----
def fr(v,z,o=0):
    t=(z-Z0)/(1.045-Z0);q=low(t,'front',v);return Vector((q.x+o,q.y,q.z))
for i in range(6):
    v=(i-2.5)*.168;a,b=fr(v,.772,.014),fr(v,.966,.012);rod([a,(a+b)/2+Vector((.012,0,0)),b],.021,'Chrome',n=8,flat=.55)
rod([fr(v,.752,.004) for v in np.linspace(-.64,.64,17)],.012,'Chrome',n=6);rod([fr(v,.985,.008) for v in np.linspace(-.66,.66,17)],.019,'Chrome',n=8,flat=.6);rod([fr(v,.985-.0*v,.0) for v in np.linspace(-.98,.98,23)],.008,'Chrome',n=6)
for s in(1,-1):
    for v,r in((.70,.048),(.84,.048)):
        q=fr(v,.895);n=(1,.0,0);spin([(r*1.25,-.01),(r*1.25,.018),(r,.022),(r,-.0)],'Chrome','body',22,c=(0,0,0)) if False else None
        ball(q.x-.012,q.y*s,q.z,r,'Lamp',sc=(.75,1,1));rod([(q.x+.004+.0*k,q.y*s+math.cos(k/16*math.tau)*r*1.12,q.z+math.sin(k/16*math.tau)*r*1.12) for k in range(17)],.006,'Chrome',n=5)
    rod([tuple((lambda q:(q.x+.004,q.y*s,q.z))(fr(v,.965+.0*v))) for v in np.linspace(.65,.97,8)],.008,'Drl',n=6)
    rod([tuple((lambda q:(q.x+.006,q.y*s,q.z))(fr(v,z))) for v,z in((.74,.63),(.84,.632),(.93,.62),(.955,.57),(.94,.515),(.86,.49),(.76,.488))],.013,'Drl',n=6);q=fr(.83,.56);ball(q.x-.008,q.y*s,q.z,.04,'Lamp',sc=(.6,1,1))
for z in(.49,.53,.57,.61):rod([fr(v,z,-.004) for v in np.linspace(-.6,.6,13)],.007,'Black',n=5)
rod([low(.12,'front',v)+Vector((.012,0,0)) for v in np.linspace(-.8,.8,17)],.022,'Rail',n=8,flat=.6);box(2.17,0,.31,.12,.8,.05,'Alloy',bevel=.02,rot=(0,-.35,0))
box(2.336,0,.50,.014,.52,.125,'Ink',bevel=.006);rod([(2.344,y,z) for y,z in((-.25,.447),(.25,.447),(.25,.553),(-.25,.553),(-.25,.447))],.004,'Plate',n=4)
# ---- back: number plate, chrome bar, skid plate, lamps that run up the pillars ----
box(-2.262,0,.80,.03,.70,.2,'Black',bevel=.02,rot=(0,.05,0));rod([(-2.283,y,z) for y,z in((-.36,.905),(-.31,.70),(.31,.70),(.36,.905),(-.36,.905))],.009,'Alloy',n=6);box(-2.262,.42,1.05,.03,.24,.035,'Chrome',bevel=.012);box(-2.258,.42,1.02,.02,.27,.05,'Black',bevel=.01);box(-2.287,0,.80,.012,.5,.115,'Plate',bevel=.004,rot=(0,.05,0));rod([low(.27,'rear',v)-Vector((.012,0,0)) for v in np.linspace(-.98,.98,23)],.013,'Chrome',n=8);rod([low(.05,'rear',v)-Vector((.006,0,0)) for v in np.linspace(-.7,.7,17)],.03,'Alloy',n=8,flat=.6)
for s_ in(1,-1):
    q=low(.2,'rear',.80);box(q.x-.006,q.y*s_,.455,.03,.2,.10,'Chrome',bevel=.012,rot=(0,0,-.32*s_));box(q.x-.016,(q.y-.035)*s_,.455,.03,.11,.07,'Lamp2',bevel=.008,rot=(0,0,-.32*s_));box(q.x-.006,(q.y+.055)*s_,.455,.03,.05,.07,'Tail',bevel=.008,rot=(0,0,-.32*s_))
rod([(-2.2,.1,1.33),(-2.17,-.32,1.345)],.008,'Black',n=5)
word('SCORPIO N',.082,'Plate',Matrix.Translation((2.345,0,.50))@FR,.003,'body',5);word('LUCKNOW',.088,'Ink',Matrix.Translation((-2.295,0,.80))@BK,.003,'body',5);word('SCORPIO N',.075,'Chrome',Matrix.Translation((-2.338,.36,.655))@BK,.006,'body',4)
# ---- inside ----
box(-.55,0,.36,3.3,1.5,.06,'Dark',bevel=.01);box(0,0,.33,4.2,1.1,.12,'Dark',bevel=.02)
for s in(1,-1):
    box(-.45,s*.83,.82,2.7,.05,.74,'Trim',bevel=.02);box(.35,s*.78,.93,.62,.08,.07,'Tan',bevel=.025);box(-.6,s*.78,.93,.6,.08,.07,'Tan',bevel=.025)
box(1.06,0,.78,.05,1.74,.82,'Dark',bevel=.01);box(1.03,0,1.17,.30,1.7,.07,'Trim',bevel=.02,rot=(0,-.06,0));box(.93,0,1.02,.42,1.62,.3,'Trim',bevel=.07,seg=3);box(.745,0,1.02,.05,1.5,.1,'Tan',bevel=.02,seg=2);box(.735,0,1.125,.035,.3,.19,'Screen',bevel=.012);box(.78,-.4,1.17,.2,.36,.11,'Trim',bevel=.04,seg=3);box(.695,-.4,1.165,.012,.28,.085,'Dial',bevel=.004);box(.42,0,.72,.9,.24,.3,'Trim',bevel=.05,seg=3);rod([(.56,0,.86),(.52,0,.98)],.014,'Black');ball(.515,0,1.0,.032,'Chrome')
for y in(-.4,.4):
    for x,w in((-.06,.52),(-.98,.5)):
        box(x,y,.74,.52,w,.2,'Seat',bevel=.07,seg=3);box(x-.27,y,1.05,.16,w,.62,'Seat',bevel=.065,rot=(0,-.2,0),seg=3);box(x-.345,y,1.42,.1,.27,.17,'Seat',bevel=.045,rot=(0,-.2,0),seg=3)
box(-1.62,0,.92,.5,1.5,.6,'Trim',bevel=.05);box(.42,-.4,.62,.03,.09,.14,'Alloy',bevel=.01,rot=(0,.5,0))
box(.28,0,1.70,.06,.22,.07,'Black',bevel=.02);box(-.75,0,1.795,2.2,1.24,.012,'Liner',bevel=.004)
# steering wheel, drawn round its own centre and leaning back
T=Matrix.Rotation(-.36,4,'Y')
V=[];F=[]
for i in range(36):
    a=i/36*math.tau
    for j in range(10):
        b=j/10*math.tau;q=.185+.0165*math.cos(b);V.append(T@Vector((.0165*math.sin(b),math.cos(a)*q,math.sin(a)*q)))
for i in range(36):
    for j in range(10):F.append((i*10+j,i*10+(j+1)%10,((i+1)%36)*10+(j+1)%10,((i+1)%36)*10+j))
chunk(V,F,'Black','steer',60)
solid(lambda bm:bmesh.ops.create_cube(bm,size=1,matrix=Matrix.Diagonal((.05,.13,.11,1))),T,'Trim','steer',.02);solid(lambda bm:bmesh.ops.create_cube(bm,size=1,matrix=Matrix.Diagonal((.012,.045,.03,1))),T@Matrix.Translation((-.028,0,0)),'Chrome','steer',.008)
for a in(0,math.pi,-math.pi/2):rod([tuple(T@Vector((0,math.cos(a)*.05,math.sin(a)*.05))),tuple(T@Vector((0,math.cos(a)*.18,math.sin(a)*.18)))],.013,'Alloy','steer',n=6)
# ---- a wheel: the outside faces +y ----
spin([(.25,-.115),(.3,-.128),(.355,-.122),(.38,-.1),(.385,-.05),(.385,.05),(.38,.1),(.355,.122),(.3,.128),(.25,.115)],'Tyre','wheel',44)
for k in range(56):
    a=k/56*math.tau;box(math.sin(a)*.3815,.05*(-1)**k,math.cos(a)*.3815,.027,.085,.012,'Tyre','wheel',.002,rot=(0,a,0),seg=1)
spin([(.252,.115),(.256,.122),(.244,.118),(.232,.095),(.228,-.1),(.25,-.115)],'Alloy','wheel',44);spin([(.0,.03),(.229,.03)],'Dark','wheel',28);spin([(.06,.04),(.15,.04),(.15,.05),(.06,.05)],'Alloy','wheel',28)
for k in range(5):
    for d in(-.17,.17):
        a=k/5*math.tau+d;c,s=math.cos(a),math.sin(a);Mx=Matrix.Rotation(a,4,'Y')@Matrix.Translation((0,.088,.142));solid(lambda bm:bmesh.ops.create_cube(bm,size=1,matrix=Matrix.Diagonal((.046,.034,.2,1))),Mx,'Alloy','wheel',.008)
    a=k/5*math.tau;Mx=Matrix.Rotation(a,4,'Y')@Matrix.Translation((0,.075,.135));solid(lambda bm:bmesh.ops.create_cube(bm,size=1,matrix=Matrix.Diagonal((.05,.02,.18,1))),Mx,'Black','wheel',.006)
spin([(0,.115),(.03,.114),(.052,.1),(.055,.07)],'Alloy','wheel',20);spin([(0,.119),(.026,.118)],'Black','wheel',16)
# ---- finer things ----
L=np.linspace;RAX=Matrix.Rotation(math.pi/2,4,'Y')
def ringx(x,y,z,r0,t,mat,n=20,part='body'):rod([(x,y+math.cos(a)*r0,z+math.sin(a)*r0) for a in L(0,math.tau,n)],t,mat,part,n=5)
# a honeycomb behind the slats, crossed bars in the lower mouth, a clear cover over each lamp box
for z in L(.79,.95,7):rod([fr(v,z,-.006) for v in L(-.56,.56,13)],.0035,'Mesh',n=4)
for v in L(-.54,.54,28):rod([fr(v,z,-.006) for z in L(.775,.962,4)],.0035,'Mesh',n=4)
for v in L(-.56,.56,19):rod([fr(v,.475,-.006),fr(v,.62,-.006)],.0045,'Black',n=4)
for s in(1,-1):
    P=[]
    for z in(.835,.87,.905,.94,.968):P.append([(lambda q:Vector((q.x+.012,q.y*s,q.z)))(fr(v,z)) for v in L(.645,.985,9)])
    V=[q for row in P for q in row];F=[(i*9+j,i*9+j+1,(i+1)*9+j+1,(i+1)*9+j) for i in range(4) for j in range(8)];shell(V,F,'Lens','body')
    rod([(lambda q:(q.x+.004,q.y*s,q.z))(fr(v,.838)) for v in L(.655,.985,9)],.006,'Amber',n=5);rod([(lambda q:(q.x+.012,q.y*s,q.z))(fr(v,.975)) for v in L(.64,.99,9)],.0075,'Chrome',n=6)
    for v,z in((.30,.69),(.88,.70)):q=fr(v,z);ball(q.x-.004,q.y*s,q.z,.012,'Black',sc=(.4,1,1))                       # parking sensors
    for v in(.30,.80):q=low(.42,'rear',v);ball(q.x+.004,q.y*s,q.z,.012,'Black',sc=(.4,1,1))
    ringx(fr(.83,.56).x+.012,fr(.83,.56).y*s,.56,.044,.006,'Chrome')
for i in range(5):box(2.225,(i-2)*.13,.335,.05,.05,.02,'Black',bevel=.004,rot=(0,-.35,0))
rod([(2.24,-.5,.36),(2.27,-.5,.33),(2.27,-.44,.33),(2.24,-.44,.36)],.010,'Alloy',n=6)
# bonnet edge, washer jets, the black tray under the glass and two wipers
for s in(1,-1):
    rod([(x,s*side_y(x,lerp(TOP,x))*.925,lerp(TOP,x)+.0095) for x in L(1.08,1.94,12)],.0045,'Black',n=4)
    box(1.20,s*.33,1.248,.045,.03,.014,'Black',bevel=.005)
rod([(1.98-.05*(v/.8)**2,v*.86,lerp(TOP,1.98)+.047*(1-abs(v)**2.6)+.004) for v in L(-.9,.9,21)],.004,'Black',n=4)
def gl(v,t,o=.010):q=cab(t,'front',v);return Vector((q.x+o*1.0,q.y,q.z+o*.8))
rod([gl(v,.012,.004) for v in L(-.93,.93,17)],.022,'Black',n=6,flat=.6)
for v0,v1 in((-.12,-.78),(.52,-.10)):rod([gl(v0,.03),gl((v0+v1)/2,.055,.016),gl(v1*.9,.09,.014)],.008,'Black',n=5);rod([gl(v0+(v1-v0)*k,.075+.05*k,.007) for k in L(.05,1.12,9)],.0075,'Black',n=5)
# fuel flap, door locks, black pillars' edge, side badge, mud flaps, exhaust, ribbed side step
rod([on(-1.62+math.cos(a)*.085,1.06+math.sin(a)*.075,.001) for a in L(0,math.tau,21)],.0035,'Black',n=4)
for x in(-.0,-.98):
    for s in(1,-1):box(x-.075,s*(side_y(x,1.035)+.006),1.035,.02,.012,.02,'Black',bevel=.004);box(x+.0,s*(side_y(x,1.03)-.002),1.028,.16,.012,.055,'Black',bevel=.006)
for s in(1,-1):
    M=Matrix.Translation((.98,s*(side_y(.98,.90)+.0015),.90))@(Matrix(((-1,0,0,0),(0,0,1,0),(0,1,0,0),(0,0,0,1))) if s>0 else Matrix(((1,0,0,0),(0,0,-1,0),(0,1,0,0),(0,0,0,1))));word('Z8 L',.052,'Chrome',M,.0025)
    for x in(AX-.50,-AX-.50):box(x,s*.83,.25,.022,.24,.22,'Black',bevel=.006)
    for i in range(16):box(.72-i*.098,s*.965,.326,.05,.055,.006,'Rail',bevel=.002,seg=1)
word('4X4',.058,'Chrome',Matrix.Translation((-2.338,-.40,.655))@BK,.010)
spin([(.030,0),(.036,0),(.036,-.16),(.030,-.16)],'Alloy','body',16,c=(0,0,0)) if False else rod([(-2.12,-.56,.30),(-2.31,-.56,.285)],.036,'Alloy',n=14);rod([(-2.306,-.56,.2855),(-2.315,-.56,.285)],.029,'Dark',n=14)
# tailgate: its gap, the handle, washer
for s in(1,-1):rod([(lambda q:(q.x-.002,q.y*s,q.z))(low(t,'rear',.775)) for t in L(.44,1,9)],.0045,'Black',n=4)
rod([low(.44,'rear',v)-Vector((.002,0,0)) for v in L(-.775,.775,17)],.0045,'Black',n=4)
def tl(k,h,o=.009): # k: 0 at the inner edge, .5 at the corner, 1 on the side; h: 0 at the foot, 1 at the roof
    g=.30;hb=min(1,h/g);hc=max(0,(h-g)/(1-g));sm=lambda a,b,x:a+(b-a)*(3*x*x-2*x*x*x)
    vi=sm(.775,.865,min(1,h/.45));vi=sm(vi,.89,hc);xo=sm(.215,.085,min(1,h/.42));xo=sm(xo,.05,hc)
    if h<=g:P=lambda k:low(.715+.27*hb,'rear',vi+(1-vi)*min(1,k*2)) if k<=.5 else (lambda q,t:Vector((q.x+xo*(k*2-1),side_y(q.x+xo*(k*2-1),q.z),q.z)))(low(.715+.27*hb,'rear',1),0)
    else:
        t=.0+.93*hc;P=lambda k:cab(t,'rear',vi+(1-vi)*min(1,k*2)) if k<=.5 else cab(t,'side',1-xo/3.1*(k*2-1))
    p=P(k);a=P(max(0,k-.06));b=P(min(1,k+.06));d=(b-a);n=Vector((d.y,-d.x,0)).normalized();n=n if n.x*-1+n.y>0 else -n;return p+n*o
for s in(1,-1):
    def sheet(k0,k1,h0,h1,mat,o,nk=10,nh=26):
        P=[[(lambda q:Vector((q.x,q.y*s,q.z)))(tl(k0+(k1-k0)*i/nk,h0+(h1-h0)*j/nh,o)) for i in range(nk+1)] for j in range(nh+1)];V=[q for row in P for q in row];F=[(j*(nk+1)+i,j*(nk+1)+i+1,(j+1)*(nk+1)+i+1,(j+1)*(nk+1)+i) for j in range(nh) for i in range(nk)];shell(V,F,mat,'body',50,ref=lambda c:Vector((-1.2,0,c.z)))
    sheet(0,1,0,1,'Tail',.009);sheet(.04,.96,.115,.175,'Rev',.013,10,2)
    for k in(.0,1.0):rod([(lambda q:(q.x,q.y*s,q.z))(tl(k,h,.009)) for h in L(0,1,24)],.0045,'Black',n=4)
    for k in(.20,.78):rod([(lambda q:(q.x,q.y*s,q.z))(tl(k,h,.013)) for h in L(.21,.94,20)],.0055,'Glow',n=5)
    for h in(.02,.095):rod([(lambda q:(q.x,q.y*s,q.z))(tl(k,h,.013)) for k in L(.05,.95,14)],.0055,'Glow',n=5)
# seats with ribs and piping, belts, grab handles, visors, vents, stalks, pedals, speakers
for y in(-.4,.4):
    for x,w in((-.06,.52),(-.98,.5)):
        for i in range(5):z=.86+i*.105;k=(z-1.05)*.2;box(x-.182-k*1.0,y,z,.02,w*.62,.075,'Seat',bevel=.009,rot=(0,-.2,0),seg=2)
        for i in range(4):box(x-.16+i*.115,y,.845,.09,w*.62,.02,'Seat',bevel=.009,seg=2)
        for e in(-1,1):rod([(x-.20,y+e*w*.46,.86),(x-.255,y+e*w*.46,1.10),(x-.305,y+e*w*.42,1.35)],.006,'Tan',n=5)
        box(x-.05,y+(w*.5+.035)*(1 if y>0 else -1)*-1,.80,.05,.03,.09,'Black',bevel=.008);rod([(x-.33,y+(w*.45)*(1 if y>0 else -1),1.38),(x-.34,y+(w*.62)*(1 if y>0 else -1),1.02),(x-.2,y+(w*.62)*(1 if y>0 else -1),.72)],.012,'Black',n=5,flat=.3)
for s in(1,-1):
    for x in(.05,-.92):rod([(x+.10,s*.655,1.72),(x+.08,s*.63,1.685),(x-.08,s*.63,1.685),(x-.10,s*.655,1.72)],.010,'Liner',n=6)
    box(.17,s*.36,1.745,.15,.42,.014,'Liner',bevel=.005,rot=(0,.05,0));ringx(0,0,0,0,0,'Black') if False else None
    for x in(.55,-.62):rod([(x+math.cos(a)*.075,s*.803,.66+math.sin(a)*.075) for a in L(0,math.tau,17)],.006,'Alloy',n=5);box(x-.16,s*.795,1.06,.12,.012,.026,'Chrome',bevel=.005)
for y in(-.70,.70,-.17,.17):
    box(.742,y,1.075 if abs(y)<.3 else 1.08,.014,.15,.06,'Black',bevel=.006)
    for i in range(3):box(.733,y,1.06+i*.017,.008,.135,.004,'Chrome',bevel=.001,seg=1)
for s in(1,-1):rod([(.56,-.4+s*.05,1.16),(.545,-.4+s*.19,1.175)],.008,'Black',n=6)
for y,w in((-.30,.05),(-.40,.075),(-.52,.075)):box(.86,y,.55,.02,w,.10,'Alloy',bevel=.006,rot=(0,-.5,0))
box(.30,0,.885,.30,.17,.014,'Black',bevel=.006);[ringx(0,0,0,.0,.0,'Black') if False else rod([(.22+math.cos(a)*.038,y+math.sin(a)*.038,.894) for a in L(0,math.tau,15)],.004,'Chrome',n=4) for y in(-.045,.045)];box(.0,0,.93,.34,.2,.07,'Tan',bevel=.025,seg=3)
# behind the spokes: a drilled brake disc and its caliper; six wheel nuts; ribs on the tyre wall
spin([(.075,.052),(.175,.052),(.175,.064),(.075,.064)],'Rail','wheel',32);box(.13,.062,.055,.075,.05,.13,'Black','wheel',.012,rot=(0,-.4,0))
for k in range(12):a=k/12*math.tau;box(math.sin(a)*.13,.0655,math.cos(a)*.13,.012,.004,.012,'Dark','wheel',.002,seg=1)
for k in range(6):a=(k+.5)/6*math.tau;ball(math.sin(a)*.074,.102,math.cos(a)*.074,.0095,'Chrome','wheel')
for q in(.285,.335):spin([(q-.004,.1245),(q,.1295),(q+.004,.1245)],'Tyre','wheel',44,angle=60)
write('game/scorpio.json')
