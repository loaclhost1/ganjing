// A small building kit for monuments: arches, domes, chhatris, minarets, merged into a few meshes.
// Local axes: x to the right, y up, z towards the viewer. Whatever is built inside at(...) moves with that frame.
import * as THREE from 'three';
import {COL} from './festive.js';
export {COL};
const V3=THREE.Vector3,TAU=Math.PI*2,HP=Math.PI/2;
const BOX=new THREE.BoxGeometry(1,1,1).translate(0,.5,0),BALL=new THREE.SphereGeometry(1,14,10),CONE=new THREE.ConeGeometry(1,1,10).translate(0,.5,0),CYL={};
const cyl=(n,k)=>CYL[n+'_'+k]??=new THREE.CylinderGeometry(k,1,1,n,1).translate(0,.5,0);
const PETAL=(()=>{const g=new THREE.SphereGeometry(1,8,6),p=g.attributes.position;for(let i=0;i<p.count;i++){const y=(p.getY(i)+1)/2,k=1.15*Math.pow(1-y,.55)*(.5+.5*Math.min(1,y*4));p.setX(i,p.getX(i)*k);p.setZ(i,p.getZ(i)*k);p.setY(i,y)}g.computeVertexNormals();return g})();
const MERLON=new THREE.ExtrudeGeometry(new THREE.Shape([[-.36,0],[.36,0],[.42,.45],[.26,.72],[0,1.05],[-.26,.72],[-.42,.45]].map(p=>new THREE.Vector2(...p))),{depth:.22,bevelEnabled:false}).translate(0,0,-.11);
// half of an arch outline, foot to crown; cusps are the scallops of Lucknow's arches
function half(a,sp,rise,cusp,seg){const P=[];for(let i=0;i<=seg;i++){const t=i/seg,q=t*HP;let x=-a*Math.cos(q),y=rise*(Math.sin(q)*.84+.16*t*t*t);if(cusp){const k=1-.13*(1-Math.abs(Math.sin(cusp*Math.PI*t)));x*=k;y*=k}P.push([x,sp+y])}P[seg][0]=0;return P}
export const archLine=(a,sp,rise,cusp=0,seg=14)=>{const L=half(a,sp,rise,cusp,seg);return[...L,...L.slice(0,-1).reverse().map(([x,y])=>[-x,y])]};
export class Kit{
 constructor(){this.b={};this.S=[new THREE.Matrix4()];this.solids=[];this.decks=[];this.zones=[];this.folk=[];this.lampsAt=[];this.assets=[];this.labels=[];this.bulbs=[];this.k=new THREE.Color();this.d=new THREE.Object3D();this.d.rotation.order='YXZ'}
 get M(){return this.S[this.S.length-1]}
 at(x,y,z,ry,fn,s=1){const d=this.d;d.position.set(x,y,z);d.rotation.set(0,ry,0);d.scale.setScalar(s);d.updateMatrix();this.S.push(new THREE.Matrix4().multiplyMatrices(this.M,d.matrix));fn(this);this.S.pop();return this}
 // merge a geometry into the mesh of one material
 add(g,mat,c,m=null){const T=m?new THREE.Matrix4().multiplyMatrices(this.M,m):this.M,b=this.b[mat]??={p:[],n:[],c:[],u:[],i:[]},p=g.attributes.position,n=g.attributes.normal,o=b.p.length/3,v=new V3(),w=new V3(),N=new THREE.Matrix3().getNormalMatrix(T),K=this.k.set(c),gc=g.attributes.color;
  const j=mat==='lime'||mat==='marble'?.97+((o*7919)%61)/1000:1;for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);w.copy(v).applyMatrix4(T);b.p.push(w.x,w.y,w.z);const x=m?v.applyMatrix4(m):v,lx=x.x,ly=x.y,lz=x.z,y=w.y;w.fromBufferAttribute(n,i).applyMatrix3(N).normalize();b.n.push(w.x,w.y,w.z);if(Math.abs(w.y)>.7)b.u.push(lx,lz);else b.u.push(lx+lz,ly);
   const a=j*(y<1.6&&mat==='lime'?.8+.2*Math.max(0,y)/1.6:1);b.c.push(K.r*a*(gc?gc.getX(i):1),K.g*a*(gc?gc.getY(i):1),K.b*a*(gc?gc.getZ(i):1))}
  if(g.index)for(const i of g.index.array)b.i.push(o+i);else for(let i=0;i<p.count;i++)b.i.push(o+i);return this}
 put(g,x,y,z,sx,sy,sz,c,mat='lime',rx=0,ry=0,rz=0){const d=this.d;d.position.set(x,y,z);d.rotation.set(rx,ry,rz);d.scale.set(sx,sy,sz);d.updateMatrix();return this.add(g,mat,c,d.matrix.clone())}
 box(x,y,z,w,h,d,c,mat,ry=0){return this.put(BOX,x,y,z,w,h,d,c,mat,0,ry)}
 ball(x,y,z,r,c,mat,sy=1){return this.put(BALL,x,y,z,r,r*sy,r,c,mat)}
 cone(x,y,z,r,h,c,mat){return this.put(CONE,x,y,z,r,h,r,c,mat)}
 post(x,y,z,r,h,c,mat,n=10,k=1){return this.put(cyl(n,k),x,y,z,r,h,r,c,mat,0,n===4?Math.PI/4:n===8?Math.PI/8:0)}
 // a turned shape: rows of [radius, height]; ribs give a melon dome, from and len leave part of the ring open
 turn(P,c,mat='lime',{n=32,ribs=0,rib=.035,from=0,len=TAU,x=0,y=0,z=0,inside=false,tint=null}={}){const p=[],ix=[],col=[],m=P.length,K=new THREE.Color();for(let i=0;i<=n;i++){const a=from+len*i/n,q=ribs?1+rib*(Math.abs(Math.sin(a*ribs/2))-.5):1;for(const[j,[r,h]]of P.entries()){p.push(x+Math.sin(a)*r*q,y+h,z+Math.cos(a)*r*q);if(tint){K.set(tint(i/n,j));col.push(K.r,K.g,K.b)}}}
  for(let i=0;i<n;i++)for(let j=0;j<m-1;j++){const a=i*m+j,b=a+m;inside?ix.push(a,a+1,b,b,a+1,b+1):ix.push(a,b,a+1,b,b+1,a+1)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));if(tint)g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setIndex(ix);g.computeVertexNormals();if(len>=TAU-.001){const N=g.attributes.normal;for(let j=0;j<m;j++){const e=n*m+j,v=[0,1,2].map(k=>N.array[j*3+k]+N.array[e*3+k]),L=Math.hypot(...v)||1;for(let k=0;k<3;k++)N.array[j*3+k]=N.array[e*3+k]=v[k]/L}}return this.add(g,mat,c)}
 // a wall with n arched openings cut through it; back closes them with a darker wall
 arcade({x=0,y=0,z=0,w,h,n=1,a,sp,rise,d=.8,cusp=3,c='#e6c9a0',mat='lime',back=null,backMat='lime',seg=9,foot=0,trim=null,skip=null}){const B=w/n,S=new THREE.Shape(),go=(...p)=>S.lineTo(...p),L=archLine(a,sp,rise,cusp,cusp?Math.max(seg,cusp*3):seg);S.moveTo(-w/2,0);const holes=[];for(let i=0;i<n;i++){const o=-w/2+B*(i+.5);if(skip?.(i))continue;if(foot){const H=new THREE.Path();L.forEach(([q,r],k)=>k?H.lineTo(o+q,r+foot):H.moveTo(o-a,foot));H.lineTo(o+a,foot);H.closePath();const P=[new THREE.Vector2(o-a,foot),...L.map(([q,r])=>new THREE.Vector2(o+q,r+foot)),new THREE.Vector2(o+a,foot)];holes.push(new THREE.Path(P))}else{go(o-a,0);for(const[q,r]of L)go(o+q,r);go(o+a,0)}}
  go(w/2,0);go(w/2,h);go(-w/2,h);S.holes=holes;const g=new THREE.ExtrudeGeometry(S,{depth:d,bevelEnabled:false,curveSegments:1});g.translate(x,y,z-d);this.add(g,mat,c);if(back)this.put(BOX,x,y,z-d-.06,w,h,.05,back,backMat);
  if(trim)for(let i=0;i<n;i++){const o=x-w/2+B*(i+.5),t=.13+B*.012,W=Math.min(B*.46,a+.45),H=Math.min(h-.2,foot+sp+rise+.45);this.box(o-W,y,z+.04,t,H,.12,trim,mat);this.box(o+W,y,z+.04,t,H,.12,trim,mat);this.box(o,y+H-t,z+.04,W*2+t,t,.12,trim,mat)}return this}
 // projecting eave or string course
 band(x,y,z,w,d,h,c,mat,out=.35){return this.box(x,y,z,w+out*2,h,d+out*2,c,mat)}
 merlons(x0,x1,y,z,c,mat='lime',s=.8,ry=0){const n=Math.max(1,Math.round((x1-x0)/(s*.95))),st=(x1-x0)/n;for(let i=0;i<n;i++)this.put(MERLON,x0+st*(i+.5),y,z,s,s,s,c,mat,0,ry);return this}
 merlonsZ(z0,z1,y,x,c,mat='lime',s=.8){const n=Math.max(1,Math.round((z1-z0)/(s*.95))),st=(z1-z0)/n;for(let i=0;i<n;i++)this.put(MERLON,x,y,z0+st*(i+.5),s,s,s,c,mat,0,HP);return this}
 // merlons round all four sides of a flat roof
 crown(x,y,z,w,d,c,mat='lime',s=.8){return this.merlons(x-w/2,x+w/2,y,z+d/2,c,mat,s).merlons(x-w/2,x+w/2,y,z-d/2,c,mat,s).merlonsZ(z-d/2,z+d/2,y,x-w/2,c,mat,s).merlonsZ(z-d/2,z+d/2,y,x+w/2,c,mat,s)}
 finial(x,y,z,s=1,mat='gold',c='#e8b54a'){return this.ball(x,y+.18*s,z,.26*s,c,mat).ball(x,y+.56*s,z,.17*s,c,mat).post(x,y+.6*s,z,.05*s,1*s,c,mat,6,.4).ball(x,y+.95*s,z,.1*s,c,mat)}
 dome(x,y,z,r,c,mat='lime',{ribs=0,k=1,fin=true,n=28,neck=true,gold=null}={}){const P=[[.9,0],[1,.1],[1.06,.28],[1.04,.48],[.93,.7],[.74,.9],[.5,1.07],[.27,1.2],[.1,1.32],[0,1.4]].map(([a,b])=>[a*r,b*r*k]);if(neck)this.turn([[r*1.08,-.18*r],[r*1.12,-.1*r],[r*1.02,-.02*r],[r*.9,0]],c,mat,{n,x,y,z});this.turn(P,gold||c,gold?'gold':mat,{n:ribs?ribs*4:n,ribs,x,y,z,rib:.06});if(ribs)for(let i=0;i<ribs;i++){const a=i/ribs*TAU;this.put(PETAL,x+Math.sin(a)*r*1.02,y-.02*r,z+Math.cos(a)*r*1.02,.16*r,.34*r,.07*r,c,mat,.12,a)}if(fin)this.finial(x,y+1.36*r*k,z,Math.max(.6,r*.34));return this}
 // open pavilion: n columns, a sloping eave and a dome
 chhatri(x,y,z,r,h,c,{n=8,mat='lime',dome=null,domeMat=null,gold=null,ribs=0,base=true}={}){const q=n===4?Math.SQRT2:1;if(base)this.post(x,y,z,r*1.12*q,h*.09,c,mat,n===4?4:8);for(let i=0;i<n;i++){const a=(i+.5)/n*TAU;this.post(x+Math.sin(a)*r*.86*q,y+h*.06,z+Math.cos(a)*r*.86*q,r*.1,h*.86,c,mat,6)}this.turn([[r*.7*q,h*.8],[r*.98*q,h*.8],[r*.98*q,h*.93],[r*1.42*q,h*.86],[r*1.42*q,h*.9],[r*.95*q,h*1.04],[0,h*1.06]],c,mat,{n:n===4?4:8,from:n===4?Math.PI/4:Math.PI/8,x,y,z});return this.dome(x,y+h*1.1,z,r*.82,dome||c,domeMat||mat,{gold,ribs,n:16,neck:true,fin:true})}
 minaret(x,y,z,r,h,c,{tiers=3,mat='lime',gold=null,trim=null,dome=null}={}){const t=trim||c;this.post(x,y,z,r*1.45,h*.07,c,mat,8).post(x,y+h*.07,z,r*1.6,.35,t,mat,8);const H=h*.79/tiers;for(let i=0;i<tiers;i++){const a=r*(1.1-.14*i),b=y+h*.07+H*i;this.post(x,b,z,a,H,c,mat,12,.9);this.turn([[a*.9,H*.88],[a*1.5,H*.96],[a*1.55,H],[a*1.35,H+.02]],t,mat,{n:12,x,y:b,z});this.turn([[a*1.5,H],[a*1.5,H+.55]],t,mat,{n:12,x,y:b,z});for(let k=0;k<4;k++)this.put(PETAL,x+Math.sin(k*HP)*a*.97,b+H*.32,z+Math.cos(k*HP)*a*.97,.3*r,H*.25,.08*r,'#6b5138','lime',0,k*HP)}return this.chhatri(x,y+h*.86,z,r*.92,h*.1,c,{mat,gold,dome})}
 // an eight-sided corner tower with blind arches and a chhatri on top
 turret(x,y,z,r,h,c,{tiers=3,trim,mat='lime',gold=null,dark='#8a6a48',top=true,dome=null}={}){this.post(x,y,z,r,h,c,mat,8);const H=h/tiers,w=r*Math.cos(Math.PI/8);for(let i=0;i<tiers;i++){this.post(x,y+H*(i+1)-.3,z,r*1.14,.3,trim||c,mat,8);for(let k=0;k<8;k++){const a=k/8*TAU;this.put(PETAL,x+Math.sin(a)*w,y+H*(i+.14),z+Math.cos(a)*w,r*.24,H*.66,.06,dark,'lime',0,a)}}if(top)this.chhatri(x,y+h,z,r*.86,r*1.9,c,{mat,gold,dome});return this}
 petal(x,y,z,sx,sy,sz,c,mat,rx=0,ry=0,rz=0){return this.put(PETAL,x,y,z,sx,sy,sz,c,mat,rx,ry,rz)}
 // steps rising away from the viewer, with the ramp people really walk on
 steps(x,z,w,d,h,c,mat='lime',y=0){const n=Math.max(1,Math.round(h/.17));for(let i=0;i<n;i++){const q=d*i/n;this.box(x,y,z-q-(d-q)/2,w,h*(i+1)/n,d-q,c,mat)}return this.deck(x,z-d/2,w,d,y+h,y)}
 vault(x,y,z,w,d,rise,c,mat='lime'){const P=[],Q=[],ix=[],n=18;for(const f of[1,-1]){const o=P.length/3;for(let i=0;i<=n;i++){const a=Math.PI*i/n,L=Math.hypot(Math.cos(a)/d*2,Math.sin(a)/rise);for(const e of[-.5,.5]){P.push(x+e*w,y+Math.sin(a)*rise,z+Math.cos(a)*d/2);Q.push(0,f*Math.sin(a)/rise/L,f*Math.cos(a)/d*2/L)}}for(let i=0;i<n;i++){const a=o+i*2;f>0?ix.push(a,a+1,a+2,a+1,a+3,a+2):ix.push(a,a+2,a+1,a+1,a+2,a+3)}if(mat==='lime'||mat==='clear')break}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(Q,3));g.setIndex(ix);return this.add(g,mat,c)}
 // ---- things people touch ----
 rect(x,z,w,d){const e=this.M.elements,s=Math.hypot(e[0],e[2]),v=new V3(x,0,z).applyMatrix4(this.M);return{x:v.x,z:v.z,y:v.y,c:e[0]/s,n:-e[2]/s,hw:w/2*s,hd:d/2*s}} // c, n: cosine and sine of the turn
 solid(x,z,w,d,low=0){this.solids.push({...this.rect(x,z,w,d),low});return this}
 pillar(x,z,r,low=0){const q=this.rect(x,z,r*2,r*2);this.solids.push({x:q.x,z:q.z,r:q.hw,low});return this}
 deck(x,z,w,d,y0,y1=y0){const q=this.rect(x,z,w,d);this.decks.push({...q,a:q.y+y0,b:q.y+y1});return this} // a: height at the far edge, b: at the near edge
 zone(x,z,w,d){this.zones.push(this.rect(x,z,w,d));return this}
 round(x,z,r){const q=this.rect(x,z,r*2,r*2);this.zones.push({x:q.x,z:q.z,r:q.hw});return this}
 who(x,z,ry,clip='idle',kind=null){const q=this.rect(x,z,1,1);this.folk.push({x:q.x,z:q.z,ry:Math.atan2(q.n,q.c)+ry,clip,kind});return this}
 light(x,y,z){this.lampsAt.push(new V3(x,y,z).applyMatrix4(this.M));return this}
 // festival bulbs: one, a straight string, or a string that follows a list of points [x,y]
 bulb(x,y,z,c=COL.warm,ph=undefined,size=.42){const v=new V3(x,y,z).applyMatrix4(this.M);this.bulbs.push([v.x,v.y,v.z,c,ph,size]);return this}
 string(x0,y0,z0,x1,y1,z1,gap=.6,c=[COL.warm,COL.gold],sag=0,size=.42){const n=Math.max(1,Math.round(Math.hypot(x1-x0,y1-y0,z1-z0)/gap));for(let i=0;i<=n;i++){const t=i/n;this.bulb(x0+(x1-x0)*t,y0+(y1-y0)*t-sag*4*t*(1-t),z0+(z1-z0)*t,Array.isArray(c)?c[i%c.length]:c,i*.5,size)}return this}
 trace(P,z,gap=.6,c,size=.42){for(let i=0;i<P.length-1;i++)this.string(P[i][0],P[i][1],z,P[i+1][0],P[i+1][1],z,gap,c,0,size);return this}
 // bulbs down both legs and over the crown of an arch
 archBulbs(x,y,z,a,sp,rise,cusp=0,gap=.5,c,size){const L=archLine(a,sp,rise,cusp,cusp?cusp*4:14).map(([p,q])=>[x+p,y+q]);return this.trace([[x-a,y+.2],...L,[x+a,y+.2]],z,gap,c,size)}
 ring(x,y,z,r,gap=.6,c=[COL.warm,COL.gold],size=.42){const n=Math.max(6,Math.round(TAU*r/gap));for(let i=0;i<n;i++){const a=i/n*TAU;this.bulb(x+Math.sin(a)*r,y,z+Math.cos(a)*r,c[i%c.length],i*.5,size)}return this}
 // short strings hanging from an edge, long and short by turns
 fringe(x0,x1,y,z,gap=.7,c=COL.warm,tip=COL.pink,size=.4){const n=Math.max(1,Math.round((x1-x0)/gap));for(let i=0;i<=n;i++){const m=2+[0,2,4,2][i%4];for(let j=0;j<m;j++)this.bulb(x0+(x1-x0)*i/n,y-j*.3,z,j===m-1?tip:c,i*.8+j*.6,size)}return this}
 // strings running down a dome, from its top to its foot
 domeBulbs(x,y,z,r,k=1,n=12,gap=.6,c=[COL.gold,COL.warm],size=.42){const P=[[1.03,.05],[1.09,.28],[1.07,.48],[.96,.7],[.77,.91],[.53,1.08],[.3,1.21],[.13,1.33]];for(let i=0;i<n;i++){const a=(i+.5)/n*TAU,s=Math.sin(a)*r,o=Math.cos(a)*r;for(let j=0;j<P.length-1;j++){const[p,q]=P[j],[u,v]=P[j+1],m=Math.max(1,Math.round(Math.hypot(u-p,v-q)*r/gap));for(let t=0;t<m;t++){const f=t/m,w=p+(u-p)*f;this.bulb(x+s*w,y+(q+(v-q)*f)*r*k,z+o*w,c[i%c.length],j*3+t*.6,size)}}}return this}
 wrap(x,y,z,r,h,turns,c1=COL.warm,c2=null,size=.3){const m=Math.round(turns*8);for(let i=0;i<m;i++){const t=i/m,a=t*turns*TAU;this.bulb(x+Math.cos(a)*r,y+h*t,z+Math.sin(a)*r,c1,t*9,size);if(c2)this.bulb(x-Math.cos(a)*r,y+h*t,z-Math.sin(a)*r,c2,t*9+3,size)}return this}
 asset(n,x,y,z,ry=0,s=1,tint=null){const q=this.rect(x,z,1,1);this.assets.push([n,q.x,q.y+y,q.z,Math.atan2(q.n,q.c)+ry,s*q.hw*2,tint]);return this}
 label(t,x,y,z,w,h,ry=0,glow=.6){const q=this.rect(x,z,1,1);this.labels.push([t,q.x,q.y+y,q.z,Math.atan2(q.n,q.c)+ry,w,h,glow]);return this}
 meshes(scene,mats){for(const[k,b]of Object.entries(this.b)){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(b.n,3));g.setAttribute('color',new THREE.Float32BufferAttribute(b.c,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(b.u,2));g.setIndex(b.i);g.computeBoundingSphere();const m=new THREE.Mesh(g,mats[k]||mats.lime);m.castShadow=!/glow|lamp|clear|water|grass/.test(k);m.receiveShadow=true;if(k==='clear')m.renderOrder=3;m.name=k;scene.add(m)}return this}}
