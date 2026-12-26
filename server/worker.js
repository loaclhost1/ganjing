// The server behind the public version: it keeps the stalls, the appreciations and the logins, and lets visitors see each other.
// One Durable Object holds the whole city, which is what keeps it inside Cloudflare's free plan.
import {DurableObject} from 'cloudflare:workers';
import IDS from './stall-ids.json';
import FIRST from './first-stalls.json';

const ALL=new Set(IDS.all),LUX=new Set(IDS.luxury),PLACES=new Set(['ganj','purana','univ','path']);
const ROOM=25,MAX_ONLINE=600; // people who see each other in one place; a fuller place opens a second room
const json=(d,status=200)=>Response.json(d,{status,headers:{'cache-control':'no-store'}}),fail=(error,status=400)=>json({error},status);
const sha=async t=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t)))].map(b=>b.toString(16).padStart(2,'0')).join('');
const str=(v,n)=>typeof v==='string'?v.replace(/[\u0000-\u0009\u000b-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g,' ').slice(0,n):'',hex=(v,d)=>/^#[0-9a-f]{6}$/i.test(v)?v:d,int=(v,n)=>Number.isInteger(v)&&v>=0&&v<n?v:0,num=(v,a,b)=>Number.isFinite(v)?Math.max(a,Math.min(b,v)):0;
function link(v){let t=str(v,200).trim();if(!t)return'';if(!/^[a-z][a-z0-9+.-]*:/i.test(t))t='https://'+t;try{const u=new URL(t);return u.protocol==='https:'&&u.hostname.includes('.')&&!u.username?u.href:''}catch{return''}}
// only the known fields are kept, each cut to its size
function clean(d){d=d&&typeof d==='object'?d:{};return{name:str(d.name,28).trim(),tag:str(d.tag,44),link:link(d.link),bg:hex(d.bg,'#7a1020'),fg:hex(d.fg,'#ffe2a0'),font:int(d.font,4),cart:int(d.cart,3),paint:hex(d.paint,'#1f6b4c'),roof:hex(d.roof,'#b3201c'),who:str(d.who,20),wear:['kurta','saree','shirt','salwar'].includes(d.wear)?d.wear:'kurta',c1:hex(d.c1,'#f1ece0'),c2:hex(d.c2,'#6d2233'),glasses:!!d.glasses,bun:!!d.bun,pitch:str(d.pitch,600),voice:int(d.voice,4),pace:int(d.pace,3)}}
const cleanDesk=d=>({price:Math.round(num(+d?.price,0,99999)),wa:str(d?.wa,24),upi:str(d?.upi,120),payee:str(d?.payee,40)});
const tidy=c=>str(c,80).toUpperCase().replace(/[^A-Z0-9]/g,'');
const random=n=>[...crypto.getRandomValues(new Uint8Array(n))].map(b=>b.toString(16).padStart(2,'0')).join('');
// passwords are never kept, only a slow salted fingerprint of them
async function seal(pass,salt){const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(pass),'PBKDF2',false,['deriveBits']),b=await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:new TextEncoder().encode(salt),iterations:100000},k,256);return[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}
const same=(a,b)=>{let d=a.length^b.length;for(let i=0;i<a.length;i++)d|=a.charCodeAt(i)^b.charCodeAt(i%(b.length||1));return d===0}

export default{async fetch(req,env){const u=new URL(req.url);
 // the first address only sends people on to the new one, see old-address.jsonc
 if(env.MOVED_TO)return Response.redirect(env.MOVED_TO+u.pathname+u.search,302);
 if(!u.pathname.startsWith('/api/'))return env.ASSETS.fetch(req);
 // other websites may not write here or join the live rooms
 if(req.method!=='GET'||req.headers.get('upgrade')){let h='';try{h=new URL(req.headers.get('origin')).host}catch{}if(h!==u.host)return fail('origin',403)}
 return env.CITY.get(env.CITY.idFromName('lucknow'),{locationHint:'apac'}).fetch(req)}};

