// The public version's own server: stalls, logins, appreciations and the other people walking.
// On claude.ai this file does nothing, there the page uses Claude's own storage (see stalls.js and live.js).
import {cleanDesk} from './stalls.js';
const LOCAL=/^(localhost|127\.0\.0\.1)$/.test(location.hostname),get=k=>{try{return localStorage.getItem('lko.'+k)||''}catch{return''}},put=(k,v)=>{try{v?localStorage.setItem('lko.'+k,v):localStorage.removeItem('lko.'+k)}catch{}};
let code=get('key'),visitor=get('visitor');if(!/^[0-9a-f]{36}$/.test(visitor)){visitor=[...crypto.getRandomValues(new Uint8Array(18))].map(b=>b.toString(16).padStart(2,'0')).join('');put('visitor',visitor)}
async function call(path,body,wait=9000){const r=await fetch('/api/'+path,{method:body?'POST':'GET',headers:{'x-visitor':visitor,...(body?{'content-type':'application/json'}:{}),...(code?{authorization:'Bearer '+code}:{})},body:body&&JSON.stringify(body),signal:AbortSignal.timeout(wait)}),j=await r.json().catch(()=>null);if(!r.ok||!j)throw Error(j?.error||'server');return j}
// null when this is not the public version. When the server cannot be reached, the last saved copy of the stalls is shown.
export async function connect(){if(window.claude?.use)return null;let state,me={},ok=true;try{[state,me]=await Promise.all([call('state',null,5000),call('me',null,5000)])}catch(e){if(LOCAL)return null;ok=false;console.warn('server',e.message);state=await fetch('saved.json').then(r=>r.json()).catch(()=>({}))}
 if(code&&ok&&!me.id){code='';put('key','')}
 return{state:{stalls:{},likes:{},held:[],desk:{},...state},me,ok,room:()=>makeRoom(ok),hear:null}}
export function netStore(net,onChange,onDesk,isLux,onLikes){const S=net.state,held=new Set(S.held);let me=net.me,liked=new Set(me.liked),desk=cleanDesk(S.desk),price=desk.price;
 const tell=()=>{const o={...S.stalls};if(me.my)o[me.my.id]={...me.my.data,at:S.stalls[me.my.id]?.at};onChange(o)};
 const fresh=async()=>{const s=await call('state');Object.assign(S,s);held.clear();for(const h of s.held)held.add(h);desk=cleanDesk(s.desk);if(desk.price!==price){price=desk.price;onDesk(desk)}tell();onLikes(S.likes)};
 net.hear=m=>{if(m.t==='r'){if(m.v!==S.v)fresh().catch(()=>{})}else if(m.t==='s'){S.v=m.v;if(m.d)S.stalls[m.id]=m.d;else{delete S.stalls[m.id];liked.delete(m.id)}m.held?held.add(m.id):held.delete(m.id);if(m.n)S.likes[m.id]=m.n;else delete S.likes[m.id];if(me.my?.id===m.id&&!m.d&&!m.held)me.my=null;tell();onLikes(S.likes);if(me.id&&!me.admin&&me.my?.id===m.id)again()}else if(m.t==='l'){if(m.n)S.likes[m.id]=m.n;else delete S.likes[m.id];onLikes(S.likes)}else if(m.t==='d'){desk=cleanDesk(m.desk);price=desk.price;onDesk(desk)}};
 const again=async()=>{me=await call('me');liked=new Set(me.liked);tell()};
 tell();onDesk(desk);onLikes(S.likes);
 return{ready:Promise.resolve(),hosted:true,net:true,get admin(){return!!me.admin},get myStall(){return me.my?.id||null},get uid(){return me.uid||''},get waiting(){return!!me.my?.waiting},
  can(s){if(!net.ok)return'off';if(me.admin)return'edit';if(held.has(s.id)&&me.my?.id!==s.id)return'held';if(!me.id)return'login';if(me.my&&me.my.id!==s.id)return'one';return s.lux&&price>0?'offer':'edit'},
  mine:s=>!!me.admin||me.my?.id===s.id,
  async save(id,d){if(d){const r=await call('stall',{id,data:d});me.my=r.my;if(me.admin)S.stalls[id]=d}else{await call('empty',{id});if(me.my?.id===id)me.my=null;delete S.stalls[id]}tell()},
  async saveDesk(d){await call('desk',cleanDesk(d))},
  // {id,pass}, with make for a new one, with stall when it has to be the login that stall belongs to
  async login(who){const r=await call('login',who);code=r.key;put('key',code);await again()},
  async logout(){await call('logout',{}).catch(()=>{});code='';put('key','');await again()},
  likeState:id=>({n:S.likes[id]||0,on:liked.has(id),can:net.ok&&!!S.stalls[id]&&(me.admin||me.my?.id!==id)}),
  async like(id,on){on?liked.add(id):liked.delete(id);S.likes[id]=Math.max(0,(S.likes[id]||0)+(on?1:-1));onLikes(S.likes);try{S.likes[id]=(await call('like',{id,on})).n}catch(e){on?liked.delete(id):liked.add(id);S.likes[id]=Math.max(0,S.likes[id]+(on?-1:1));throw e}finally{onLikes(S.likes)}},
  queue:async()=>{const r=await call('me');me=r;return r.waiting||[]},review:async(id,ok,seen)=>(await call('review',{id,ok,seen})).waiting,backup:()=>call('backup'),
 }}
