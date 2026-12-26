// Kafila mode: four black Scorpios drive in line past the sights of Lucknow, one part of the city after another. You ride in the second one.
import * as THREE from 'three';
import {Person,WALKERS} from './people.js';
import {toLines} from './voice.js';
import {carLook} from './traffic.js';
export const ROUTE=['univ','ganj','purana','path'];
// from and to are distances along the road, v is the cruising speed in m/s, lane lists [distance, offset] where the road needs it
const PLAN={
 univ:{from:455,to:1125,v:11.5,say:[
  {s:0,en:'Welcome to the kafila. Four black Scorpios, and all of Lucknow in front of you. Sit back and enjoy the ride.',hi:'काफ़िले में आपका स्वागत है। चार काली स्कॉर्पियो, और सामने पूरा लखनऊ। आराम से बैठिए और सैर का मज़ा लीजिए।'},
  {s:535,look:[[594,40],[606,-34]],en:'On your right is Lucknow University, founded in 1920. On your left is the Hanuman Setu temple, which opened in 1967.',hi:'दाहिनी तरफ़ लखनऊ विश्वविद्यालय है, जिसकी स्थापना 1920 में हुई। बाईं तरफ़ हनुमान सेतु मंदिर है, जो 1967 में खुला।'},
  {s:745,look:[[850,-70]],en:'Now we are on the bridge, and that is the Gomti below us. Hazratganj is straight ahead.',hi:'अब हम पुल पर हैं और नीचे गोमती बह रही है। सीधे आगे हज़रतगंज है।'}]},
 ganj:{from:26,to:728,v:10,say:[
  {s:0,look:[[52,13]],en:'This is Hazratganj, the heart of the city since 1827. Sharma Chai is on the right.',hi:'यह है हज़रतगंज, 1827 से शहर की जान। दाहिनी तरफ़ शर्मा चाय है।'},
  {s:78,look:[[92,14]],en:'Here is the Hanuman temple, with its flower seller, and across the road is Moti Mahal.',hi:'यह हनुमान मंदिर है, साथ में फूल माला वाला, और सड़क के उस पार मोती महल।'},
  {s:182,look:[[229,20]],en:'That bright front on the right is Sahu Cinema, now called PVR Sahu.',hi:'दाहिनी तरफ़ यह चमकता हुआ साहू सिनेमा है, जो अब पीवीआर साहू कहलाता है।'},
  {s:330,look:[[340,-16]],en:'People here have a word for strolling along this road with no plan at all. Ganjing.',hi:'इस सड़क पर बिना किसी काम के टहलने का यहाँ एक नाम है। गंजिंग।'},
  {s:458,look:[[506,40]],en:"On the right is St Joseph's Cathedral. The church here was begun around 1860.",hi:'दाहिनी तरफ़ सेंट जोसेफ़ कैथेड्रल है। यहाँ का गिरजाघर 1860 के आसपास बनना शुरू हुआ।'},
  {s:640,en:'Next, the kafila goes to the old city.',hi:'अब काफ़िला पुराने शहर की ओर चलता है।'}]},
 purana:{from:62,to:1085,v:11,lane:[[0,-2.35],[166,-2.35],[186,-1.9],[204,-1.9],[232,-3.75],[262,-3.75],[286,-2.35],[868,-2.35],[886,-3.75],[908,-3.75],[928,-2.2],[1212,-2.2]],say:[
  {s:0,look:[[92,-110]],en:'Welcome to Purana Lucknow. On the left is Bara Imambara, begun by Nawab Asaf-ud-Daula in 1784.',hi:'पुराने लखनऊ में आपका स्वागत है। बाईं तरफ़ बड़ा इमामबाड़ा है, जिसे नवाब आसफ़ुद्दौला ने 1784 में बनवाना शुरू किया।'},
  {s:142,look:[[196,0]],en:'Straight ahead is Rumi Darwaza, about sixty feet high. The whole kafila drives right through it.',hi:'सामने रूमी दरवाज़ा है, क़रीब साठ फ़ुट ऊँचा। पूरा काफ़िला इसके बीच से निकलेगा।'},
  {s:360,look:[[420,-30]],en:'This is Husainabad Road, the old royal road that joins the two Imambaras.',hi:'यह हुसैनाबाद रोड है, वह पुरानी शाही सड़क जो दोनों इमामबाड़ों को जोड़ती है।'},
  {s:635,look:[[711,70]],en:'On the right is Ghanta Ghar, the Husainabad Clock Tower. It is two hundred and twenty one feet tall.',hi:'दाहिनी तरफ़ घंटाघर है, दो सौ इक्कीस फ़ुट ऊँचा।'},
  {s:812,look:[[872,50]],en:'The round red tower is Satkhanda. It was meant to have seven storeys, but only four were finished.',hi:'यह गोल लाल मीनार सतखंडा है। इसमें सात मंज़िलें बननी थीं, पर बनीं सिर्फ़ चार।'},
  {s:955,look:[[1018,-50]],en:'And on the left is Chota Imambara, with its golden dome. Next, the new Lucknow.',hi:'और बाईं तरफ़ सुनहरे गुंबद वाला छोटा इमामबाड़ा है। अब चलते हैं नए लखनऊ।'}]},
 path:{from:95,to:1345,v:18,lane:[[0,-2.6],[1542,-2.6]],say:[
  {s:0,look:[[260,-110]],en:'This is Shaheed Path. On the left is Ekana Stadium, which opened in 2017 and holds about fifty thousand people.',hi:'यह शहीद पथ है। बाईं तरफ़ इकाना स्टेडियम है, जो 2017 में खुला और जिसमें क़रीब पचास हज़ार लोग बैठ सकते हैं।'},
  {s:430,look:[[540,-60]],en:'This is Phoenix Palassio, the mall beside the stadium.',hi:'यह फ़ीनिक्स पलासियो है, स्टेडियम के पास वाला मॉल।'},
  {s:1010,look:[[1187,-60]],en:'And here is Lulu Mall, one of the biggest malls in India. It opened in July 2022.',hi:'और यह है लुलु मॉल, भारत के सबसे बड़े मॉलों में से एक। यह जुलाई 2022 में खुला।'},
  {s:1235,en:'That was Lucknow with the kafila. Muskuraiye, aap Lucknow mein hain.',hi:'यह था काफ़िले के साथ लखनऊ। मुस्कुराइए, आप लखनऊ में हैं।'}]}};
