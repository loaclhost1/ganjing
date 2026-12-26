# The launch tune, made from scratch (no samples): 120 beats a minute, one bar = 2 s, so every cut of the video falls on a bar.
import numpy as np, sys
from scipy.signal import butter,sosfilt,fftconvolve
SR=48000;rng=np.random.default_rng(7);BEAT=.5
TOTAL=float(sys.argv[1]) if len(sys.argv)>1 else 91
N=int((TOTAL+1.5)*SR);L=np.zeros(N);R=np.zeros(N);wetL=np.zeros(N);wetR=np.zeros(N)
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
def whoosh(d=.7):
    t=T(d);x=rng.normal(size=len(t));o=np.zeros(len(t));B=12;h=len(t)//B
    for i in range(B):
        c=500*2**(i/B*4.2);o[i*h:(i+1)*h]=filt(x[max(0,i*h-900):(i+1)*h],c*.6,min(c*1.7,20000))[-h:] if i else filt(x[:h],c*.6,c*1.7)
    return o*(t/d)**2.2*.9
def boom():
    t=T(1.6);f=34+70*np.exp(-t*9);return np.tanh(np.sin(2*np.pi*np.cumsum(f)/SR)*2)*np.exp(-t*2.6)+filt(rng.normal(size=len(t)),None,900)*np.exp(-t*9)*.5
def bell(f=1180): # temple bell
    t=T(3);return sum(np.sin(2*np.pi*f*r*t)*a*np.exp(-t*d) for r,a,d in((.5,.5,1.1),(1,1,1.5),(1.19,.5,2),(1.51,.4,2.6),(2.01,.5,3),(2.74,.25,5),(3.76,.12,8)))*.3
