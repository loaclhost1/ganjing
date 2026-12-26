// The stalls people can set up: banner, keeper (avatar), one of three carts, and a spoken pitch.
import * as THREE from 'three';
import {Person,WALKERS} from './people.js';
import {canvasTex} from './textures.js';
import {KERB} from './world.js';
import {VOICES,PACES} from './voice.js';
import {luxKit,LUXSET} from './lux.js';
// luxury stalls stand at the hotspots only: [metres from the Chauraha, side of the road, what it is near]
const HOT=[[26,-1,'Hazratganj Chauraha'],[34,1,'Hazratganj Chauraha'],[72,1,'Hanuman Mandir'],[90,-1,'Moti Mahal'],[226,1,'Sahu Cinema'],[230,-1,'Sahu Cinema'],[430,1,'Shahnajaf Road'],[450,-1,'Shahnajaf Road'],[490,1,'the Cathedral'],[504,-1,'the Cathedral'],[556,-1,'Halwasiya Market'],[562,1,'Halwasiya Market'],[612,1,'Hazratganj Metro']];
const LUX=['s_lux','Luxury','लग्ज़री',2.78,1.21];
export const CARTS=[['s_thela','Thela','ठेला',2.62,.99],['s_tent','Canopy','छतरी',2.62,1.13],['s_kiosk','Kiosk','गुमटी',2.8,1.12]];
export const FONTS=[['Rozha One','Classic'],['Poppins','Bold'],['Kaushan Script','Brush'],['Yeseva One','Elegant']];
const SKIN='#a86f4b';
export const WEARS=[['kurta','Kurta'],['saree','Saree'],['shirt','Shirt'],['salwar','Salwar']];
const PAINT=['#1f6b4c','#b3352a','#2456a0','#d9831a','#6a3a78','#1c7a86'],ROOF=['#b3201c','#1d5fa8','#157a4a'];
const hex=(v,d)=>/^#[0-9a-f]{6}$/i.test(v)?v:d,str=(v,n)=>typeof v==='string'?v.replace(/[\u0000-\u0009\u000b-\u001f]/g,' ').slice(0,n):'',idx=(v,n)=>Number.isInteger(v)&&v>=0&&v<n?v:0;
export function safeLink(v){let t=str(v,200).trim();if(!t)return'';if(!/^[a-z][a-z0-9+.-]*:/i.test(t))t='https://'+t;try{const u=new URL(t);return u.protocol==='https:'&&u.hostname.includes('.')&&!u.username?u.href:''}catch{return''}}
// everything read from storage passes through here, so odd or hostile values can only turn into defaults
export function clean(d={}){d=d&&typeof d==='object'?d:{};return{name:str(d.name,28),tag:str(d.tag,44),link:safeLink(d.link),bg:hex(d.bg,'#7a1020'),fg:hex(d.fg,'#ffe2a0'),font:idx(d.font,FONTS.length),cart:idx(d.cart,CARTS.length),paint:hex(d.paint,PAINT[0]),roof:hex(d.roof,ROOF[0]),
 who:str(d.who,20),wear:WALKERS[d.wear]&&Object.hasOwn(WALKERS,d.wear)?d.wear:'kurta',c1:hex(d.c1,'#f1ece0'),c2:hex(d.c2,'#6d2233'),glasses:!!d.glasses,bun:!!d.bun,pitch:str(d.pitch,600),voice:idx(d.voice,VOICES.length),pace:Number.isInteger(d.pace)&&d.pace>=0&&d.pace<PACES.length?d.pace:1}}
const outfit=c=>{const o={...WALKERS[c.wear],skin:SKIN,glasses:c.glasses};if(c.wear==='kurta')Object.assign(o,{top:c.c1,trim:c.c1,vest:c.c2});else if(c.wear==='saree')Object.assign(o,{bottom:c.c1,top:c.c2});else if(c.wear==='shirt')Object.assign(o,{top:c.c1,trim:c.c1,bottom:c.c2});else Object.assign(o,{top:c.c1,scarf:c.c2});if(o.f)o.bun=c.bun;return o};
const fit=(g,t,w,size,f)=>{let s=size;do g.font=f.replace('#',s);while(g.measureText(t).width>w&&(s-=2)>12);return s};
export const host=l=>{try{return new URL(l).hostname.replace(/^www\./,'')}catch{return''}};
function drawLux(c,price,d,glow){return canvasTex(1024,284,(g,w,h)=>{const q=c||d;g.fillStyle=glow?'#000':q.bg;g.fillRect(0,0,w,h);g.fillStyle=q.fg;g.textAlign='center';g.textBaseline='middle';
  const a=c?c.name||'Your shop name':'Your brand here',b=c?c.tag:price?`LUXURY STALL   ₹${price}`:'LUXURY STALL   FREE',F=c?FONTS[c.font][0]:'Yeseva One';fit(g,a,w*.84,b?124:150,`${F==='Poppins'?600:400} #px "${F}","Rozha One",Mukta,sans-serif`);g.fillText(a,w/2,b?h*.4:h*.52);
  if(b){g.fillRect(w/2-34,h*.645,68,3);g.letterSpacing=c?'2px':'7px';fit(g,b,w*.8,c?46:44,'600 #px Poppins,Mukta,sans-serif');g.fillText(b,w/2,h*.8);g.letterSpacing='0px'}})}
