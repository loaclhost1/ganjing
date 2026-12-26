# The game's own background music, made from scratch: no samples, no recordings, tunes written for this game.
# One tune: python make_music.py sham out.wav      Some, or all of them, as small mp3 files in game/music: python make_music.py
import numpy as np, sys, os, subprocess, wave
from scipy.signal import butter,sosfilt,fftconvolve
SR=44100;rng=np.random.default_rng(11);HERE=os.path.dirname(os.path.abspath(__file__));GAME=os.path.join(HERE,'..','game','music');NAMES=['sham','baarish','thand','raat','chalo','kafila','mandir','yaadein']
DO=[a for a in sys.argv[1:] if a in NAMES] if len(sys.argv)<3 or not sys.argv[-1].endswith('.wav') else None
if DO is not None: # every tune (or the ones named) in its own process, side by side, then made small and equally loud
    NAMES=DO or NAMES;W=os.path.join(HERE,'_music');os.makedirs(W,exist_ok=True);os.makedirs(GAME,exist_ok=True)
    P=[subprocess.Popen([sys.executable,os.path.abspath(__file__),n,os.path.join(W,n+'.wav')]) for n in NAMES];assert all(p.wait()==0 for p in P)
    P=[subprocess.Popen(['ffmpeg','-v','error','-y','-i',os.path.join(W,n+'.wav'),'-af','loudnorm=I=-17:TP=-1.5:LRA=9','-ar','44100','-c:a','libmp3lame','-b:a','96k','-map_metadata','-1',os.path.join(GAME,n+'.mp3')]) for n in NAMES];assert all(p.wait()==0 for p in P);sys.exit()
NAME,OUT=sys.argv[1],sys.argv[2];BPM,BARS={'sham':(84,32),'thand':(112,40),'baarish':(104,36),'chalo':(118,40),'raat':(92,32),'kafila':(100,32),'mandir':(72,24),'yaadein':(88,34)}[NAME];BT=60/BPM;BAR=4*BT;TOTAL=BARS*BAR+1.2
N=int((TOTAL+4)*SR);L=np.zeros(N);R=np.zeros(N);wetL=np.zeros(N);wetR=np.zeros(N)
def add(x,t,g=1,pan=0,wet=.0):
    i=int(t*SR)
    if i>=N or i<0:return
    x=x[:N-i]*g;a=np.cos((pan+1)*np.pi/4);b=np.sin((pan+1)*np.pi/4)
    L[i:i+len(x)]+=x*a;R[i:i+len(x)]+=x*b
    if wet:wetL[i:i+len(x)]+=x*a*wet;wetR[i:i+len(x)]+=x*b*wet
T=lambda d:np.arange(int(d*SR))/SR
def filt(x,lo=None,hi=None,o=2):
    if lo:x=sosfilt(butter(o,lo,'highpass',fs=SR,output='sos'),x)
    if hi:x=sosfilt(butter(o,hi,'lowpass',fs=SR,output='sos'),x)
    return x
F=lambda n:440*2**((n-69)/12)
def kick():
    t=T(.42);f=46+120*np.exp(-t*34);return np.tanh(np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*8.5)*1.8)+filt(rng.normal(size=len(t)),2500)*np.exp(-t*260)*.18
def dha(): # low dhol stroke with the little bend at the end
    t=T(.36);f=88+26*np.exp(-t*20)+20*np.minimum(1,t*5);return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*9)+filt(rng.normal(size=len(t)),500,2600)*np.exp(-t*70)*.35
def tak(f=420): # sharp stick stroke
    t=T(.13);return (np.sin(2*np.pi*f*t)+.6*np.sin(2*np.pi*f*1.59*t)+.35*np.sin(2*np.pi*f*2.3*t))*np.exp(-t*44)*.6+filt(rng.normal(size=len(t)),1800,7500)*np.exp(-t*85)*.7
def clap():
    t=T(.26);e=sum(np.where(t>=d,np.exp(-(t-d)*(90 if d<.02 else 20)),0) for d in(0,.011,.022));return filt(rng.normal(size=len(t)),900,6500)*e*.5
def shaker(d=.06):
    t=T(d);return filt(rng.normal(size=len(t)),6500)*np.exp(-t*60)*np.minimum(1,t*600)
def ghungroo(): # ankle bells
    t=T(.35);return sum(np.sin(2*np.pi*f*t+p)*np.exp(-t*d) for f,p,d in((5210,0,16),(6890,1,20),(7930,2,24),(9350,.5,30)))*.25*np.minimum(1,t*900)
