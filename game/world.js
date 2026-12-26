// Builds the street from street.json (OpenStreetMap survey) and assets.glb (Blender kit).
// Street coordinates: s = metres along the road from Hazratganj Chauraha, l = metres from the centre line (+ is the north-east side).
import * as THREE from 'three';
import {makeFestive,lightPools} from './festive.js';
import {broken,makeDivider} from './divider.js';
import * as T from './textures.js';
export const ROAD=8.2,KERB=.16,LEN=756;
export const CATH={s:504,l:71};
export const LANDMARKS=[
 {s:17,l:-10.4,n:'Hazratganj Chauraha',h:'हज़रतगंज चौराहा',a:0,b:48},{s:47.6,l:10,n:'Sharma Chai',h:'शर्मा चाय',a:0,b:0,look:1,in:(s,l)=>l>0&&s>43&&s<57},{s:210,l:-10.5,n:'Hazratganj Market',h:'हज़रतगंज बाज़ार',a:48,b:425},
 {s:90,l:-9.7,n:'Moti Mahal',h:'मोती महल',a:0,b:0,look:-1,in:(s,l)=>l<0&&s>80&&s<100},{s:81,l:9.2,n:'Hanuman Mandir',h:'दक्षिणमुखी हनुमान मंदिर',a:0,b:0,look:1,in:(s,l)=>l>0&&s>74&&s<88},{s:229.5,l:9.6,n:'Sahu Cinema',h:'साहू सिनेमा',a:0,b:0,look:1,in:(s,l)=>l>0&&s>216&&s<243},
 {s:436,l:10.5,n:'Shahnajaf Road corner',h:'शाहनजफ़ रोड',a:425,b:464},{s:450,l:13,n:'Shahnajaf Road gully',h:'शाहनजफ़ रोड की गली',a:0,b:0,look:1,in:(s,l)=>l>12&&s>438&&s<467},{s:455,l:51,n:'Shukla Chaat House',h:'शुक्ला चाट हाउस',a:0,b:0},{s:492,l:18,n:"St Joseph's Cathedral",h:'सेंट जोसेफ़ कैथेड्रल',a:464,b:541,look:1},
 {s:556,l:-10.5,n:'Halwasiya Market',h:'हलवासिया मार्केट',a:541,b:596,look:1},{s:600,l:12,n:'Hazratganj Metro',h:'हज़रतगंज मेट्रो',a:596,b:640},{s:738,l:-10.5,n:'Mahatma Gandhi Marg',h:'महात्मा गांधी मार्ग',a:640,b:800,back:1}];
// Shop names found on the map, at their mapped spot. Everything else is invented filler, to be replaced by real tenants.
const MAPPED=[[1,16,'Cafe Coffee Day'],[1,28,'Bata'],[1,38,'Universal Booksellers'],[1,60,'UP Tourism'],[1,68,'Liberty'],[1,76,'Noorkari'],[1,90,'Curry Leaf'],[-1,54,'Reebok'],[-1,64,'Purple United'],[-1,70,'Adidas'],[-1,126,'Meena Bazaar'],[-1,92,'Moti Mahal'],[1,438,'Wildcraft'],[-1,652,'Marksmen']];
const FILL=['Awadh Chikan House','चिकन घर','Gomti Books','Shaam-e-Ganj Café','Nawabi Attar','Zardozi Lane','गंज मिष्ठान','Kulfi Corner','Tehzeeb Sarees','Ganj Opticals','Rumi Footwear','किताब घर','Lucknowi Threads','Imperial Watches','Dastkari Studio','Kesar Sweets','Mehfil Music','Old Ganj Tailors','Bagh-e-Awadh','शाम-ए-अवध','Silver Anklet','Chowk to Ganj','Paan Darbar','Residency Stationers','Mukaish Works','Ganj Electronics','Naqsh Jewels','Basant Fabrics','Tunes & Tapes','Chai Adda','नवाबी ठाठ','Gulmohar Gifts'];
// Shops inside the Shahnajaf Road gully: distance in from the main road, name, window type. Mapped names first, the last four are invented.
const GULLY=[[16,'Wildcraft',0],[20,'Sanskriti',0],[34,'Singh Electric',6],[43,'Naini Beauty Centre',7],[52,'Shukla Tea Stall',5],[26,'Awadh Stationers',1],[60,'गली गिफ्ट हाउस',4]];
const KIND={'Moti Mahal':3,'Cafe Coffee Day':5,'Bata':2,'Universal Booksellers':1,'UP Tourism':6,'Liberty':2,'Noorkari':7,'Curry Leaf':5,'Reebok':2,'Purple United':0,'Adidas':2,'Meena Bazaar':7,'Sanskriti':0,'Wildcraft':0,'Marksmen':5};
const FK=[0,0,1,5,4,7,3,3,7,6,2,1,0,4,7,3,6,0,4,7,4,0,3,1,7,6,4,7,6,5,0,1];

