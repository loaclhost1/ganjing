# The everyday cars on the road: a hatchback, a sedan and a small SUV, each in a detailed and a light version, and one wheel each.
# Run from the project folder: blender -b --factory-startup -P tools/make_cars.py   -> game/cars.json
import sys,os;sys.path.insert(0,os.path.join(os.getcwd(),'tools'))
from carkit import *
bpy.ops.wm.read_factory_settings(use_empty=True)
# x forward, y left, z up. Half the car's outline is a rounded corner: n=2 is a circle, more is squarer
N=2.5
def corner(p):a=abs(p)*math.pi/2;return math.copysign(math.sin(a)**(2/N),p),1-max(0,math.cos(a))**(2/N)
CARS=dict(
 hatch=dict(X1=1.93,X0=-1.90,W=.868,Z0=.20,WR=.30,AX=1.14,RX=-1.31,nose=.46,tail=.34,tw=.17,
  TOP=[(1.95,.70),(1.7,.80),(1.3,.90),(1.0,.955),(.4,.965),(-.6,.985),(-1.3,1.02),(-1.9,1.04)],
  XF=[(0,-.12),(.1,-.03),(.25,0),(.45,0),(.62,-.02),(.8,-.07),(.92,-.13),(1,-.2)],XR=[(0,-.12),(.12,-.02),(.3,0),(.5,-.01),(.7,-.05),(1,-.10)],
  HW=[(0,.90),(.08,.955),(.25,.99),(.42,.975),(.58,.985),(.70,1.0),(.77,.992),(.88,.972),(.95,.955),(1,.925)],
  cowl=1.02,boot=None,f0=1.02,f1=.33,r0=-1.80,r1=-1.48,ZR=[(.4,1.475),(0,1.515),(-.5,1.525),(-1.1,1.505),(-1.7,1.45)],
  win=[(.05,.425,.05,.43),(.455,.735,.46,.74),(.775,.875,.77,.83)],doors=(.70,-.30,-1.02),lamp=(.50,1.34,.70,.92,.60,.93),grille=(.42,.70,.84),plate=(.33,.70),clad=False),
 sedan=dict(X1=2.16,X0=-2.16,W=.872,Z0=.20,WR=.31,AX=1.31,RX=-1.27,nose=.50,tail=.40,tw=.19,
  TOP=[(2.2,.68),(1.9,.78),(1.45,.87),(1.1,.92),(.4,.93),(-.6,.945),(-1.3,.975),(-1.75,.99),(-2.16,.975)],
  XF=[(0,-.12),(.1,-.03),(.25,0),(.45,0),(.62,-.025),(.8,-.08),(.92,-.15),(1,-.23)],XR=[(0,-.12),(.12,-.02),(.3,0),(.55,-.015),(.8,-.05),(.95,-.05),(1,-.09)],
  HW=[(0,.90),(.08,.955),(.25,.99),(.42,.972),(.58,.985),(.70,1.0),(.77,.99),(.88,.97),(.95,.95),(1,.915)],
  cowl=1.10,boot=-1.52,f0=1.10,f1=.26,r0=-1.66,r1=-.98,ZR=[(.4,1.40),(0,1.445),(-.4,1.455),(-.9,1.42),(-1.2,1.36)],
  win=[(.06,.44,.05,.45),(.47,.78,.485,.80),(.81,.90,.835,.87)],doors=(.76,-.26,-1.04),lamp=(.50,1.38,.70,.92,.60,.92),grille=(.46,.62,.86),plate=(.33,.62),clad=False),
 suv=dict(X1=2.15,X0=-2.14,W=.90,Z0=.25,WR=.345,AX=1.29,RX=-1.31,nose=.40,tail=.32,tw=.15,
  TOP=[(2.2,.86),(1.9,.96),(1.4,1.035),(1.05,1.06),(.4,1.065),(-.6,1.075),(-1.4,1.11),(-2.14,1.13)],
  XF=[(0,-.12),(.1,-.03),(.25,0),(.5,0),(.7,-.02),(.86,-.06),(.95,-.10),(1,-.15)],XR=[(0,-.12),(.12,-.02),(.3,0),(.5,-.01),(.7,-.05),(1,-.09)],
  HW=[(0,.92),(.08,.965),(.25,.99),(.42,.972),(.58,.985),(.70,1.0),(.77,.992),(.88,.975),(.95,.96),(1,.93)],
  cowl=1.08,boot=None,f0=1.08,f1=.42,r0=-2.03,r1=-1.74,ZR=[(.5,1.60),(0,1.635),(-.6,1.645),(-1.3,1.625),(-1.95,1.57)],
  win=[(.045,.41,.05,.42),(.435,.70,.44,.71),(.735,.875,.735,.84)],doors=(.74,-.30,-1.08),lamp=(.60,1.30,.76,.93,.68,.95),grille=(.56,.56,.90),plate=(.40,.66),clad=True))
