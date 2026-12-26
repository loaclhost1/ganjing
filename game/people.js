// Walkers built from lofted rings with hand-set skin weights, posed by code (no animation files).
import * as THREE from 'three';
import {rng} from './textures.js';
const J=[[0,.95,0,-1],[0,1.08,0,0],[0,1.25,0,1],[0,1.5,0,2],[.185,1.42,0,2],[.232,1.14,0,4],[-.185,1.42,0,2],[-.232,1.14,0,6],[.09,.92,0,0],[.095,.5,.005,8],[-.09,.92,0,0],[-.095,.5,.005,10],[.095,.09,0,9],[-.095,.09,0,11]];
const ss=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
let Q=1; // detail: below 1 the body is built with fewer sides and rings, for people far away
class Body{constructor(){this.p=[];this.c=[];this.si=[];this.sw=[];this.i=[]}
 v(x,y,z,col,w){this.p.push(x,y,z);this.c.push(col.r,col.g,col.b);const q=w(x,y,z).filter(a=>a[1]>.001).slice(0,4),t=q.reduce((s,a)=>s+a[1],0);for(let k=0;k<4;k++){this.si.push(q[k]?q[k][0]:0);this.sw.push(q[k]?q[k][1]/t:0)}}
 // rings run bottom to top: [y, rx, rz, cx, cz, colour?]
 loft(R,col,w,n=12,fix){if(Q<1){n=Math.max(5,Math.round(n*Q));if(R.length>5)R=R.filter((r,i)=>i%2===0||i===R.length-1||r[5])}const b=this.p.length/3;for(const[y,rx,rz,cx=0,cz=0,c]of R)for(let i=0;i<n;i++){const a=i/n*6.2832;let x=cx+rx*Math.cos(a),z=cz+rz*Math.sin(a),yy=y;if(fix)[x,yy,z]=fix(x,y,z,a);this.v(x,yy,z,c||col,w)}
  for(let k=0;k<R.length-1;k++)for(let i=0;i<n;i++){const j=(i+1)%n,A=b+k*n;this.i.push(A+i,A+n+i,A+j,A+j,A+n+i,A+n+j)}
  for(const[k,f]of[[0,0],[R.length-1,1]]){const A=b+k*n;for(let i=1;i<n-1;i++)f?this.i.push(A,A+i+1,A+i):this.i.push(A,A+i,A+i+1)}}
 ball(x,y,z,rx,ry,rz,col,w,n=8,m=6){if(Q<1){if(Math.max(rx,ry)<.032)return;m=4}const R=[];for(let k=0;k<=m;k++){const t=k/m*Math.PI;R.push([y-ry*Math.cos(t),rx*Math.sin(t)+1e-4,rz*Math.sin(t)+1e-4,x,z])}this.loft(R,col,w,n)}
 strip(P,wd,col,w){const b=this.p.length/3;P.forEach(([x,y,z,wx=1,wy=0,wz=0])=>{for(const s of[-1,1])this.v(x+wx*wd*s,y+wy*wd*s,z+wz*wd*s,col,w)});for(let k=0;k<P.length-1;k++){const A=b+k*2;this.i.push(A,A+1,A+2,A+1,A+3,A+2)}}
 mesh(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(this.c,3));g.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(this.si,4));g.setAttribute('skinWeight',new THREE.Float32BufferAttribute(this.sw,4));g.setIndex(this.i);g.computeVertexNormals();return g}}
