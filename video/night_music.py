# The tune of the night video. The instruments come from music.py; the arrangement is new: 120 beats a minute, one bar = 2 s, D minor.
# python video/night_music.py   -> video/_work/night.wav
import sys,wave
TOTAL=72;sys.argv=['music',str(TOTAL)]
src=open('video/music.py',encoding='utf8').read();exec(compile(src[:src.index('# key of D')],'music.py','exec'));TOTAL=int(TOTAL)
# Dm, Bb, F, C: warm and a little wistful, for the lights
CH=[(38,[62,65,69]),(34,[62,65,70]),(41,[60,65,69]),(36,[60,64,67])]
HOOK=[[(0,74,.5),(.5,77,.25),(.75,81,.75),(1.5,79,.25),(1.75,77,.25)],[(0,77,.5),(.5,74,.25),(.75,77,.5),(1.25,76,.25),(1.5,74,.5)],[(0,72,.5),(.5,77,.25),(.75,81,.75),(1.5,82,.25),(1.75,81,.25)],[(0,79,.75),(.75,76,.25),(1,72,.5),(1.5,74,.25),(1.75,76,.25)]]
ARP=[0,2,1,2,0,2,1,2]
def level(t):
    if t<6:return 1       # the title card, then day, sunset and night, one second apart
    if t<12:return 3      # the beat runs
    if t<22:return 2      # chai, mandir, stalls
    if t<32:return 2.5    # the editor and the shopkeeper
    if t<48:return 4      # the Wrangler and the kafila
    if t<58:return 4.5    # the monuments
    if t<62:return 3      # people
    if t<66:return 0      # the wish: bells only
    return 5
