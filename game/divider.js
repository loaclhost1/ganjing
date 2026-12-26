// The low divider in the middle of a road. It has broken gaps to walk or drive through, a car can climb over it anywhere, and the posts on it bend and come back up.
import * as THREE from 'three';
import * as T from './textures.js';
export const HIGH=.26;
// cut every long stretch into shorter ones with a gap between
export const broken=(med,every=34,gap=6)=>{const out=[];for(const[a,b]of med){const n=Math.max(1,Math.round((b-a)/every)),L=(b-a-gap*(n-1))/n;if(L<8){out.push([a,b]);continue}for(let i=0;i<n;i++){const s=a+i*(L+gap),j=i?Math.sin(s*12.9)*1.1:0;out.push([s+j,s+L+(i<n-1?Math.sin((s+L+gap)*12.9)*.6:0)])}}return out};
export function makeDivider({scene,at,strip,segs,w=.3,mK,mKg,prims,M,post='bollard',step=2.4,size=1}){const R=T.rng(515),D=new THREE.Object3D(),posts=[],rub=[],p=[],ix=[];
 for(const[a,b]of segs){for(const e of[-1,1])strip(e*w,e*(w+.001),0,HIGH,mK,a,b,3,.5);strip(-w,w,HIGH,HIGH,mKg,a,b);
  for(let s=a+(step>4?2.2:.8);s<b-.5;s+=step){const q=at(s,0,{});posts.push({x:q.x,z:q.z,a:Math.atan2(q.tx,q.tz)+(step>4?R()*6:0),t:0,v:0,ax:0,az:1,hold:0})}
  // broken ends: a rough slope down to the road, and a few lumps of concrete that fell off
  for(const[s,d]of[[a,-1],[b,1]]){let k=p.length/3;const n=5;for(let i=0;i<=n;i++){const l=-w+2*w*i/n,o=at(s,l,{}),f=at(s+d*(.25+R()*.75),l+(R()-.5)*.08,{});p.push(o.x,HIGH,o.z,f.x,.004+R()*.05,f.z)}for(let i=0;i<n;i++){const q=k+i*2;d>0?ix.push(q,q+1,q+2,q+1,q+3,q+2):ix.push(q,q+2,q+1,q+1,q+2,q+3)}
   for(let i=0;i<7;i++){const o=at(s+d*(.35+R()*2.1),(R()-.5)*(w*2+1.1),{});rub.push([o.x,.02,o.z,.05+R()*.13,R()*6])}}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(p.length/3*2),2));g.setIndex(ix);const flat=g.toNonIndexed();flat.computeVertexNormals();const rough=new THREE.MeshStandardMaterial({color:'#8f887e',roughness:1,side:THREE.DoubleSide}),e=new THREE.Mesh(flat,rough);e.receiveShadow=true;scene.add(e);
 {const q=new THREE.DodecahedronGeometry(1,0),im=new THREE.InstancedMesh(q,rough,rub.length);rub.forEach(([x,y,z,s,a],i)=>{D.position.set(x,y+s*.2,z);D.rotation.set(a,a*2,a*3);D.scale.set(s*1.3,s*.7,s);D.updateMatrix();im.setMatrixAt(i,D.matrix)});im.castShadow=im.receiveShadow=true;im.computeBoundingSphere();scene.add(im)}
 const ims=prims(post).map(q=>{const im=new THREE.InstancedMesh(q.geometry,M[q.material.name]||M.trim,posts.length);im.frustumCulled=false;im.receiveShadow=true;scene.add(im);return im}),tilt=new THREE.Quaternion(),turn=new THREE.Quaternion(),Y=new THREE.Vector3(0,1,0),ax=new THREE.Vector3();
 const set=(o,i)=>{D.position.set(o.x,HIGH,o.z);D.scale.setScalar(size);D.quaternion.copy(tilt.setFromAxisAngle(ax.set(o.ax,0,o.az),o.t)).multiply(turn.setFromAxisAngle(Y,o.a));D.updateMatrix();for(const im of ims){im.setMatrixAt(i,D.matrix);im.instanceMatrix.needsUpdate=true}};posts.forEach(set);
 const inside=(s,l,e=0)=>Math.abs(l)<w+e&&segs.some(m=>s>m[0]-e&&s<m[1]+e),heavy=post!=='bollard';
 return{segs,w,posts,inside,lift:(s,l)=>inside(s,l)?HIGH:0,
  // posts under the car go down away from it, then come back up
  update(dt,car){const co=Math.cos(car.ry),si=Math.sin(car.ry);let hit=0;posts.forEach((o,i)=>{const dx=o.x-car.x,dz=o.z-car.z;if(dx*dx+dz*dz<12){const lx=dx*co-dz*si,lz=dx*si+dz*co;if(Math.abs(lx)<1.02&&Math.abs(lz)<2.5){if(!o.hold)hit++;o.hold=heavy?5:1.1;const d=car.v>=0?1:-1,fx=si*d,fz=co*d;if(o.t<.3){o.ax=fz;o.az=-fx}o.t+=(1.42-o.t)*Math.min(1,dt*22);o.v=0;set(o,i);return}}
    if(!o.hold&&o.t===0)return;o.hold=Math.max(0,o.hold-dt);if(o.hold){return}o.v+=(-o.t*90-o.v*7)*dt;o.t+=o.v*dt;if(Math.abs(o.t)<.004&&Math.abs(o.v)<.05)o.t=o.v=0;set(o,i)});return hit}}}
