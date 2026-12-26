// The night launch video: its own shots, on top of shots.js. Everything is set at night, except the opening, which shows the three skies.
const{G,cap,place,title,flash,drone,lens,look,at,ez,out,rel,$,V}=VK;
for(let i=0;i<120&&!G.car.has('wrangler');i++){if(!i)G.pickCar('wrangler');await new Promise(r=>setTimeout(r,250))}
G.setTime('night');
{const css=document.createElement('style');css.textContent=`#V canvas{position:absolute;inset:0;width:100%;height:100%}#V .ln{top:0;bottom:0;width:5px;margin-left:-2px;background:#ffd98c;box-shadow:0 0 34px 8px rgba(255,190,100,.75)}
#V .sk{left:50%;bottom:46px;display:flex;align-items:center;gap:20px;transform:translateX(-50%);background:rgba(36,19,11,.84);border-radius:60px;padding:10px 34px 10px 12px;font:600 40px/1 Mukta,sans-serif}#V .sk b{display:grid;place-items:center;width:66px;height:66px;border-radius:50%;border:3px solid #ffd98c;font:700 34px/1 Mukta,sans-serif;text-shadow:0 1px 4px #000}
#V .ti em{font-style:normal;color:#ffd98c}#V .ti u small{display:block;font-size:34px;color:#fff4e2}`;document.head.append(css)}
const el=(c,h='',tag='div')=>{const e=document.createElement(tag);e.className=c;e.innerHTML=h;V.append(e);return e};
const NAME={day:'Day',evening:'Sunset',night:'Night'},BG={day:'linear-gradient(#2f7fc4,#a9dcf2)',evening:'linear-gradient(#5b4a96,#f09a45)',night:'linear-gradient(#0d1836,#3b4d8c)'};
// wipes from one sky to the next: the same moment is drawn twice, and only the light differs
const skies=(first,K,until)=>{G.setTime(first);const c=el('','','canvas'),x=c.getContext('2d'),line=el('ln'),chip=el('sk','<b>Y</b><span></span>'),[b,n]=chip.children;let now=first;line.style.opacity=0;c.style.display='none';
 return t=>{const w=K.find(k=>t>=k[0]&&t<k[0]+.5),done=[...K].reverse().find(k=>t>=k[0]+.5),want=done?done[1]:first;if(now!==want){G.setTime(want);now=want}
  if(w){const k=ez((t-w[0])/.5),g=G.renderer.domElement;G.setTime(w[1]);G.draw();if(c.width!==g.width){c.width=g.width;c.height=g.height}x.drawImage(g,0,0);G.setTime(now);c.style.display='block';c.style.clipPath=`inset(0 ${(1-k)*100}% 0 0)`;line.style.opacity=1;line.style.left=k*100+'%'}else{c.style.display='none';line.style.opacity=0}
  const p=[...K].reverse().find(k=>t>=k[0]-.12),s=p?p[1]:first,h=p?Math.max(0,1-(t-p[0]+.12)/.35):0;n.textContent=NAME[s];b.style.background=BG[s];b.style.transform=`scale(${1-.22*Math.sin(Math.PI*h)})`;chip.style.opacity=1-ez((t-until)/.3)}};