const only=b=>()=>[[b,1]],C=c=>new THREE.Color(c);
const wTorso=(x,y)=>{const a=ss(1.0,1.14,y),b=ss(1.2,1.34,y);return[[0,1-a],[1,a*(1-b)],[2,b]]};
const wLeg=s=>{const T=s>0?8:10,S=T+1;return(x,y)=>{const k=ss(.44,.56,y),h=ss(.84,.98,y);return[[S,1-k],[T,k*(1-h)],[0,h]]}};
const wArm=s=>{const U=s>0?4:6;return(x,y)=>{const k=ss(1.08,1.2,y),h=ss(1.4,1.5,y);return[[U+1,1-k],[U,k*(1-h)],[2,h]]}};
const wSkirt=long=>(x,y)=>{const h=ss(.62,.98,y),r=ss(-.09,.09,x),k=long?ss(.3,.62,y):1;return[[8,(1-h)*r*k],[10,(1-h)*(1-r)*k],[9,(1-h)*r*(1-k)],[11,(1-h)*(1-r)*(1-k)],[0,h]].sort((a,b)=>b[1]-a[1])};
export function build(o,detail=1){Q=detail;const b=new Body(),S=C(o.skin),H=C(o.hair||'#17110e'),top=C(o.top),bot=C(o.bottom),tr=C(o.trim||o.top),f=o.f?1:0;
 const legs=o.type==='saree'?null:1;
 for(const s of[1,-1]){if(legs){const w=o.type==='shirt'?1:1.14;b.loft([[.07,.052*w,.056*w,.095*s],[.12,.05*w,.055*w,.095*s],[.3,.062*w,.066*w,.095*s,-.006],[.48,.066*w,.07*w,.094*s,.006],[.52,.068*w,.072*w,.094*s,.008],...(o.type==='shirt'?[[.7,.082,.086,.092*s],[.86,.096,.1,.088*s],[.95,.09,.1,.075*s]]:[[.6,.07,.072,.09*s],[.72,.066,.068,.086*s],[.95,.06,.066,.07*s]])],bot,wLeg(s),10)}
  const sh=C(o.shoe||'#2b1a12'),wf=only(s>0?12:13);b.loft([[.0,.044,.125,.095*s,.045],[.03,.048,.13,.095*s,.045],[.065,.043,.1,.095*s,.022],[.1,.036,.048,.095*s,-.01]],sh,wf,10);
  // arm: skin below the sleeve hem, cloth above it
  const e=o.sleeve??.88,X=y=>s*(.262-(y-.8)*.115-Math.max(0,y-1.35)*.28),r=[];for(const[y,q]of[[.86,.025],[.95,.031],[1.05,.036],[1.13,.037],[1.2,.041],[1.3,.046],[1.38,.047],[1.425,.041]])r.push([y,q]);const cloth=[],bare=[];for(const[y,q]of r)(y>=e?cloth:bare).push([y,y>=e?q+.011:q,y>=e?q+.013:q+.002,X(y)]);
  if(bare.length){bare.push([e+.02,.038,.04,X(e+.02)]);b.loft(bare,S,wArm(s),8)}cloth.unshift([e-.004,cloth[0][1]+.003,cloth[0][2]+.003,X(e),0,tr]);cloth.push([1.452,.03,.036,s*.166]);cloth.push([1.466,.008,.012,s*.15]);b.loft(cloth,top,wArm(s),9);
  const wh=only(s>0?5:7);b.ball(X(.79),.79,.008,.021,.062,.036,S,wh,8,6);b.ball(X(.8)-s*.012,.815,.042,.011,.036,.012,S,wh,6,5);
  b.ball(s*.029,1.632,.0838,.0135,.0066,.0085,C('#f6f1ea'),only(3),8,5);b.ball(s*.029,1.632,.0905,.0068,.0075,.004,C('#1a0f0a'),only(3),7,4);b.strip([[s*.014,1.654,.0935,0,1],[s*.032,1.659,.091,0,1],[s*.048,1.653,.08,0,1]].map(q=>[q[0],q[1],q[2],0,1,0]),.0038,H,only(3));b.ball(s*.079,1.62,-.004,.01,.028,.017,S,only(3),6,5)}
 const w=f?[.168,.12,.128,.104,.15,.118,.15]:[.155,.108,.148,.108,.176,.114,.165];
 if(o.type==='kurta'||o.type==='salwar'){const l=o.type==='kurta'?.5:.46,fl=f?.235:.205;b.loft([[l,fl,fl*.78,0,0,tr],[l+.035,fl-.003,fl*.77,0,0,tr],[l+.04,fl-.003,fl*.765],[.68,fl-.018,fl*.7],[.84,.182,.135],[.96,w[0]+.018,w[1]+.018],[1.1,w[2]+.016,w[3]+.012]],top,wSkirt(0),18)}
 if(o.type==='saree'){b.loft([[.03,.225,.2,0,.01,tr],[.09,.222,.195,0,.01,tr],[.095,.222,.194,0,.01],[.35,.2,.172],[.6,.19,.155],[.82,.184,.146],[.96,.17,.13],[1.03,.148,.115]],bot,wSkirt(1),20,(x,y,z,a)=>{const q=1+.035*Math.sin(a*9)*(y<.9?1:0);return[x*q,y,z*q]})}
 b.loft([[.9,w[0],w[1]],[1.0,w[0]*.97,w[1]],[1.1,w[2],w[3],0,0,o.type==='saree'?S:top],[1.16,w[2]*1.02,w[3]*1.02,0,0,o.type==='saree'?S:top],[1.27,w[4]*.98,w[5]+f*.02,0,f*.012],[1.36,w[4],w[5]+f*.006,0,f*.008],[1.42,w[6]+.004,.09],[1.45,w[6]-.026,.08],[1.475,.09,.066],[1.495,.062,.06,0,0,tr]],top,wTorso,16);
 if(o.vest){const v=C(o.vest);b.loft([[.84,.212,.163],[.96,.196,.149],[1.08,.184,.137],[1.16,.176,.132],[1.28,.19,.134],[1.38,.19,.128],[1.44,.165,.098],[1.485,.082,.075]],v,wTorso,16);for(let i=0;i<5;i++)b.ball(0,1.0+i*.085,.13+.004*i,.007,.007,.005,C('#d9b25c'),wTorso,6,4)}
 if(o.type==='saree'){const c=C(o.pallu||o.bottom);for(const[k,t]of[[.105,c],[.012,tr]]){const P=[[-.17,.98,.09],[-.09,1.09,.128],[.02,1.21,.15],[.1,1.33,.14],[.14,1.44,.085],[.145,1.492,.0],[.135,1.43,-.1],[.12,1.2,-.14],[.115,.9,-.155],[.115,.62,-.165]];const off=k<.05?.105:0;b.strip(P.map(([x,y,z],i)=>{const d=i<4?[.62,-.78,0]:[1,0,0];return[x+d[0]*off,y+d[1]*off,z+(k<.05?.004*(i<6?1:-1):0),...d]}),k,t,wTorso)}}
 if(o.scarf){const c=C(o.scarf);b.loft([[1.455,.1,.09],[1.49,.105,.097],[1.52,.085,.08]],c,only(2),14);for(const s of[1,-1])b.strip([[s*.075,1.49,.085],[s*.085,1.36,.135],[s*.085,1.2,.14],[s*.08,.98+(s>0?0:.08),.142]].map(q=>[...q,1,0,0]),.045,c,wTorso)}
 b.loft([[1.42,.06,.06],[1.48,.052,.054],[1.55,.05,.054,0,.004]],S,(x,y)=>[[2,1-ss(1.44,1.52,y)],[3,ss(1.44,1.52,y)]],10);
 b.loft([[1.51,.026,.03,0,.05],[1.522,.043,.052,0,.032],[1.545,.057,.071,0,.017],[1.58,.067,.083,0,.007],[1.62,.073,.089,0,.002],[1.665,.0755,.092,0,-.002],[1.7,.071,.086,0,-.004],[1.73,.055,.066,0,-.006],[1.748,.025,.03,0,-.006]],S,only(3),14);
 b.loft([[1.594,.0145,.0105,0,.094],[1.602,.0125,.0165,0,.092],[1.615,.0085,.0125,0,.091],[1.645,.005,.005,0,.09]],S,only(3),7);b.ball(0,1.567,.0815,.021,.0055,.008,C(f?'#a8443f':'#8a4f42'),only(3),8,4);
 const hide=(x,y,z,a)=>{const front=Math.sin(a);if(front>.12&&y<1.7-(1-front)*.075)return[x*.84,y,z*.8-.004];return[x,y,z]};
 b.loft([[1.555,.066,.07,0,-.022],[1.6,.081,.09,0,-.014],[1.65,.086,.1,0,-.01],[1.7,.084,.1,0,-.007],[1.74,.069,.083,0,-.007],[1.768,.036,.044,0,-.006],[1.774,.004,.004,0,-.006]],H,only(3),16,hide);
 if(f){if(o.bun)b.ball(0,1.61,-.115,.05,.05,.042,H,only(3),10,7);else b.loft([[1.2,.05,.018,0,-.128],[1.3,.075,.03,0,-.12],[1.42,.082,.038,0,-.098],[1.55,.08,.045,0,-.068],[1.66,.074,.04,0,-.06]],H,(x,y)=>[[2,1-ss(1.32,1.5,y)],[3,ss(1.32,1.5,y)]],10);}
 if(o.mous)b.ball(0,1.5835,.0885,.024,.0055,.007,H,only(3),8,4);
 if(o.phone){const h=-(.262+.06*.115);b.loft([[.725,.036,.006,h+.002,.038],[.86,.036,.006,h+.002,.038]],C('#16181c'),only(7),8);b.loft([[.735,.03,.0015,h+.002,.0445],[.85,.03,.0015,h+.002,.0445]],C('#cfe6ff'),only(7),8)}
 if(o.glasses)for(const s of[1,-1])b.loft([[1.612,.019,.004,s*.031,.093],[1.632,.024,.004,s*.031,.093],[1.65,.02,.004,s*.031,.091]],C('#101010'),only(3),8);
 if(o.bag){const c=C(o.bag);b.loft([[.5,.04,.12,.3,.02],[.74,.045,.13,.3,.02]],c,only(5),8)}
 Q=1;return b.mesh()}
const mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.82,side:THREE.DoubleSide});
// a clay cup of tea for the right hand
let CUP;const kulhad=()=>{CUP??=[new THREE.LatheGeometry([[.001,-.045],[.026,-.045],[.031,-.018],[.033,.01],[.039,.038],[.04,.045],[.036,.045],[.033,.03]].map(q=>new THREE.Vector2(...q)),14),new THREE.MeshStandardMaterial({color:'#b5633f',roughness:.9,side:THREE.DoubleSide}),new THREE.CircleGeometry(.035,14).rotateX(-Math.PI/2).translate(0,.033,0),new THREE.MeshStandardMaterial({color:'#b57a48',roughness:.35})];const m=new THREE.Mesh(CUP[0],CUP[1]);m.add(new THREE.Mesh(CUP[2],CUP[3]));m.castShadow=true;m.rotation.order='ZXY';m.position.set(-.02,-.36,.055);return m};
export class Person{constructor(o){this.o=o;const B=J.map(()=>new THREE.Bone());J.forEach(([x,y,z,p],i)=>{if(p<0)B[i].position.set(x,y,z);else{const q=J[p];B[i].position.set(x-q[0],y-q[1],z-q[2]);B[p].add(B[i])}});
  const m=new THREE.SkinnedMesh(build(o),mat);m.add(B[0]);m.updateMatrixWorld(true);m.bind(new THREE.Skeleton(B));m.castShadow=true;m.receiveShadow=true;m.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,.9,0),1.6);this.g=new THREE.Group();this.g.add(m);m.scale.setScalar(o.h||1);this.B=B;this.ph=Math.random()*6;this.t=Math.random()*9;this.sp=0;this.air=0;this.talk=0;this.seat=null}
 // 'car' holds the wheel, 'bench' rests the hands on the knees
 sit(k){this.seat=k;const B=this.B;for(const b of B)b.rotation.set(0,0,0);B[0].position.y=.95;const c=k==='car';for(const i of[8,10])B[i].rotation.x=c?-1.32:-1.5;for(const i of[9,11])B[i].rotation.x=c?.95:1.5;B[8].rotation.z=.07;B[10].rotation.z=-.07;for(const i of[4,6])B[i].rotation.x=c?-.72:-.42;for(const i of[5,7])B[i].rotation.x=c?-.62:-.75;B[1].rotation.x=c?-.12:-.03}
 // take or put away the cup
 cup(on){if(on&&!this.mug)this.B[7].add(this.mug=kulhad());if(this.mug)this.mug.visible=on;if(!on&&this.pose==='chai')this.pose=null}
 // speed in m/s. Stride length is tied to speed so feet do not skate.
 update(dt,speed){this.t+=dt;if(this.seat){this.B[3].rotation.y=Math.sin(this.t*.5)*(this.seat==='car'?.08:.4);this.B[2].rotation.x=.012*Math.sin(this.t*1.5);return}this.sp+=(speed-this.sp)*Math.min(1,dt*9);const v=this.sp,B=this.B,w=Math.min(1,v/1.1),r=ss(5.8,8.2,v),br2=Math.min(1,Math.max(0,(v-1.4)/2.4)),A=(.43+.12*br2+.2*r)*w,st=1.5+Math.max(0,v-1.4)*.34;this.ph+=dt*v/st*6.2832;const p=this.ph,s=Math.sin(p),c=Math.cos(p),i=1-w,br=Math.sin(this.t*1.5)*i;
  const saree=this.o.type==='saree'?.68:1;
  B[8].rotation.x=-A*s*saree-.12*r;B[10].rotation.x=A*s*saree-.12*r;B[9].rotation.x=(.08+(.75+.75*r)*Math.max(0,c)*w)*saree+.1*r;B[11].rotation.x=(.08+(.75+.75*r)*Math.max(0,-c)*w)*saree+.1*r;B[12].rotation.x=-.06+.3*s*w;B[13].rotation.x=-.06-.3*s*w;
  B[4].rotation.x=A*(.8+.4*r)*s;B[6].rotation.x=-A*(.8+.4*r)*s;B[5].rotation.x=-.18-1.25*r-.18*w*Math.max(0,-s);B[7].rotation.x=-.18-1.25*r-.18*w*Math.max(0,s);B[4].rotation.z=.05+.01*br;B[6].rotation.z=-.05-.01*br;
  B[0].position.y=.95+(Math.abs(c)*.035-.022)*w*(1+r)-.02*r;B[0].rotation.y=-.1*s*w;B[1].rotation.x=.03*w+.13*r;B[2].rotation.y=.16*s*w;B[2].rotation.x=.012*br+.05*r;B[3].rotation.y=-.06*s*w+Math.sin(this.t*.4)*.25*i;B[3].rotation.x=-.1*r;
  if(this.talk){const q=Math.sin(this.t*2.1),k=Math.sin(this.t*3.3+1);B[6].rotation.x=-.55-.2*q;B[7].rotation.x=-1.15-.35*k;B[6].rotation.z=-.16}
  if(this.pose){const t=this.t;B[4].rotation.y=B[6].rotation.y=0;if(this.pose==='phone'){B[6].rotation.x=-.5;B[7].rotation.x=-1.62;B[6].rotation.z=.12;B[3].rotation.x=.34;B[3].rotation.y=.02*Math.sin(t)}
   else if(this.pose==='wave'){B[6].rotation.x=-.25;B[6].rotation.z=-2.35;B[7].rotation.x=-.25;B[7].rotation.z=-.35+.45*Math.sin(t*8.5);B[3].rotation.y=0}
   else if(this.pose==='selfie'){B[4].rotation.x=-1.62;B[4].rotation.z=.32;B[5].rotation.x=-.12;B[3].rotation.y=.28;B[3].rotation.x=-.1+.03*Math.sin(t*1.3);B[2].rotation.y=.1}
   else if(this.pose==='point'){B[4].rotation.x=-1.25;B[4].rotation.z=.75;B[5].rotation.x=-.1;B[3].rotation.y=.35}
   else if(this.pose==='chai'){const u=(t*.16)%1,k=ss(.55,.68,u)*(1-ss(.84,.97,u));B[6].rotation.x=-.42-.42*k;B[7].rotation.x=-1.42-.98*k;B[6].rotation.z=.04;B[7].rotation.z=.3+.36*k;B[3].rotation.x=-.1*k+.03;B[2].rotation.x=-.03*k}
   else if(this.pose==='stir'){B[6].rotation.x=-.62+.07*Math.sin(t*2.6);B[7].rotation.x=-.95+.09*Math.cos(t*2.6);B[6].rotation.z=.06*Math.cos(t*2.6);B[4].rotation.x=-.3;B[5].rotation.x=-1.05;B[3].rotation.x=.2;B[3].rotation.y=.35*Math.sin(t*.37)}
   if(this.pose!=='wave'&&this.pose!=='chai')B[7].rotation.z=0;this.posed=1}else if(this.posed){this.posed=0;B[7].rotation.z=0;B[3].rotation.x=0}
  if(this.mug?.visible)this.mug.rotation.z=-B[7].rotation.z,this.mug.rotation.x=-(B[6].rotation.x+B[7].rotation.x)-(this.pose==='chai'?.5*Math.max(0,-B[7].rotation.x-1.6):0);
  if(this.air>0){const a=Math.min(1,this.air);B[8].rotation.x=-.75*a;B[9].rotation.x=1.05*a;B[10].rotation.x=.12*a;B[11].rotation.x=.65*a;B[4].rotation.z=.55*a;B[6].rotation.z=-.55*a}}
 dispose(){this.g.removeFromParent();this.g.children[0].geometry.dispose()}}
// Nobody here can be told apart by religion: no caps, veils, turbans, full beards or marks on the forehead, and nobody prays.
export const WALKERS={kurta:{type:'kurta',skin:'#a86f4b',top:'#f1ece0',trim:'#d8c79a',bottom:'#f6f3ea',vest:'#6d2233',shoe:'#5a3018'},saree:{type:'saree',f:1,skin:'#a56a48',top:'#b98a2c',trim:'#e0b94e',bottom:'#8c1f3f',sleeve:1.18,bun:1,shoe:'#7a4a24',h:.96},shirt:{type:'shirt',skin:'#94603f',top:'#2f5f86',trim:'#264f70',bottom:'#25282f',sleeve:1.1,mous:0,shoe:'#eceae4'},salwar:{type:'salwar',f:1,skin:'#b27a56',top:'#1c7a72',trim:'#efd28a',bottom:'#f2ead6',scarf:'#efcf83',sleeve:1.0,shoe:'#7a4a24',h:.95}};