// the live line, with the same few calls as Claude's room: presence(mine) and onPeers(everyone)
function makeRoom(ok){let ws=null,cb=()=>{},peers=new Map(),total=1,sent='',tries=0,next=0,joined='';const on={msg:null};
 const tell=()=>cb({total,peers:[...peers.values()]}),peer=(i,w,n,s)=>({peer:i,w,n,presence:s?{x:s[0],z:s[1],y:s[2],ry:s[3],sp:s[4],c:!!s[5],g:s[6],w,n}:null});
 const open=()=>{next=Date.now()+Math.min(300000,4000*2**tries++);const s=ws=new WebSocket(location.origin.replace(/^http/,'ws')+'/api/live');joined='';s.onopen=()=>{tries=0};
  s.onmessage=e=>{let m;try{m=JSON.parse(e.data)}catch{return}if(m.on)total=m.on;if(m.t==='r'){peers=new Map(m.peers.map(p=>[p.i,peer(p.i,p.w,p.n,p.s)]));tell();on.msg?.(m)}else if(m.t==='+'){const o=peers.get(m.i);const q=peer(m.i,m.w,m.n,null);if(o?.presence)q.presence={...o.presence,w:m.w,n:m.n};peers.set(m.i,q);tell()}else if(m.t==='-'){peers.delete(m.i);tell()}else if(m.t==='m'){let n=0;for(const[i,...p]of m.m){const o=peers.get(i);if(o){peers.set(i,peer(i,o.w,o.n,p));n=1}}if(n)tell()}else on.msg?.(m)};
  s.onclose=()=>{if(ws===s){ws=null;peers.clear();total=1;tell()}}};
 return{get gap(){return total>60?.6:total>25?.4:.25},get alone(){return!peers.size},get joined(){return ws?.readyState===1&&!!joined},on,onPeers(f){cb=f},async presence(p){if(!ok)return;if(!ws){if(Date.now()>next)open();return}if(ws.readyState!==1)return;const j=[p.p,p.w,p.n].join('\u0001');if(j!==joined){joined=j;sent='';ws.send(JSON.stringify({t:'j',p:p.p,w:p.w,n:p.n}))}const t=JSON.stringify([p.x,p.z,p.y,p.ry,p.sp,p.c?1:0,p.g]);if(t!==sent){sent=t;ws.send(t)}}}}