for b in range(TOTAL//2):
    t=b*2;lv=level(t);root,ch=CH[b%4]
    if t>=TOTAL-2:break
    if lv==0:add(pad([50,57,62],2.3),t,.36,0,.6);continue
    add(pad(ch,2.15),t,.5 if lv<3 else .36,0,.5)
    for i in range(8):
        if lv in(1,2,2.5) or i%2==0 or lv>=4:
            n=ch[ARP[i]%3]+(12 if i in(3,7) else 0);add(pluck(n,.9,.6),t+i*.25,(.42 if lv<3 else .3),-.45 if i%2 else .45,.35)
    if lv in(3,4,4.5):
        for q in range(4):add(KICK,t+q*BEAT,.52)
        for o,g in((0,1),(.375,.7),(.75,.85),(1.0,.9),(1.375,.7),(1.625,.75)):add(DHA,t+o,.34*g,-.15,.08)
        for o,k,g in((.25,0,.7),(.5,1,1),(.625,2,.55),(.875,0,.75),(1.25,0,.7),(1.5,1,1),(1.75,2,.7),(1.875,2,.6)):add(TAKS[k],t+o,.4*g,.25,.12)
        for o in(.5,1.5):add(CLAP,t+o,.5,0,.2);add(GH,t+o,.10,.5,.3)
        for i in range(16):add(SH,t+i*.125,(.16 if i%4==2 else .08),.35 if i%2 else -.35)
        for o,d in((0,.2),(.375,.15),(.75,.22),(1.125,.12),(1.25,.2),(1.625,.3)):add(bass(root,d),t+o,.23)
    elif lv in(2,2.5):
        add(KICK,t,.4);add(KICK,t+1,.34)
        for o,g in((0,1),(.75,.7),(1.375,.6)):add(DHA,t+o,.3*g,-.15,.1)
        for o,k,g in((.5,1,.8),(.875,2,.45),(1.5,1,.8),(1.75,0,.5)):add(TAKS[k],t+o,.32*g,.25,.15)
        for i in range(8):add(SH,t+i*.25,.07,.3 if i%2 else -.3)
        add(bass(root,.9),t,.2);add(bass(root,.5),t+1.25,.17)
        if lv==2.5:
            for o in(.5,1.5):add(CLAP,t+o,.3,0,.2)
    if lv in(3,4,4.5,5) and t>=8 or t==6:
        prev=None
        for o,n,d in HOOK[b%4]:
            if lv!=5 or t+o<TOTAL-3.5:add(lead(n,d*.92,slide=prev),t+o,.27 if lv!=5 else .2,.08,.4)
            prev=n
        if lv>=4 and lv<5:
            for o,n,d in HOOK[b%4]:add(pluck(n-12,d+.4,.8),t+o,.3,-.3,.3)
    if lv==4.5: # small lights: a high, quick run
        for i in range(8):add(pluck(ch[i%3]+24,.5,.9,.1),t+i*.25+.125,.12,-.5+i/7,.5)
# the title card opens with a hit; the skies change on 4 s and 5 s, and the lights come on with the drums
add(bell(588),.02,.5,0,.6)
add(boom(),0,.55,0,.3)
for t,g in((3,.3),(4,.4),(5,.7)):add(whoosh(.6),t-.6,.5*g/.42*.6,0,.2);add(boom(),t,g*.75,0,.25)
for o,g in((0,1),(.5,.8),(.75,.8)):add(KICK,5+o,.52*g);add(DHA,5+o,.3*g,-.15,.1)
for i,o in enumerate((.25,.5,.625,.75,.875)):add(TAKS[i%3],5+o,.2+.06*i,.25,.15)
for i,n in enumerate((62,65,69,74,77,81,86)):add(pluck(n,2.4,.8,.15),5+i*.055,.32,(i-3)/4,.6)
for t in(32,42):add(boom(),t,.45,0,.2);add(whoosh(.8),t-.8,.5,0,.2)
for t in(8,12,14,16,20,22,28,36,38,46,48,50,52,54,56,58):add(whoosh(.4),t-.4,.24,.2 if t%4 else -.2,.1)
add(bell(784),14.05,.36,.2,.5);add(bell(588),56.05,.34,-.2,.5)
# four seconds of temple bells
W0=62;add(boom(),W0,.3,0,.3);BIG,MID=bell(392),bell(588);HB=bell(1760)[:int(.8*SR)]*np.exp(-T(.8)*5)
for i in range(3):add(BIG,W0+i*1.2,1.0,-.15,.5)
for i in range(4):add(MID,W0+.5+i*.8,.6,.3,.4)
for i in range(18):add(HB,W0+.12+i*.19,.26+.12*rng.random(),-.4 if i%2 else -.25,.25)
E0=66;add(whoosh(1.1),E0-1.1,.5);add(boom(),E0,.75,0,.3);add(bell(588),E0+.02,.6,0,.7)
for i,n in enumerate((50,57,62,65,69,74)):add(pluck(n,3.4,.7),E0+4+i*.045,.42,(i-2.5)/4,.5)
add(boom(),E0+4,.5,0,.3);add(DHA,E0+4,.5)
# clicks in the editor (its eight seconds are shown in six) and by the shopkeeper
def click():
    t=T(.05);return (np.sin(2*np.pi*1900*t)+.5*np.sin(2*np.pi*3100*t))*np.exp(-t*160)*.5
CK=click()
for t in(.15,1.3,2.35,3.2,3.6,4.15,4.8,5.2,5.75,6.35,7.6):add(CK,22+t*.75,.34,.4)
for t in(.45,2.2):add(CK,28+t,.34,.4)
for i,n in enumerate((81,86,89)):add(pluck(n,.8,.9,.1),30.28+i*.07,.4,.4,.5)
# room, glue, loudness
ir_t=T(1.7);ir=lambda s:filt(np.random.default_rng(s).normal(size=len(ir_t))*np.exp(-ir_t*3.6),250,6500);wL=fftconvolve(wetL,ir(1))[:N]*.045;wR=fftconvolve(wetR,ir(2))[:N]*.045
X=np.stack([L+wL,R+wR]);X=np.stack([filt(x,28) for x in X]);X/=np.percentile(np.abs(X),99.7);X=np.tanh(X*.95)
t=np.arange(N)/SR;X*=np.clip((TOTAL-t)/1.2,0,1)*np.minimum(1,t*60);X*=np.interp(t,[0,2.9,3,4.9,5,20,22,32,32.01],[.8,.62,.62,.72,1,.92,.8,.84,1]);X=X[:,:TOTAL*SR];X*=.89/np.abs(X).max()
w=wave.open('video/_work/night.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((X.T*32767).astype('<i2').tobytes());w.close()
print('ok',X.shape[1]/SR,'s');print('loudness per 4 s:',[round(float(np.sqrt((X[:,i*4*SR:(i+1)*4*SR]**2).mean())),2) for i in range(TOTAL//4)])