def pluck(n,d=1.1,br=.5,jaw=.35): # a string: filtered noise going round in a loop, with a sitar-like buzz
    f=F(n);p=SR/f;k=int(round(p-.5));x=filt(rng.uniform(-1,1,k),None,3000+5000*br,1);m=int(d*SR);y=np.zeros(m+k+2);y[:k]=x-x.mean();dec=.5*(.9965 if n<62 else .994)
    for i in range(k+1,m,k):
        j=min(k,m-i);seg=y[i-k-1:i-k+j];y[i:i+j]+=dec*(seg[:-1]+seg[1:]) if j>0 else 0
    y=np.interp(np.arange(m)*(k+.5)/p,np.arange(len(y)),y);t=np.arange(m)/SR;b=np.tanh(y*(5+9*np.exp(-t*5)));b=filt(b,1400,6500);return (y+jaw*b*.5)*np.minimum(1,(m/SR-t)*18)
def lead(n,d,vib=5.4,slide=None): # shehnai-like reed
    t=T(d+.09);f=F(n)*(1+.0065*np.sin(2*np.pi*vib*t)*np.clip((t-.12)*5,0,1))
    if slide is not None:f=f*2**((slide-n)/12*np.exp(-t*26))
    ph=2*np.pi*np.cumsum(f)/SR;x=sum(np.sin(ph*k)*a for k,a in((1,.55),(2,.8),(3,.95),(4,.55),(5,.42),(6,.2),(7,.14),(9,.06)));e=np.minimum(1,t*38)*np.clip((d+.09-t)*14,0,1);return filt(np.tanh(x*.6)*e,300,6200)*.55
def bass(n,d):
    t=T(d);f=F(n);x=np.tanh(1.7*(np.sin(2*np.pi*f*t)+.4*np.sin(4*np.pi*f*t)+.13*np.sin(6*np.pi*f*t)));return x*np.minimum(1,t*200)*np.clip((d-t)*30,0,1)*(.55+.45*np.exp(-t*5))
def pad(ns,d):
    t=T(d);x=0
    for n in ns:
        for c in(-.06,.07):
            f=F(n+c);x=x+sum(np.sin(2*np.pi*f*k*t+k*c*30)/k**1.35 for k in range(1,8))
    return filt(x,160,2600)*np.minimum(1,t*2.2)*np.clip((d-t)*2.5,0,1)/len(ns)*.4
def boom():
    t=T(1.6);f=34+70*np.exp(-t*9);return np.tanh(np.sin(2*np.pi*np.cumsum(f)/SR)*2)*np.exp(-t*2.6)+filt(rng.normal(size=len(t)),None,900)*np.exp(-t*9)*.5
def bell(f=1180): # temple bell
    t=T(3);return sum(np.sin(2*np.pi*f*r*t)*a*np.exp(-t*d) for r,a,d in((.5,.5,1.1),(1,1,1.5),(1.19,.5,2),(1.51,.4,2.6),(2.01,.5,3),(2.74,.25,5),(3.76,.12,8)))*.3
# --- more instruments
def flute(n,d,slide=None,air=.05): # bansuri: nearly pure tone, a slide into the note, breath
    t=T(d+.12);f=F(n)*(1+.007*np.sin(2*np.pi*5.1*t)*np.clip((t-.28)*3,0,1))
    if slide is not None:f=f*2**((slide-n)/12*np.exp(-t*20))
    ph=2*np.pi*np.cumsum(f)/SR;e=np.minimum(1,t*16)*np.clip((d+.12-t)*9,0,1);x=np.sin(ph)+.34*np.sin(2*ph)+.12*np.sin(3*ph)+.04*np.sin(4*ph);b=filt(rng.normal(size=len(t)),F(n)*.9,min(F(n)*3.2,15000))
    return (x*(1+.05*np.sin(2*np.pi*5.1*t))+b*(air+.22*np.exp(-t*24)))*e*.42
def strings(ns,d,bright=2600,att=3.2):
    t=T(d+.35);x=np.zeros(len(t))
    for n in ns:
        for c,p in((-.09,0),(.08,1.7),(.01,3.1)):
            f=F(n+c)*(1+.0022*np.sin(2*np.pi*5.3*t+p));ph=2*np.pi*np.cumsum(f)/SR+p;x+=sum(np.sin(ph*k)/k for k in range(1,9))
    return filt(x,170,bright)*np.minimum(1,t*att)*np.clip((d+.35-t)*3,0,1)/len(ns)*.24
def santoor(n,d=1.6): # struck strings, two a hair apart
    t=T(d);f=F(n);return sum(a*(np.sin(2*np.pi*f*k*t)+np.sin(2*np.pi*f*k*1.0035*t+.6))*np.exp(-t*(2.6+1.5*k)) for k,a in((1,.6),(2,.42),(3,.2),(4.02,.13),(5.05,.07)))*np.minimum(1,t*900)*.34+0
