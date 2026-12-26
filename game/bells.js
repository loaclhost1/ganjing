// Temple bells: they hang still, and swing while somebody makes a wish.
import * as THREE from 'three';
const SHAPE=[[0,1.72],[.16,1.7],[.5,1.42],[.68,1],[.86,.35],[1.05,0],[.97,.02]].map(([r,y])=>new THREE.Vector2(r,y));let bellG,ballG,rodG,brass;
// L: [{x,y,z,ry,len,r}], y is where the rod is fixed
export function makeBells(grp,L){bellG??=new THREE.LatheGeometry(SHAPE,20);ballG??=new THREE.SphereGeometry(.24,10,8);rodG??=new THREE.CylinderGeometry(1,1,1,6);brass??=new THREE.MeshStandardMaterial({color:'#d9a441',metalness:.8,roughness:.3,side:THREE.DoubleSide});
 const A=L.map(o=>{const g=new THREE.Group(),add=(q,x,y,sx,sy)=>{const m=new THREE.Mesh(q,brass);m.position.y=y;m.scale.set(sx,sy,sx);m.castShadow=true;g.add(m);return m};g.position.set(o.x,o.y,o.z);g.rotation.order='YXZ';g.rotation.y=o.ry;add(rodG,0,-(o.len-o.r*1.7)/2,.014,o.len-o.r*1.7);add(bellG,0,-o.len,o.r,o.r);const c=add(ballG,0,-o.len,o.r,o.r);grp.add(g);return{g,c,r:o.r}});let amp=0;
 return{update(dt,now,on){amp+=((on?1:0)-amp)*Math.min(1,dt*(on?5:.8));if(amp<.003&&!on)return;A.forEach(({g,c,r},i)=>{const a=Math.sin(now*(5.6+i%3*.55)+i*1.9);g.rotation.x=amp*.5*a;c.position.z=-amp*r*.55*a})}}}