function drawBanner(c,n){return canvasTex(1024,284,(g,w,h)=>{g.fillStyle=c?c.bg:'#efe3c8';g.fillRect(0,0,w,h);g.strokeStyle=g.fillStyle=c?c.fg:'#7a2a1a';g.lineWidth=6;if(!c)g.setLineDash([26,16]);g.strokeRect(13,13,w-26,h-26);g.setLineDash([]);g.textAlign='center';g.textBaseline='middle';
  const a=c?c.name||'Your shop name':'खाली स्टॉल',b=c?c.tag:`Free, just log in  •  Stall ${n}`,F=c?FONTS[c.font][0]:'Rozha One';fit(g,a,w*.88,b?132:168,`${F==='Poppins'?600:400} #px "${F}","Rozha One",Mukta,sans-serif`);g.fillText(a,w/2,b?h*.41:h*.53);if(b){fit(g,b,w*.86,54,'600 #px Mukta,sans-serif');g.fillText(b,w/2,h*.79)}})}
function drawPanel(c){return canvasTex(768,170,(g,w,h)=>{g.fillStyle=c.fg;g.fillRect(0,0,w,h);g.fillStyle=c.bg;g.textAlign='center';g.textBaseline='middle';const t=host(c.link);fit(g,t,w*.9,84,'600 #px Poppins,Mukta,sans-serif');g.fillText(t,w/2,h*.53)})}
export const short=n=>n<1000?String(n):(n/1000).toFixed(n<10000?1:0)+'k';
function drawHeart(n){return canvasTex(256,96,(g,w,h)=>{g.fillStyle='#c3203a';g.fillRect(0,0,w,h);g.fillStyle='#fff';g.beginPath();g.moveTo(62,76);g.bezierCurveTo(6,40,26,14,45,17);g.bezierCurveTo(55,18,60,26,62,32);g.bezierCurveTo(64,26,69,18,79,17);g.bezierCurveTo(98,14,118,40,62,76);g.fill();g.textAlign='center';g.textBaseline='middle';fit(g,short(n),118,66,'600 #px Poppins,Mukta,sans-serif');g.fillText(short(n),174,51)})}
export function makeStalls(scene,W,gltf,low){
 // one merged mesh per cart type, coloured per vertex: a stall costs one draw call and repainting it rewrites one small array
 const kit=CARTS.map(([n])=>{const root=gltf.scene.getObjectByName(n),pos=[],nor=[],col=[],ix=[],tint={spaint:[],sroof:[]},v=new THREE.Vector3(),k=new THREE.Color();root.traverse(m=>{if(!m.isMesh)return;const p=m.geometry.attributes.position,q=m.geometry.attributes.normal,b=pos.length/3,mt=m.material.name,c=W.M[mt]?.color||m.material.color;for(let i=0;i<p.count;i++){pos.push(p.getX(i),p.getY(i),p.getZ(i));v.fromBufferAttribute(q,i).normalize();nor.push(v.x,v.y,v.z);k.copy(c);col.push(k.r,k.g,k.b)}if(tint[mt])tint[mt].push([b,b+p.count]);for(const i of m.geometry.index.array)ix.push(b+i)});
  return{pos:new THREE.Float32BufferAttribute(pos,3),nor:new THREE.Float32BufferAttribute(nor,3),col,ix:new THREE.Uint32BufferAttribute(ix,1),tint}});kit.push(luxKit());const SPEC=[...CARTS,LUX];let price=0;
 const mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.62,side:THREE.DoubleSide}),blank=new THREE.PlaneGeometry(2.4,.665),low1=new THREE.PlaneGeometry(1.9,.42),plate=new THREE.PlaneGeometry(.56,.21);
 const lit={value:0};mat.onBeforeCompile=s=>{s.uniforms.lit=lit;s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float lit;').replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vColor.rgb*vec3(1.,.72,.45)*lit;')};
 // the nearest stall gets a real bulb over its counter, the rest a faint glow of their own
 const bulb=new THREE.PointLight('#ffc27a',0,6,1.5);scene.add(bulb);let bulbI=0;
 const glow={v:.1},all=[];const face=(geo,map,lit=map)=>{const m=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({map,emissive:'#fff',emissiveMap:lit,emissiveIntensity:Math.min(1.5,glow.v*(lit===map?1:4)),roughness:.62,color:lit===map?'#d8d4cc':'#fff'}));m.k=lit===map?1:4;return m};
 const drop=m=>{m.removeFromParent();m.material?.map?.dispose();m.material?.emissiveMap?.dispose();m.material?.dispose()};
 class Stall{constructor(q,i){Object.assign(this,q);this.n=i+1;this.data=null;this.raw=null;this.g=new THREE.Group();this.g.position.set(q.x,KERB,q.z);this.g.rotation.y=q.ry;scene.add(this.g);if(this.lux){const K=kit[3];for(const[g,m]of[[K.gold,W.M.gold||W.M.brass],[K.lamp,W.M.lamp]]){const o=new THREE.Mesh(g,m);o.castShadow=g===K.gold;this.g.add(o)}}this.dress(null)}
  get look(){return LUXSET[(this.lux-1)%LUXSET.length]}
  get title(){return this.lux?`Luxury stall ${this.lux}`:`${W.spec?W.spec.n+' stall':'Stall'} ${this.n}`}
  dress(c){const k=this.lux?3:c?c.cart:(this.n-1)%3,K=kit[k],[, , ,by,back]=SPEC[k];if(!this.body){this.body=new THREE.Mesh(new THREE.BufferGeometry(),mat);this.body.castShadow=this.body.receiveShadow=true;this.g.add(this.body)}
   const sig=c?[k,c.paint,c.roof].join():'e'+k;if(sig!==this.sig){this.sig=sig;this.body.geometry.dispose();const g=this.body.geometry=new THREE.BufferGeometry(),a=new Float32Array(K.col);for(const[t,h]of[['spaint',c?c.paint:this.lux?this.look.paint:PAINT[this.n%6]],['sroof',c?c.roof:this.lux?this.look.roof:ROOF[this.n%3]]]){const q=new THREE.Color(h);for(const[x,y]of K.tint[t])for(let i=x;i<y;i++)q.toArray(a,i*3)}g.setAttribute('position',K.pos);g.setAttribute('normal',K.nor);g.setAttribute('color',new THREE.BufferAttribute(a,3));g.setIndex(K.ix)}
   const bs=c?[c.name,c.tag,c.bg,c.fg,c.font,k,c.link].join('\u0001'):'e'+(this.lux?price:'');if(bs!==this.bsig){this.bsig=bs;(this.faces||[]).forEach(drop);const t=this.lux?drawLux(c,price,this.look):drawBanner(c,this.n),e=this.lux?drawLux(c,price,this.look,true):t,f=face(blank,t,e),r=face(blank,t,e);f.position.set(0,by,.058);r.position.set(0,by,-back);r.rotation.y=Math.PI;this.faces=[f,r];if(c?.link){const p=face(low1,drawPanel(c));p.position.set(0,.5,.05);this.faces.push(p)}this.g.add(...this.faces)}
   const ps=c?[c.wear,c.c1,c.c2,c.glasses,c.bun].join():'';if(ps!==this.psig){this.psig=ps;this.p?.dispose();this.p=null;if(c){this.p=new Person(outfit(c));this.p.g.position.set(0,this.lux?.1:0,-.7);this.g.add(this.p.g)}}}
  // a small red plate over the banner once somebody has appreciated the stall
  heart(n){if(n===this.loved)return;this.loved=n;(this.plates||[]).forEach(drop);this.plates=[];if(!n)return;const by=(this.lux?LUX:SPEC[this.data?.cart||0])[3],back=(this.lux?LUX:SPEC[this.data?.cart||0])[4],t=drawHeart(n);for(const f of[1,-1]){const m=face(plate,t);m.position.set(f*.92,by+.44,f>0?.07:-back-.012);m.rotation.y=f>0?0:Math.PI;this.plates.push(m)}this.g.add(...this.plates)}
  set(d){const k=this.data?.cart;this.data=d?clean(d):null;this.dress(this.data);if(this.loved&&k!==this.data?.cart){const n=this.loved;this.loved=-1;this.heart(this.data?n:0)}}}
 if(W.ganj){let n=0;for(const[s,sd,by]of HOT){const q=W.stalls.filter(q=>!q.lux&&q.sd===sd).sort((a,b)=>Math.abs(a.s-s)-Math.abs(b.s-s))[0];if(q&&Math.abs(q.s-s)<20){q.lux=++n;q.by=by;if(q.room<15.2)W.foldAwnings(q.x,q.z,q.room-6)}}}
 W.stalls.forEach((q,i)=>all.push(new Stall(q,i)));const by=new Map(all.map(s=>[s.id,s]));
 const ray=new THREE.Ray(),box=new THREE.Box3(new THREE.Vector3(-1.25,0,-1.2),new THREE.Vector3(1.25,3.2,.1)),inv=new THREE.Matrix4(),hit=new THREE.Vector3();let at=-9;
 return{all,by,setPrice(p){if(p===price)return;price=p;for(const s of all)if(s.lux&&!s.data)s.dress(null)},get price(){return price},glow(v,n=0){glow.v=v;lit.value=n*.16;bulbI=n*5;for(const s of all)for(const f of s.faces)f.material.emissiveIntensity=Math.min(1.5,v*f.k)},
  setLikes(o){for(const s of all)s.heart(o[s.id]||0)},
  near(x,z,r=3.1){let b=null,d=r;for(const s of all){const e=Math.hypot(s.x-x,s.z-z);if(e<d){d=e;b=s}}return b},
  pick(o,dir){let b=null,d=16;for(const s of all){if(!s.g.visible)continue;inv.copy(s.g.matrixWorld).invert();ray.origin.copy(o);ray.direction.copy(dir);ray.applyMatrix4(inv);if(ray.intersectBox(box,hit)){const e=hit.distanceTo(ray.origin);if(e<d){d=e;b=s}}}return b},
  update(dt,now,cam,me,talking){if(now-at>.4){at=now;const b=this.near(me.x,me.z,30);if(b&&bulbI){bulb.position.set(0,2.02,.35).applyMatrix4(b.g.matrixWorld);bulb.intensity=bulbI}else bulb.intensity=0;for(const s of all)s.g.visible=Math.hypot(s.x-cam.x,s.z-cam.z)<(low?55:95)}for(const s of all)if(s.p&&s.g.visible){const dx=me.x-s.x,dz=me.z-s.z,D=Math.hypot(dx,dz);if(D>40)continue;let a=0;if(D<6){a=Math.atan2(dx,dz)-s.ry;a=Math.atan2(Math.sin(a),Math.cos(a));a=Math.abs(a)>1.7?0:Math.max(-.6,Math.min(.6,a))}s.p.g.rotation.y+=(a-s.p.g.rotation.y)*Math.min(1,dt*4);s.p.talk=talking===s?1:0;s.p.update(dt,0)}}}}