export function makeWorld(scene,data,gltf,low){
 const C=data.c,N=C.length,DS=6,R=T.rng(77),V=THREE.Vector3;
 const at=(s,l=0,o={})=>{let i=Math.floor(s/DS);i=Math.max(0,Math.min(N-2,i));const f=s/DS-i,a=C[i],b=C[i+1],tan=j=>{const p=C[Math.max(0,j-1)],q=C[Math.min(N-1,j+1)],d=Math.hypot(q[0]-p[0],q[1]-p[1]);return[(q[0]-p[0])/d,(q[1]-p[1])/d]};
  const t0=tan(i),t1=tan(i+1),k=Math.max(0,Math.min(1,f));let tx=t0[0]+(t1[0]-t0[0])*k,tz=t0[1]+(t1[1]-t0[1])*k;const d=Math.hypot(tx,tz);tx/=d;tz/=d;o.tx=tx;o.tz=tz;o.x=a[0]+(b[0]-a[0])*f-tz*l;o.z=a[1]+(b[1]-a[1])*f+tx*l;return o};
 const _o={};
 // inverse of at(): Newton steps from a hint are enough because the street bends gently
 const proj=(x,z,s=null)=>{if(s===null){let m=1e9;for(let i=0;i<N;i++){const d=(C[i][0]-x)**2+(C[i][1]-z)**2;if(d<m)m=d,s=i*DS}}let l=0;for(let k=0;k<5;k++){at(s,0,_o);const dx=x-_o.x,dz=z-_o.z;s+=(dx*_o.tx+dz*_o.tz)*.9;l=-dx*_o.tz+dz*_o.tx}return{s,l}};
 // ---- materials ----
 const pl=T.plaster(),std=(o)=>new THREE.MeshStandardMaterial({roughness:.8,...o}),[sw,swE]=T.sideWall();
 const M={wall:std({map:pl,color:'#fff'}),trim:std({map:pl,color:'#f3e2c6'}),walnut:std({color:'#2c170d',roughness:.45}),iron:std({color:'#0b4a37',roughness:.4,metalness:.4}),glass:std({color:'#1a2a30',roughness:.08,metalness:.6,envMapIntensity:1.5}),shutter:std({color:'#3f5f7a',roughness:.6}),dark:std({color:'#0c0c0e'}),shade:std({map:pl,color:'#b98f72'}),
  stone:std({map:T.slabs(),color:'#b0937a'}),step:std({map:pl,color:'#c9bba6'}),white:std({color:'#f4f2ec',roughness:.5}),blue:std({color:'#2f7fb8',roughness:.5}),black:std({color:'#121214',roughness:.45}),lamp:std({color:'#fff1cf',emissive:'#ffb861',emissiveIntensity:1}),paint:std({color:'#fff',roughness:.28,metalness:.25,envMapIntensity:1.2}),chrome:std({color:'#c4c6c8',roughness:.25,metalness:.9}),rubber:std({color:'#131313',roughness:.9}),
  head:std({color:'#fff',emissive:'#fff1cf',emissiveIntensity:.4,roughness:.2}),tail:std({color:'#a01010',emissive:'#ff1a10',emissiveIntensity:.4,roughness:.3}),yellow:std({color:'#e9a80f',roughness:.5}),green:std({color:'#0f6b3a',roughness:.5}),red:std({color:'#b3201c',roughness:.45}),orange:std({color:'#f04d10',emissive:'#f04d10',emissiveIntensity:.15}),wood:std({color:'#7a4a2a'}),leaf:std({color:'#4a6b2a',roughness:.95}),leaf2:std({color:'#64843a',roughness:.95}),bark:std({color:'#5b4637',roughness:1}),skin:std({color:'#a06a48'}),cloth:std({color:'#d8d2c4'}),cloth2:std({color:'#2c3a55'}),hair:std({color:'#15100e'}),steel:std({color:'#85898c',roughness:.45,metalness:.5}),seat:std({color:'#7a1c22'}),pot:std({color:'#a8583a'}),cream:std({map:pl,color:'#ffe2a4',roughness:.75,emissive:'#c98a3a',emissiveIntensity:.05}),ochre:std({color:'#c98d2c',roughness:.8,emissive:'#c9741a',emissiveIntensity:0}),chana:std({color:'#b98a4a'}),puri:std({color:'#d9a350',roughness:.6}),marigold:std({color:'#ff8a0c',roughness:.7,emissive:'#ff7a08',emissiveIntensity:0}),onion:std({color:'#a8566a',roughness:.45}),kpaint:std({color:'#3f86a8',roughness:.6}),mawn:std({color:'#efe9dd',roughness:.8,side:THREE.DoubleSide}),mred:std({color:'#8f1410',roughness:.55,side:THREE.DoubleSide}),mwhite:std({color:'#f3eee4',roughness:.35}),brass:std({color:'#c9973f',roughness:.32,metalness:.75}),gold:std({color:'#e0ac45',roughness:.35,metalness:.55,emissive:'#d98a20',emissiveIntensity:.08}),sindoor:std({color:'#f2570f',roughness:.6,emissive:'#d83a05',emissiveIntensity:.12}),saffron:std({color:'#ff7a12',roughness:.8,side:THREE.DoubleSide}),flame:std({color:'#ffd27a',emissive:'#ffb03a',emissiveIntensity:2}),tarp:std({color:'#2b5a9a',roughness:.75,side:THREE.DoubleSide}),brick:std({color:'#9c5a48'}),stripe:std({color:'#fff',roughness:.85,side:THREE.DoubleSide}),seat2:std({color:'#6d1f1d',roughness:.55}),dial:std({color:'#fff3d8',emissive:'#ffb65c',emissiveIntensity:.5}),mytail:std({color:'#a01010',emissive:'#ff1a10',emissiveIntensity:.3}),plate:std({map:T.plate('UP 32 HG 1842'),roughness:.5}),cglass:new THREE.MeshStandardMaterial({color:'#a9c2c6',roughness:.04,metalness:.3,transparent:true,opacity:.2,side:THREE.DoubleSide,depthWrite:false})};
 for(const[k,b]of[['wall',1.2],['stone',2],['trim',.8]]){M[k].bumpMap=M[k].map;M[k].bumpScale=b}
 const uNight={value:0};
 M.glass.onBeforeCompile=s=>{s.uniforms.uNight=uNight;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying float vLit;').replace('#include <begin_vertex>','#include <begin_vertex>\nvLit=0.;\n#ifdef USE_INSTANCING\nvLit=step(.52,fract(sin(dot(floor(instanceMatrix[3].xyz*3.),vec3(12.9,78.2,37.7)))*43758.5));\n#endif');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vLit;uniform float uNight;').replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vec3(1.,.66,.32)*vLit*uNight*.55;')};
 const veh=M.glass.clone();veh.onBeforeCompile=()=>{};
 const side=new THREE.MeshStandardMaterial({map:sw,emissiveMap:swE,emissive:'#fff',emissiveIntensity:0,roughness:.9,vertexColors:true});
 const roofM=std({color:'#a3968a',roughness:1});
 // ---- instancing collector: one batch per asset per 90 m of street, so off-screen parts are skipped ----
 const parts={},batch=new Map();gltf.scene.updateMatrixWorld(true);
 const prims=n=>parts[n]??=(()=>{const o=gltf.scene.getObjectByName(n),a=[];o.traverse(m=>m.isMesh&&a.push(m));return a})();
 const D=new THREE.Object3D();
 // tree crowns: leaf-cluster cards instead of the solid Blender blobs, lit as if the crown were round
 M.foliage=new THREE.MeshStandardMaterial({map:T.leaves(),alphaTest:.45,side:THREE.DoubleSide,roughness:.95,color:'#c9d3a6'});
 for(const[n,h,r,k]of[['tree1',7.5,2.7,230],['tree2',9.5,3.3,300]]){const Q=T.rng(h*10),p=[],nn=[],u=[],ix=[],a=new V,b=new V,q=new V,e=new V;const bl=[...Array(9)].map((_,i)=>{const t=i/9*6.28+Q(),d=i?r*(.35+Q()*.4):0;return[Math.cos(t)*d,h*(.7+Q()*.17)+(i?0:h*.06),Math.sin(t)*d,r*(.42+Q()*.18)]});
  for(let i=0;i<k;i++){const B=bl[i%9];q.set(Q()-.5,Q()-.42,Q()-.5).normalize();const d=B[3]*(.6+Q()*.45),c=[B[0]+q.x*d,B[1]+q.y*d*.8,B[2]+q.z*d];e.set(Q()-.5,Q()-.5,Q()-.5).normalize();a.copy(q).multiplyScalar(.6).add(e).cross(new V(Q(),1,Q())).normalize();b.copy(a).cross(e).normalize();const s=.5+Q()*.38,o=i*4;for(const[x,y]of[[-1,-1],[1,-1],[1,1],[-1,1]]){p.push(c[0]+(a.x*x+b.x*y)*s,c[1]+(a.y*x+b.y*y)*s,c[2]+(a.z*x+b.z*y)*s);const m=new V(c[0]*.5+q.x,(c[1]-h*.7)*.5+q.y+.35,c[2]*.5+q.z).normalize();nn.push(m.x,m.y,m.z);u.push((x+1)/2,(y+1)/2)}ix.push(o,o+1,o+2,o,o+2,o+3)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nn,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setIndex(ix);parts[n]=[...prims(n).filter(m=>m.material.name==='bark'),{geometry:g,material:{name:'foliage'}}]}
 const F=makeFestive(low,prims,KERB);
 const put=(n,x,y,z,ry=0,sx=1,sy=1,sz=1,tint=null,s=null)=>{F.asset(n,x,y,z,ry,sx);D.position.set(x,y,z);D.rotation.set(0,ry,0);D.scale.set(sx,sy,sz);D.updateMatrix();const k=n+'|'+Math.floor((s??proj(x,z).s)/90);let b=batch.get(k);if(!b)batch.set(k,b={n,m:[],c:[]});b.m.push(D.matrix.clone());b.c.push(tint)};
 const putS=(n,s,l,ry=0,sc=1,y=KERB)=>{const p=at(s,l,{});put(n,p.x,y,p.z,Math.atan2(p.tz*Math.sign(l||1),-p.tx*Math.sign(l||1))+ry,sc,sc,sc,null,s);return p}; // ry=0 faces the road
 const small=[],SMALL=/^(t_|k_|mithai|garland|stool|crate|ac$|pipe|bin|bench|manhole|railing|bollard|planter|gleaf|board|signal|mysteer)/,TINY=new Set(['red','marigold','green','chana','puri','onion','leaf2','blue','yellow','chrome','orange','black']);
 const awnings=[],flush=()=>{for(const b of batch.values())for(const p of prims(b.n)){const nm=p.material.name,g=p.geometry,im=new THREE.InstancedMesh(g,M[nm]||M.trim,b.m.length);if(b.n==='awning')awnings.push(im);b.m.forEach((m,i)=>{im.setMatrixAt(i,m);if(nm==='wall'||nm==='stripe')im.setColorAt(i,b.c[i]||WHITE)});const thin=/railing|bollard|bin/.test(b.n);const sm=SMALL.test(b.n);im.castShadow=!thin&&nm!=='lamp'&&nm!=='cglass'&&!(sm&&TINY.has(nm));im.receiveShadow=!thin;im.computeBoundingSphere();if(sm)small.push([im,/^(t_|k_)/.test(b.n)?95:75]);scene.add(im)}};
 const WHITE=new THREE.Color('#e3b592');
 // ---- merged geometry helper ----
 const geo=()=>({p:[],u:[],c:[],i:[]});
 const quad=(g,a,b,c,d,uv,col)=>{const k=g.p.length/3;g.p.push(...a,...b,...c,...d);g.u.push(...uv);if(col)for(let i=0;i<4;i++)g.c.push(col.r,col.g,col.b);g.i.push(k,k+1,k+2,k,k+2,k+3)};
 const mesh=(g,m,cast=true,recv=true)=>{const b=new THREE.BufferGeometry();b.setAttribute('position',new THREE.Float32BufferAttribute(g.p,3));b.setAttribute('uv',new THREE.Float32BufferAttribute(g.u,2));if(g.c.length)b.setAttribute('color',new THREE.Float32BufferAttribute(g.c,3));b.setIndex(g.i);b.computeVertexNormals();const o=new THREE.Mesh(b,m);o.castShadow=cast;o.receiveShadow=recv;scene.add(o);return o};
 // ---- ground: strips swept along the centre line ----
 const strip=(l0,l1,y0,y1,m,s0=0,s1=(N-1)*DS,step=3,uvS=1)=>{const g=geo();for(let s=s0;s<s1-.01;s+=step){const e=Math.min(s1,s+step),a=at(s,l0,{}),b=at(s,l1,{}),c=at(e,l1,{}),d=at(e,l0,{}),w=Math.hypot(l1-l0,y1-y0);quad(g,[a.x,y0,a.z],[d.x,y0,d.z],[c.x,y1,c.z],[b.x,y1,b.z],uvS===1?[l0,s,l0,e,l0+w,e,l0+w,s]:[s*uvS,0,e*uvS,0,e*uvS,1,s*uvS,1])}return mesh(g,m,false)};
 const mA=std({map:T.asphalt(),color:'#b4b2b0',roughness:.92}),mP=std({map:T.pavers(),roughness:.8}),mK=std({map:T.kerb('#d8a412','#17171a'),roughness:.7}),mKg=std({color:'#aca69c'}),mL=std({color:'#e8e6de',roughness:.7,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
 for(const[m,b]of[[mA,1.2],[mP,.7]]){m.bumpMap=m.map;m.bumpScale=b}for(const m of[mA,mP,mK,mL])m.side=THREE.DoubleSide;
 const base=new THREE.Mesh(new THREE.PlaneGeometry(3000,3000).rotateX(-Math.PI/2),std({color:'#8d7f70',roughness:1}));base.position.y=-.06;base.receiveShadow=true;scene.add(base);
 strip(-ROAD,ROAD,0,0,mA,-6,780);
 const OPEN=[[443,459]]; // Shahnajaf Road mouth, north-east side
 for(const sd of[-1,1]){const segs=sd>0?[[11,443],[459,752]]:[[11,752]];for(const[a,b]of segs){strip(sd*ROAD,sd*64,KERB,KERB,mP,a,b);strip(sd*ROAD,sd*(ROAD+.001),0,KERB,mKg,a,b);strip(sd*ROAD,sd*(ROAD+.22),KERB+.004,KERB+.004,mKg,a,b)}}
 strip(ROAD,135,0,0,mA,443,459);strip(64,108,KERB,KERB,mP,424,443);strip(64,108,KERB,KERB,mP,459,468);
 {const g=geo();for(const s of[443,459])for(let l=ROAD;l<108;l+=4){const p=at(s,l,{}),q=at(s,l+4,{}),e=s<450?.2:-.2,p2=at(s-e,l,{}),q2=at(s-e,l+4,{});quad(g,[p.x,0,p.z],[q.x,0,q.z],[q.x,KERB+.005,q.z],[p.x,KERB+.005,p.z],[0,0,1,0,1,1,0,1]);quad(g,[p.x,KERB+.005,p.z],[q.x,KERB+.005,q.z],[q2.x,KERB+.005,q2.z],[p2.x,KERB+.005,p2.z],[0,0,1,0,1,1,0,1])}mKg.side=THREE.DoubleSide;mesh(g,mKg,false)}
 const MED=broken([[14,96],[104,232],[240,440],[462,600],[608,748]]),DV=makeDivider({scene,at,strip,segs:MED,mK,mKg,prims,M});
 {const g=geo();for(let s=16;s<745;s+=6)for(const l of[-4.2,4.2]){if(s>440&&s<462)continue;const a=at(s,l-.07,{}),b=at(s,l+.07,{}),c=at(s+2.6,l+.07,{}),d=at(s+2.6,l-.07,{});quad(g,[a.x,.012,a.z],[d.x,.012,d.z],[c.x,.012,c.z],[b.x,.012,b.z],[0,0,0,1,1,1,1,0])}
  for(const s0 of[97,233,456,601])for(let l=-7.6;l<7.8;l+=.95){const a=at(s0,l,{}),b=at(s0,l+.5,{}),c=at(s0+4,l+.5,{}),d=at(s0+4,l,{});quad(g,[a.x,.013,a.z],[d.x,.013,d.z],[c.x,.013,c.z],[b.x,.013,b.z],[0,0,0,1,1,1,1,0])}mesh(g,mL,false)}
 // chauraha: open junction with a planted roundabout
 const c0=at(0,0,{}),RB={x:c0.x-c0.tx*9,z:c0.z-c0.tz*9},c9=at(764,0,{}),RE={x:c9.x,z:c9.z};
 const disc=(x,z,r,y,m)=>{const d=new THREE.Mesh(new THREE.CircleGeometry(r,48).rotateX(-Math.PI/2),m);const uv=d.geometry.attributes.uv,p=d.geometry.attributes.position;for(let i=0;i<uv.count;i++)uv.setXY(i,p.getX(i),p.getZ(i));d.position.set(x,y,z);d.receiveShadow=true;scene.add(d)};
 disc(RB.x,RB.z,46,-.004,mA);disc(RE.x,RE.z,19,-.004,mA);
 for(const[q,r]of[[RB,4.6],[RE,3.2]]){const k=new THREE.Mesh(new THREE.CylinderGeometry(r,r,.4,40,1,true),mK.clone());k.material.map=mK.map.clone();k.material.map.repeat.set(20,1);k.position.set(q.x,.2,q.z);scene.add(k);disc(q.x,q.z,r,.4,std({color:'#5d7a35',roughness:1}));for(let i=0;i<9;i++){const a=i/9*6.283;put('planter',q.x+Math.cos(a)*(r-.7),.4,q.z+Math.sin(a)*(r-.7),0,1,1,1,null,0)}}
 put('lamp',RB.x,.4,RB.z,0,1.5,1.5,1.5,null,0);put('lamp',RE.x,.4,RE.z,0,1.2,1.2,1.2,null,760);
 // ---- buildings ----
 const body=geo(),roofs=geo(),lim=[new Float32Array(LEN+40),new Float32Array(LEN+40)],obs=[],signQ=geo(),rooms=[],shops=[];
 const PAL=['#f0b48a','#eec19c','#e6a67c','#f2cda8','#dc9d78','#f3d6b4','#e9b795'].map(c=>new THREE.Color(c)),names=[...MAPPED.map(m=>m[2]),...FILL,...GULLY.map(g=>g[1]),'हलवासिया मार्केट'];
 // the far part of the gully has no surveyed buildings, so three plain ones close the view
 const extra=[[67.5,77],[78,89],[90,102]].map(([a,b],i)=>{const c=[at(427,a,{}),at(441,a,{}),at(441,b,{}),at(427,b,{})].map(p=>[p.x,p.z]);return{id:9001+i,p:c,s:[427,441],d:a,lv:2+i%2,n:null}}),blds=[...data.b,...extra];
 const labels=[],label=(x,y,z,ry,w,h,t,glow=0)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map:t,roughness:.6,transparent:true,alphaTest:.3,emissive:'#fff',emissiveMap:t,emissiveIntensity:0}));m.position.set(x,y,z);m.rotation.y=ry;m.receiveShadow=true;scene.add(m);labels.push([m.material,glow,m]);return m};
 const local=(p,ry,x,z)=>[p.x+Math.cos(ry)*x+Math.sin(ry)*z,p.z-Math.sin(ry)*x+Math.cos(ry)*z];
 const GATE=[35,41.4],KIO=[[14.8,31],[43.2,59.2]],gate=l=>l>GATE[0]&&l<GATE[1],kio=l=>KIO.some(k=>l>k[0]&&l<k[1]);
 const signT=T.signs(names),rows=signT.userData.rows;
 const signAt=(id,cx,cy,cz,nx,nz,w,h)=>{if(w<4.1)h=Math.min(h,w/4.74);const tx=nz,tz=-nx,u=(id%2)*.5+.25,v1=1-(id>>1)/rows,v0=v1-1/rows,du=Math.min(.248,w/h/8*.25),a=w/2;quad(signQ,[cx-tx*a,cy-h/2,cz-tz*a],[cx+tx*a,cy-h/2,cz+tz*a],[cx+tx*a,cy+h/2,cz+tz*a],[cx-tx*a,cy+h/2,cz-tz*a],[u-du,v0,u+du,v0,u+du,v1,u-du,v1])};
 const SKIP=new Set([753598657%1e6,599435,599434,599433,599432,599471]);let fi=0,motiAt=null;const circ=[],bunt=[],shade=geo();
 const setLim=(sd,s,v)=>{const a=lim[sd>0?1:0],i=Math.round(s);if(i>=0&&i<a.length&&(a[i]===0||v<a[i]))a[i]=v};
 blds.forEach((b,bi)=>{if(SKIP.has(b.id))return;const gully=(b.id>=599440&&b.id<=599447)||b.id>9000;const P=b.p,n=P.length;let ar=0;for(let i=0;i<n;i++){const p=P[i],q=P[(i+1)%n];ar+=p[0]*q[1]-q[0]*p[1]}const or=ar>0?1:-1,d=Math.abs(b.d),sd=Math.sign(b.d),row=d<31&&!(b.id>=599441&&b.id<=599447);
  const h=R(),hal=b.id===599454,mid=(b.s[0]+b.s[1])/2,her=row&&!hal&&!gully&&b.id!==599485&&(b.id===918827||b.id===666775||(b.s[0]<120?h<.75:h<.45)),fl=b.lv?Math.min(6,b.lv):hal?4:her?2+(R()<.4?1:0):row?2+Math.floor(R()*3):2+Math.floor(R()*3),H=KERB+4.5+(fl-1)*3.8,tint=PAL[Math.floor(R()*PAL.length)],up=her||(gully&&h<.5)?'u_arch':h>.8||hal?'u_modern':'u_flat',par=her?'p_balus':'p_plain';
  let cx=0,cz=0,rad=0;P.forEach(p=>{cx+=p[0]/n;cz+=p[1]/n});P.forEach(p=>rad=Math.max(rad,Math.hypot(p[0]-cx,p[1]-cz)));circ.push([cx,cz,rad]);
  let u=0;for(let i=0;i<n;i++){let p=P[i],q=P[(i+1)%n];const L=Math.hypot(q[0]-p[0],q[1]-p[1]);if(L<.2)continue;let nx=(q[1]-p[1])/L*or,nz=-(q[0]-p[0])/L*or;const mx=(p[0]+q[0])/2,mz=(p[1]+q[1])/2,pr=proj(mx,mz,mid),o=at(pr.s,0,{}),sg=Math.sign(pr.l);
   const f=nx*(o.tz*sg)+nz*(-o.tx*sg);
   const gf=gully&&nx*o.tx+nz*o.tz>.6;
   if(((row&&f>.6&&Math.abs(pr.l)<d+10)||gf)&&L>2.4){ // street front: dress it with the kit
    const k=Math.max(1,Math.round(L/4)),w=L/k,ry=Math.atan2(nx,nz),tx=nz,tz=-nx,X=j=>mx+tx*((j+.5)*w-L/2),Z=j=>mz+tz*((j+.5)*w-L/2),sx=w/4;
    for(let j=0;j<k;j++){const x=X(j),z=Z(j);put(her?'g_arcade':'g_modern',x,KERB,z,ry,sx,1,1,tint,pr.s);for(let y=1;y<fl;y++)put(her&&y===1&&k>2&&j%3===1?'u_balc':up,x,KERB+4.5+(y-1)*3.8,z,ry,sx,1,1,tint,pr.s);put(par,x,H,z,ry,sx,1,1,tint,pr.s);for(let y=1;y<fl;y++){const yy=KERB+4.5+(y-1)*3.8;if(R()<(her?.05:.3)&&!(her&&y===1)){const o=(R()<.5?-1:1)*.85*sx;put('ac',x+tx*o,yy+.24,z+tz*o,ry,1,1,1,null,pr.s)}if(j===0&&!her)put('pipe',x-tx*(w/2-.42),yy,z-tz*(w/2-.42),ry,1,1,1,null,pr.s)}
     if(her)for(let q=0;q<4;q++){const o=(q/4-.375)*w;bunt.push(x+tx*o+nx*.12,H+1.62-(q%2)*.05,z+tz*o+nz*.12)}
     if(her)obs.push({x:x-tx*w/2+nx*-.25,z:z-tz*w/2+nz*-.25,r:.28});
     const D0=her?-2.86:-.5;rooms.push({x:x+nx*D0,z:z+nz*D0,ry,w:her?2.5*sx:3.44*sx,h:her?3.25:2.4,y:her?1.63:1.55,j,shop:shops.length+Math.floor(j/2)})}
    // group bays into shops of one or two bays and give each a signboard
    for(let j=0;j<k;j+=2){const m=Math.min(2,k-j),jx=j+(m-1)/2,x=X(jx),z=Z(jx),q=proj(x,z,pr.s);let id=-1,gk=-1;if(gf)GULLY.forEach((a,ii)=>{if(!a[3]&&Math.abs(a[0]-q.l)<4&&(gk<0||Math.abs(a[0]-q.l)<Math.abs(GULLY[gk][0]-q.l)))gk=ii});if(gk>=0){GULLY[gk][3]=1;id=MAPPED.length+FILL.length+gk}else if(!gf)MAPPED.forEach((a,ii)=>{if(!a[3]&&a[0]===sg&&Math.abs(a[1]-q.s)<7&&(id<0||Math.abs(a[1]-q.s)<Math.abs(MAPPED[id][1]-q.s)))id=ii});if(gk>=0);else if(id>=0)MAPPED[id][3]=1;else id=MAPPED.length+(fi++*7)%FILL.length;
     if(!her&&(R()<.42||gf)&&names[id]!=='Moti Mahal'){const c=new THREE.Color(['#b3322c','#1f6b4c','#c98a1b','#27507f'][R()*4|0]);for(let e=0;e<m;e++)put('awning',X(j+e),KERB,Z(j+e),ry,sx,1,1,c,pr.s)}
     const moti=names[id]==='Moti Mahal';if(moti)motiAt=[x,z,ry,m*w,pr.s];const out=her?.13:.235;if(!moti)signAt(id,x+nx*out,KERB+3.84,z+nz*out,nx,nz,m*w-.24,.84);shops.push({s:q.s,l:q.l,name:names[id],kind:gk>=0?GULLY[gk][2]:id<MAPPED.length?KIND[names[id]]:FK[id-MAPPED.length],heritage:her,nx,nz,x,z})}
    if(!gf)for(let a=0;a<=L;a+=.5){const e=proj(p[0]+(q[0]-p[0])*a/L,p[1]+(q[1]-p[1])*a/L,pr.s);setLim(sg,e.s,Math.abs(e.l)+(her?2.2:-.45))}
    {const a=[p,q],s0=(q[0]-p[0])*tx+(q[1]-p[1])*tz>0?a:[q,p],[A,B]=s0,y=KERB+.02,d0=her?-2.55:0,d1=d0+1.5;quad(shade,[A[0]+nx*d0,y,A[1]+nz*d0],[B[0]+nx*d0,y,B[1]+nz*d0],[B[0]+nx*d1,y,B[1]+nz*d1],[A[0]+nx*d1,y,A[1]+nz*d1],[0,0,1,0,1,1,0,1])}
    u+=L;continue}
   // plain side and back walls
   if(or<0){}else[p,q]=[q,p];const y1=H+(row?.85:.7);quad(body,[p[0],0,p[1]],[q[0],0,q[1]],[q[0],y1,q[1]],[p[0],y1,p[1]],[u,-.7,u+L,-.7,u+L,y1-.7,u,y1-.7],tint);u+=L}
  const sh=P.map(p=>new THREE.Vector2(p[0],p[1])),tri=THREE.ShapeUtils.triangulateShape(sh,[]),k0=roofs.p.length/3;P.forEach(p=>{roofs.p.push(p[0],H+.02,p[1]);roofs.u.push(p[0],p[1])});tri.forEach(t=>{const[a,q,c]=t,A=P[a],B=P[q],E=P[c],cr=(B[0]-A[0])*(E[1]-A[1])-(B[1]-A[1])*(E[0]-A[0]);roofs.i.push(k0+a,...(cr>0?[k0+c,k0+q]:[k0+q,k0+c]))});
  if(rad>5)tanks.push([cx,H,cz,R()]);
  if(hal){const p=at(561,15.4,{});put('halwasiya',p.x,KERB,p.z,Math.atan2(p.tz,-p.tx),1,1,1,new THREE.Color('#f3d6a8'),561);const m=new THREE.Mesh(new THREE.PlaneGeometry(8.4,1.5),new THREE.MeshStandardMaterial({map:T.banner('हलवासिया मार्केट',1024,180,'#efd3a6','#5a2c17','Rozha One')}));const q=at(561,15.4-.83,{});m.position.set(q.x,15.6,q.z);m.rotation.y=Math.atan2(p.tz,-p.tx);scene.add(m);
   signAt(names.length-1,at(561,14.35,_o).x,KERB+3.8,at(561,14.35,_o).z,p.tz,-p.tx,6.4,.84);const nx=p.tz,nz=-p.tx;for(let k=0;k<3;k++){const x=p.x+nz*(k-1)*4.2+nx*.64,z=p.z-nx*(k-1)*4.2+nz*.64;rooms.push({x,z,ry:Math.atan2(nx,nz),w:3.7,h:2.8,y:1.6,shop:shops.length});shops.push({s:561+(k-1)*4.2,l:14.7,name:'हलवासिया मार्केट',kind:[7,4,1][k],nx,nz,x,z})}for(let s=553;s<570;s++)setLim(1,s,13.9)}
 });
 function tanksInit(){const g=new THREE.CylinderGeometry(.62,.62,1.3,12),im=new THREE.InstancedMesh(g,M.black,tanks.length*2);let i=0;for(const[x,y,z,r]of tanks)for(const k of[-1,1]){D.position.set(x+k*(.8+r),y+1,z+k*r*2);D.rotation.set(0,0,0);D.scale.setScalar(.85+r*.4);D.updateMatrix();im.setMatrixAt(i++,D.matrix)}im.castShadow=true;scene.add(im)}
 // hazy skyline behind the first rows
 for(let i=0;i<(low?90:170);i++){const s=-150+R()*1080,sd=R()<.5?-1:1,l=sd*(92+R()*230),p=s<0?{x:c0.x-c0.tx*-s-c0.tz*l,z:c0.z-c0.tz*-s+c0.tx*l,tx:c0.tx,tz:c0.tz}:at(s,l,{});const w=7+R()*13,dd=7+R()*12,H=7+R()*R()*24,r=Math.hypot(w,dd);if(circ.some(c=>Math.hypot(c[0]-p.x,c[1]-p.z)<c[2]+r))continue;if(sd>0&&s>415&&s<550&&l<138)continue;const t=PAL[R()*7|0],q=[[-w,-dd],[w,-dd],[w,dd],[-w,dd]].map(([a,b])=>[p.x+p.tx*a-p.tz*b,p.z+p.tz*a+p.tx*b]);let u=R()*8;for(let k=0;k<4;k++){const a=q[(k+1)%4],b=q[k],L=k%2?2*dd:2*w;quad(body,[a[0],0,a[1]],[b[0],0,b[1]],[b[0],H,b[1]],[a[0],H,a[1]],[u,0,u+L,0,u+L,H,u,H],t);u+=L}const k0=roofs.p.length/3;q.forEach(v=>{roofs.p.push(v[0],H,v[1]);roofs.u.push(0,0)});roofs.i.push(k0,k0+2,k0+1,k0,k0+3,k0+2)}
 side.side=THREE.DoubleSide;roofM.side=THREE.DoubleSide;mesh(body,side);mesh(roofs,roofM,false);tanksInit();
 {const m=new THREE.MeshBasicMaterial({map:T.footShade(),transparent:true,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3});mesh(shade,m,false,false)}
 // ---- cathedral, metro, end barriers ----
 const cp=at(CATH.s,CATH.l,{}),cry=Math.atan2(cp.tz,-cp.tx);put('cathedral',cp.x,KERB,cp.z,cry,1,1,1,null,CATH.s);
 const yardM=std({map:T.yard(),roughness:.9});yardM.side=THREE.DoubleSide;strip(13.5,106,KERB+.012,KERB+.012,yardM,468,540);
 const cax={x:-cp.tx,z:-cp.tz}; // local +x of the cathedral in world space
 const cl=(x,z)=>{const dx=x-cp.x,dz=z-cp.z,ox=Math.sin(cry),oz=Math.cos(cry);return{a:dx*oz-dz*ox,o:dx*ox+dz*oz}}; // a = across, o = outward from the front wall
 const stairW=o=>9.0-4.6*Math.min(1,(15-o)/11.4);
 putS('metro',612,15.2,0);for(let s=605;s<620;s++)setLim(1,s,12.2);
 {const p=at(606.3,15.2,{}),m=new THREE.Mesh(new THREE.PlaneGeometry(4.6,.62),new THREE.MeshStandardMaterial({map:T.banner('हज़रतगंज मेट्रो  Hazratganj',1024,140,'#9f1518','#fff','Rozha One'),emissive:'#fff',emissiveIntensity:.25}));m.material.emissiveMap=m.material.map;const q=at(612,15.2-2.95,{});m.position.set(q.x,KERB+3.1,q.z);m.rotation.y=Math.atan2(p.tz,-p.tx);scene.add(m)}
 // boundary walls close every gap between buildings, so only the main road is open
 for(let s=217;s<=242;s++)lim[1][s]=Math.abs(s-229.5)<5.2?17.6:21.6; // Sahu Cinema keeps its open forecourt
 const wl=geo(),wc=new THREE.Color('#e8c39c');for(const sd of[-1,1]){const a=lim[sd>0?1:0],a0=a.slice(),near=s=>{let p=0,q=0;for(let k=s;k>=0&&!p;k--)p=a0[k];for(let k=s;k<a0.length&&!q;k++)q=a0[k];return Math.min(25,Math.max(13.4,p&&p<40?p:0,q&&q<40?q:0))};for(let s=0;s<a.length;s++){if(sd>0&&s>=468&&s<540){a[s]=99;continue}if(a[s])continue;const mouth=sd>0&&s>=442&&s<468,L=mouth?103.5:s<10?14+(10-s)*2.4:near(s);a[s]=L-.5;if(s<9||s>748)continue;if(mouth){if((s-443)%3===1){const p=at(s+.5,L+.5,{});put('barricade',p.x,0,p.z,Math.atan2(p.tz,-p.tx),1.15,1.1,1,null,s)}continue}
   const p=at(s-.5,sd*L,{}),q=at(s+.5,sd*L,{}),p2=at(s-.5,sd*(L+.3),{}),q2=at(s+.5,sd*(L+.3),{}),h=2.5;const A=sd>0?[p,q]:[q,p],B=sd>0?[p2,q2]:[q2,p2];quad(wl,[A[0].x,0,A[0].z],[A[1].x,0,A[1].z],[A[1].x,h,A[1].z],[A[0].x,h,A[0].z],[s,0,s+1,0,s+1,h,s,h],wc);quad(wl,[A[0].x,h,A[0].z],[A[1].x,h,A[1].z],[B[1].x,h,B[1].z],[B[0].x,h,B[0].z],[s,0,s+1,0,s+1,.3,s,.3],wc);
   if(s%7===3&&R()<.7){const t=at(s,sd*(17+R()*7),{});if(!circ.some(c=>Math.hypot(c[0]-t.x,c[1]-t.z)<c[2]*.8))put(R()<.5?'tree1':'tree2',t.x,0,t.z,R()*6,1,1,1,null,s)}}}
 for(const s of[467.6,540.4]){for(let l=13.4;l<100;l+=2){if(s<500&&l>GATE[0]-1&&l<GATE[1]-1)continue;const p=at(s,l,{}),q=at(s,l+2,{});quad(wl,[p.x,0,p.z],[q.x,0,q.z],[q.x,2.3,q.z],[p.x,2.3,p.z],[l,0,l+2,0,l+2,2.3,l,2.3],wc)}}for(let s=467.6;s<540;s+=2){const p=at(s,106,{}),q=at(s+2,106,{});quad(wl,[p.x,0,p.z],[q.x,0,q.z],[q.x,3,q.z],[p.x,3,p.z],[s,0,s+2,0,s+2,3,s,3],wc)}
 mesh(wl,new THREE.MeshStandardMaterial({map:pl,vertexColors:true,roughness:.9,side:THREE.DoubleSide}));
 for(let i=0;i<30;i++){const a=i/30*6.283,x=RE.x+Math.cos(a)*13.6,z=RE.z+Math.sin(a)*13.6,q=proj(x,z);if(q.s<757||(q.s<764&&Math.abs(q.l)<9))continue;put('barricade',x,0,z,Math.PI/2-a+Math.PI,1.1,1.1,1,null,760)}
 for(let i=0;i<34;i++){const a=i/34*6.283,x=RB.x+Math.cos(a)*18.6,z=RB.z+Math.sin(a)*18.6,q=proj(x,z);if(q.s>2)continue;put('barricade',x,0,z,Math.PI/2-a+Math.PI,1.2,1.1,1,null,0)}
 // ---- street furniture along both kerbs ----
 const lamps=[],benches=[],inYard=s=>s>466&&s<541,mouth=s=>s>440&&s<462;
 for(const sd of[-1,1]){for(let s=20,i=0;s<748;s+=22,i++){const off=s+(sd>0?0:11);if(sd>0&&mouth(off))continue;const p=putS('lamp',off,sd*8.95,0,1);lamps.push(new V(p.x,KERB+4.8,p.z));obs.push({x:p.x,z:p.z,r:.35});
   const q=off+7.3;if(!(sd>0&&mouth(q))&&q<746){const k=i%4;if(k===0||k===2){const t=putS(sd>0&&inYard(q)?'palm':k?'tree1':'tree2',q,sd*9.5,R()*6,.72);obs.push({x:t.x,z:t.z,r:.35})}else if(k===1){const t=putS('bench',q,sd*9.5,0);benches.push({x:t.x,z:t.z,ry:Math.atan2(t.tz*sd,-t.tx*sd),s:q,l:sd*9.5});obs.push({x:t.x,z:t.z,r:.7})}else{const t=putS('planter',q,sd*9.4);obs.push({x:t.x,z:t.z,r:.45})}}
   const b=off+14;if(!(sd>0&&mouth(b))&&i%2===0&&b<746){const t=putS('bin',b,sd*9.2);obs.push({x:t.x,z:t.z,r:.3})}}
  for(let s=16;s<746;s+=2){const g=s%44;if(g>36||(g>14&&g<20)||(sd>0&&(mouth(s)||(s>494&&s<516)||(s>224&&s<234)||(s>76&&s<86)))||[97,233,601].some(c=>s>c-3&&s<c+7))continue;const p=at(s,sd*8.45,{});put('railing',p.x,KERB,p.z,Math.atan2(p.tz,-p.tx),1,1,1,null,s);obs.push({x:p.x,z:p.z,r:.42,rail:1})}}
 for(const l of[20,30,40,50,60,70,84,98])for(const s of[465.6,546.5])if(s<500?l>60:l>44)putS(l%20?'tree2':'tree1',s+R(),l,R()*6,1,0);for(let s=470;s<540;s+=11)putS('tree2',s,112+R()*10,R()*6,1.2,0);for(const l of[18,26,34,42,50,58,66])for(const s of[469.4,538.6])if(s>500||l<34||l>44)putS('planter',s,l,0,1.1);
 for(const s of[476,484,524,532])for(const l of[22,s<500?52:34,46])putS('palm',s<500?469.5:538.5,l,s,.9);
 for(const l of[24,40,56])for(const s of[471,537]){const p=putS('lamp',s,l);lamps.push(new V(p.x,KERB+4.8,p.z))}
 // ---- Sahu Cinema, Moti Mahal, the Shahnajaf Road gully and small carts ----
 const vendors=[],bulbs=[],spots=[],WOODS=new THREE.Color('#fff'),tc=a=>new THREE.Color(a[R()*a.length|0]);
 {const p=at(229.5,22.4,{}),ry=Math.atan2(p.tz,-p.tx),L=(x,y,z,w,h,t,g)=>{const[a,b]=local(p,ry,x,z);return label(a,KERB+y,b,ry,w,h,t,g)};put('sahu',p.x,KERB,p.z,ry,1,1,1,null,229);circ.push([at(229.5,31,{}).x,at(229.5,31,{}).z,14]);
  L(0,13.72,1.0,4.6,1.6,T.label([['साहू',1]],4.6,1.6,{bg:null,fg:'#c3201c'}),.9);'SAHU'.split('').forEach((c,i)=>L([-3.45,-1.15,1.15,3.45][i],i%3?16.75:16.35,.42,.95,1.05,T.label([[c,1]],.95,1.05,{bg:null,fg:'#c3201c'}),.9));
  L(6.9,14.6,.16,3.2,1.2,T.label([['PVR',1]],3.2,1.2,{bg:'#2b2723',fg:'#e6b93c'}),.8);for(const q of[-1,1])L(q*6.6,9.15,.22,3.2,5.8,T.poster(q>0?1:0),.7);L(-7.05,3.65,.3,3.1,.86,T.label([['SAHU AGENCIES',1]],3.1,.86,{bg:'#101010',fg:'#f4f1e6'}),.7);L(7.05,3.65,.3,3.1,.86,T.label([['TICKETS',2],['12:30  3:45  7:00  10:15',1]],3.1,.86,{bg:'#101010',fg:'#ffcf6b'}),.8);L(0,3.66,3.53,3.2,.42,T.label([['साहू सिनेमा',1]],3.2,.42,{bg:null,fg:'#9a1a14'}),.6);
  for(const[x,z,w,h,y,k]of[[-6.85,-.02,3.5,2.8,1.74,1],[6.85,-.02,3.5,2.8,1.74,6],[0,1.4,3.95,3.4,1.75,6]]){const[a,b]=local(p,ry,x,z);rooms.push({x:a,z:b,ry,w,h,y,shop:shops.length});shops.push({s:229.5-x,l:22,name:'Sahu Cinema',kind:k,nx:Math.sin(ry),nz:Math.cos(ry),x:a,z:b})}
  for(const s of[219,240]){const e=at(s,16.5,{});spots.push(new V(e.x,4,e.z));const t=putS('planter',s,20.6,0,1.3);obs.push({x:t.x,z:t.z,r:.5})}
  const g=geo();for(let k=0;k<7;k++){const a=local(p,ry,-4+k*1.33,4.15);bulbs.push(a[0],KERB+4.15,a[1])}for(const q of[-1,1])for(let k=0;k<16;k++){const a=local(p,ry,q*4.05,.95);bulbs.push(a[0],KERB+5.8+k*.55,a[1])}}
 if(motiAt){const[x,z,ry,w,s]=motiAt,p={x,z},L=(a,y,b,ww,h,t,g)=>{const q=local(p,ry,a,b);return label(q[0],KERB+y,q[1],ry,ww,h,t,g)},bg='#101012';
  L(0,4.05,.36,w-.1,1.5,T.label([['Moti Mahal',3],['The Mithai Shop      Pure Veg. Restaurant',1]],w-.1,1.5,{bg,fg:'#fff',font:'700 # Poppins',line:0}),1);for(const q of[-1,1])L(q*(w/2-.75),4.12,.39,1.2,.95,T.label(q<0?[['VEG.',1],['LUNCH',1]]:[['VEG.',1],['DINNER',1]],1.2,.95,{bg,fg:'#fff'}),1);
  L(0,3.12,.42,w-.4,.4,T.label([['Fast Food  •  Shakes & Lassi  •  Mewa Bite  •  South Indian  •  Kulfi',1]],w-.4,.4,{bg:'#201208',fg:'#9be36a',font:'400 # "Kaushan Script"'}),1);
  for(const q of[-1,1]){const a=local(p,ry,q*w/4,.28),b=local(p,ry,q*w/4,1.52);put('awning',a[0],KERB,a[1],ry,w/8,1,1,new THREE.Color('#f0b51c'),s);put('garland',b[0],KERB+2.52,b[1],ry,w/8,1,1,null,s);const c=local(p,ry,q*w/4,1.15);put('mithai',c[0],KERB,c[1],ry,1,1,1,null,s);for(const o of[-1.1,-.4,.4,1.1]){const e=local(c.x?c:{x:c[0],z:c[1]},ry,o,0);obs.push({x:e[0],z:e[1],r:.42})}const v=local(p,ry,q*w/4,.45);vendors.push({x:v[0],z:v[1],ry,s,q:1,cx:c[0],cz:c[1]})}
  for(const q of[-1,1]){const a=local(p,ry,q*w/4,2.6);spots.push(new V(a[0],3,a[1]))}
  for(let k=0;k<14;k++){const a=local(p,ry,-w/2+.3+k*(w-.6)/13,1.55);bulbs.push(a[0],KERB+2.62,a[1])}}
 const gp=(n,s,l,dir,tint=null,sc=1,y=KERB)=>{const p=at(s,l,{}),ry=dir==='in'?Math.atan2(p.tz,-p.tx):dir==='out'?Math.atan2(-p.tz,p.tx):Math.atan2(p.tx*dir,p.tz*dir);put(n,p.x,y,p.z,ry,sc,sc,sc,tint,s);return{x:p.x,z:p.z,ry}};
 const cart=(n,s,l,dir,y=KERB)=>{const q=gp(n,s,l,dir,tc(['#c4261f','#1f6b4c','#2456a0','#d9731a']),1,y);for(const o of[-.75,0,.75]){const e=local(q,q.ry,o,0);obs.push({x:e[0],z:e[1],r:.55})}const e=local(q,q.ry,1.4,0);obs.push({x:e[0],z:e[1],r:.25});const v=local(q,q.ry,0,-1.0);vendors.push({x:v[0],z:v[1],ry:q.ry,s,cx:q.x,cz:q.z,q:R()<.75?1:0});const b=local(q,q.ry,0,.1);bulbs.push(b[0],y+1.95,b[1]);return q};
 // carts along the main road stand only where the shopfronts step back, so the walking line stays clear
 const CT=['t_chana','t_pani','t_fruit','t_chai','t_kulfi','t_phool','t_bhutta'];let ci=0,carts=0;
 for(const[s,sd]of[[80,-1],[104,-1],[116,1],[150,1],[176,1],[211,1],[221,1],[238,1],[249,1],[264,1],[262,-1],[282,-1],[306,1],[388,1],[472,1],[486,1],[534,1],[584,1],[640,-1],[692,1],[716,-1]]){const L=Math.min(lim[sd>0?1:0][s-1]||99,lim[sd>0?1:0][s]||99,lim[sd>0?1:0][s+1]||99),l=Math.min(L-1.45,s>216&&s<243?15.8:12.7);if(l<11.9)continue;carts++;cart(CT[ci++%7],s,sd*l,sd>0?'in':'out')}
 // the gully: kiosks along the church side, shops opposite, carts and stools between them
 const KS=[[17.4,'k_shop','#2f7d62','बनारसी पान भंडार','#fff4d0','#8d1717'],[22.6,'k_shop','#3f78b8','MS Mobile Repairing','#ffffff','#123a7a'],[27.8,'k_shop','#d98a2b','Juice & Shakes','#fff7dc','#1f6b2f'],[45.8,'k_shop','#8a5aa0','Ladies Tailor','#ffffff','#5a1d6a'],[51,'k_chaat','#3d8fc0','शुक्ला चाट हाउस','#b3140f','#f3e7c4'],[56.4,'k_shop','#4a9a7a','Xerox & Stationery','#1a1a1a','#f7d23a']];
 for(const[l,n,col,t,fg,bg]of KS){const q=gp(n,462.0,l,-1,new THREE.Color(col));const a=local(q,q.ry,0,.09);label(a[0],KERB+2.85,a[1],q.ry,4.2,.72,T.label([[t,1]],4.2,.72,{bg,fg,edge:fg}),.75);const v=local(q,q.ry,-.3,-1.1),c=local(q,q.ry,0,0);vendors.push({x:v[0],z:v[1],ry:q.ry,s:462,cx:c[0],cz:c[1],q:n==='k_chaat'?4:R()<.6?1:0,k:1});for(const o of[-1.4,0,1.4]){const b=local(q,q.ry,o,.3);bulbs.push(b[0],KERB+2.2,b[1])}}
 for(const[n,s,l,d,y]of[['t_chana',457.6,12.6,-1,0],['t_pani',457.4,33,-1,0],['t_chai',444.7,27,1,0],['t_fruit',444.7,47.5,1,0],['t_bhutta',457.4,62.5,-1,0],['t_phool',464.2,33.2,-1,KERB],['t_kulfi',457.4,71,-1,0],['t_fruit',444.7,69,1,0],['t_chana',457.5,86,-1,0]])cart(n,s,l,d,y);
 for(const[n,s,l]of[['stool',460.4,48.2],['stool',459.8,53.7],['stool',460.6,54.2],['stool',442.2,28.6],['stool',442.4,25.3],['crate',460.9,30.4],['crate',460.8,43.4],['crate',442.0,48.9]]){const p=gp(n,s,l,-1);if(n==='stool')obs.push({x:p.x,z:p.z,r:.2})}
 for(const l of[38.2-3.9,38.2+3.9]){const p=gp('gpost',467.6,l,-1);obs.push({x:p.x,z:p.z,r:.62})}gp('gleaf',467.9,GATE[0]+.1,'in');gp('gleaf',467.9,GATE[1]-.1,'in');
 {const p=at(467.35,38.2,{}),ry=Math.atan2(-p.tx,-p.tz);label(p.x,KERB+3.95,p.z,ry,7.2,.95,T.label([["ST JOSEPH'S CATHEDRAL",1.2],['सेंट जोसेफ़ कैथेड्रल चर्च',1]],7.2,.95,{bg:'#7a5a45',fg:'#fff3dc',edge:'#fff3dc'}),.5);const q=at(467.6,38.2,{});label(q.x,KERB+3.95,q.z,ry+Math.PI,7.2,.95,T.label([["ST JOSEPH'S CATHEDRAL",1]],7.2,.95,{bg:'#7a5a45',fg:'#fff3dc'}),.3)}
 // utility poles and the overhead wires every old lane has
 {const P=[[442.0,14.5],[461.0,32.6],[442.0,45],[461.0,61.5],[442.0,78],[461.2,97]].map(([s,l])=>{const q=gp('pole',s,l,s<450?1:-1);obs.push({x:q.x,z:q.z,r:.22});lamps.push(new V(...((a)=>[a[0],KERB+6.5,a[1]])(local(q,q.ry,0,1.75))));return q}),w=[];const wire=(a,b,sag)=>{for(let i=0;i<12;i++)for(const t of[i/12,(i+1)/12])w.push(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t-sag*4*t*(1-t),a[2]+(b[2]-a[2])*t)};
  for(let i=0;i<P.length;i++){const top=(q,o,y)=>{const e=local(q,q.ry,o,0);return[e[0],KERB+y,e[1]]};if(i+1<P.length)for(const[o,y,g]of[[-.8,7.85,.9],[-.3,7.85,1.1],[.3,7.85,.8],[.7,7.05,1.5],[0,6.6,1.9]])wire(top(P[i],o,y),top(P[i+1],-o,y),g);for(const dl of[-9,7]){const b=at(i%2?441.2:441.1,Math.max(14,[14.5,32.6,45,61.5,78,97][i]+dl),{});wire(top(P[i],0,6.9),[b.x,KERB+6.4,b.z],.5)}}
  scene.add(new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(w,3)),new THREE.LineBasicMaterial({color:'#17120f'})));
  for(const l of[20,31,43,55,67,80])for(let i=0;i<=22;i++){const t=i/22,p=at(441.4+t*19.4,l,{});bunt.push(p.x,KERB+5.6-1.6*4*t*(1-t)*.6,p.z)}}
 for(const l of[70,84,96]){const p=gp('lamp',460.6,l,-1);lamps.push(new V(p.x,KERB+4.8,p.z));obs.push({x:p.x,z:p.z,r:.35})}
 // tactile guide strip, manholes, lane arrows, signals and name boards
 {const mT=std({map:T.tactile(),roughness:.8,side:THREE.DoubleSide});mT.bumpMap=mT.map;mT.bumpScale=2;for(const[a,b,l]of[[14,440,10.75],[462,748,10.75],[14,748,-10.75]])strip(l-.15,l+.15,KERB+.006,KERB+.006,mT,a,b);
  for(let s=28;s<740;s+=31+R()*16)for(const sd of[-1,1]){const p=at(s+R()*9,sd*(2+R()*4.5),{});put('manhole',p.x,0,p.z,R()*3,1,1,1,null,s)}
  const g=geo();for(let s=52;s<740;s+=92)for(const sd of[-1,1])for(const l of[2.3,6]){if(s>436&&s<466)continue;const e=-sd,P=(ds,dl)=>{const q=at(s+ds*e,sd*l+dl,{});return[q.x,.014,q.z]};quad(g,P(0,-.09),P(2.2,-.09),P(2.2,.09),P(0,.09),[0,0,0,1,1,1,1,0]);quad(g,P(2.2,-.36),P(3.5,0),P(3.5,0),P(2.2,.36),[0,0,0,1,1,1,1,0])}mesh(g,mL,false);
  for(const[s,sd]of[[12.6,1],[12.6,-1],[95,-1],[106,1],[441,-1],[600,-1],[607,1]]){const p=at(s,sd*8.75,{});put('signal',p.x,KERB,p.z,Math.atan2(p.tx*sd,p.tz*sd),1,1,1,null,s);obs.push({x:p.x,z:p.z,r:.25})}
  for(const[s,sd,h,e]of[[48.5,-1,'महात्मा गांधी मार्ग','Mahatma Gandhi Marg'],[421,-1,'शाहनजफ़ रोड →','Shahnajaf Road'],[460,-1,'कैथेड्रल →',"St Joseph's Cathedral"],[647,1,'← कैथेड्रल',"St Joseph's Cathedral"],[118,1,'हज़रतगंज चौराहा ↑','Hazratganj Chauraha']]){const p=at(s,sd*9.35,{}),nx=p.tx*sd,nz=p.tz*sd,ry=Math.atan2(nx,nz);put('board',p.x,KERB,p.z,ry,1,1,1,null,s);const m=new THREE.Mesh(new THREE.PlaneGeometry(2.44,1.0),new THREE.MeshStandardMaterial({map:T.roadBoard(h,e),roughness:.5}));m.material.emissiveMap=m.material.map;m.material.emissive.set('#fff');m.material.emissiveIntensity=.12;m.position.set(p.x+nx*.04,KERB+2.825,p.z+nz*.04);m.rotation.y=ry;scene.add(m);for(const o of[-.8,.8])obs.push({x:p.x+nz*o,z:p.z-nx*o,r:.16})}}
 // Dakshin Mukhi Hanuman Mandir: a roadside shrine on the footpath, at its mapped spot
 let temple;{const p=at(81,11.55,{}),ry=Math.atan2(p.tz,-p.tx);put('mandir',p.x,KERB,p.z,ry,1,1,1,null,81);const[a,b]=local(p,ry,0,.312);label(a,KERB+4.1,b,ry,4.5,1.22,T.label([['दक्षिणमुखी हनुमान मंदिर',2.2],['हज़रतगंज, लखनऊ',1]],4.5,1.22,{bg:'#7d0c10',fg:'#ffe9b0',font:'400 # "Rozha One"',edge:'#ffd36b'}),.35);for(let s=77;s<=85;s++)lim[1][s]=11.1;const q=local(p,ry,0,-.6);spots.push(new V(q[0],3,q[1]));temple={x:p.x,z:p.z,ry};for(const o of[-1.2,-.44,.44,1.2]){const e=local(p,ry,o,-.9);bulbs.push(e[0],KERB+3.1,e[1])}}
 // Sharma Chai, in the gap after the chauraha: the shop, two standing tables and two benches along the wall
 let chai;{const s0=47.4,p=at(s0,12.1,{}),ry=Math.atan2(p.tz,-p.tx),L=(x,y,z,w,h,t,g)=>{const[a,b]=local(p,ry,x,z);return label(a,KERB+y,b,ry,w,h,t,g)},ob=(x,z,r)=>{const[a,b]=local(p,ry,x,z);obs.push({x:a,z:b,r})};put('k_chai',p.x,KERB,p.z,ry,1,1,1,null,s0);
  L(0,3.62,.215,5.5,.86,T.label([['शर्मा चाय',2.3],['SHARMA CHAI   •   कुल्हड़ वाली चाय   •   बन मक्खन   •   समोसा',1]],5.5,.86,{bg:'#8f1410',fg:'#ffe9b0',font:'400 # "Rozha One"'}),.95);
  L(.98,.52,-.095,2.6,.56,T.label([['कुल्हड़ चाय ₹20   बन मक्खन ₹40',1],['समोसा ₹15   अदरक इलायची वाली',1]],2.6,.56,{bg:'#17352b',fg:'#fff3d6',edge:'#c9973f'}),.5);
  for(let x=-2.35;x<=2.4;x+=.47)ob(x,-.42,.36);for(const q of[-2.75,2.75])for(const z of[-.1,-.8,-1.6])ob(q,z,.2);ob(2.55,.35,.26);
  const tables=[[52.6,12.35],[55.7,12.5]].map(([s,l])=>{const q=at(s,l,{});put('chaitable',q.x,KERB,q.z,s,1,1,1,null,s);obs.push({x:q.x,z:q.z,r:.4});return{x:q.x,z:q.z}});
  for(const s of[52.2,55.2]){const q=putS('wbench',s,13.75);benches.push({x:q.x,z:q.z,ry:Math.atan2(q.tz,-q.tx),s,l:13.75,chai:1});for(const o of[-.5,0,.5]){const e=local(q,ry,o,0);obs.push({x:e[0],z:e[1],r:.26})}}
  {const q=at(54.1,14.28,{});label(q.x,KERB+1.75,q.z,ry,4.6,1.15,T.label([['एक चाय हो जाए?',1.6],['Sharma Chai, Hazratganj',1]],4.6,1.15,{bg:'#f0c23a',fg:'#7d0c10',font:'400 # "Rozha One"',edge:'#7d0c10'}),.5)}
  const wire=(a,b,sag,n)=>{for(let i=0;i<=n;i++){const t=i/n;bulbs.push(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t-sag*4*t*(1-t),a[2]+(b[2]-a[2])*t)}},P=(s,l,y)=>{const q=at(s,l,{});return[q.x,KERB+y,q.z]};
  for(const[a,b]of[[P(50.3,12.2,3.2),P(57.4,14.2,2.95)],[P(50.3,14.2,3.2),P(57.4,14.2,2.75)]])wire(a,b,.3,13);wire(P(44.7,11,2.5),P(50.1,11,2.5),0,12);
  for(const s of[45.6,49.2,54])spots.push(new V(...P(s,s>53?12.6:11.9,2.8)));chai={x:p.x,z:p.z,ry,s:s0,tables}}
 // the phool mala seller beside the temple
 let mala;{const p=at(87.5,11.75,{}),ry=Math.atan2(p.tz,-p.tx);put('k_mala',p.x,KERB,p.z,ry,1,1,1,null,87.5);const[a,b]=local(p,ry,0,.47);label(a,KERB+2.83,b,ry,2.9,.5,T.label([['फूल माला   •   PHOOL MALA',1]],2.9,.5,{bg:'#7d0c10',fg:'#ffe08a',font:'400 # "Rozha One"',edge:'#ff9a1f'}),.8);
  for(let x=-1.6;x<=1.61;x+=.46){const e=local(p,ry,x,-.35);obs.push({x:e[0],z:e[1],r:.42})}for(const q of[-1.75,1.75])for(const z of[-.8,-1.4]){const e=local(p,ry,q,z);obs.push({x:e[0],z:e[1],r:.15})}
  const v=local(p,ry,.25,-1.1);vendors.push({x:v[0],z:v[1],ry,s:87.5,cx:p.x,cz:p.z,q:3,mala:1});for(let i=0;i<=8;i++){const e=local(p,ry,-1.8+i*.45,.52);bulbs.push(e[0],KERB+2.62,e[1])}const e=local(p,ry,0,.4);spots.push(new V(e[0],2.9,e[1]));mala={x:p.x,z:p.z,ry}}
 // stalls to set up: one bay in each run of kerb furniture, wherever the footpath is wide enough to leave the walking line free
 const stalls=[],busy=(s,sd)=>sd>0?(s>434&&s<470)||(s>490&&s<520)||(s>219&&s<240)||(s>72&&s<90)||(s>600&&s<624):s>82&&s<98;
 for(const sd of[-1,1])for(let off=20+(sd>0?0:11);off<728;off+=22)for(const d of[10.7,18.2,3.4]){const s=off+d;if(s<24||s>738||busy(s,sd)||[97,233,601].some(c=>s>c-2.5&&s<c+6.5))continue;if([-2,0,2].some(k=>(lim[sd>0?1:0][Math.round(s)+k]||0)<11.7))continue;const o=at(s,sd*9.65,{}),mid=[o.x,o.z],p=at(s,sd*9.25,{}),ry=Math.atan2(p.tz*sd,-p.tx*sd); // the counter faces the road
  if(obs.some(o=>!o.rail&&Math.hypot(o.x-mid[0],o.z-mid[1])<1.25+o.r))continue;if(vendors.some(v=>Math.hypot(v.cx-mid[0],v.cz-mid[1])<4.6))continue;stalls.push({id:(sd>0?'e':'w')+String(Math.round(s)).padStart(3,'0'),s,sd,x:p.x,z:p.z,ry,room:Math.min(...[-2,-1,0,1,2].map(k=>lim[sd>0?1:0][Math.round(s)+k]))});for(const o of[-.85,0,.85]){const e=local(p,ry,o,-.47);obs.push({x:e[0],z:e[1],r:.5})}break}
 // open the railing in front of every stall, so people can step up to it
 {const by=(x,z)=>stalls.some(q=>Math.hypot(q.x-x,q.z-z)<3);for(let i=obs.length;i--;)if(obs[i].rail&&by(obs[i].x,obs[i].z))obs.splice(i,1);for(const b of batch.values())if(b.n==='railing'){const keep=b.m.map(m=>!by(m.elements[12],m.elements[14]));b.m=b.m.filter((_,i)=>keep[i]);b.c=b.c.filter((_,i)=>keep[i])}}
 stalls.sort((a,b)=>a.s-b.s);
 flush();
 // ---- shop interiors (interior mapping) ----
 const iT=T.interiors(),rg=new THREE.PlaneGeometry(1,1),tile=new Float32Array(rooms.length*4);
 const roomM=new THREE.ShaderMaterial({uniforms:THREE.UniformsUtils.merge([THREE.UniformsLib.fog,{map:{value:null},glow:{value:1},sky:{value:new THREE.Color()}}]),fog:true,
  vertexShader:`attribute vec4 tile;varying vec3 vP,vD;varying vec4 vT;varying vec2 vS;\n#include <fog_pars_vertex>\nvoid main(){vP=position;mat4 m=modelMatrix*instanceMatrix;vec3 c=(inverse(m)*vec4(cameraPosition,1.)).xyz;vD=position-c;vT=tile;vS=vec2(length(m[0].xyz),length(m[1].xyz));vec4 mvPosition=viewMatrix*m*vec4(position,1.);gl_Position=projectionMatrix*mvPosition;\n#include <fog_vertex>\n}`,
  fragmentShader:`uniform sampler2D map;uniform float glow;uniform vec3 sky;varying vec3 vP,vD;varying vec4 vT;varying vec2 vS;\n#include <common>\n#include <fog_pars_fragment>\nvec3 tl(vec2 u){float k=floor(vT.x+.5),r=k>3.5?1.:0.;u=clamp(u,.004,.996);return texture2D(map,vec2((k-4.*r+u.x)*.25,1.-(r+1.-u.y)*.5)).rgb;}
void main(){vec3 d=normalize(vD);float Z=vT.y;d.z=min(d.z,-1e-3);float tz=-Z/d.z,tx=(sign(d.x)*.5-vP.x)/(abs(d.x)<1e-4?1e-4:d.x),ty=(sign(d.y)*.5-vP.y)/(abs(d.y)<1e-4?1e-4:d.y);float t=min(tz,min(tx,ty));vec3 h=vec3(vP.xy,0.)+d*t;vec3 c;
 if(t==tz)c=tl(h.xy+.5);else if(t==tx)c=tl(vec2(fract(-h.z/Z*1.2),h.y+.5))*.72;else if(d.y<0.){vec2 f=floor(vec2(h.x*vS.x,h.z)*2.);c=mix(vec3(.62,.52,.42),vec3(.78,.7,.6),mod(f.x+f.y,2.))*.75;}else{vec2 q=abs(fract(vec2(h.x*vS.x*.7,h.z*.7))-.5);c=mix(vec3(.75,.68,.58),vec3(2.6,2.3,1.8),step(max(q.x,q.y),.16));}
 float dep=1.-.38*smoothstep(0.,1.,-h.z/Z);c*=dep*glow*vT.z;
 float w=vT.w>.5?1.:0.;vec3 vv=normalize(vec3(vD.x*vS.x,vD.y*vS.y,vD.z));float fr=w*(.05+.6*pow(1.-abs(vv.z),4.));c=mix(c,sky*(.6+.5*smoothstep(-.2,.5,vP.y+vP.x*.4)),fr);
 gl_FragColor=vec4(c,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n#include <fog_fragment>\n}`});
 roomM.uniforms.map.value=iT;const rm=new THREE.InstancedMesh(rg,roomM,rooms.length);rooms.forEach((r,i)=>{D.position.set(r.x,KERB+r.y,r.z);D.rotation.set(0,r.ry,0);D.scale.set(r.w,r.h,1);D.updateMatrix();rm.setMatrixAt(i,D.matrix);const sh=shops[r.shop];tile.set([sh?sh.kind:0,3.2+R()*1.6,.75+R()*.4,r.h<3?1:0],i*4)});rg.setAttribute('tile',new THREE.InstancedBufferAttribute(tile,4));rm.frustumCulled=false;scene.add(rm);
 const signM=new THREE.MeshStandardMaterial({map:signT,emissiveMap:signT,emissive:'#ffc46a',emissiveIntensity:1,roughness:.5});mesh(signQ,signM,false);
 // ---- lamp glow, light pools, festive lights on the cathedral ----
 const gT=T.glow(),pos=lamps.flatMap(p=>[p.x,p.y,p.z]),pg=new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
 const halo=new THREE.Points(pg,new THREE.PointsMaterial({map:gT,color:'#ffb45e',size:4.6,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,opacity:0}));scene.add(halo);
 const pool=lightPools(lamps,proj,at,ROAD,KERB,.03,gT);scene.add(pool);
 const fp=[],FC=['#ffd27a','#ffd27a','#ff6a5a','#8fd0ff'].map(c=>new THREE.Color(c)),loc=(a,y,o)=>{fp.push(cp.x+Math.cos(cry)*a+Math.sin(cry)*o,y+KERB,cp.z-Math.sin(cry)*a+Math.cos(cry)*o);};
 for(let i=0;i<=44;i++){const x=-12.2+24.4*i/44;loc(x,14.7+5.4*Math.pow(Math.abs(x)/12.2,1.9),.1-.9*(1-(x/12.2)**2))}for(let k=-6;k<=6;k++)if(k)for(let y=0;y<8;y++)loc(k*1.95,14.2+4*Math.pow(Math.abs(k)/6,1.9)-y*.95,.15-.9*(1-(k*1.95/12.2)**2));for(const q of[-1,1])for(let i=0;i<26;i++)loc(q*(4.9+4.6*i/25),8+-6.6*i/25+0*i,3.4+11.6*i/25);for(const q of[-1,1])for(let i=0;i<=22;i++){const t=i/22;loc(q*t*12.2,23-t*3-Math.sin(t*Math.PI)*1.6,.3)}
 for(let q=0;q<fp.length;q+=3)F.dot(fp[q],fp[q+1],fp[q+2],FC[q/3%4],q*.17,.4);for(let q=0;q<bunt.length;q+=3)F.dot(bunt[q],bunt[q+1],bunt[q+2],FC[q/3%3?0:2],q*.17,.36);for(let q=0;q<bulbs.length;q+=3)F.dot(bulbs[q],bulbs[q+1],bulbs[q+2],FC[0],q*.13,.42);
 // ---- jhalar: curtains of little lights and paper lanterns hung across the road between slim poles ----
 for(let s=25,n=0;s<745;s+=22,n++){const S=mouth(s)?437:s,a=at(S,-8.62,{}),b=at(S,8.62,{});for(const p of[a,b])obs.push({x:p.x,z:p.z,r:.12});F.span(a,b,n)}
 F.build(scene);
 // ---- collision ----
 const grid=new Map();obs.forEach(o=>{const k=Math.floor(proj(o.x,o.z).s/6);for(const j of[k-1,k,k+1])(grid.get(j)||grid.set(j,[]).get(j)).push(o)});
 const limit=(s,sd)=>lim[sd>0?1:0][Math.max(0,Math.min(LEN+39,Math.round(s)))]||12;
 const inC=(s,l)=>l>13&&s>467&&s<541;
 // the gully runs sideways off the road, so it is a region test instead of a distance limit
 const inG=(s,l)=>l>10.5&&s>438&&s<467,okG=(s,l)=>{if(l>102.8)return false;if(s<441.7)return l<=limit(Math.min(s,441),1);if(s>467)return gate(l)||l<=13;return s<=(kio(l)?461.6:466.8)};
 const okC=(x,z)=>{const q=cl(x,z);if(q.o>15.4)return true;if(q.o<1.3)return false;if(q.o<3.4)return Math.abs(q.a)<16;return Math.abs(q.a)<stairW(q.o)};
 const height=(x,z,s,l)=>{if(inC(s,l)){const q=cl(x,z);if(q.o<15&&Math.abs(q.a)<17)return KERB+Math.max(0,Math.min(6.6,6.6*(15-q.o)/11.4))}if(l>0&&mouth(s)&&s>443&&s<459)return 0;if(s<11||s>770)return Math.hypot(x-RB.x,z-RB.z)<4.6?.4:0;return Math.abs(l)>ROAD?KERB:DV.lift(s,l)};
 // move from a to b, sliding along whatever is in the way
 const move=(a,x,z,air)=>{let q=proj(x,z,a.s);if(q.s<1||q.s>LEN){q.s=Math.max(1,Math.min(LEN,q.s));const p=at(q.s,q.l,_o);x=p.x;z=p.z}
  const sd=Math.sign(q.l)||1,L=limit(q.s,sd);const G=inG(a.s,a.l)||inG(q.s,q.l);if(G){if(!okG(q.s,q.l)){if(okG(q.s,a.l))q.l=a.l;else if(okG(a.s,q.l))q.s=a.s;else{q.s=a.s;q.l=a.l}const p=at(q.s,q.l,_o);x=p.x;z=p.z}}
  else if(inC(a.s,a.l)||inC(q.s,q.l)){if(q.l>13&&((q.s<469&&!gate(q.l))||q.s>539)){q.s=Math.max(469,Math.min(539,q.s));const p=at(q.s,q.l,_o);x=p.x;z=p.z}if(!okC(x,z)){if(okC(x,a.z))z=a.z;else if(okC(a.x,z))x=a.x;else{x=a.x;z=a.z}q=proj(x,z,a.s)}}
  else if(Math.abs(q.l)>L){if(Math.abs(a.l)<=L+.05)q.l=sd*L;else{const go=Math.min(.08,Math.hypot(x-a.x,z-a.z)*.8);q.s=a.s;q.l=sd*(Math.min(Math.abs(a.l),limit(a.s,sd))-go)}const p=at(q.s,q.l,_o);x=p.x;z=p.z}
  for(const o of grid.get(Math.floor(q.s/6))||[]){if(o.rail&&air>.75)continue;const dx=x-o.x,dz=z-o.z,d=Math.hypot(dx,dz),r=o.r+.28;if(d<r&&d>1e-4){x=o.x+dx/d*r;z=o.z+dz/d*r}}
  q=proj(x,z,q.s);if(G&&!okG(q.s,q.l))return;a.x=x;a.z=z;a.s=q.s;a.l=q.l};
 // is a body of radius r at this point touching something solid? (railings included)
 const blocked=(x,z,s,r=.28)=>{for(const o of grid.get(Math.floor(s/6))||[])if(Math.hypot(x-o.x,z-o.z)<o.r+r)return true;return false};
 const free=(x,z,s)=>{const q=proj(x,z,s);if(q.l>12&&q.s>438&&q.s<467)return okG(q.s,q.l);if(inC(q.s,q.l))return okC(x,z)||cl(x,z).o>3;return q.s>-26&&q.s<772&&Math.abs(q.l)<limit(q.s,Math.sign(q.l)||1)+.1};
 // fold away the shop awnings over a spot, so they do not cover a tall stall
 const foldAwnings=(x,z,r)=>{const m=new THREE.Matrix4();for(const im of awnings)for(let i=0;i<im.count;i++){im.getMatrixAt(i,m);if(Math.hypot(m.elements[12]-x,m.elements[14]-z)<r){im.setMatrixAt(i,m.makeScale(0,0,0));im.instanceMatrix.needsUpdate=true}}};
 return{ganj:true,shared:{side,roofM,mA,mP,mK,mKg,mL,gT,roomM,yardM,signM},put,foldAwnings,stalls,temple,chai,mala,local,vendors,GATE,gate,inG,MED,DV,festive:F,benches,slots:[],blobGeo:new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),blobMat:new THREE.MeshBasicMaterial({map:T.blob(),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-5,polygonOffsetUnits:-5}),cathedral:new V(cp.x+Math.sin(cry)*27,13,cp.z+Math.cos(cry)*27),at,proj,move,free,blocked,height,limit,M,veh,prims,lamps:[...lamps,...spots],shops,RB,RE,buildings:blds,uNight,
  setTime(k){uNight.value=k.win;M.lamp.emissiveIntensity=k.lamp;halo.material.opacity=k.halo;pool.material.opacity=k.pool;side.emissiveIntensity=k.win*.9;signM.emissiveIntensity=k.sign;roomM.uniforms.glow.value=k.room;roomM.uniforms.sky.value.set(k.hor);for(const[m,g]of labels)m.emissiveIntensity=g*Math.max(.12,k.win*1.1);M.cream.emissiveIntensity=.05+k.win*.24;M.ochre.emissiveIntensity=k.win*.42;M.marigold.emissiveIntensity=k.win*.4;M.gold.emissiveIntensity=.08+k.win*.35;M.sindoor.emissiveIntensity=.12+k.win*.4;M.mred.emissive.set('#b51d16');M.mred.emissiveIntensity=k.win*.16;M.dial.emissiveIntensity=.35+k.win;M.head.emissiveIntensity=k.head;M.tail.emissiveIntensity=k.head*.6},
  // small props vanish once they are too far away to make out
  cull(p){F.cull(p);for(const[m,d]of small){const b=m.boundingSphere;m.visible=Math.hypot(b.center.x-p.x,b.center.z-p.z)-b.radius<d*(low?.65:1)}for(const l of labels){const m=l[2];m.visible=Math.hypot(m.position.x-p.x,m.position.z-p.z)<170}},
  twinkle(){}}}
const tanks=[];