const BLACK='#07080a',INSIDE=/^(Tan|Seat|Liner|Dial|Screen|Trim|Ink)$/,TAGS=['UP 32 KF 0001','UP 32 KF 0003','UP 32 KF 0004'],mix=(L,s)=>{if(s<=L[0][0])return L[0][1];for(let i=1;i<L.length;i++)if(s<L[i][0]){const a=L[i-1],b=L[i],t=(s-a[0])/(b[0]-a[0]),k=t*t*(3-2*t);return a[1]+(b[1]-a[1])*k}return L[L.length-1][1]};
// c: {scene,car,cam,view,low,voice, get W,TR,AK,now,player,road, sound(), lang(), travel(k), enter(), leave(), ui:{show,hide,mode,wait}}
export function makeKafila(c){const{scene,car,cam,view}=c,V=THREE.Vector3,tmp={},D=new THREE.Object3D(),M4=new THREE.Matrix4(),A=new V,B=new V;
 const skew=()=>cam.aspect<1?.09:.17; // stand a little to the side, so the whole line can be seen
 let on=false,busy=false,order=[],at=0,plan,S=0,v=0,said=-1,hold=0,mode=0,esc=null,driver=null,was='',token=0,pan=0,panT=0,spin=0,brk=false,orbit=1.2,want='',tail=0;const pose=[0,1,2,3].map(()=>({x:0,z:0,ry:null,s:0,l:0,v:0}));
 // the three cars around yours: one batch per material, dark windows, nothing inside
 function build(){const f=car.fleet.scorpio,root=f.root,g=new THREE.Group(),body=[],wheel=[],dark=new THREE.MeshStandardMaterial({color:'#0b0d0f',roughness:.05,metalness:.75,side:THREE.DoubleSide});root.updateMatrixWorld(true);const inv=new THREE.Matrix4().copy(root.matrixWorld).invert(),isW=o=>{for(let p=o;p&&p!==root;p=p.parent){const i=f.wheels.findIndex(w=>w.h===p);if(i>=0)return i}return-1},isS=o=>{for(let p=o;p&&p!==root;p=p.parent)if(p===f.steer)return true;return false};
  const plates=new THREE.Box3(),front=[],back=[];root.traverse(o=>{if(!o.isMesh||isS(o))return;const n=o.userData.mat;if(n==='Ink'&&isW(o)<0){const p=o.geometry.attributes.position,m=M4.multiplyMatrices(inv,o.matrixWorld);for(let i=0;i<p.count;i++){A.fromBufferAttribute(p,i).applyMatrix4(m);(A.z>0?front:back).push(A.clone())}}
   if(INSIDE.test(n))return;const i=isW(o),im=new THREE.InstancedMesh(o.geometry,n==='Glass'?dark:o.material,i<0?3:3);im.frustumCulled=false;im.castShadow=o.castShadow;im.receiveShadow=o.receiveShadow;im.renderOrder=n==='Glass'?0:o.renderOrder;im.rel=new THREE.Matrix4().multiplyMatrices(inv,o.matrixWorld);if(i>=0){im.w=i;im.rel.premultiply(new THREE.Matrix4().copy(f.wheels[i].h.matrix).invert());wheel.push(im)}else body.push(im);g.add(im)});
  const L=carLook(),blob=new THREE.InstancedMesh(c.W.blobGeo,c.W.blobMat,3),beam=new THREE.InstancedMesh(c.W.blobGeo,L.beam,4);for(const m of[blob,beam]){m.frustumCulled=false;m.renderOrder=2;g.add(m)}
  // number plates of their own, laid over the lettering of the model
  const tags=[];for(const[P,ry]of[[front,0],[back,Math.PI]]){if(!P.length)continue;plates.setFromPoints(P);const w=plates.max.x-plates.min.x,h=plates.max.y-plates.min.y,z=ry?plates.min.z-.004:plates.max.z+.004;TAGS.forEach((t,i)=>{const e=document.createElement('canvas');e.width=512;e.height=112;const q=e.getContext('2d');q.fillStyle='#f1efe6';q.fillRect(0,0,512,112);q.fillStyle='#14151a';q.font='600 78px Poppins,sans-serif';q.textAlign='center';q.textBaseline='middle';q.fillText(t,256,60,490);const x=new THREE.CanvasTexture(e);x.colorSpace=THREE.SRGBColorSpace;x.anisotropy=8;const m=new THREE.Mesh(new THREE.PlaneGeometry(w*1.04,h*1.25),new THREE.MeshStandardMaterial({map:x,roughness:.5}));m.rel=new THREE.Matrix4().makeRotationY(ry).setPosition((plates.min.x+plates.max.x)/2,(plates.min.y+plates.max.y)/2,z);m.k=i;m.matrixAutoUpdate=false;tags.push(m);g.add(m)})}
  esc={g,body,wheel,blob,beam,tags,H:f.wheels.map(w=>new THREE.Matrix4().copy(w.h.matrix)),r:f.r}}
 const RX=new THREE.Matrix4(),W4=new THREE.Matrix4(),C4=[0,1,2].map(()=>new THREE.Matrix4());
 function drawCars(){const E=[pose[0],pose[2],pose[3]];RX.makeRotationX(spin%6.28319);E.forEach((p,i)=>{D.position.set(p.x,0,p.z);D.rotation.set(tail*.004,p.ry,0);D.scale.setScalar(1);D.updateMatrix();C4[i].copy(D.matrix);D.scale.set(2.6,1,5.6);D.rotation.x=0;D.position.y=.02;D.updateMatrix();esc.blob.setMatrixAt(i,D.matrix)});
  for(const m of esc.body)for(let i=0;i<3;i++)m.setMatrixAt(i,W4.multiplyMatrices(C4[i],m.rel));for(const m of esc.wheel)for(let i=0;i<3;i++)m.setMatrixAt(i,W4.multiplyMatrices(C4[i],esc.H[m.w]).multiply(RX).multiply(m.rel));for(const t of esc.tags){t.matrix.multiplyMatrices(C4[t.k],t.rel);t.matrixWorldNeedsUpdate=true}
  pose.forEach((p,i)=>{D.scale.set(6,1,8);D.rotation.set(0,p.ry,0);D.position.set(p.x+Math.sin(p.ry)*5.6,.03,p.z+Math.cos(p.ry)*5.6);D.updateMatrix();esc.beam.setMatrixAt(i,D.matrix)});for(const m of[...esc.body,...esc.wheel,esc.blob,esc.beam])m.instanceMatrix.needsUpdate=true}
 // where every car stands on the road, from the distance the first one has come
 function line(dt){const W=c.W,G=7.7+v*.09;pose.forEach((p,i)=>{const s=Math.max(3,S-i*G),l=mix(plan.lane||[[0,-2.35]],s)+.1*Math.sin(s*.023+i*1.7);W.at(s,l,tmp);p.x=tmp.x;p.z=tmp.z;p.s=s;p.l=l;const e=W.at(s+3.4,mix(plan.lane||[[0,-2.35]],s+3.4)+.1*Math.sin((s+3.4)*.023+i*1.7),{}),ry=Math.atan2(e.x-p.x,e.z-p.z);let d=ry-(p.ry??ry);d=Math.atan2(Math.sin(d),Math.cos(d));p.ry=p.ry===null||!dt?ry:p.ry+d*Math.min(1,dt*7);p.v=v});car.follow(dt,{...pose[1],spin,brake:brk});drawCars()}
 function tell(i){said=i;const q=plan.say[i],T=q[c.lang()],me=++token;c.ui.show(T,c.place(order[at]),at+1,order.length);panT=0;if(c.sound()&&c.voice.ok)c.voice.speak(toLines(T,3,.97).map(l=>({...l,lang:c.lang()}))).catch(()=>{}).finally(()=>{if(me===token)token=me})}
 function arrive(){plan=PLAN[order[at]];S=plan.from+30;v=0;hold=1;said=-1;pan=0;for(const p of pose)p.ry=null;busy=false;c.TR.quiet(0,true);c.TR.extra=[pose[0],pose[2],pose[3]].map(p=>({p,get v(){return p.v}}));line(0);view.yaw=car.ry+(mode?0:skew());view.pitch=.2;view.last=-9;c.sync()}
 const drop=()=>{c.TR.quiet(0,false);c.TR.extra=null};
 async function hop(d){if(!on||busy||at+d<0)return;c.voice.stop();token++;if(at+d>=order.length){stop(true);return}busy=true;drop();at+=d;want=order[at];c.ui.show(c.lang()==='hi'?(d>0?'अब अगली जगह चलते हैं।':'पिछली जगह वापस चलते हैं।'):d>0?'On to the next place.':'Back to the place before.',c.place(want),at+1,order.length);await c.travel(want);if(on&&busy)arrive()}
 function stop(done){if(!on)return;on=false;token++;c.voice.stop();if(!busy)drop();busy=false;esc.g.removeFromParent();driver?.dispose();driver=null;car.dress(null);car.hazard(0);c.leave();car.pick(was);c.ui.hide(done)}
 return{pose,get on(){return on},get busy(){return busy},get mode(){return mode},get state(){return{S,v,at,said,place:order[at],pose,mode}},stop,next:()=>hop(1),prev:()=>hop(-1),
  async start(k){if(on)return;was=car.model;const t=performance.now();while(!car.has('scorpio')){c.ui.wait(true);if(performance.now()-t>45000){c.ui.wait(false);return false}await new Promise(r=>setTimeout(r,150))}c.ui.wait(false);
   car.pick('scorpio');if(!esc)build();car.dress(BLACK);scene.add(esc.g);const i=Math.max(0,ROUTE.indexOf(k));order=[...ROUTE.slice(i),...ROUTE.slice(0,i)];at=0;want=order[0];on=true;c.enter();driver=new Person({...WALKERS.shirt,top:'#e8e6e0',trim:'#e8e6e0',bottom:'#23252b'});driver.sit('car');driver.g.position.set(...car.seat);car.g.add(driver.g);arrive();return true},
  look(){mode=(mode+1)%3;view.last=-9;view.pitch=mode===1?.05:.19;view.yaw=car.ry+(mode?0:skew());c.ui.mode(mode);return mode},
  lang(){if(on&&said>=0)tell(said)},
  update(dt){if(!on)return;if(busy){if(c.AK===want)arrive();else return}
   // slow down for the sights, for people crossing and for anything standing in the lane
   let w=plan.v;for(const q of plan.say)if(q.look)for(const e of q.look)if(Math.abs(e[0]-S+12)<46)w=Math.min(w,plan.v*.66);const p=pose[0],fx=Math.sin(p.ry),fz=Math.cos(p.ry),stopFor=(x,z,r)=>{const dx=x-p.x,dz=z-p.z,f=dx*fx+dz*fz;if(f>2.5&&f<8+v*1.7&&Math.abs(dx*fz-dz*fx)<1.05+r)w=Math.min(w,Math.max(0,(f-5.8)*.52))};for(const r of c.road)stopFor(r.x,r.z,r.w===.45?2.7:r.w);for(const q of c.peds.all)if(q.x!==undefined)stopFor(q.x,q.z,.4);for(const r of c.TR.run)if(!r.off)stopFor(r.p.x,r.p.z,.95);
   const left=plan.to-S;w=Math.min(w,Math.sqrt(Math.max(0,left)*3.2));if(hold>0){hold-=dt;w=0}const v0=v;v+=Math.max(-6.5*dt,Math.min(2.7*dt,w-v));v=Math.max(0,v);brk=w<v0-.35;tail+=((v0-v)/Math.max(dt,.001)-tail)*Math.min(1,dt*4);S+=v*dt;spin+=v*dt/esc.r;line(dt);
   let i=said;for(let k=0;k<plan.say.length;k++)if(S-20>=plan.say[k].s)i=Math.max(i,k);if(i!==said&&hold<=0)tell(i);if(left<.6&&v<.4&&said===plan.say.length-1){hold=-1;hop(1)}
   car.hazard(c.now%.8<.42?1:.05);driver.update(dt,0)},
  // three views: behind the convoy, from your seat, and circling above
  cam(dt){car.g.updateMatrixWorld(true);const q=plan?.say[said],idle=c.now-view.last>1.8;panT+=dt;let aim=0;if(q?.look){const e=q.look[Math.min(q.look.length-1,Math.floor(panT/4.6))],o=c.W.at(e[0],e[1],tmp),f=Math.atan2(o.x-car.x,o.z-car.z)-car.ry,g=Math.atan2(Math.sin(f),Math.cos(f)),most=mode===1?1.05:.5*Math.min(1,Math.max(.3,cam.aspect/1.6));if(Math.abs(g)<2)aim=Math.max(-most,Math.min(most,g*(mode===1?.9:.62)))}pan+=((idle?aim:0)-pan)*Math.min(1,dt*1.5);
   if(idle){let e=car.ry+(mode?0:skew())-view.yaw;e=Math.atan2(Math.sin(e),Math.cos(e));view.yaw+=e*Math.min(1,dt*(mode===1?9:2.6));view.pitch+=((mode===1?.05:.2)-view.pitch)*Math.min(1,dt*2)}
   const cp=Math.cos(view.pitch),fy=-Math.sin(view.pitch),fx=Math.sin(view.yaw)*cp,fz=Math.cos(view.yaw)*cp,P=view.yaw+pan,lx=Math.sin(P)*cp,lz=Math.cos(P)*cp;c.player.g.visible=mode!==1;
   if(mode===1){car.point(.38,1.5,-.02,cam.position);cam.lookAt(cam.position.x+lx*4,cam.position.y+fy*4,cam.position.z+lz*4);return}
   A.set((pose[1].x+pose[2].x)/2,1.3,(pose[1].z+pose[2].z)/2);
   if(mode===2){orbit+=dt*.13;const s=(pose[1].s+pose[2].s)/2,o=c.W.at(s+Math.cos(orbit)*19,-.6+Math.sin(orbit)*4.6,tmp);cam.position.set(o.x,4.4+1.5*Math.sin(orbit*1.7),o.z);cam.lookAt(A.x,1,A.z);return}
   A.set(pose[2].x,1.3,pose[2].z);let d=16.4;for(let k=7;k<d;k+=.8){const z=c.W.proj(A.x-fx*k,A.z-fz*k,pose[2].s);if(Math.abs(z.l)>(c.W.ROAD||8.2)+2.6){d=Math.max(6.5,k-.8);break}}view.cur+=(d-view.cur)*Math.min(1,dt*3);cam.position.set(A.x-fx*view.cur,Math.max(.7,A.y-fy*view.cur+.3),A.z-fz*view.cur);cam.lookAt(cam.position.x+lx*8,cam.position.y+fy*8+.25,cam.position.z+lz*8)}}}