export class City extends DurableObject{
 constructor(ctx,env){super(ctx,env);const q=this.sql=ctx.storage.sql;this.hits=new Map();this.dirty=new Set();this.state=null;
  q.exec(`CREATE TABLE IF NOT EXISTS users(id TEXT PRIMARY KEY,uid TEXT UNIQUE NOT NULL,salt TEXT NOT NULL,hash TEXT NOT NULL,at INTEGER NOT NULL);
   CREATE TABLE IF NOT EXISTS sessions(hash TEXT PRIMARY KEY,who TEXT NOT NULL,at INTEGER NOT NULL);
   CREATE TABLE IF NOT EXISTS stalls(id TEXT PRIMARY KEY,owner TEXT NOT NULL,live TEXT,draft TEXT,at INTEGER NOT NULL);
   CREATE UNIQUE INDEX IF NOT EXISTS one_each ON stalls(owner) WHERE owner<>'admin';
   CREATE TABLE IF NOT EXISTS likes(stall TEXT NOT NULL,who TEXT NOT NULL,PRIMARY KEY(stall,who)) WITHOUT ROWID;
   CREATE INDEX IF NOT EXISTS by_who ON likes(who);
   CREATE TABLE IF NOT EXISTS meta(k TEXT PRIMARY KEY,v TEXT NOT NULL);`);
  if(!this.meta('started')){for(const[id,d]of Object.entries(FIRST))if(ALL.has(id))q.exec('INSERT OR IGNORE INTO stalls VALUES(?,?,?,NULL,?)',id,'admin',JSON.stringify(clean(d)),Date.now());this.setMeta('started','1')}
  this.count();
  // people already connected, after the object has been asleep
  this.people=new Map();for(const ws of ctx.getWebSockets()){const a=ws.deserializeAttachment();if(a)this.people.set(ws,{...a,ws,n:0,t:0})}}
 rows(s,...a){return this.sql.exec(s,...a).toArray()}
 meta(k){return this.rows('SELECT v FROM meta WHERE k=?',k)[0]?.v}
 setMeta(k,v){this.sql.exec('INSERT INTO meta VALUES(?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v',k,v)}
 count(){this.likes=Object.fromEntries(this.rows('SELECT stall,COUNT(*) n FROM likes GROUP BY stall').map(r=>[r.stall,r.n]))}
 get desk(){return cleanDesk(JSON.parse(this.meta('desk')||'{}'))}
 // what everybody may see
 shown(){if(!this.state){const stalls={},held=[];for(const r of this.rows('SELECT id,live,at FROM stalls'))if(r.live)stalls[r.id]={...JSON.parse(r.live),at:r.at};else held.push(r.id);this.state={stalls,held,desk:this.desk,v:this.meta('version')||'0'}}return{...this.state,likes:this.likes,online:this.people.size}}
 changed(id){this.step();const s=this.shown();this.tell({t:'s',v:s.v,id,d:s.stalls[id]||null,held:s.held.includes(id),n:this.likes[id]||0})}
 // goes up with every change, so a visitor who missed one can tell
 step(){this.setMeta('version',String(+(this.meta('version')||0)+1));this.state=null}
 limit(key,n,sec){const t=Date.now();if(this.hits.size>8000)for(const[k,h]of this.hits)if(h.end<t)this.hits.delete(k);let h=this.hits.get(key);if(!h||h.end<t)this.hits.set(key,h={c:0,end:t+sec*1000});return++h.c>n}
 async who(req){const c=tidy((req.headers.get('authorization')||'').replace(/^Bearer /,''));if(!c)return{};const h=await sha(c),a=tidy(this.env.ADMIN_CODE||'');if(a.length>=12&&h===await sha(a))return{id:'admin',admin:true};const u=this.rows('SELECT u.id,u.uid FROM sessions s JOIN users u ON u.id=s.who WHERE s.hash=?',h)[0];return u?{id:u.id,uid:u.uid,session:h}:{}}
 async visitor(req){const v=req.headers.get('x-visitor')||'';return/^[0-9a-f]{36}$/.test(v)?sha('v'+v):null}
 mine(id){const r=id&&id!=='admin'?this.rows('SELECT id,live,draft FROM stalls WHERE owner=?',id)[0]:null;return r?{id:r.id,data:JSON.parse(r.draft||r.live),waiting:!!r.draft}:null}
 async fetch(req){try{return await this.route(req)}catch(e){if(e instanceof SyntaxError)return fail('bad request');console.error(e);return fail('server',500)}}
 async route(req){const path=new URL(req.url).pathname.slice(5),ip=req.headers.get('cf-connecting-ip')||'local',post=req.method==='POST';
  if(path==='live')return this.join(req,ip);
  if(path==='state'&&!post)return json(this.shown());
  if(this.limit('all'+ip,900,600))return fail('slow down',429);
  const me=await this.who(req),v=await this.visitor(req);
  if(path==='me'&&!post)return json({id:me.id||null,uid:me.admin?'owner':me.uid,admin:!!me.admin,my:this.mine(me.id),liked:v?this.rows('SELECT stall FROM likes WHERE who=?',v).map(r=>r.stall):[],waiting:me.admin?this.waiting():undefined});
  if(path==='backup'&&!post)return me.admin?json({made:new Date().toISOString(),users:this.rows('SELECT * FROM users'),stalls:this.rows('SELECT * FROM stalls'),likes:this.rows('SELECT * FROM likes'),desk:this.desk}):fail('not allowed',403);
  if(!post)return fail('not found',404);
  const big=path==='restore'&&me.admin,text=await req.text();if(text.length>(big?2e7:6000))return fail('too big',413);const b=JSON.parse(text||'{}')||{};
  if(path==='login'){ // {id,pass} logs in, with make it is a new login; with stall it only works for the login that stall belongs to
   const uid=str(b.id,40).trim().toLowerCase(),pass=typeof b.pass==='string'?b.pass.slice(0,100):'';if(this.limit('try'+ip,120,600)||(!b.make&&this.limit('id'+uid,20,600)))return fail('slow down',429);
   if(uid==='owner'){const a=tidy(this.env.ADMIN_CODE||'');return!b.make&&a.length>=12&&same(await sha(tidy(pass)),await sha(a))?json({key:tidy(pass),id:'owner'}):fail(b.make?'taken id':'wrong',b.make?409:401)}
   if(!/^[a-z0-9][a-z0-9._-]{2,19}$/.test(uid))return fail(b.make?'id':'wrong',b.make?400:401);
   let u;if(b.make){if(pass.length<6)return fail('pass');if(uid==='admin'||this.rows('SELECT id FROM users WHERE uid=?',uid)[0])return fail('taken id',409);if(this.limit('new'+ip,120,3600))return fail('slow down',429);
    const salt=random(16),hash=await seal(pass,salt);u={id:crypto.randomUUID(),uid};if(!this.sql.exec('INSERT OR IGNORE INTO users VALUES(?,?,?,?,?)',u.id,uid,salt,hash,Date.now()).rowsWritten)return fail('taken id',409)}
   else{u=this.rows('SELECT * FROM users WHERE uid=?',uid)[0];const h=await seal(pass,u?.salt||'nobody');if(!u||!same(h,u.hash))return fail('wrong',401);if(b.stall&&this.rows('SELECT owner FROM stalls WHERE id=?',str(b.stall,8))[0]?.owner!==u.id)return fail('other',403)}
   const key=random(24);this.sql.exec('INSERT INTO sessions VALUES(?,?,?)',await sha(tidy(key)),u.id,Date.now());this.sql.exec('DELETE FROM sessions WHERE who=? AND hash NOT IN (SELECT hash FROM sessions WHERE who=? ORDER BY at DESC LIMIT 10)',u.id,u.id);return json({key,id:u.uid})}
  if(path==='logout'){if(me.session)this.sql.exec('DELETE FROM sessions WHERE hash=?',me.session);return json({})}
  if(path==='like'){if(!v)return fail('bad request');if(this.limit('like'+ip,240,600))return fail('slow down',429);const r=this.rows('SELECT live,owner FROM stalls WHERE id=?',str(b.id,8))[0];if(!r?.live)return fail('gone',404);if(me.id&&!me.admin&&r.owner===me.id)return fail('own',403);
   const c=b.on?this.sql.exec('INSERT OR IGNORE INTO likes VALUES(?,?)',b.id,v).rowsWritten:this.sql.exec('DELETE FROM likes WHERE stall=? AND who=?',b.id,v).rowsWritten;if(c){const n=this.rows('SELECT COUNT(*) n FROM likes WHERE stall=?',b.id)[0].n;if(n)this.likes[b.id]=n;else delete this.likes[b.id];this.tell({t:'l',id:b.id,n})}return json({n:this.likes[b.id]||0})}
  if(!me.id)return fail('login',401);
  if(path==='stall'){const id=str(b.id,8);if(!ALL.has(id))return fail('bad request');const d=clean(b.data);if(!d.name)return fail('bad request');if(this.limit('save'+me.id,60,600))return fail('slow down',429);
   const r=this.rows('SELECT * FROM stalls WHERE id=?',id)[0],t=JSON.stringify(d);
   if(me.admin){if(r)this.sql.exec('UPDATE stalls SET live=?,draft=NULL WHERE id=?',t,id);else this.sql.exec('INSERT INTO stalls VALUES(?,?,?,NULL,?)',id,'admin',t,Date.now())}
   else{if(r&&r.owner!==me.id)return fail('taken',409);const m=this.mine(me.id);if(m&&m.id!==id)return fail('one',409);if(!r&&LUX.has(id)&&this.desk.price>0)return fail('offer',403);
    // a visitor's stall waits here until the owner of the city has looked at it; the old version stays up meanwhile
    if(r)this.sql.exec('UPDATE stalls SET draft=? WHERE id=?',t===r.live?null:t,id);else this.sql.exec('INSERT INTO stalls VALUES(?,?,NULL,?,?)',id,me.id,t,Date.now())}
   this.changed(id);return json({my:this.mine(me.id)})}
  if(path==='empty'){const id=str(b.id,8),r=this.rows('SELECT owner FROM stalls WHERE id=?',id)[0];if(!r)return json({});if(!me.admin&&r.owner!==me.id)return fail('not allowed',403);this.drop(id);return json({})}
  if(!me.admin)return fail('not allowed',403);
  if(path==='desk'){this.setMeta('desk',JSON.stringify(cleanDesk(b)));this.step();this.tell({t:'d',desk:this.desk});return json(this.desk)}
  if(path==='review'){const id=str(b.id,8),r=this.rows('SELECT * FROM stalls WHERE id=?',id)[0];if(r?.draft){
    // approve exactly what was read: if the owner of the stall changed it since, it has to be looked at again
    if(b.ok&&JSON.stringify(b.seen)!==r.draft)return fail('changed',409);
    if(b.ok)this.sql.exec('UPDATE stalls SET live=draft,draft=NULL WHERE id=?',id);else if(r.live)this.sql.exec('UPDATE stalls SET draft=NULL WHERE id=?',id);else this.sql.exec('DELETE FROM stalls WHERE id=?',id);this.changed(id)}return json({waiting:this.waiting()})}
  if(path==='restore'){if(!Array.isArray(b.stalls)||!Array.isArray(b.users)||!Array.isArray(b.likes))return fail('bad request');this.ctx.storage.transactionSync(()=>{for(const t of['likes','stalls','users','sessions'])this.sql.exec('DELETE FROM '+t);for(const u of b.users)this.sql.exec('INSERT INTO users VALUES(?,?,?,?,?)',u.id,u.uid,u.salt,u.hash,u.at);for(const s of b.stalls)if(ALL.has(s.id))this.sql.exec('INSERT INTO stalls VALUES(?,?,?,?,?)',s.id,s.owner,s.live&&JSON.stringify(clean(JSON.parse(s.live))),s.draft&&JSON.stringify(clean(JSON.parse(s.draft))),s.at);for(const l of b.likes)this.sql.exec('INSERT OR IGNORE INTO likes VALUES(?,?)',l.stall,l.who);if(b.desk)this.setMeta('desk',JSON.stringify(cleanDesk(b.desk)))});this.step();this.count();return json({stalls:b.stalls.length})}
  return fail('not found',404)}
 waiting(){return this.rows('SELECT s.id,s.live,s.draft,u.uid FROM stalls s LEFT JOIN users u ON u.id=s.owner WHERE s.draft IS NOT NULL ORDER BY s.at').map(r=>({id:r.id,data:JSON.parse(r.draft),change:!!r.live,by:r.uid||''}))}
 drop(id){this.sql.exec('DELETE FROM stalls WHERE id=?',id);this.sql.exec('DELETE FROM likes WHERE stall=?',id);delete this.likes[id];this.changed(id)}
 // ---- people walking right now ----
 join(req,ip){if(req.headers.get('upgrade')!=='websocket')return fail('websocket',426);if(this.people.size>=MAX_ONLINE||this.limit('live'+ip,120,600))return fail('full',503);const[a,b]=Object.values(new WebSocketPair());this.ctx.acceptWebSocket(b);const p={i:crypto.randomUUID().slice(0,8),r:'',w:'kurta',m:''};b.serializeAttachment(p);this.people.set(b,{...p,s:null,ws:b,n:0,t:0});return new Response(null,{status:101,webSocket:a})}
 send(ws,o){try{ws.send(typeof o==='string'?o:JSON.stringify(o))}catch{}}
 tell(o){const t=JSON.stringify(o);for(const ws of this.people.keys())this.send(ws,t)}
 room(r,o,not){const t=JSON.stringify(o);for(const[ws,p]of this.people)if(p.r===r&&ws!==not)this.send(ws,t)}
 leave(ws,p){if(p.r){this.room(p.r,{t:'-',i:p.i,on:this.people.size},ws);p.r=''}p.s=null}
 webSocketMessage(ws,msg){const p=this.people.get(ws);if(!p||typeof msg!=='string'||msg.length>240)return;const now=Date.now();if(now-p.t>5000){p.t=now;p.n=0}if(++p.n>60){if(p.n>200)ws.close(1008,'too fast');return}
  let d;try{d=JSON.parse(msg)}catch{return}
  if(Array.isArray(d)){if(!p.r)return;p.s=[num(d[0],-3e4,3e4),num(d[1],-3e4,3e4),num(d[2],-1,12),num(d[3],-100,100),num(d[4],0,40),d[5]?1:0,num(d[6],0,1e6)];this.dirty.add(p);this.timer??=setTimeout(()=>this.flush(),200);return}
  if(d?.t!=='j'||!PLACES.has(d.p))return;const w=['kurta','saree','shirt','salwar'].includes(d.w)?d.w:'kurta',m=str(d.n,16).trim();
  if(p.r.split('#')[0]===d.p){p.w=w;p.m=m}else{this.leave(ws,p);const n={};for(const q of this.people.values())if(q.r)n[q.r]=(n[q.r]||0)+1;let k=0;while((n[d.p+'#'+k]||0)>=ROOM)k++;p.r=d.p+'#'+k;p.w=w;p.m=m;this.send(ws,{t:'r',v:this.shown().v,on:this.people.size,peers:[...this.people.values()].filter(q=>q.r===p.r&&q!==p).map(q=>({i:q.i,w:q.w,n:q.m,s:q.s}))})}
  this.keep(p);this.room(p.r,{t:'+',i:p.i,w:p.w,n:p.m,on:this.people.size},ws)}
 // the object sleeps when nobody moves; what is kept with each connection is still there when it wakes
 keep(p){try{p.ws.serializeAttachment({i:p.i,r:p.r,w:p.w,m:p.m,s:p.s})}catch{}}
 flush(){this.timer=undefined;const by={};for(const p of this.dirty)if(p.r&&p.s){(by[p.r]??=[]).push([p.i,...p.s]);this.keep(p)}this.dirty.clear();for(const r in by)this.room(r,{t:'m',m:by[r]})}
 webSocketClose(ws){const p=this.people.get(ws);this.people.delete(ws);if(p)this.leave(ws,p)}
 webSocketError(ws){this.webSocketClose(ws)}}