KICK,DHA,CLAP,GH=kick(),dha(),clap(),ghungroo();TAKS=[tak(f) for f in(400,450,520)];SH=shaker()
# key of D, notes D E F# G A B C# with a flat seventh passing by; chords change every bar
CH=[(38,[62,66,69]),(35,[62,66,71]),(43,[62,67,71]),(45,[61,64,69])]
HOOK=[[(0,74,.5),(.5,76,.25),(.75,78,.75),(1.5,76,.25),(1.75,74,.25)],[(0,71,.5),(.5,74,.25),(.75,73,.5),(1.25,71,.25),(1.5,69,.5)],[(0,71,.5),(.5,74,.25),(.75,79,.75),(1.5,78,.25),(1.75,76,.25)],[(0,76,.75),(.75,73,.25),(1,69,.5),(1.5,73,.25),(1.75,76,.25)]]
ARP=[0,2,1,2,0,2,1,2]
BARS=int(TOTAL//2)+1;END=TOTAL-5 # the last five seconds are the closing card
def level(b):
    t=b*2
    if t<8:return 1      # the drone over Hazratganj
    if t<16:return 2     # chai and the mandir
    if t<24:return 3     # the stalls
    if t<36:return 2     # the editor: lighter, so that the pictures can be read
    if t<60:return 4     # the kafila, driving, the whole city
    if t<70:return 3
    if t<74:return 2     # walking up to Hanuman Setu
    if t<86:return 0     # the wish: only the bells and one long chord
    return 5
for b in range(BARS):
    t=b*2;lv=level(b);root,ch=CH[b%4]
    if t>=TOTAL-.5:break
    if lv==0:
        add(pad([50,57,62],2.3),t,.34,0,.6);continue
    add(pad(ch,2.15),t,.5 if lv<3 else .34,0,.5)
    for i in range(8):
        if lv in(1,2) or i%2==0 or lv==4:
            n=ch[ARP[i]%3]+(12 if i in(3,7) else 0);add(pluck(n,.9,.6),t+i*.25,(.42 if lv<3 else .32),-.45 if i%2 else .45,.35)
    if lv in(3,4):
        for q in range(4):add(KICK,t+q*BEAT,.5)
        for o,g in((0,1),(.375,.7),(.75,.85),(1.0,.9),(1.375,.7),(1.625,.75)):add(DHA,t+o,.34*g,-.15,.08)
        for o,k,g in((.25,0,.7),(.5,1,1),(.625,2,.55),(.875,0,.75),(1.25,0,.7),(1.5,1,1),(1.75,2,.7),(1.875,2,.6)):add(TAKS[k],t+o,.42*g,.25,.12)
        for o in(.5,1.5):add(CLAP,t+o,.5,0,.2)
        for i in range(16):add(SH,t+i*.125,(.16 if i%4==2 else .08),.35 if i%2 else -.35)
        for o,d in((0,.2),(.375,.15),(.75,.22),(1.125,.12),(1.25,.2),(1.625,.3)):add(bass(root,d),t+o,.22)
        for o in(.5,1.5):add(GH,t+o,.10,.5,.3)
    elif lv==2:
        add(KICK,t,.4);add(KICK,t+1,.34)
        for o,g in((0,1),(.75,.7),(1.375,.6)):add(DHA,t+o,.3*g,-.15,.1)
        for o,k,g in((.5,1,.8),(.875,2,.45),(1.5,1,.8),(1.75,0,.5)):add(TAKS[k],t+o,.32*g,.25,.15)
        for i in range(8):add(SH,t+i*.25,.07,.3 if i%2 else -.3)
        add(bass(root,.9),t,.2);add(bass(root,.5),t+1.25,.17)
    if (lv in(3,4) and (b%8>=4 or lv==4)) or lv==5:
        prev=None
        for o,n,d in HOOK[b%4]:
            if t+o<TOTAL-3.2 or lv!=5:add(lead(n,d*.92,slide=prev),t+o,.27 if lv!=5 else .2,.08,.4)
            prev=n
        if lv==4:
            for o,n,d in HOOK[b%4]:add(pluck(n-12,d+.4,.8),t+o,.3,-.3,.3)
# marks: titles, places, things that happen in the picture
for t in(0,):add(bell(588),t+.02,.55,0,.6)
for t in(16,36,60):add(boom(),t,.42,0,.2);add(whoosh(.8),t-.8,.5,0,.2)
for t in(8,12,20,24,32,40,42,46,50,52,54,56,58,64,68,70):add(whoosh(.4),t-.4,.26,.2 if t%4 else -.2,.1)
add(bell(784),12.05,.4,.2,.5);add(bell(588),70.05,.34,-.2,.5)
# ten seconds of temple bells, all at once, while the wish is made
W0=74;add(boom(),W0,.3,0,.3);BIG,MID=bell(392),bell(588);HB=bell(1760)[:int(.8*SR)]*np.exp(-T(.8)*5)
for i in range(9):add(BIG,W0+i*1.2,1.0,-.15,.5)
for i in range(12):add(MID,W0+.5+i*.8,.6,.3,.4)
for i in range(52):add(HB,W0+.12+i*.19,.26+.12*rng.random(),-.4 if i%2 else -.25,.25)
for i,n in enumerate((62,66,69,74,78)):add(pluck(n,3,.6),W0+10.05+i*.09,.36,(i-2)/4,.6)
E0=TOTAL-5;add(whoosh(1.1),E0-1.1,.55);add(boom(),E0,.75,0,.3);add(bell(588),E0+.02,.6,0,.7)
for i,n in enumerate((50,57,62,66,69,74)):add(pluck(n,3.6,.7),E0+3.0+i*.045,.42,(i-2.5)/4,.5)
add(boom(),E0+3.0,.5,0,.3);add(DHA,E0+3.0,.5)
# clicks in the stall scenes, in time with the pointer
def click():
    t=T(.05);return (np.sin(2*np.pi*1900*t)+.5*np.sin(2*np.pi*3100*t))*np.exp(-t*160)*.5
CK=click()
for t in(24.15,25.3,26.35,27.2,27.6,28.15,28.8,29.2,29.75,30.35,31.6,32.45,34.2):add(CK,t,.34,.4)
for i,n in enumerate((81,86,90)):add(pluck(n,.8,.9,.1),34.28+i*.07,.4,.4,.5)
# room, glue, loudness
ir_t=T(1.7);ir=lambda s:filt(np.random.default_rng(s).normal(size=len(ir_t))*np.exp(-ir_t*3.6),250,6500);wL=fftconvolve(wetL,ir(1))[:N]*.045;wR=fftconvolve(wetR,ir(2))[:N]*.045
X=np.stack([L+wL,R+wR]);X=np.stack([filt(x,28) for x in X]);X/=np.percentile(np.abs(X),99.7);X=np.tanh(X*.95)
t=np.arange(N)/SR;X*=np.clip((TOTAL-t)/1.2,0,1)*np.minimum(1,t*60);X=X[:,:int(TOTAL*SR)];X*=.89/np.abs(X).max()
import wave
w=wave.open(sys.argv[2] if len(sys.argv)>2 else 'D:/Lucknow 3D/video/_work/music.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((X.T*32767).astype('<i2').tobytes());w.close()
print('ok',X.shape[1]/SR,'s rms',round(float(np.sqrt((X**2).mean())),3))
