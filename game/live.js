// Other visitors who have the page open right now: each one is a walking figure with a name over their head.
import * as THREE from 'three';
import {Person,WALKERS} from './people.js';
import {ahead,known} from './reckon.js';
const num=(v,a,b,d)=>Number.isFinite(v)?Math.max(a,Math.min(b,v)):d;
export const cleanName=v=>typeof v==='string'?v.replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g,'').trim().slice(0,16):'';
const read=d=>{d=d&&typeof d==='object'?d:{};return Number.isFinite(d.x)&&Number.isFinite(d.z)?{x:num(d.x,-3e4,3e4,0),z:num(d.z,-3e4,3e4,0),y:num(d.y,-1,12,.16),ry:num(d.ry,-100,100,0),sp:num(d.sp,0,40,0),w:typeof d.w==='string'&&Object.hasOwn(WALKERS,d.w)?d.w:'kurta',n:cleanName(d.n)||'Visitor',g:num(d.g,0,1e9,0),c:!!d.c}:null};
function tag(t){const c=document.createElement('canvas'),g=c.getContext('2d'),F='600 40px Mukta,sans-serif';g.font=F;c.width=Math.ceil(g.measureText(t).width)+44;c.height=60;g.font=F;g.fillStyle='rgba(36,19,11,.85)';g.beginPath();g.roundRect(0,0,c.width,60,16);g.fill();g.fillStyle='#ffd98c';g.textAlign='center';g.textBaseline='middle';g.fillText(t,c.width/2,32);const x=new THREE.CanvasTexture(c);x.colorSpace=THREE.SRGBColorSpace;const s=new THREE.Sprite(new THREE.SpriteMaterial({map:x,depthWrite:false,transparent:true,fog:false,toneMapped:false}));s.scale.set(c.width/60*.24,.24,1);s.position.y=2.12;return s}
export function makeLive(scene,onCount,low,line=null){let room=null,sentAt=0,last='',told=null,alone=true,cur=null;const folk=new Map(),MAX=low?10:24;
 const drop=k=>{const f=folk.get(k);if(!f)return;f.p.dispose();f.tag.material.map.dispose();f.tag.material.dispose();folk.delete(k)};
 const seen=(peers,total)=>{const keep=new Set();for(const q of peers){if(q.sameTab||q.kind==='agent')continue;const d=read(q.presence);if(!d)continue;let f=folk.get(q.peer);if(!f&&folk.size>=MAX)continue;keep.add(q.peer);if(f&&(f.d.w!==d.w||f.d.n!==d.n)){drop(q.peer);f=null}if(!f){f={p:new Person(WALKERS[d.w]),tag:tag(d.n),g:d.g,gt:0,age:0};f.p.g.position.set(d.x,d.y,d.z);f.p.g.add(f.tag);scene.add(f.p.g);folk.set(q.peer,f)}if(d.g!==f.g){f.g=d.g;f.gt=2.4}if(f.from!==q.presence){f.from=q.presence;f.d=d;f.age=0}}for(const k of[...folk.keys()])if(!keep.has(k))drop(k);onCount(total??peers.filter(q=>q.kind!=='agent').length)};
 if(line){room=line;onCount(1);line.onPeers(c=>seen(c.peers,c.total))}else if(window.claude?.use)window.claude.use('room').then(r=>{room=r;if(!r)return;r.onPeers(c=>seen(c.peers),()=>{for(const k of[...folk.keys()])drop(k);onCount(0);room=null});onCount(1)}).catch(()=>{});
 // a page in the background stands still, so say that before it goes
 if(line)document.addEventListener('visibilitychange',()=>{if(document.hidden&&told&&cur){told=null;if(line.joined)line.presence({...cur,sp:0}).catch(()=>{})}});
 return{folk,line,get on(){return!!room},
  send(now,d){if(!room||now-sentAt<(line?.gap||.12))return;const p={x:+d.x.toFixed(2),z:+d.z.toFixed(2),y:+d.y.toFixed(2),ry:+d.ry.toFixed(2),sp:+d.sp.toFixed(1),w:d.w,n:d.n,g:d.g,c:d.c};
   if(line){p.p=d.p;p.sp=Math.min(40,p.sp);cur=p;if(line.alone!==alone){alone=line.alone;told=null}
    // nothing counts as said until the line is open; with nobody else about, a word every five seconds is plenty
    if(!line.joined)told=null;else if(known(told,p,now-sentAt)||(alone&&told&&told.p===p.p&&told.n===p.n&&told.w===p.w&&now-sentAt<5))return;told=p}
   else{const k=JSON.stringify(p);if(k===last)return;last=k}
   sentAt=now;room.presence(p).catch(()=>{})},
  update(dt,cam){for(const f of folk.values()){f.age+=dt;const G=f.p.g,d=f.d,[tx,tz]=line?ahead(d,f.age):[d.x,d.z],dx=tx-G.position.x,dz=tz-G.position.z,D=Math.hypot(dx,dz),k=D>15?1:Math.min(1,dt*7);G.position.x+=dx*k;G.position.z+=dz*k;G.position.y+=(d.y-G.position.y)*k;let e=d.ry-G.rotation.y;e=Math.atan2(Math.sin(e),Math.cos(e));G.rotation.y+=e*Math.min(1,dt*9);f.gt=Math.max(0,f.gt-dt);f.p.pose=f.gt>0?'namaste':null;const q=G.position.distanceToSquared(cam);G.visible=q<14400;if(q<4900)f.p.update(dt,D>.05?Math.max(d.sp,.4):0);f.p.g.children[0].visible=!d.c}}}}