def build(name,S,hi):
    part=name if hi else name+'0';C=type('C',(),S);X1,X0,W,Z0,WR,AX,RX=C.X1,C.X0,C.W,C.Z0,C.WR,C.AX,C.RX;Ra=WR*1.17
    top=lambda x:lerp(C.TOP,x)
    def side(x,t):
        y=W*lerp(C.HW,t)*(1-.02*max(0,(x-.9)/(X1-.9))**2-.03*max(0,(-x-.9)/(-X0-.9))**2)
        for a in(AX,RX):y+=.012*math.exp(-((x-a)/.42)**2)*max(0,1-abs(t-.45)/.5)      # fuller over the wheels
        return y-.012*math.exp(-((t-.5)/.09)**2)*max(0,1-abs(x+.1)/1.15)                 # a hollow along the doors
    def low(t,edge,p):
        if edge=='side':
            a=X1+lerp(C.XF,t)-C.nose;b=X0-lerp(C.XR,t)+C.tail;x=a+(b-a)*p;return Vector((x,side(x,t),Z0+t*(top(x)-Z0)))
        q,d=corner(p)
        if edge=='front':xc=X1+lerp(C.XF,t)-C.nose;x=X1+lerp(C.XF,t)-C.nose*d
        else:xc=X0-lerp(C.XR,t)+C.tail;x=X0-lerp(C.XR,t)+C.tail*d
        return Vector((x,side(xc,t)*q,Z0+t*(top(x)-Z0)))
    # round the front (or back) and on along the side: |s| up to 1 is the end, then metres along the side
    def per(end,s,t):
        if abs(s)<=1:return low(t,end,s)
        L=lerp(C.XF,t)+X1-C.nose-(X0-lerp(C.XR,t)+C.tail);p=(abs(s)-1)/L;v=low(t,'side',p if end=='front' else 1-p);v.y*=math.copysign(1,s);return v
    a1=X1+lerp(C.XF,1)-C.nose;b1=X0-lerp(C.XR,1)+C.tail;pc=(a1-C.cowl)/(a1-b1);nx=34 if hi else 18
    XB=sorted({0,1,pc,*np.linspace(0,pc,8 if hi else 4),*np.linspace(pc,1,nx)});TB=[0,.05,.1,.17,.25,.33,.42,.5,.58,.64,.70,.735,.77,.82,.88,.92,.95,.98,1] if hi else [0,.1,.25,.42,.58,.70,.77,.88,.95,1]
    if C.boot:pb=(a1-C.boot)/(a1-b1);XB=sorted({*XB,pb})
    YB=[v for v in np.linspace(1,-1,21 if hi else 11)]
    V=[];F=[];M=[]
    def grid(rows,mat=lambda c,i:'paint',skip=None,snap=None):
        o=len(V);m=len(rows[0]);keepf=[]
        for i in range(len(rows)-1):
            for j in range(m-1):
                c=(rows[i][j]+rows[i][j+1]+rows[i+1][j]+rows[i+1][j+1])/4
                if skip and skip(c):continue
                keepf.append((i,j,mat(c,i)))
        if snap:
            for i,j,_ in keepf:
                for u,v in((i,j),(i,j+1),(i+1,j),(i+1,j+1)):rows[u][v]=snap(rows[u][v])
        for r in rows:V.extend(r)
        for i,j,k in keepf:F.append((o+i*m+j,o+i*m+j+1,o+(i+1)*m+j+1,o+(i+1)*m+j));M.append(k)
    foot=lambda c,i:'black' if TB[i]<(.24 if C.clad else .09) else 'paint'
    grid([[low(t,'front',p) for p in YB] for t in TB],foot);grid([[low(t,'rear',p) for p in YB] for t in TB],lambda c,i:'black' if TB[i]<.24 else 'paint')
    inside=lambda c:any(math.hypot(c.x-a,c.z-WR)<Ra for a in(AX,RX))
    def snap(v):
        for a in(AX,RX):
            dx,dz=v.x-a,v.z-WR
            if math.hypot(dx,dz)<Ra-1e-6:
                if dz<=.02:x=a+math.copysign(math.sqrt(max(0,Ra*Ra-dz*dz)),dx);z=v.z
                else:k=Ra/max(1e-6,math.hypot(dx,dz));x=a+dx*k;z=WR+dz*k
                t=max(0,min(1,(z-Z0)/(top(x)-Z0)));return Vector((x,math.copysign(side(x,t),v.y),z))
        return v
    for s in(1,-1):grid([[Vector((q.x,q.y*s,q.z)) for q in(low(t,'side',p) for p in XB)] for t in TB],foot,inside,snap)
    # bonnet, and the boot of the sedan: from the glass to the rounded end
    def deck(xs,end,cx,bow):
        n=len(xs);rows=[]
        for i,x in enumerate(xs):
            k=i/(n-1);row=[]
            for v in YB:
                q,_=corner(v);e=low(1,end,v);e1=low(1,end,1);xx=x+(e.x-e1.x)*k**2+bow*(1-abs(q)**2.2)*(1-k);y=side(x,1)*q
                z=top(xx)+(.045 if end=='front' else .025)*(1-abs(q)**2.4)*min(1,(1-k)*5+.0)
                if end=='front':z+=(.012*math.exp(-((abs(q)-.62)/.09)**2)-.004*math.exp(-((abs(q)-.4)/.12)**2))*min(1,(1-k)*3)
                row.append(Vector((xx,y,z)))
            rows.append(row)
        grid(rows);return rows
    side_x=[a1+(b1-a1)*p for p in XB]
    bon=deck([x for x in side_x[::-1] if x>=C.cowl-1e-6],'front',C.cowl,.10)
    if C.boot:deck([x for x in side_x if x<=C.boot+1e-6],'rear',C.boot,0)
    shell(V,F,M,part)
    # the cabin
    UB=sorted({0,.02,.05,.95,.98,1,*np.linspace(0,1,14 if hi else 9)});GT=[0,.04,.12,.25,.4,.55,.7,.82,.89,.94,.975,1] if hi else [0,.12,.4,.7,.89,1];zr=lambda x:lerp(C.ZR,x)
    def cab(t,edge,p):
        q,dd=corner(p) if edge!='side' else (0,0);bow=(.10 if C.boot else C.tail*.8)*(1-.45*t);f=lambda x,y:Vector((x,y,(top(x)-.015)*(1-t)+zr(x)*t));tum=C.tw*t**1.25+.045*max(0,(t-.86)/.14)**2
        xf=C.f0+(C.f1-C.f0)*t+.05*math.sin(t*math.pi);xr=C.r0+(C.r1-C.r0)*t**(1.0 if C.boot else 1.35)
        hw=lambda x:side(x,1)-.004-tum
        if edge=='front':return f(xf+.10*(1-t*.5)*(1-abs(q)**2.4),hw(xf)*q)
        if edge=='rear':return f(xr+bow*dd,hw(xr+bow)*q)
        x=xf+(xr+bow-xf)*p;return f(x,hw(x))
    V=[];F=[];M=[];deckm=lambda c,i:'paint'
    grid([[cab(t,'front',p) for p in YB] for t in GT]);grid([[cab(t,'rear',p) for p in YB] for t in GT])
    for s in(1,-1):grid([[Vector((q.x,q.y*s,q.z)) for q in(cab(t,'side',p) for p in UB)] for t in GT])
    rows=[]
    for p in UB:
        a=cab(1,'side',p);row=[]
        for v in YB:
            q=corner(v)[0];e=(cab(1,'front',v).x-cab(1,'front',1).x)*(1-p)**5+(cab(1,'rear',v).x-cab(1,'rear',1).x)*p**5;x=a.x+e;row.append(Vector((x,a.y*q,zr(x)+.03*(1-abs(q)**2.4)*min(1,.0+1))))
        rows.append(row)
    grid(rows);shell(V,F,M,part)
    # a piece laid on the skin: fn(s,t) with its lower and upper edge, lifted off by a few millimetres
    def patch(fn,s0,s1,lo,up,mat,off=.004,nu=10,nv=3,both=False,down=.006):
        nu=nu if hi else max(2,nu//3);nv=nv if hi else max(1,nv//2);lo=lo if callable(lo) else(lambda k,v=lo:v);up=up if callable(up) else(lambda k,v=up:v)
        for sg in((1,-1) if both else(1,)):
            P=[];Q=[]
            for j in range(nv+1):
                for i in range(nu+1):
                    k=i/nu;s=(s0(j/nv) if callable(s0) else s0)*(1-k)+(s1(j/nv) if callable(s1) else s1)*k;t=lo(k)+(up(k)-lo(k))*j/nv;c=fn(s,t);u=fn(s+.004,t)-fn(s-.004,t);w=fn(s,min(1,t+.01))-fn(s,t-.01);n=u.cross(w).normalized();n=n if n.dot(c-Vector((c.x*.8,0,.7)))>0 else -n
                    a=c+n*off;b=c-n*down;P.append(Vector((a.x,a.y*sg,a.z)));Q.append(Vector((b.x,b.y*sg,b.z)))
            R=[*range(nu+1)]+[(j+1)*(nu+1)-1 for j in range(1,nv+1)]+[nv*(nu+1)+i for i in range(nu-1,-1,-1)]+[j*(nu+1) for j in range(nv-1,0,-1)];m=len(P);V=P+[Q[i] for i in R];F=[(j*(nu+1)+i,j*(nu+1)+i+1,(j+1)*(nu+1)+i+1,(j+1)*(nu+1)+i) for j in range(nv) for i in range(nu)]
            mid=sum(P,Vector((0,0,0)))/m;keepn=len(F);r=len(R)
            shell(V,F,mat,part)
            if hi:F=[(R[i],R[(i+1)%r],m+(i+1)%r,m+i) for i in range(r)];shell(V,F,mat,part,ref=lambda c:mid)
    Fr=lambda s,t:per('front',s,t);Re=lambda s,t:per('rear',s,t);Cs=lambda u,t:cab(t,'side',u);Cf=lambda v,t:cab(t,'front',v);Cr=lambda v,t:cab(t,'rear',v)
    line=lambda fn,pts,r,mat='black',both=True,n=5,flat=1,off=0,out=0:rod([tuple(fn(a,b)+Vector((0,off,0))) for a,b in pts],r if hi else r*1.2,mat,part,n=n if hi else 3,both=both,flat=flat)
    L=np.linspace
    # glass, with a black edge all round it
    patch(Cf,.95,-.95,.03,.955,'black',.002,16,6);patch(Cf,.88,-.88,.075,.905,'glass',.005,16,6)
    top_r=.80 if not C.boot else .93;patch(Cr,.93,-.93,.06,top_r+.05,'black',.007,16,5);patch(Cr,.85,-.85,.12,top_r,'glass',.011,16,5)
    u0,u1=C.win[0][0]-.018,C.win[-1][1]+.02;patch(Cs,lambda k:u0,lambda k:u1-(.045 if not C.boot else .035)*k,.035,.895,'black',.002,18,5,True)
    for a,b,c,d in C.win:
        last=(a,b,c,d)==C.win[-1];patch(Cs,lambda k,a=a,c=c:a+(c-a)*k,lambda k,b=b,d=d:b+(d-b)*k,(lambda k:.09+.12*k*k) if last else .09,(lambda k:.84-.10*k*k) if last else .84,'glass',.005,8,4,True)
    if hi:line(Cs,[(u,.028) for u in L(u0+.01,u1,16)],.008,'chrome',flat=.6,off=.004)
    # lamps in front: a dark housing that runs round the corner, two bright eyes and a line of light
    s0,s1,t0,t1,t2,t3=C.lamp;lo=lambda k:t0+(t2+.12-t0)*k*.6;up=lambda k:t1+(t3-t1)*k-.05*k**3
    patch(Fr,s0,s1,lo,up,'black',.004,14,4,True)
    if hi:
        for k in(.22,.46):
            s=s0+(s1-s0)*k;q=Fr(s,(lo(k)+up(k))/2);n=Vector((1,.9*max(0,s-.55),.12)).normalized()
            for sg in(1,-1):
                c=(q.x+n.x*.004,(q.y+n.y*.004)*sg,q.z);ball(c[0]-.018,c[1]-sg*.004,c[2],.036,'head',part,(.8,1,1));rod([(c[0]+.012,c[1]+math.cos(a)*.041,c[2]+math.sin(a)*.041) for a in L(0,math.tau,15)],.0055,'chrome',part,n=4)
        patch(Fr,s0+.02,s1-.06,lambda k:lo(k)+.012,lambda k:lo(k)+.034,'head',.009,12,1,True);line(Fr,[(s0+(s1-s0)*k,up(k)) for k in L(.0,.97,12)],.006,'chrome')
    else:patch(Fr,s0+.04,s1-.18,lambda k:lo(k)+.03,lambda k:up(k)-.03,'head',.008,6,1,True)
    # grille, lower mouth, fog lamps, number plate
    g,ga,gb=C.grille
    patch(Fr,g,-g,ga,lambda k:gb-.10*abs(2*k-1)**3,'black',.003,18,4)
    if hi:
        nb=3 if name!='suv' else 5
        for i in range(nb):t=ga+.03+(gb-ga-.07)*i/(nb-1);w=g*(.95-.10*((t-ga)/(gb-ga))**3);line(Fr,[(v,t) for v in L(w,-w,17)],.0075,'steel' if name!='suv' else 'chrome',False,flat=.7,off=0)
        for v in L(-g*.85,g*.85,15):line(Fr,[(v,ga+.03),(v,gb-.06)],.0035,'steel',False,4)
        line(Fr,[(v,gb+.004-.10*abs(v/g)**3) for v in L(g,-g,19)],.010,'chrome',False,flat=.7);q=Fr(0,(ga+gb)/2+.02);spin([(0,.012),(.048,.010),(.056,.002),(.056,-.01)],'chrome',part,22,c=(0,0,0)) if False else ball(q.x+.004,0,q.z,.052,'chrome',part,(.22,1,.78));ball(q.x+.011,0,q.z,.036,'black',part,(.16,1,.72))
    patch(Fr,.62,-.62,.17,lambda k:.40-.05*abs(2*k-1)**3,'black',.003,14,3)
    if hi:
        for t in(.21,.26,.31,.36):line(Fr,[(v,t) for v in L(.58,-.58,13)],.005,'steel',False,4)
        patch(Fr,.72,1.03,.24,lambda k:.44-.08*k,'black',.004,6,3,True)
        for sg in(1,-1):q=Fr(.86,.33);ball(q.x-.012,q.y*sg,q.z,.032,'head',part,(.7,1,1));rod([(q.x+.012,q.y*sg+math.cos(a)*.038,q.z+math.sin(a)*.038) for a in L(0,math.tau,13)],.006,'chrome',part,n=4)
        line(Fr,[(.70,.24),(.70,.43)],.007,'chrome')
    if C.clad:line(Fr,[(v,.10) for v in L(.62,-.62,11)],.028,'steel',False,8,.5);line(Re,[(v,.10) for v in L(.62,-.62,11)],.028,'steel',False,8,.5)
    def plate(end,t,d):
        q=(Fr if d>0 else Re)(0,t);box(q.x+d*.008,0,q.z,.014,.54,.145,'black',part,.004,seg=1);x=q.x+d*.017;V=[(x,-.25,q.z-.055),(x,.25,q.z-.055),(x,.25,q.z+.055),(x,-.25,q.z+.055)];shell(V,[(0,1,2,3)],'plate',part,ref=lambda c:Vector((0,0,c.z)))
    pf,pr=C.plate;plate('front',pf,1);plate('rear',pr,-1)
    # lamps behind, wrapped round the corner
    a0,a1_,l0,l1,h0,h1=dict(hatch=(.58,1.27,.72,.86,.955,.93),sedan=(.42,1.36,.765,.80,.915,.90),suv=(.56,1.30,.755,.83,.93,.90))[name]
    rl=lambda k:l0+(l1-l0)*k**2.2;ru=lambda k:h0+(h1-h0)*k**2
    patch(Re,a0,a1_,rl,ru,'tail',.006,14,3,True)
    if hi:
        line(Re,[(a0+(a1_-a0)*k,rl(k)-.002) for k in L(0,1,10)],.006,'chrome');w=a1_-a0
        for k0,e0 in((.0,.030),(.0,.062)):line(Re,[(a0+.03+e0-.03+(w-.12-e0)*k,ru(k)-e0) for k in L(1,0,9)]+[(a0+e0,rl(0)+e0)]+[(a0+e0+(w*.55-e0)*k,rl(k*.55)+e0) for k in L(.1,1,5)],.0065 if e0<.05 else .0045,'glow',flat=.7,off=0)
        patch(Re,a0+w*.42,a0+w*.60,lambda k:rl(.5)+.055,lambda k:rl(.5)+.088,'white',.009,3,1,True);patch(Re,.62,.90,.30,.335,'tail',.006,4,1,True)
        line(Re,[(v,.80) for v in L(.56,-.56,11)],.012 if name!='suv' else .016,'chrome' if name!='suv' else 'tail',False,flat=.6)
        # tailgate or boot line, handle, exhaust, wiper, badge
        for pts in([(.58,t) for t in L(.46,1,8)],[(v,.46) for v in L(.58,-.58,9)]):line(Re,pts,.0045,both=len(pts)==8)
        q=Re(0,.06);rod([(q.x+.18,.52,Z0+.02),(q.x-.03,.52,Z0+.015)],.026,'chrome',part,n=10)
        if not C.boot:line(Cr,[(.06,.14),(-.5,.20)],.008,'black',False)
        word('LUCKNOW',.045,'chrome',Matrix.Translation((Re(.30,.88).x-.006,.36,Re(.30,.88).z))@BK,.002,part,1)
    # third lamp and spoiler, roof aerial, rails
    if not C.boot:
        e=cab(1,'rear',0);box(e.x+.0,0,e.z+.012,.24,.98 if name=='hatch' else 1.08,.035,'paint',part,.014,rot=(0,.10,0));box(e.x-.122,0,e.z-.004,.012,.34,.016,'tail',part,.003,seg=1)
    if hi:
        x=C.r1+.22;box(x,0,zr(x)+.058,.15,.026,.06,'black',part,.011,rot=(0,.28,0))
        for y in(-.30,.18):line(Cf,[(y+.0,.075),(y+.33,.16)],.007,'black',False);line(Cf,[(y+.33,.16),(y-.12,.10)],.0055,'black',False)
        # doors: gaps, handles, a crease, side strip and mirrors
        d0,d1,d2=C.doors;ts=L(.13,.985,12);sx=lambda x,t:Vector((x,side(x,t)+.0005,Z0+t*(top(x)-Z0)))
        line(sx,[(d0-.06*(1-t)**2,t) for t in ts],.0045);line(sx,[(d1,t) for t in ts],.0045);line(sx,[(d2+.0+(.20 if t<.55 else .0)*0-.06*t,t) for t in L(.62,.985,8)],.0045);line(sx,[(x,.135) for x in L(d0-.05,RX+Ra+.03,10)],.0045)
        for x in(d1+.17,d2+.10):
            q=sx(x,.80);box(q.x,q.y+.012,q.z,.17,.018,.026,'chrome' if name!='hatch' else 'paint',part,.008,both=True);box(q.x,q.y-.001,q.z-.004,.12,.012,.045,'black',part,.005,both=True,seg=1)
        for i in range(2):line(lambda v,x:Vector((x,side(x,1)*v,top(x)+.045*(1-abs(v)**2.4)+.003)),[(.90,x) for x in L(C.cowl-.02,a1+.10,9)],.004) if i==0 else None
        q=sx(RX-.05,.86);rod([(q.x+math.cos(a)*.075,-(side(q.x+math.cos(a)*.075,.86+math.sin(a)*.085)+.0005),q.z+math.sin(a)*.065) for a in L(0,math.tau,17)],.0035,'black',part,n=4)
    m=C.f0-.17;y=side(m,1);z=top(m)+.07
    for s in(1,-1):
        box(m,s*(y+.105),z+.03,.10,.185,.125,'paint',part,.036 if hi else .02,seg=3 if hi else 1)
        if hi:box(m,s*(y+.10),z-.025,.09,.16,.03,'black',part,.01);box(m,s*(y+.02),z-.02,.06,.09,.028,'black',part,.009);box(m-.049,s*(y+.105),z+.032,.008,.155,.10,'chrome',part,.003);box(m+.045,s*(y+.135),z+.035,.012,.10,.014,'orange',part,.003)
    # wheel arches and the dark space behind them
    st=math.asin(max(-1,(Z0+(0 if C.clad else .075)-WR)/Ra));n=22 if hi else 9
    for s in(1,-1):
        for ax in(AX,RX):
            R=[(Ra+.085,-.002),(Ra+.07,.012),(Ra+.004,.014),(Ra-.006,.004),(Ra-.006,-.06)] if C.clad else [(Ra+.03,-.001),(Ra+.014,.007),(Ra-.002,.006),(Ra-.006,-.004),(Ra-.006,-.05)]
            V=[];F=[];m=len(R)
            for i in range(n+1):
                a=st+(math.pi-2*st)*i/n
                for r,o in R:x=ax+math.cos(a)*r;z=max(Z0,WR+math.sin(a)*r);t=min(1,(z-Z0)/(top(x)-Z0));V.append((x,s*(side(x,t)+o),z))
            for i in range(n):
                for j in range(m-1):F.append((i*m+j,i*m+j+1,(i+1)*m+j+1,(i+1)*m+j))
            shell(V,F,'black' if C.clad else 'paint',part,40,ref=lambda c,ax=ax,s=s:Vector((ax+(c.x-ax)*1.0,0,c.z)) if abs(c.y)>side(ax,.4)-.03 else Vector((c.x+(c.x-ax),c.y,c.z+(c.z-WR))))
            V=[];F=[];k=12 if hi else 7
            for i in range(k+1):
                a=st-.2+(math.pi-2*st+.4)*i/k
                for yy in(W-.34,W-.04):V.append((ax+math.cos(a)*Ra,s*yy,WR+math.sin(a)*Ra))
            for i in range(k):F.append((i*2,i*2+1,i*2+3,i*2+2))
            shell(V,F,'black',part,60,ref=lambda c,ax=ax:Vector((2*c.x-ax,c.y,2*c.z-WR)));shell(V,[tuple(range(0,2*k+2,2))],'black',part,60,ref=lambda c:Vector((c.x,0,c.z)))
    box((AX+RX)/2,0,Z0+.03,AX-RX+.35,W*1.25,.10,'black',part,.02,seg=1)
    if C.clad:
        line(lambda x,t:Vector((x,side(x,t)+.004,Z0+t*(top(x)-Z0))),[(x,.27) for x in L(AX-Ra-.09,RX+Ra+.09,10)],.012,'steel',flat=.6)
        zz=lambda x:zr(x)+.052;xs=L(C.f1-.10,C.r1+.05,9);yy=side(0,1)-C.tw-.045-.03
        rod([(xs[0]+.09,yy,zr(xs[0])+.0)]+[(x,yy,zz(x)) for x in xs]+[(xs[-1]-.10,yy,zr(xs[-1]))],.016,'chrome',part,n=8 if hi else 4,both=True)
    if not hi:
        for ax in(AX,RX):
            for s in(1,-1):
                y0=W-.19;spin([(WR*.62,s*.19),(WR*.95,s*.185),(WR,s*.15),(WR,s*.0),(WR*.7,s*0)],'rubber',part,14,c=(ax,s*(y0-.02),WR),angle=50);spin([(0,s*.165),(WR*.2,s*.18),(WR*.64,s*.16)],'steel',part,14,c=(ax,s*(y0-.02),WR),angle=20)
# one wheel each: the outside faces +y
def wheel(name,R,style):
    p=name+'_w';w=.095;r=R*.66;S=lambda P,m,n=36,a=35:spin(P,m,p,n,angle=a)
    S([(r,-w),(r*1.12,-w-.008),(R*.93,-w+.002),(R-.004,-w+.022),(R,-w+.045),(R,w-.045),(R-.004,w-.022),(R*.93,w-.002),(r*1.12,w+.008),(r,w)],'rubber');S([(r*1.22,w+.0062),(r*1.25,w+.0095),(r*1.28,w+.0055)],'rubber',36,60)
    S([(r*1.02,w-.002),(r*1.03,w+.006),(r*.965,w+.004),(r*.93,w-.02),(r*.91,-w)],'steel');S([(0,.0),(r*.92,.0)],'black',24);S([(r*.24,.015),(r*.66,.015),(r*.66,.022),(r*.24,.022)],'steel',24);box(r*.5,.02,r*.12,.075,.04,.13,'black',p,.01,seg=1)
    def spoke(a,wd,mat,y=.0,z0=.10,z1=.96,th=.022):
        M=Matrix.Rotation(a,4,'Y')
        V=[M@Vector((x*wd*(1 if z<.5 else e),yy,z*r)) for z,yy,e in((z0,w-.022+y,1),(.55,w-.012+y,.8),(z1,w-.006+y,1.05)) for x,yy in((-1,yy),(1,yy),(1,yy-th),(-1,yy-th))];F=[(i*4+j,i*4+(j+1)%4,(i+1)*4+(j+1)%4,(i+1)*4+j) for i in range(2) for j in range(4)]+[(0,1,2,3),(8,9,10,11)];chunk(V,F,mat,p,30)
    if style==0:
        for k in range(10):spoke(k/10*math.tau,.012+.004*(k%2),'chrome')
    elif style==1:
        for k in range(5):
            for d in(-.15,.15):spoke(k/5*math.tau+d,.013,'chrome')
            spoke(k/5*math.tau,.02,'black',-.012)
    else:
        for k in range(5):spoke(k/5*math.tau,.036,'chrome');spoke(k/5*math.tau,.014,'black',.004,.35,.93);spoke((k+.5)/5*math.tau,.012,'black',-.01)
    S([(0,w-.002),(.022,w-.003),(.036,w-.012),(.04,w-.05)],'chrome',18);S([(0,w),(.018,w-.001)],'black',14)
    for k in range(5):a=(k+.5)/5*math.tau;ball(math.sin(a)*.058,w-.02,math.cos(a)*.058,.008,'steel',p)
for i,(k,S) in enumerate(CARS.items()):build(k,S,True);build(k,S,False);wheel(k,S['WR'],i)
by={}
for (p,k),L in B.items():by[p]=by.get(p,0)+sum(len(a) for a,_ in L)//3
print(by);T={}
for (p,k),L in B.items():
    if p=='hatch':T[k]=sum(len(a) for a,_ in L)//3
print(T)
# the number plate picture: across the plate and up it (the point arrives as the game has it: x across, y up, z forward)
mid={}
def uv(x,y,z):q=min(PL,key=lambda c:abs(c[0]-z)*2+abs(c[1]-y));return(.5+x/.5*(1 if z>0 else -1),.5+(y-q[1])/.11)
PL=[]
for (p,k),L in B.items():
    if k=='plate':
        A=np.concatenate([a for a,_ in L]).reshape(-1,3,3)
        for i in range(0,len(A),2):c=(A[i].min(0)+A[i:i+2].reshape(-1,3).max(0))/2;PL.append((float(c[0]),float(A[i:i+2].reshape(-1,3)[:,2].mean())))
PL=[(x,round((lambda s:s)(z),4)) for x,z in PL]
write('game/cars.json',{'plate':uv})
