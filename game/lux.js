// The luxury stall: a modern boutique kiosk. Flat roof, slim frame with soft corners, ribbed counter, timber slats, brass lines and hidden lights.
import * as THREE from 'three';
const VEL='spaint',FRAME='sroof',WOOD='#7a5236',WOOD2='#3b2618',TONE=['#e8ddcc','#c98b7b','#2d2a28','#93a18c','#d8b98a','#f4efe6','#6d4a52'];
// colour sets for empty luxury stalls, and the starting point when one is set up: counter, frame, sign, lettering
export const LUXSET=[{paint:'#e4d8c5',roof:'#1f3a33',bg:'#1f3a33',fg:'#f3dfb4'},{paint:'#b8654a',roof:'#2a2726',bg:'#2a2726',fg:'#f6e0cb'},{paint:'#efe6d8',roof:'#5b7263',bg:'#5b7263',fg:'#fff6e2'},{paint:'#d8a598',roof:'#1f2b45',bg:'#1f2b45',fg:'#f8dfd3'}];
export function luxKit(){const pos=[],nor=[],col=[],ix=[],tint={spaint:[],sroof:[]},gp=[],gn=[],gi=[],lp=[],ln=[],li=[],K=new THREE.Color(),M=new THREE.Matrix4(),NM=new THREE.Matrix3(),v=new THREE.Vector3();
 const put=(g,x=0,y=0,z=0,ry=0,sx=1,sy=1,sz=1,P,N,I)=>{M.compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(0,ry,0)),new THREE.Vector3(sx,sy,sz));NM.getNormalMatrix(M);const p=g.attributes.position,n=g.attributes.normal,b=P.length/3;for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(M);P.push(v.x,v.y,v.z);v.fromBufferAttribute(n,i).applyMatrix3(NM).normalize();N.push(v.x,v.y,v.z)}const q=g.index;if(q)for(const i of q.array)I.push(b+i);else for(let i=0;i<p.count;i++)I.push(b+i);return[b,b+p.count]};
 const add=(g,c,...a)=>{while(a.length<7)a.push(a.length<4?0:1);const r=put(g,...a,pos,nor,ix);if(tint[c])tint[c].push(r);K.set(tint[c]?'#fff':c);for(let i=r[0];i<r[1];i++)col.push(K.r,K.g,K.b)},gold=(g,...a)=>{while(a.length<7)a.push(a.length<4?0:1);put(g,...a,gp,gn,gi)};
 const box=(x,y,z)=>new THREE.BoxGeometry(x,y,z),lathe=(p,n=16)=>new THREE.LatheGeometry(p.map(q=>new THREE.Vector2(...q)),n);
 // a rounded rectangle: half width, bottom, top, top corner radius, bottom corner radius
 const rr=(C,w,y0,y1,r,q=r)=>{const s=new C();s.moveTo(-w+q,y0);s.lineTo(w-q,y0);if(q)s.absarc(w-q,y0+q,q,-Math.PI/2,0);s.lineTo(w,y1-r);s.absarc(w-r,y1-r,r,0,Math.PI/2);s.lineTo(-w+r,y1);s.absarc(-w+r,y1-r,r,Math.PI/2,Math.PI);s.lineTo(-w,y0+q);if(q)s.absarc(-w+q,y0+q,q,Math.PI,Math.PI*1.5);return s};
 const slab=(shape,depth,bevel=0)=>new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:!!bevel,bevelSize:bevel,bevelThickness:bevel,bevelSegments:2,curveSegments:8});
 const strip=(x,y,z,a,b,c)=>put(box(a,b,c),x,y,z,0,1,1,1,lp,ln,li);
 // plinth with a line of light under its front edge
 add(box(2.78,.07,1.44),'#3a3632',0,.045,-.56);add(box(2.74,.02,1.4),'#cfc5b6',0,.09,-.56);strip(0,.02,.166,2.6,.018,.012);
 // the frame: a slim portal with soft corners, a deep header for the name, a closed back
 {const f=rr(THREE.Shape,1.36,.1,3.28,.15,0);f.holes.push(rr(THREE.Path,1.21,.101,2.36,.13,0));add(slab(f,.12,.012),FRAME,0,0,-.09);
  const g=rr(THREE.Shape,1.205,.11,2.355,.127,0);g.holes.push(rr(THREE.Path,1.187,.111,2.337,.11,0));put(slab(g,.022),0,0,-.03,0,1,1,1,lp,ln,li)}
 add(slab(rr(THREE.Shape,1.36,.1,3.28,.15,0),.05,.012),FRAME,0,0,-1.185);add(box(2.7,.86,1.02),FRAME,0,2.84,-.6);
 add(box(2.92,.05,1.56),FRAME,0,3.33,-.56);gold(box(2.94,.016,1.58),0,3.3,-.56);
 // timber: ceiling, back wall battens, open slats down both sides
 add(box(2.5,.03,1.0),WOOD,0,2.395,-.6);add(box(2.46,2.24,.03),WOOD2,0,1.24,-1.105);for(let i=0;i<31;i++)add(box(.042,2.24,.022),WOOD,-1.2+i*.08,1.24,-1.08);
 for(const x of[-1.3,1.3]){for(let i=0;i<8;i++)add(box(.045,2.3,.06),WOOD,x,1.25,-.2-i*.118);gold(box(.05,.02,.98),x,1.02,-.6)}
 // shelves with a light under each one, and things worth looking at
 const vase=(p,n=16)=>lathe(p,n),tall=vase([[0,0],[.035,0],[.05,.05],[.045,.12],[.018,.17],[.016,.22],[.024,.235],[0,.235]]),round=vase([[0,0],[.03,0],[.065,.05],[.07,.09],[.05,.14],[.028,.155],[.032,.175],[0,.175]]);let k=0;
 for(const x of[-.76,.76])for(const y of[1.22,1.6,1.98]){gold(box(.78,.018,.17),x,y,-.985);strip(x,y-.014,-.93,.72,.01,.014);
  for(let i=0;i<4;i++,k++){const X=x-.27+i*.18,q=k%6,c=TONE[k*3%TONE.length],t=y+.009;if(q===0)add(tall,c,X,t,-.985);else if(q===1){add(box(.075,.1,.05),c,X,t+.05,-.985);gold(box(.028,.035,.028),X,t+.117,-.985)}else if(q===2){for(let j=0;j<3;j++)add(box(.13-j*.012,.026,.1),TONE[(k+j)%TONE.length],X,t+.013+j*.026,-.985)}else if(q===3)add(round,c,X,t,-.985);else if(q===4){add(box(.11,.11,.09),c,X,t+.055,-.985);gold(box(.113,.012,.093),X,t+.075,-.985)}else gold(tall,X,t,-.985,0,.8,.75,.8)}}
 // counter: ribbed front, stone top, brass line, light at the foot
 {const s=new THREE.Shape(),n=34,w=1.1;s.moveTo(w,.4);s.lineTo(-w,.4);for(let i=0;i<n;i++)for(let j=0;j<6;j++)s.lineTo(-w+2*w*(i+j/6)/n,.028-.028*Math.sin(j/6*Math.PI));s.lineTo(w,.028);add(slab(s,.76).rotateX(-Math.PI/2),VEL,0,.17,0)}
 add(box(2.1,.08,.34),'#24211f',0,.135,-.22);strip(0,.155,-.02,2.1,.014,.014);gold(box(2.22,.016,.43),0,.94,-.205);add(box(2.28,.045,.48),'#f1ece4',0,.972,-.205);for(const[x,z,l,r]of[[-.7,-.2,.5,.3],[.1,-.3,.7,-.22],[.75,-.12,.4,.4]])add(box(l,.0015,.007),'#bdb3a6',x,.9955,z,r);
 // on the counter: a tray of boxes, and a vase of tall leaves
 gold(box(.46,.012,.24),.3,1.001,-.2);for(const[x,z,a,h,c]of[[.17,-.2,.13,.09,VEL],[.31,-.17,.1,.06,'#efe6d8'],[.43,-.22,.09,.13,FRAME]]){add(box(a,h,a),c,x,1.007+h/2,z,.2);gold(box(a+.004,.01,a+.004),x,1.007+h*.72,z,.2)}
 add(round,'#e9e1d4',-.86,.995,-.2,0,1.25,1.2,1.25);for(let i=0;i<11;i++){const a=i*2.4,t=.12+.34*(i%4)/3,l=new THREE.SphereGeometry(1,6,5).scale(.028,.17,.008).translate(0,.17,0).rotateZ(-t).rotateY(a);add(l,['#5d7a55','#76906a','#8c9f74'][i%3],-.86,1.18,-.2)}
 // globe pendants, hung off centre so they never cover the shopkeeper
 for(const[x,y,z,r]of[[-.92,2.0,-.42,.075],[-.7,1.84,-.3,.06],[.9,1.94,-.38,.07]]){gold(new THREE.CylinderGeometry(.005,.005,2.38-y,5),x,(2.38+y)/2,z);gold(new THREE.CylinderGeometry(.022,.022,.05,10),x,y+r,z);put(new THREE.SphereGeometry(r,16,12),x,y,z,0,1,1,1,lp,ln,li)}
 const G=(p,n,i)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setIndex(i);return g};
 return{pos:new THREE.Float32BufferAttribute(pos,3),nor:new THREE.Float32BufferAttribute(nor,3),col,ix:new THREE.Uint32BufferAttribute(ix,1),tint,gold:G(gp,gn,gi),lamp:G(lp,ln,li)}}
