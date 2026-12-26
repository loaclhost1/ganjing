// Festival lights: strings round lamp posts and tree trunks, fairy lights in the crowns, icicles along the roofs, jhalar and paper lanterns over the road.
// Every bulb is one point in a few big batches, so tens of thousands of them cost only a few draw calls.
import * as THREE from 'three';
import * as T from './textures.js';
export const lightH={value:900}; // height of the picture in real pixels, set by main.js
const uT={value:0},uK={value:1},C=h=>new THREE.Color(h),WARM=C('#ffae45'),GOLD=C('#ffd488'),PINK=C('#ff4f93'),MINT=C('#4fe0b4'),SKY=C('#6aa8ff'),RED=C('#ff4a36'),VIO=C('#b07aff');
const PAL=[[WARM,WARM,GOLD,PINK],[WARM,GOLD,GOLD,WARM],[PINK,PINK,GOLD,WARM],[WARM,GOLD,MINT,GOLD],[GOLD,SKY,WARM,GOLD],[WARM,RED,GOLD,VIO]];
export const COL={warm:WARM,gold:GOLD,pink:PINK,mint:MINT,sky:SKY,red:RED,vio:VIO};
let mat;const material=()=>mat??=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,uniforms:{uT,uK,uH:lightH},
 vertexShader:`attribute vec3 tint;attribute vec2 ph;uniform float uT,uK,uH;varying vec3 vC;varying float vA;
void main(){vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;float d=-m.z,s=ph.y*uH*.5*projectionMatrix[1][1]/max(d,.1),p=max(s,2.6);float q=ph.x-uT*1.7;float tw=.62+.38*sin(q)+.35*pow(max(0.,sin(q*.61+ph.x*7.)),18.);
if(ph.y>.44){vec4 b=projectionMatrix*vec4(m.xy,m.z+min(.6,d*.2),1.);gl_Position.z=b.z/b.w*gl_Position.w;}gl_PointSize=min(p,90.);float f=exp(-d*d*.0000052);vA=uK*f*min(1.,s*s/(p*p)*3.)*smoothstep(.15,1.2,d);vC=tint*tw;}`,
 fragmentShader:`varying vec3 vC;varying float vA;void main(){float d=length(gl_PointCoord-.5)*2.;if(d>1.)discard;float c=smoothstep(.36,.16,d),h=pow(1.-d,2.2);vec3 k=mix(vC,vec3(1.,.88,.62)*dot(vC,vec3(.4)),c*.16);
gl_FragColor=vec4((k*(c*2.7+h*.95))*vA,clamp(c*.95+h*.22,0.,1.)*vA);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`});
export function makeFestive(low,prims,ground=.16){const R=T.rng(4242),cells=new Map(),wires=[],lan=[],posts=[],crown={},q=low?.5:1;let n=0,trees=0,poles=0;
 const dot=(x,y,z,c,ph=R()*6.3,size=.3)=>{const k=Math.floor(x/80)+','+Math.floor(z/80);let b=cells.get(k);if(!b)cells.set(k,b={p:[],c:[],h:[]});b.p.push(x,y,z);b.c.push(c.r,c.g,c.b);b.h.push(ph,size);n++};
 // where a tree's leaves are, so the bulbs sit on the outside of the crown
 const spots=name=>crown[name]??=(()=>{const a=[];for(const m of prims(name)){if(m.material.name==='bark')continue;const p=m.geometry.attributes.position;if(name==='palm'){for(let i=0;i<p.count;i+=3)if(p.getY(i)>4)a.push([p.getX(i),p.getY(i),p.getZ(i)])}else for(let i=0;i<p.count;i+=4)a.push([(p.getX(i)+p.getX(i+2))/2,(p.getY(i)+p.getY(i+2))/2,(p.getZ(i)+p.getZ(i+2))/2])}return a})();
 const helix=(x,y,z,r,h,turns,c1,c2,size=.24)=>{const m=Math.round(turns*(low?6:9));for(let i=0;i<m;i++){const t=i/m,a=t*turns*6.283;dot(x+Math.cos(a)*r,y+h*t,z+Math.sin(a)*r,c1,t*9,size);if(c2)dot(x-Math.cos(a)*r,y+h*t,z-Math.sin(a)*r,c2,t*9+3,size)}};
 // a string between two points, with n bulbs
 const line=(a,b,m,c,size=.3,sag=0)=>{for(let i=0;i<=m;i++){const t=i/m;dot(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t-sag*4*t*(1-t),a[2]+(b[2]-a[2])*t,Array.isArray(c)?c[i%c.length]:c,i*.5,size)}};
 const tree=(name,x,y,z,ry,s)=>{const L=spots(name);if(!L.length)return;const P=PAL[trees++%PAL.length],co=Math.cos(ry),si=Math.sin(ry),m=Math.round((name==='palm'?60:name==='tree1'?170:210)*q*Math.min(1.2,s+.1));helix(x,y+.35,z,(name==='palm'?.27:.2)*s+.05,(name==='palm'?5.6:3.3)*s,name==='palm'?9:7,P[0],trees%2?P[3]:null);
  for(let i=0;i<m;i++){const v=L[R()*L.length|0],k=name==='palm'?1:1.1,a=v[0]*k*s,b=v[2]*k*s;dot(x+a*co+b*si,y+v[1]*s*(name==='palm'?1:1.01),z-a*si+b*co,P[R()*4|0],undefined,.52)}};
 const F={dot,line,helix,
  // called for every asset the street puts down
  asset(name,x,y,z,ry=0,s=1){if(name==='tree1'||name==='tree2'||name==='palm')tree(name,x,y,z,ry,s);else if(name==='lamp'){const c=poles++%2?PINK:GOLD;helix(x,y+1.15*s,z,.115*s,3.15*s,10,WARM,c)}
   else if(name==='p_balus'||name==='p_plain'){const co=Math.cos(ry),si=Math.sin(ry),m=low?6:11;for(let i=0;i<m;i++){const o=(i+.5)/m*4-2,d=1+(i*7+(x|0))%3;for(let j=0;j<(low?1:d);j++)dot(x+co*o+si*.32,y-.12-j*.24,z-si*o+co*.32,j?GOLD:WARM,i*.8+j,.27)}}},
  // a curtain of lights hung across the road from two slim posts, with paper lanterns between
  span(a,b,k=0,top=7.3){const N=low?28:44,Y=t=>ground+top-1.1*4*t*(1-t),c=[GOLD,PINK,RED,MINT][k%4],dx=b.x-a.x,dz=b.z-a.z;for(const p of[a,b]){posts.push([p.x,p.z,top+.1]);helix(p.x,ground+.5,p.z,.06,top-.8,11,WARM,null,.2)}
   for(let i=0;i<=N;i++){const t=i/N,x=a.x+dx*t,z=a.z+dz*t,y=Y(t);if(i){const u=(i-1)/N;wires.push(a.x+dx*u,Y(u),a.z+dz*u,x,y,z)}if(i===0||i===N)continue;const drop=.3+.85*Math.abs(Math.sin(t*Math.PI*5)),m=Math.round(drop/(low?.26:.17));wires.push(x,y,z,x,y-drop,z);for(let j=0;j<=m;j++)dot(x,y-drop*j/m,z,j===m?c:WARM,t*9+j*.55+k,j===m?.42:.3)}
   for(let i=0;i<5;i++){const t=.1+i*.2,x=a.x+dx*t,z=a.z+dz*t,y=Y(t),d=.75+(i%2)*.45;wires.push(x,y,z,x,y-d,z);lan.push([x,y-d-.3,z,(i+k)%5,.9+((i*3+k)%3)*.16])}},
  build(scene){const pts=[];for(const b of cells.values()){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3));g.setAttribute('tint',new THREE.Float32BufferAttribute(b.c,3));g.setAttribute('ph',new THREE.Float32BufferAttribute(b.h,2));g.computeBoundingSphere();const o=new THREE.Points(g,material());o.renderOrder=4;scene.add(o);pts.push(o)}cells.clear();
   if(wires.length)scene.add(new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(wires,3)),new THREE.LineBasicMaterial({color:'#2a211c',transparent:true,opacity:.35})));
   const D=new THREE.Object3D(),inst=(g,m,L,f)=>{if(!L.length)return;const im=new THREE.InstancedMesh(g,m,L.length);L.forEach((v,i)=>{f(v,i,im);D.updateMatrix();im.setMatrixAt(i,D.matrix)});im.computeBoundingSphere();scene.add(im);return im};
   inst(new THREE.CylinderGeometry(.035,.055,1,8).translate(0,.5,0),new THREE.MeshStandardMaterial({color:'#0b4a37',roughness:.4,metalness:.4}),posts,([x,z,h])=>{D.position.set(x,ground,z);D.scale.set(1,h,1)});
   // paper lanterns: a ribbed ball lit from inside, a gold rim and a tassel
   const HUE=['#ff5b95','#ffa22e','#35c9a5','#ff5a3c','#a071ff'].map(C),ball=new THREE.SphereGeometry(.27,14,10);{const p=ball.attributes.position,c=[];for(let i=0;i<p.count;i++){const y=p.getY(i)/.27,a=Math.atan2(p.getZ(i),p.getX(i)),k=1-.07*Math.abs(Math.sin(a*7));p.setXYZ(i,p.getX(i)*k,p.getY(i)*.92,p.getZ(i)*k);const l=.75+.75*(1-y*y);c.push(l,l,l)}ball.setAttribute('color',new THREE.Float32BufferAttribute(c,3))}
   const at=([x,y,z,,s])=>{D.position.set(x,y,z);D.scale.setScalar(s);D.rotation.set(0,x,0)};inst(ball,new THREE.MeshBasicMaterial({vertexColors:true}),lan,(v,i,im)=>{at(v);im.setColorAt(i,HUE[v[3]].clone().multiplyScalar(1.15))});
   const trim=new THREE.BufferGeometry(),A=[],B=[];for(const[r0,r1,h,y]of[[.1,.12,.05,.24],[.12,.1,.05,-.29],[.03,.012,.3,-.6]]){const g=new THREE.CylinderGeometry(r0,r1,h,8).translate(0,y+h/2,0),o=A.length/3;A.push(...g.attributes.position.array);for(const i of g.index.array)B.push(o+i)}trim.setAttribute('position',new THREE.Float32BufferAttribute(A,3));trim.setIndex(B);trim.computeVertexNormals();inst(trim,new THREE.MeshStandardMaterial({color:'#e3b04a',roughness:.4,metalness:.4,emissive:'#c97a18',emissiveIntensity:.5}),lan,at);
   F.pts=pts;return F},
  cull(p){const m=low?190:460;for(const o of F.pts){const b=o.geometry.boundingSphere;o.visible=Math.hypot(b.center.x-p.x,b.center.z-p.z)-b.radius<m}},
  get count(){return n}};return F}