const hero=(a0,z0)=>{const e=el('hero','<b lang="hi">लखनऊ</b><i>Lucknow 3D</i>'),[a,b]=e.children;return t=>{const z=1-ez((t-z0)/.4);let k=out((t-a0)/.45);a.style.opacity=k*z;a.style.transform=`translateX(${(k-1)*110}px)`;k=out((t-a0-.4)/.45);b.style.opacity=k*z;b.style.transform=`translateX(${(k-1)*80}px)`}};
const sitIn=(k,s,l,dir=1)=>{G.pickCar(k);G.go({s,l:l<0?-10:10,n:''});G.fetchCar();const p=at(s,l);Object.assign(G.car,{x:p.x,z:p.z,s,l,v:0,ry:Math.atan2(p.tx*dir,p.tz*dir)})};
const steer=(l,dir=1,ahead=11,v=99)=>{const c=G.car,q=G.W.proj(c.x,c.z,c.s),w=at(q.s+dir*ahead,l);let e=Math.atan2(w.x-c.x,w.z-c.z)-c.ry;e=Math.atan2(Math.sin(e),Math.cos(e));G.keys.clear();if(Math.abs(c.v)<v)G.keys.add('KeyW');if(e>.03)G.keys.add('KeyA');else if(e<-.03)G.keys.add('KeyD')};
// other cars keep a polite distance while ours is on show
const room=(t,r=30)=>{const c=G.car;for(const o of G.TR.run){const d=Math.hypot(o.p.x-c.x,o.p.z-c.z);if(t<=0&&d<r)o.d+=r*2;else if(d<r*.8)o.v=Math.min(o.v,5)}};
const insideOn=on=>{for(let i=0;i<4&&($('seat').getAttribute('aria-pressed')==='true')!==on;i++)$('seat').click()};
window.FOLK=150;let CK=699;
SHOT.add({
nopen:{place:'ganj',dur:5,make:()=>({...drone([[0,206,-3.5,3.4,164,-1.2,5.5,44],[1,196,-3.6,4.6,150,-.8,5.4,44],[2,183,-3.5,5.8,138,-.6,5.2,44],[5,144,-3.0,7.2,100,.5,4.8,44]],[196,-7.9,-14],{S:40}),over:[flash(.4),skies('day',[[.75,'evening'],[1.75,'night']],3.2),hero(2.4,4.6)]})},
nlights:{place:'ganj',dur:4,make:()=>({...drone([[0,296,-3.6,2.0,318,-1.2,6.4,38],[4,314,-3.0,3.6,346,-.8,5.2,38]],[312,-7.9,4]),over:[cap('Festive lights on <em>every street</em>')]})},
nwrang:{place:'ganj',dur:4,make:()=>{sitIn('wrangler',318,-4.9);return{cine:1,warm:40,over:[flash(.4),cap('New: <em>Wrangler Rubicon</em>')],pre(t){room(t);if(t>.4)steer(-4.9,1,14,3.5);else G.keys.clear()},post(t){const a=.98-t*.12,r=5.3-t*.12;rel(Math.cos(a)*r,-Math.sin(a)*r,.9+t*.12,0,0,.95,40)}}}},
nseat:{place:'ganj',dur:2,make:()=>{sitIn('wrangler',236,-4.8);insideOn(true);return{cine:1,warm:0,run:60,over:[cap('Take the <em>driver’s seat</em>')],pre(t){room(t,24);steer(-4.8,1,16,13)},end(){insideOn(false)}}}},
ndrive:{place:'ganj',dur:4,make:()=>{sitIn('wrangler',372,-4.6);return{cine:1,warm:0,run:70,over:[cap('Cross <em>any divider</em>')],pre(t){room(t,22);steer(t<1.2?-4.6:4.2,1,12,14)}}}},
nclock:{place:'purana',dur:2,make:()=>({...drone([[0,694,22,1.8,CK,60,21,50],[2,697,27,2.4,CK,60,22,50]],[700,7.9,0]),over:[place('Ghanta Ghar','घंटाघर',.05)]})},
npizza:{place:'ganj',dur:2,make:()=>({...drone([[0,210.6,3.6,1.95,206.9,9.6,1.95,42],[2,206.6,4.4,1.85,206.8,9.6,1.95,40]],[216,7.9,0]),over:[cap("Shops like <em>olive’s pizzeria</em>",.05)]})},
nend:{place:'ganj',dur:6,make:()=>({...drone([[0,70,-1,4.2,105,.5,5.5,44],[6,40,-1.5,16,98,.5,5,44]],[78,-7.9,-3]),over:[(()=>{const e=el('');e.style.cssText='inset:0;background:radial-gradient(ellipse 75% 62% at 50% 50%,rgba(20,12,18,.84),rgba(20,12,18,.55) 60%,rgba(20,12,18,.3))';return t=>{e.style.opacity=ez((t-.15)/.5)}})(),title('लखनऊ','Walk it. Drive it. Open your stall.','<em>ganjing.lucknow-3d.workers.dev</em><small>Free, in your browser</small>',.35)]})}});