// ---- where the stalls are kept ----
// stalls/<stall> is written by the owner only (luxury stalls, and any stall the owner arranges).
// free/<person> is written by that person only and names the free stall they took: so one login has one free stall, and nobody can touch another's.
export function cleanDesk(d={}){d=d&&typeof d==='object'?d:{};let w=str(d.wa,24).replace(/\D/g,'');if(w.length===10)w='91'+w;if(w.length<11||w.length>15)w='';const u=str(d.upi,120).trim(),p=Math.round(+d.price);return{price:p>0&&p<100000?p:0,wa:w,upi:/^[a-z0-9._-]{2,64}@[a-z][a-z0-9.-]{1,63}$/i.test(u)?u:'',payee:str(d.payee,40).trim()}}
export const waLink=(d,t)=>d.wa?`https://wa.me/${d.wa}?text=${encodeURIComponent(t)}`:'';
export const upiLink=(d,note)=>d.upi?`upi://pay?pa=${d.upi}&pn=${encodeURIComponent(d.payee||'Hazratganj 3D')}&am=${d.price}.00&cu=INR&tn=${encodeURIComponent(note)}`:'';
export function makeStore(onChange,onDesk0,isLux,onLikes=()=>{}){const hosted=!!window.claude?.use,asVisitor=!hosted&&/[?&]visitor\b/.test(location.search),LK='ganj.stalls',DK='ganj.desk';let db=null,admin=!hosted&&!asVisitor,uid=null,may=null,own={},free=[],mineAt=0,ready,taken={},price=0,love=[],mineLove=new Set(),lane=Promise.resolve(),last={};const onDesk=d=>{price=d.price;onDesk0(d)};
 const parse=k=>{try{return JSON.parse(localStorage.getItem(k))||{}}catch{return{}}},tell=()=>{const o={};taken={};for(const[u,d]of free.slice().sort((a,b)=>(a[1].at||0)-(b[1].at||0)||(a[0]<b[0]?-1:1))){const id=d.stall;if(typeof id!=='string'||o[id])continue;o[id]=d;taken[id]=u}for(const k in own){o[k]=own[k];delete taken[k]}last=o;onChange(o);hearts()};
 // an appreciation belongs to one shop: when a stall changes hands it starts from zero
 const key=id=>id+'~'+(last[id]?.at||0),hearts=()=>{const o={};for(const id in last){const k=key(id);let n=0;for(const[,l]of love)if(l.has(k))n++;if(n)o[id]=n}onLikes(o)};
 const my=()=>{for(const k in taken)if(taken[k]===uid)return k;return null};
 if(!hosted){own=parse(LK);uid='me';mineLove=new Set(parse('ganj.likes').on||[]);love=[[uid,mineLove]];tell();onDesk(cleanDesk(parse(DK)));ready=Promise.resolve()}
 else ready=(async()=>{const[d,u]=await Promise.all([window.claude.use('db'),window.claude.use('user')]);db=d;uid=(await u?.id?.())||null;admin=!!db&&!!(await u?.canEdit?.());may=(await u?.can?.('data.write'))??null;if(!db)return;const bad=e=>console.warn('stalls',e?.code||e);
  db.collection('stalls').onSnapshot(s=>{own={};for(const x of s.docs)own[x.id]=x.data();tell()},bad);db.collection('free').onSnapshot(s=>{free=s.docs.map(x=>[x.id,x.data()||{}]);const m=free.find(x=>x[0]===uid);mineAt=m?+m[1].at||0:0;tell()},bad);db.collection('likes').onSnapshot(s=>{love=s.docs.map(x=>[x.id,new Set((x.data()?.on||[]).filter?.(k=>typeof k==='string'))]);mineLove=love.find(x=>x[0]===uid)?.[1]||new Set();hearts()},bad);db.doc('shop/desk').onSnapshot(s=>onDesk(cleanDesk(s.exists?s.data():{})),bad)})().catch(e=>console.warn('storage',e?.code||e));
 return{ready,hosted,get admin(){return admin},get myStall(){return my()},
  // what this visitor may do with an empty stall: edit, or the reason why not
  can(s){if(admin)return'edit';if(s.lux&&price>0)return'offer';if(!hosted)return'login';if(!uid||!db)return'login';if(may===false)return'blocked';const m=my();return m&&m!==s.id?'one':'edit'},
  mine:s=>admin||!!uid&&taken[s.id]===uid,
  likeState(id){const k=key(id);return{n:love.reduce((n,l)=>n+l[1].has(k),0),on:mineLove.has(k),can:!!uid&&(!hosted||!!db&&may!==false)&&!!last[id]&&(admin||taken[id]!==uid)}},
  // one write at a time
  like(id,on){const k=key(id),was=mineLove;mineLove=new Set(was);on?mineLove.add(k):mineLove.delete(k);love=[...love.filter(l=>l[0]!==uid),[uid,mineLove]];hearts();const list=[...mineLove];if(!hosted){localStorage.setItem('ganj.likes',JSON.stringify({on:list}));return Promise.resolve()}return lane=lane.catch(()=>{}).then(()=>db.doc('likes/'+uid).set({on:list})).catch(e=>{mineLove=was;love=[...love.filter(l=>l[0]!==uid),[uid,was]];hearts();throw e})},
  async save(id,d){if(!hosted){if(asVisitor)throw Error('visitor');if(d)own[id]=d;else delete own[id];localStorage.setItem(LK,JSON.stringify(own));tell();return}if(!db)throw Error('offline');
   if(admin){if(d)await db.doc('stalls/'+id).set(d);else{const u=taken[id];await(u?db.doc('free/'+u):db.doc('stalls/'+id)).delete()}return}
   if(isLux(id)&&price>0&&my()!==id||!uid)throw Error('not allowed');if(d){if(taken[id]&&taken[id]!==uid||own[id])throw Error('taken');await db.doc('free/'+uid).set({...d,stall:id,at:mineAt||Date.now()})}else await db.doc('free/'+uid).delete()},
  async saveDesk(d){const c=cleanDesk(d);if(!hosted){localStorage.setItem(DK,JSON.stringify(c));onDesk(c);return}if(!db||!admin)throw Error('not allowed');await db.doc('shop/desk').set(c)}}}