export const twinkle=t=>{uT.value=t},festiveGlow=k=>{uK.value=k};
// The warm pool of light under each lamp: one half lies on the pavement and the other down on the road, so it never cuts through wheels or feet.
export function lightPools(lamps,proj,at,ROAD,KERB,up,map){const pos=[],uv=[],ix=[],a={},b={},H=7.5;for(const p of lamps){const q=proj(p.x,p.z),d=Math.abs(q.l),sg=Math.sign(q.l)||1,near=d<ROAD+H;at(q.s,q.l,a);at(q.s,q.l+sg,b);const nx=near?b.x-a.x:1,nz=near?b.z-a.z:0,cut=near&&d>ROAD?ROAD-d:near?H:-H;
  for(const[u0,u1,y]of[[-H,cut,.03],[cut,H,KERB+up]]){if(u1-u0<.05)continue;const o=pos.length/3;for(const[u,v]of[[u0,-H],[u1,-H],[u1,H],[u0,H]]){pos.push(p.x+nx*u-nz*v,y,p.z+nz*u+nx*v);uv.push(.5+u/H/2,.5+v/H/2)}ix.push(o,o+2,o+1,o,o+3,o+2)}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({map,color:'#ff9d42',transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,opacity:0,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-.6,polygonOffsetUnits:-3}));m.frustumCulled=false;return m}
