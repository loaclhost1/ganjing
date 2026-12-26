// Sharma Chai: the people round the tea shop, the steam, and the kulhad you can carry away.
import * as THREE from 'three';
import {Person,WALKERS} from './people.js';
import {lightH} from './festive.js';
const V=THREE.Vector3;
// steam: a few soft puffs that rise and fade over each hot thing
function makeSteam(n,max){const N=n*max,p=new Float32Array(N*3),a=new Float32Array(N*3),g=new THREE.BufferGeometry();for(let i=0;i<N;i++){a[i*3]=(i%n)/n;a[i*3+1]=Math.random()*6.28;a[i*3+2]=0}g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('a',new THREE.BufferAttribute(a,3));
 const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:{value:0},H:lightH},vertexShader:'attribute vec3 a;uniform float t,H;varying float k;void main(){float u=fract(t*.28+a.x);vec3 q=position+vec3(sin(u*5.+a.y)*.05,u*.85,cos(u*4.+a.y)*.04)*a.z;k=a.z>0.?sin(u*3.14)*(1.-u*.4):0.;vec4 v=viewMatrix*vec4(q,1.);gl_Position=projectionMatrix*v;gl_PointSize=a.z*(.1+u*.34)*projectionMatrix[1][1]*H*.5/max(.3,-v.z);}',fragmentShader:'varying float k;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(1.,.93,.86,k*.3*pow(max(0.,1.-d),1.6));}'});
 const o=new THREE.Points(g,m);o.frustumCulled=false;o.renderOrder=6;return{o,m,set(i,x,y,z,s){for(let k=0;k<n;k++){const j=i*n+k;p[j*3]=x;p[j*3+1]=y;p[j*3+2]=z;a[j*3+2]=s}g.attributes.position.needsUpdate=g.attributes.a.needsUpdate=true}}}
export function makeChai(grp,scene,W,peds,low){const C=W.chai,L=(x,z)=>W.local(C,C.ry,x,z),folk=[],T=new V,st=makeSteam(low?5:9,8);grp.add(st.o);
 const add=(o,x,z,ry,cup)=>{const p=new Person(o),[a,b]=x;p.g.position.set(a,.16,b);p.g.rotation.y=ry;p.sp=0;if(cup){p.cup(true);p.pose='chai'}grp.add(p.g);folk.push(p);return p};
 // the man who makes the tea stands behind the stove
 const boss=add({...WALKERS.shirt,top:'#e9dfc8',trim:'#e9dfc8',bottom:'#4a4038',vest:'#7a2a22',mous:1,h:.99},L(-1.5,-1.12),0,C.ry);boss.pose='stir';
 add({...WALKERS.shirt,top:'#3d6b58',trim:'#3d6b58',bottom:'#2b2d34',h:.96},L(.9,-1.15),0,C.ry-.25).talk=1;
 // people standing at the tables with a kulhad each
 const around=(t,A)=>{for(const[an,o]of A){const x=t.x+Math.sin(an)*.78,z=t.z+Math.cos(an)*.78;add(o,[x,z],0,Math.atan2(t.x-x,t.z-z)+(an%1-.5)*.4,1)}};
 around(C.tables[0],[[.7,{...WALKERS.shirt,top:'#a8452f',trim:'#a8452f'}],[3.1,{...WALKERS.salwar,top:'#c24f7c',scarf:'#f0dcb0'}],...(low?[]:[[5.1,{...WALKERS.shirt,top:'#d8c48f',trim:'#d8c48f',bottom:'#3a4356',glasses:1}]])]);
 around(C.tables[1],[[1.4,{...WALKERS.kurta,vest:null,top:'#7fa0b8',trim:'#7fa0b8'}],...(low?[]:[[4.2,{...WALKERS.saree}]])]);
 st.set(0,...(([x,z])=>[x,1.5,z])(L(-1.95,-.43)),1.5);st.set(1,...(([x,z])=>[x,1.62,z])(L(-1.43,-.36)),.8);
 let mine=0;
 return{folk,steam:st,boss,
  near:me=>{const q=W.proj(me.x,me.z,me.s);return Math.abs(q.s-C.s)<3.6&&q.l>8.9&&q.l<13},
  say(){boss.x=boss.g.position.x;boss.y=.16;boss.z=boss.g.position.z;boss.h=1;peds.bubble(boss,['लीजिए, गरमा-गरम चाय!','कुल्हड़ वाली चाय, अदरक मार के!','आइए बैठिए, चाय पीजिए','एक और? अभी लीजिए!'][mine++%4],3.4)},
  update(dt,now,cam,player,has){const d=Math.hypot(cam.x-C.x,cam.z-C.z),on=d<(low?40:70);st.o.visible=on||has;st.m.uniforms.t.value=now;if(!st.o.visible)return;let i=2;if(on)for(const p of folk)if(p.mug&&i<7){p.mug.getWorldPosition(T);st.set(i++,T.x,T.y+.07,T.z,.42)}if(has&&player.mug){player.mug.getWorldPosition(T);st.set(7,T.x,T.y+.07,T.z,player.g.visible?.42:0)}else st.set(7,0,0,0,0)}}}