def mando(n,d): # quick tremolo on a plucked string
    o=np.zeros(int((d+.4)*SR));k=0
    while k*.083<d:
        p=pluck(n,.34,.55,.12);i=int(k*.083*SR);p=p[:len(o)-i];o[i:i+len(p)]+=p*(.62+.38*(k%2==0));k+=1
    return o*.5
def keys(ns,d): # soft electric piano
    t=T(d);x=0
    for n in ns:
        f=F(n);x=x+np.sin(2*np.pi*f*t+1.5*np.exp(-t*4)*np.sin(2*np.pi*f*t))*np.exp(-t*1.1)+.16*np.sin(2*np.pi*f*7*t)*np.exp(-t*11)
    return x*np.minimum(1,t*300)*np.clip((d-t)*8,0,1)/len(ns)*(1+.12*np.sin(2*np.pi*4.6*t))*.6
def chime(n,d=1.5):
    t=T(d);f=F(n);return (np.sin(2*np.pi*f*t)*np.exp(-t*3.2)+.38*np.sin(2*np.pi*f*2.76*t)*np.exp(-t*6)+.2*np.sin(2*np.pi*f*5.4*t)*np.exp(-t*11))*np.minimum(1,t*900)*.4
def soft(n,d,slide=None): # round singing synth
    t=T(d+.1);f=F(n)*(1+.004*np.sin(2*np.pi*5.5*t)*np.clip((t-.2)*4,0,1))
    if slide is not None:f=f*2**((slide-n)/12*np.exp(-t*40))
    x=0
    for c in(-.05,.05):
        ph=2*np.pi*np.cumsum(f*2**(c/12))/SR;x=x+sum(np.sin(ph*k)*a for k,a in((1,1),(2,.32),(3,.3),(4,.1),(5,.11),(7,.05)))
    return x*np.minimum(1,t*45)*np.clip((d+.1-t)*12,0,1)*.24
def reed(ns,d): # harmonium
    t=T(d+.12);x=0
    for n in ns:
        for c,g in((0,1),(.045,.7),(12.02,.35)):
            ph=2*np.pi*F(n+c)*t;x=x+g*sum(np.sin(ph*k+k)*a for k,a in((1,.7),(2,.6),(3,.5),(4,.3),(5,.26),(6,.13),(8,.07)))
    return filt(x,140,3800)*np.minimum(1,t*14)*np.clip((d+.12-t)*9,0,1)*(1+.05*np.sin(2*np.pi*3.3*t))/len(ns)*.2
def tanpura(n,d=4.2): # drone string whose overtones bloom slowly
    t=T(d);f=F(n);return sum(np.sin(2*np.pi*f*k*t+k*k*.7)*np.exp(-t*(.55+.035*k))*np.minimum(1,t*(26/(1+k*.55)))/k**.72 for k in range(1,19))*np.clip((d-t)*3,0,1)*.11
def manjira():
    t=T(.8);return sum(np.sin(2*np.pi*f*t+p)*np.exp(-t*d) for f,p,d in((3150,0,6),(3187,1,7),(5120,2,9),(7480,.4,14)))*.2*np.minimum(1,t*1200)
def sleigh():
    t=T(.16);return filt(rng.normal(size=len(t)),5200,11500)*np.exp(-t*30)*(.6+.4*np.sin(2*np.pi*33*t))*np.minimum(1,t*400)*.7
def snare():
    t=T(.3);return np.sin(2*np.pi*(180+60*np.exp(-t*40))*t)*np.exp(-t*24)*.6+filt(rng.normal(size=len(t)),900,9000)*np.exp(-t*15)*.55
def snap():
    t=T(.14);return filt(rng.normal(size=len(t)),1500,5200)*(np.exp(-t*70)+.6*np.exp(-np.abs(t-.014)*300))*.8
def na(f=390): # high ringing side of the dholak
    t=T(.22);return (np.sin(2*np.pi*f*t)+.5*np.sin(2*np.pi*f*2.01*t)+.3*np.sin(2*np.pi*f*3.02*t))*np.exp(-t*20)*.55+filt(rng.normal(size=len(t)),1500,6500)*np.exp(-t*110)*.45
