// A crowd against the local server: node tools/crowd-test.mjs [people] [seconds] [address]
import {ahead,known} from '../game/reckon.js';
const N=+process.argv[2]||100,SEC=+process.argv[3]||40,U=(process.argv[4]||'http://127.0.0.1:8787').replace(/\/$/,''),now=()=>performance.now()/1000,wait=ms=>new Promise(r=>setTimeout(r,ms));
const[CX,CZ,R]=(process.env.AROUND||'0,150,200').split(',').map(Number); // where they start
const pct=(a,p)=>a.length?a.sort((x,y)=>x-y)[Math.min(a.length-1,Math.floor(a.length*p))]:NaN,ms=v=>Math.round(v*1000)+' ms';
const vis=()=>[...Array(36)].map(()=>'0123456789abcdef'[Math.random()*16|0]).join('');
// everyone opens the page in the same second
let bad=0;const load=[];await Promise.all([...Array(N)].map(async()=>{const t=now(),v=vis();try{const r=await Promise.all(['state','me'].map(p=>fetch(U+'/api/'+p,{headers:{'x-visitor':v}})));for(const x of r){if(!x.ok)bad++;await x.text()}}catch{bad++}load.push(now()-t)}));
console.log(`${N} open the page at once: half in ${ms(pct(load,.5))}, slowest ${ms(pct(load,1))}, failed ${bad}`);
const place=i=>i<N*.6?'ganj':i<N*.8?'purana':i<N*.9?'univ':'path',B=[],sentAt=new Map(),late=[],off=[];let said=0,got=0,lost=0,on=true;
await Promise.all([...Array(N)].map(async(_,i)=>{await wait(i*15);const w=new WebSocket(U.replace('http','ws')+'/api/live',{headers:{origin:U}}),b={i,w,p:place(i),x:CX+(Math.random()-.5)*R,z:CZ+(Math.random()-.5)*R,ry:Math.random()*6,sp:5.5,until:0,told:null,at:-9,peers:new Map(),total:1};B.push(b);
 w.onmessage=e=>{got++;const m=JSON.parse(e.data),t=now();if(m.on)b.total=m.on;if(m.t==='r')for(const q of m.peers)b.peers.set(q.i,q.n);else if(m.t==='+')b.peers.set(m.i,m.n);else if(m.t==='-')b.peers.delete(m.i);else if(m.t==='m')for(const[id,x,z,,ry,sp]of m.m){const k=x+','+z,s=sentAt.get(k);if(s)late.push(t-s);(b.seen??=new Map()).set(id,{x,z,ry,sp,t})}};
 w.onclose=()=>{if(on)lost++};await new Promise((y,z)=>{w.onopen=y;w.onerror=()=>z(Error('refused'))});w.send(JSON.stringify({t:'j',p:b.p,w:'kurta',n:'B'+i}))}));
const start=now();let old=start;said=0;
while(now()-start<SEC){await wait(33);const t=now(),dt=t-old;old=t;for(const b of B){if(t>b.until){b.until=t+1.5+Math.random()*5;b.sp=Math.random()<.2?0:5.5;b.want=b.ry+(Math.random()-.5)*2.4}b.ry+=(b.want-b.ry)*Math.min(1,dt*6);b.x+=Math.sin(b.ry)*b.sp*dt;b.z+=Math.cos(b.ry)*b.sp*dt;
  const gap=b.total>60?.6:b.total>25?.4:.25,p={x:+b.x.toFixed(2),z:+b.z.toFixed(2),ry:+b.ry.toFixed(2),sp:b.sp,p:b.p,w:'',n:'',g:0,c:false};if(t-b.at<gap||known(b.told,p,t-b.at)||b.w.readyState!==1)continue;b.told=p;b.at=t;said++;sentAt.set(p.x+','+p.z,t);b.w.send(JSON.stringify([p.x,p.z,.16,p.ry,p.sp,0,0]))}
 // how far from the truth do the others see them
 const by=new Map(B.map(b=>['B'+b.i,b]));for(const b of B)if(b.seen&&Math.random()<.05)for(const[id,d]of b.seen){const q=by.get(b.peers.get(id));if(q){const[x,z]=ahead(d,t-d.t);off.push(Math.hypot(q.x-x,q.z-z))}}}
const T=now()-start,rate=said/T;on=false;const rooms=B.map(b=>b.peers.size);for(const b of B)b.w.close();
console.log(`${N} walking for ${Math.round(T)} s: ${rate.toFixed(0)} messages a second in all, ${(rate/N).toFixed(2)} each; connections lost ${lost}`);
console.log(`a step is seen by the others after ${ms(pct(late,.5))}, 99 of 100 within ${ms(pct(late,.99))}; place off by ${pct(off,.5).toFixed(2)} m, 95 of 100 under ${pct(off,.95).toFixed(2)} m; each sees up to ${Math.max(...rooms)} others`);
const day=1e5*20/rate/3600;console.log(`free plan: ${N} people walking without a break use up the day in ${day.toFixed(1)} h (with 4 messages a second each: ${(1e5*20/(4*N)/3600).toFixed(1)} h)`);process.exit(lost||bad?1:0);