KICK,DHA,CLAP,GH,SH,SL,SN,SNAP,MJ=kick(),dha(),clap(),ghungroo(),shaker(),sleigh(),snare(),snap(),manjira();NAS=[na(f) for f in(370,392,440)];TAKS=[tak(f) for f in(400,450,520)]
def scale(root,steps):
    m=len(steps);return lambda d:root+12*((d-1)//m)+steps[(d-1)%m]
MAJ=[0,2,4,5,7,9,11];MIN=[0,2,3,5,7,8,10]
def tune(line,b0,play,g,pan=0,wet=.4,up=0): # line: bars of "degree:beats", r = rest
    prev=None
    for b,bar in enumerate(line.split('|')):
        q=0
        for w in bar.split():
            d,n=w.split(':');n=float(n)
            if d!='r':m=K(int(d))+up;play(m,n*BT*.96,prev,(b0+b)*BAR+q*BT,g,pan,wet);prev=m
            else:prev=None
            q+=n
        assert abs(q-4)<1e-6,(NAME,b,bar,q)
FL=lambda m,d,p,t,g,pan,w:add(flute(m,d,p),t,g,pan,w)
ST=lambda m,d,p,t,g,pan,w:add(strings([m,m-12],d,3400,9),t,g,pan,w)
SO=lambda m,d,p,t,g,pan,w:add(soft(m,d,p),t,g,pan,w)
MA=lambda m,d,p,t,g,pan,w:add(mando(m,d),t,g,pan,w)
CHI=lambda m,d,p,t,g,pan,w:add(chime(m,1.6),t,g,pan,w)
PL=lambda m,d,p,t,g,pan,w:add(pluck(m,min(1.4,d+.5),.8,.18),t,g,pan,w)
RE=lambda m,d,p,t,g,pan,w:add(reed([m,m-12],d),t,g,pan,w)
LE=lambda m,d,p,t,g,pan,w:add(lead(m,d,slide=p),t,g,pan,w)
tri=lambda d,s=(0,2,4):[K(d+i) for i in s]
if NAME=='sham': # an evening love song in the mood of the nineties
    K=scale(62,MAJ)
    A='3:1.5 4:.5 5:2|6:1 5:.5 4:.5 3:2|4:1.5 3:.5 2:.5 1:.5 -1:1|2:3 r:1|3:1.5 4:.5 5:1 8:1|7:1.5 6:.5 5:2|6:1 5:.5 4:.5 2:1 4:1|3:.5 2:.5 0:1 2:2'
    B='4:1 6:1 8:1.5 7:.5|7:1 5:1 2:2|3:1 5:1 7:1.5 6:.5|6:3 r:1|2:1 4:1 6:1.5 5:.5|5:1 7:1 9:2|8:1.5 7:.5 5:1 3:1|2:1 3:1 1:2'
    PA=[1,6,4,5,1,3,4,5];PB=[4,5,3,6,2,5,1,1];FORM=[PA[4:],PA,PB,PA,PB[4:]];CH=[c for p in FORM for c in p]
    tune(A,4,FL,.3,-.1,.55,12);tune(B,12,ST,.44,.1,.5,12);tune(B,12,CHI,.1,.4,.5,24);tune(A,20,MA,.62,.25,.35,12);tune(A,20,FL,.13,-.2,.6,12);tune('4:1 6:1 8:1.5 7:.5|7:1 5:1 2:2|3:1.5 4:.5 5:1 3:1|1:4',28,FL,.3,-.1,.6,12)
    for b,c in enumerate(CH):
        t=b*BAR;ch=tri(c);low=ch[0]-24 if ch[0]>66 else ch[0]-12;add(strings(ch,BAR,1700,1.6),t,.42,0,.5)
        for i,j in enumerate((0,1,2,1,3,2,1,2)):add(pluck((ch+[ch[0]+12])[j],1.1,.35,.05),t+i*BT/2,.3 if i%4==0 else .22,-.4 if i%2 else .35,.3)
        if b in(3,11,19,27):
            for i,d in enumerate((5,6,7,8,9,10,11,12)):add(santoor(K(d)+12,1.2),t+2*BT+i*BT/4,.2,-.5+i/8,.5)
        if 4<=b<30:
            add(bass(low,BT*1.4),t,.42);add(bass(low,BT*.45),t+1.5*BT,.3);add(bass(low+7,BT*1.3),t+2*BT,.36);add(bass(low,BT*.45),t+3.5*BT,.28)
            for o,g in((0,1),(1.5,.7),(2.5,.85),(3,.5)):add(DHA,t+o*BT,.5*g,-.1,.08)
            for o,k,g in((.5,0,.5),(1,1,1),(1.75,0,.4),(2,1,.55),(3,1,1),(3.5,0,.6),(3.75,2,.45)):add(NAS[k],t+o*BT,.4*g,.2,.15)
            for i in range(8):add(SH,t+i*BT/2,.2 if i%2 else .11,.4 if i%2 else -.4)
            add(GH,t+2*BT,.05,.4,.4)
elif NAME=='thand': # a cold night, warm lights
    K=scale(63,MAJ)
    A='r:.5 6:.5 8:.5 6:.5 5:1 4:1|5:1.5 4:.5 2:2|r:.5 3:.5 5:.5 7:.5 5:1 3:1|3:1 1:.5 2:.5 3:2|r:.5 6:.5 8:.5 9:.5 10:1 8:1|9:1.5 7:.5 5:2|8:1 5:.5 3:.5 5:2|r:4'
    B='8:1 8:.5 9:.5 10:1 8:1|9:1 7:.5 5:.5 7:2|10:1 10:.5 9:.5 7:1 5:1|8:3 r:1|6:1 8:.5 9:.5 10:1 12:1|11:1 9:.5 7:.5 9:2|10:.5 9:.5 8:1 5:1 8:1|8:3 r:1'
    CH=[4,5,3,6,4,5,1,1]*5
    tune(A,4,SO,.36,0,.4);tune(B,12,SO,.38,0,.4);tune(B,12,CHI,.15,.3,.5,12);tune(A,20,FL,.27,-.1,.5,12);tune(B,28,SO,.38,0,.4);tune(B,28,CHI,.17,.3,.5,12)
    for b,c in enumerate(CH):
        t=b*BAR;ch=tri(c);low=ch[0]-24 if ch[0]>68 else ch[0]-12;low-=0 if low<56 else 12;full=4<=b<36;add(pad(ch,BAR+.1),t,.62 if full else .75,0,.5)
        for i,j in enumerate((0,2,1,2,3,2,1,2)):add(chime((ch+[ch[0]+12])[j]+12,1.1),t+i*BT/2,.17 if full else .24,-.5 if i%2 else .5,.5)
        for i in range(8):add(SL,t+i*BT/2,.3 if i%4==2 else .14,.3 if i%2 else -.3,.1)
        if full:
            for i in range(8):add(bass(low+(12 if i%2 else 0),BT*.42),t+i*BT/2,.32)
            for o in(0,2,2.5) if b%2 else (0,2):add(KICK,t+o*BT,.5)
            for o in(1,3):add(SN,t+o*BT,.3,0,.35)
        if b in(11,27):
            for i in range(4):add(SN,t+(3+i/4)*BT,.12+.05*i,0,.25)
    add(bell(622),0,.3,0,.6)
elif NAME=='baarish': # first rain: a quick dholak, mandolin and a whole row of violins
    K=scale(67,MAJ)
    A='5:.5 3:.5 5:1 6:.5 5:.5 3:1|1:.5 3:.5 6:1.5 5:.5 3:1|4:.5 2:.5 4:1 6:.5 4:.5 2:1|5:1 4:.5 2:.5 2:1 r:1|5:.5 3:.5 5:1 8:.5 7:.5 5:1|6:1.5 5:.5 3:1 1:1|4:.5 6:.5 8:1 6:.5 4:.5 1:1|5:.5 4:.5 2:1 2:2'
    B='8:2 6:1 4:1|7:2 5:1 2:1|7:1.5 5:.5 3:2|6:2 8:1 6:1|6:1 8:1 10:1.5 8:.5|9:1.5 7:.5 5:1 7:1|8:3 5:1|8:2 r:2'
    PA=[1,6,2,5,1,6,4,5];PB=[4,5,3,6,4,5,1,1];CH=PA[4:]+PA+PB+PA+PB
    tune(A,4,MA,.6,.2,.3);tune(B,12,FL,.27,-.1,.55);tune(B,12,ST,.26,.1,.5);tune(A,20,MA,.56,.2,.3);tune(A,20,CHI,.12,-.4,.5,12);tune(B,28,ST,.42,0,.5);tune(B,28,FL,.16,-.2,.6,12)
    for b,c in enumerate(CH):
        t=b*BAR;ch=tri(c);ch=[n-12 if ch[0]>71 else n for n in ch];low=ch[0]-24;low+=12 if low<38 else 0;add(strings([n-12 for n in ch],BAR,1900,2.2),t,.36,0,.5)
        for i,j in enumerate((0,1,2,1,3,2,1,2)):add(pluck((ch+[ch[0]+12])[j]-12,.8,.45,.05),t+i*BT/2,.28 if i%2==0 else .2,-.4 if i%2 else .35,.25)
        if b in(3,11,19,27):
            for i in range(8):add(strings([K(5+i)],BT*.22,4200,60),t+(2+i/4)*BT,.4,-.3+i/14,.4)
        if b>=4:
            for o,d in((0,.8),(1,.45),(1.5,.45),(2,.8),(3,.45),(3.5,.45)):add(bass(low+(7 if o in(2,3) else 0),BT*d),t+o*BT,.36)
            for o,g in((0,1),(1.5,.8),(2,.6),(2.75,.7),(3.5,.6)):add(DHA,t+o*BT,.5*g,-.12,.08)
            for o,k,g in((.5,0,.6),(.75,2,.4),(1,1,1),(1.75,0,.5),(2.5,0,.6),(3,1,1),(3.25,2,.45),(3.75,2,.5)):add(NAS[k],t+o*BT,.42*g,.2,.12)
            for i in range(16):add(SH,t+i*BT/4,(.2 if i%4==2 else .08),.4 if i%2 else -.4)
            for o in(1,3):add(CLAP,t+o*BT,.2,0,.25)
            add(GH,t+BT,.08,.4,.4);add(GH,t+3*BT,.08,.4,.4)
        elif b>=2:
            for i in range(8):add(NAS[i%2],t+i*BT/2,.2+.03*i,.2,.2)
elif NAME=='chalo': # bright dance pop, windows down
    K=scale(60,MAJ)
    A='3:.5 3:.5 5:.5 6:1 5:.5 3:1|4:.5 4:.5 6:.5 8:1 6:.5 4:1|5:.5 5:.5 3:.5 5:1 3:.5 1:1|2:1.5 5:1.5 r:1|3:.5 3:.5 5:.5 6:1 8:.5 10:1|8:1 6:.5 4:1.5 r:1|5:.5 8:.5 7:.5 5:1 3:.5 5:1|7:1 5:.5 2:1.5 r:1'
    B='10:1 8:.5 10:1 8:.5 6:1|8:1 6:.5 8:1.5 r:1|8:1 5:.5 8:1 7:.5 5:1|9:1 7:.5 9:1.5 r:1|10:1 12:.5 10:1 8:.5 6:1|11:1 10:.5 8:1.5 6:1|8:1 10:.5 8:1 5:.5 3:1|5:2 7:1 5:1'
    CH=[6,4,1,5]*10
    tune(A,4,PL,.5,.1,.4,12);tune(B,12,SO,.36,0,.4,12);tune(B,12,PL,.2,.35,.4,12);tune(A,20,PL,.46,.1,.4,12);tune(A,20,SO,.17,-.25,.5,12);tune(B,28,SO,.38,0,.4,12);tune(B,28,CHI,.13,.35,.5,12)
    for b,c in enumerate(CH):
        t=b*BAR;ch=[n-(12 if c>4 else 0) for n in tri(c)];low=ch[0]-24;low+=12 if low<36 else 0;full=4<=b<36 and b not in(18,19);x=pad(ch,BAR+.05);u=T(len(x)/SR)[:len(x)];x=x[:len(u)]*(1 if not full else .25+.75*np.minimum(1,(u%BT)/BT*1.8));add(x,t,.6,0,.4)
        for i in range(4):add(keys(ch,BT*.45),t+(i+.5)*BT,.34,.2 if i%2 else -.2,.3)
        if full:
            for q in range(4):add(KICK,t+q*BT,.5);add(bass(low,BT*.4),t+(q+.5)*BT,.36);add(SH,t+(q+.5)*BT,.3,.3,.05)
            for o in(1,3):add(CLAP,t+o*BT,.36,0,.3)
            for i in range(16):add(SH,t+i*BT/4,.09,.35 if i%2 else -.35)
        elif b in(18,19):
            for i in range(8 if b==18 else 16):add(SN,t+i*4*BT/(8 if b==18 else 16),.06+.015*i,0,.25)
elif NAME=='raat': # late evening, city lights
    K=scale(65,MIN)
    A='5:.5 5:.5 6:.5 5:1 3:.5 1:1|4:1 2:.5 4:1.5 r:1|5:.5 5:.5 7:.5 5:1 4:.5 2:1|3:1.5 1:1.5 r:1|8:.5 8:.5 6:.5 8:1 5:.5 6:1|7:1 4:.5 2:1.5 r:1|5:.5 4:.5 2:.5 5:1 4:.5 2:1|1:3 r:1'
    B='r:1 8:1 10:1 8:1|9:1.5 7:.5 9:2|r:1 7:1 9:1 7:1|8:3 r:1|r:1 10:1 12:1 10:1|11:1.5 9:.5 7:2|9:1 7:1 5:1 7:1|8:4'
    CH=[6,7,5,1]*8
    tune(A,4,PL,.52,.1,.4,12);tune(B,12,SO,.5,0,.5);tune(A,20,PL,.5,.1,.4,12);tune(A,20,FL,.22,-.3,.6,12)
    for b,c in enumerate(CH):
        t=b*BAR;ch=[K(c+i)-(12 if c>4 else 0) for i in(0,2,4,6)];low=ch[0]-12;low-=12 if low>52 else 0;full=4<=b<28
        for o,d in((0,1.4),(1.5,1.2),(2.75,1.1)):add(keys(ch[1:]+[ch[0]+12],d*BT),t+o*BT,.42 if o==0 else .3,-.15,.35)
        x=pad(ch,BAR+.05);u=T(len(x)/SR)[:len(x)];x=x[:len(u)]*(1 if not full else .35+.65*np.minimum(1,((u%BT)/BT*1.7)));add(x,t,.6,0,.4)
        if full:
            for q in range(4):add(KICK,t+q*BT,.46)
            for o in(1,3):add(SNAP,t+o*BT,.42,.1,.3);add(CLAP,t+o*BT,.2,-.1,.3)
            for i in range(16):add(SH,t+i*BT/4,(.15 if i%4==2 else .055),.35 if i%2 else -.35)
            for o,d in((0,.7),(.75,.6),(1.5,.9),(2.75,.5),(3.25,.6)):add(bass(low,d*BT),t+o*BT,.24)
elif NAME=='kafila': # engines, dhol and dust
    K=scale(62,MIN)
    A='1:.5 1:.25 3:.25 4:.5 3:.5 1:.5 0:.5 1:1|1:.5 1:.25 3:.25 4:.5 5:.5 4:.5 3:.5 4:1|6:.5 6:.25 5:.25 4:.5 5:.5 3:1 r:1|2:.5 3:.5 2:.5 0:.5 1:2'
    B='5:1.5 6:.5 5:1 4:1|3:1.5 4:.5 5:2|6:1.5 5:.5 4:1 3:1|2:1 3:1 4:2|5:1.5 6:.5 8:1 7:1|8:1.5 7:.5 5:2|6:1 5:1 4:1 3:1|2:1 0:1 1:2'
    CH=[1,1,6,7]*8
    for b0 in(4,8,20,24):tune(A,b0,PL,.6,.15,.25,12)
    tune(B,12,LE,.34,0,.4,12);tune(B,12,ST,.3,-.2,.4,0);tune(A,28,PL,.6,.15,.25,12)
    for b,c in enumerate(CH):
        t=b*BAR;r=K(c)-(12 if c>4 else 0);low=r-24;ch=[r,r+7,r+12]
        for i in range(8):add(strings([r-12,r],BT*.3,1900,30),t+i*BT/2,.5 if i in(0,3,6) else .3,-.25,.2)
        if b<4:add(boom(),t,.5,0,.2) if b%2==0 else None
        if b>=2:
            for q in range(4):add(KICK,t+q*BT,.5)
        if b>=4:
            for o,g in((0,1),(.75,.7),(1.5,.85),(2,.9),(2.75,.7),(3.25,.75)):add(DHA,t+o*BT,.42*g,-.15,.08)
            for o,k,g in((.5,0,.7),(1,1,1),(1.25,2,.55),(1.75,0,.75),(2.5,0,.7),(3,1,1),(3.5,2,.7),(3.75,2,.6)):add(TAKS[k],t+o*BT,.34*g,.25,.12)
            for o in(1,3):add(CLAP,t+o*BT,.42,0,.2)
            for o,d in((0,.4),(.75,.3),(1.5,.45),(2.25,.25),(2.5,.4),(3.25,.6)):add(bass(low+12,d*BT),t+o*BT,.26)
            for o in(0,1.5,3):add(strings([n+12 for n in ch],BT*.35,4200,60),t+o*BT,.32 if b%4==3 or 12<=b<20 else .14,.2,.3)
        if b%8==0:add(boom(),t,.5,0,.3)
elif NAME=='mandir': # quiet temple music under the bells
    K=scale(62,[0,2,4,7,9])
    A='3:2 4:2|5:1 4:1 3:2|2:1 3:1 4:1 3:1|2:3 r:1|3:2 4:1 5:1|6:2 5:1 4:1|3:1 4:1 3:1 2:1|1:3 r:1'
    B='6:2 7:1 6:1|5:1 6:1 4:2|5:1 4:1 3:1 4:1|5:3 r:1|6:1 8:2 7:1|6:2 5:1 4:1|3:1 4:1 2:1 3:1|1:3 r:1'
    tune(A,0,RE,.5,-.1,.4);tune(B,8,FL,.3,.1,.6,0);tune(A,16,RE,.48,-.1,.4);tune(A,16,FL,.18,.15,.6,12)
    for b in range(24):
        t=b*BAR
        for q,n in enumerate((45,50,50,38)):add(tanpura(n),t+q*BT,.85,-.3+.2*q,.35)
        add(reed([50,57],BAR),t,.16,0,.3)
        for o in range(4):add(MJ,t+o*BT,.24 if o%2==0 else .14,.35,.4)
        if b>=4:
            for o,g in((0,1),(1.5,.55),(2.5,.7)):add(DHA,t+o*BT,.36*g,-.1,.15)
            for o,k,g in((1,1,.9),(2,0,.5),(3,1,.9),(3.5,0,.5)):add(NAS[k],t+o*BT,.17*g,.15,.25)
        if b%4==0:add(bell(588),t,.34,-.2,.8)
        if b%8==6:add(bell(784),t+2*BT,.16,.4,.8);add(bell(784),t+3*BT,.13,.4,.8)
elif NAME=='yaadein': # an old song on the radio: accordion, mandolin, a row of violins, tabla and double bass
    K=scale(62,MIN)
    A='5:1 4:.5 3:.5 2:1 3:1|1:3 r:1|3:1 4:.5 5:.5 6:1 5:1|4:3 r:1|5:1 6:.5 7:.5 8:1 7:1|6:1 5:.5 4:.5 5:2|4:1 3:.5 2:.5 4:1 2:1|1:3 r:1'
    B='8:1.5 9:.5 10:1 9:1|8:1 7:1 8:2|7:1.5 8:.5 9:1 7:1|5:3 r:1|6:1.5 7:.5 8:1 6:1|7:1 5:1 3:2|4:1 6:1 5:.5 4:.5 2:1|1:3 r:1'
    PA=[1,1,3,4,3,1,7,1];PB=[1,6,7,3,6,3,7,1];CH=PA[6:]+PA+PB+PA+PB
    AC=lambda m,d,p,t,g,pan,w:add(reed([m,m+.09],d*.97),t,g,pan,w)
    tune(A,2,AC,.62,-.1,.35,12);tune(A,2,MA,.3,.35,.3,12);tune(B,10,ST,.44,.1,.5,12);tune(A,18,MA,.62,.2,.35,12);tune(A,18,FL,.17,-.25,.55,12);tune(B,26,AC,.5,-.1,.4,12);tune(B,26,ST,.3,.15,.5,12)
    for b,c in enumerate(CH):
        t=b*BAR;ch=[n-(12 if c>4 else 0) for n in tri(c)];low=ch[0]-12;low-=12 if low>50 else 0;add(strings(ch,BAR,1500,1.8),t,.3,0,.45)
        for o in(.5,1.5,2.5,3.5):add(mando(ch[1],.12)[:int(.3*SR)]+mando(ch[2],.12)[:int(.3*SR)],t+o*BT,.2,.4,.25)
        if b in(9,17,25): # the violins answer between two verses
            for i,d in enumerate((8,9,10,9,8,7,6,5)):add(strings([K(d)+12],BT*.24,3800,60),t+(2+i/4)*BT,.3,-.3+i/14,.45)
        if 2<=b<33:
            for o,n,d in((0,low,.9),(1,low+7,.7),(2,low,.9),(3,low+7,.7)):add(bass(n,BT*d),t+o*BT,.32)
            for o,g in((0,1),(1.5,.5),(2.5,.8)):add(DHA,t+o*BT,.4*g,-.1,.1)
            for o,k,g in((.5,0,.55),(1,1,1),(2,2,.5),(3,1,1),(3.5,0,.6),(3.75,2,.35)):add(NAS[k],t+o*BT,.28*g,.15,.18)
    L[:]=filt(L,90,5200,1);R[:]=filt(R,90,5200,1)
# room, tone, level
ir_t=T(2.1);ir=lambda s:filt(np.random.default_rng(s).normal(size=len(ir_t))*np.exp(-ir_t*3),250,6000);wL=fftconvolve(wetL,ir(1))[:N]*.04;wR=fftconvolve(wetR,ir(2))[:N]*.04
X=np.stack([filt(x,32) for x in(L+wL,R+wR)]);X/=np.percentile(np.abs(X),99.7);X=np.tanh(X*.9);t=np.arange(N)/SR;X*=np.clip((TOTAL+1.5-t)/2.6,0,1)*np.minimum(1,t*40);X=X[:,:int((TOTAL+1.5)*SR)];X*=.89/np.abs(X).max()
w=wave.open(OUT,'wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((X.T*32767).astype('<i2').tobytes());w.close();print(NAME,round(X.shape[1]/SR,1),'s rms',round(float(np.sqrt((X**2).mean())),3))
