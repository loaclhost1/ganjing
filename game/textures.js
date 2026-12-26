// All surface textures are drawn here in canvas, so the page needs no image files.
import * as THREE from 'three';
export const canvasTex=(w,h,f)=>{const[c,g]=cv(w,h);f(g,w,h);return tex(c,1)};
export const rng=seed=>()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')]};
const tex=(c,rx,ry=rx,srgb=true)=>{const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=8;if(srgb)t.colorSpace=THREE.SRGBColorSpace;return t};
function speck(g,w,h,n,a,r,seed,lo=0,hi=255){const R=rng(seed);for(let i=0;i<n;i++){const v=lo+R()*(hi-lo)|0;g.fillStyle=`rgba(${v},${v},${v},${a*R()})`;const s=.5+R()*r;g.fillRect(R()*w,R()*h,s,s)}}
function blotch(g,w,h,n,rad,col,seed){const R=rng(seed);for(let i=0;i<n;i++){const x=R()*w,y=R()*h,r=rad*(.4+R());for(const dx of[-w,0,w])for(const dy of[-h,0,h]){if(x+dx<-r||x+dx>w+r||y+dy<-r||y+dy>h+r)continue;const q=g.createRadialGradient(x+dx,y+dy,0,x+dx,y+dy,r);q.addColorStop(0,col);q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(x+dx-r,y+dy-r,2*r,2*r)}}}
// Shared ground materials. Red stores height and green stores roughness, both linear.
// Surface wear changes the highlight separately from the colour of the stone.
function finishGround(c,detail,rx,ry,scale){
 const relief=tex(detail,rx,ry,false);
 return {map:tex(c,rx,ry),roughness:1,roughnessMap:relief,bumpMap:relief,bumpScale:scale};
}
export function asphalt(){
 const w=768,h=768,[c,g]=cv(w,h),[detail,d]=cv(w,h),R=rng(803);
 g.fillStyle='#838588';g.fillRect(0,0,w,h);
 blotch(g,w,h,42,125,'rgba(31,29,35,.24)',1);
 blotch(g,w,h,78,54,'rgba(163,155,141,.16)',2);
 // Shallow, irregular repairs, with finer fractures branching off them.
 for(let i=0;i<7;i++){
  let x=95+R()*(w-190),y=90+R()*(h-180),a=R()*6.28;
  g.beginPath();g.moveTo(x,y);
  for(let j=0;j<14;j++){
   a+=(R()-.5)*1.3;
   x+=Math.cos(a)*(4+R()*9);y+=Math.sin(a)*(4+R()*9);
   g.lineTo(x,y);
   if(j===7){g.lineTo(x+13,y-9);g.lineTo(x+19,y-21);g.moveTo(x,y)}
  }
  g.strokeStyle='rgba(48,40,34,.2)';g.lineWidth=3.2;g.stroke();
  g.strokeStyle='rgba(22,24,29,.54)';g.lineWidth=.9;g.stroke();
 }
 const paint=g.getImageData(0,0,w,h),data=paint.data,relief=d.createImageData(w,h);
 for(let y=0;y<h;y++){
  const phase=y/h*2*Math.PI,shift=.06*Math.sin(phase)+.045*Math.sin(phase*3);
  for(let x=0;x<w;x++){
   const i=4*(y*w+x),u=x/w*8.4;
   const dist=Math.abs(Math.abs((u%4.2)-2.1+shift)-.82);
   const polish=Math.exp(-dist*dist*9)*(.83+.17*Math.cos(phase*2+u));
   const grit=(R()+R()-1),v=data[i],chip=R()<.028?R()*45:0;
   const tone=grit*27+chip-10*polish;
   data[i]+=tone;data[i+1]+=tone;data[i+2]+=tone;
   relief.data[i]=115+grit*55+chip+(v-112)*.7;
   relief.data[i+1]=178-52*polish+grit*23+(v-112)*.72;
   relief.data[i+3]=255;
  }
 }
 g.putImageData(paint,0,0);d.putImageData(relief,0,0);
 return finishGround(c,detail,1/8.4,1/9.6,.38);
}
export function pavers(){
 const [c,g]=cv(512,512),[detail,d]=cv(512,512),R=rng(5);
 const clay=['#b87e65','#ac7660','#b88973','#a16d5d','#ad7b68','#b2816a'];
 const sand=['#a69382','#b5a494','#a08c7c','#a99482'];
 g.fillStyle='#635447';g.fillRect(0,0,512,512);
 d.fillStyle='rgb(40,238,0)';d.fillRect(0,0,512,512);
 function tile(ctx,x,y,w,h,r,col){
  ctx.fillStyle=col;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill();
 }
 for(let row=0;row<16;row++)for(let col=0;col<8;col++){
  const palette=row>=12?sand:clay,tint=palette[R()*palette.length|0];
  const end=R()*1.4+2,rough=125+R()*60|0,height=176+R()*26|0;
  const x=col*64+row%2*32,y=row*32;
  for(const X of x>448?[x,x-512]:[x]){
   tile(g,X+1,y+1,62,30,end,tint);
   tile(g,X+1,y+1,62,30,end,'rgba(255,235,195,.22)');
   tile(g,X+2,y+2,61,29,end,'rgba(48,29,24,.4)');
   tile(g,X+2,y+2,60,28,end,tint);
   tile(d,X+1,y+1,62,30,end,'rgb(102,205,0)');
   tile(d,X+2,y+2,60,28,end,'rgb('+height+','+rough+',0)');
  }
 }
 speck(g,512,512,24000,.23,1.45,6);blotch(g,512,512,20,87,'rgba(46,28,20,.2)',7);
 speck(d,512,512,18000,.14,2,8);
 return finishGround(c,detail,1/2.2,1/2.2,.43);
}
export function yard(){const[c,g]=cv(512,512),R=rng(15);g.fillStyle='#6b4a3c';g.fillRect(0,0,512,512);g.save();
  for(let i=-8;i<24;i++)for(let j=-8;j<24;j++){const P=['#b0806d','#a37361','#ba8d79','#a9806d'];const k=((i+j)%4+4)%4;g.fillStyle=P[R()*4|0];const x=i*32,y=j*32;if(k===0)g.fillRect(x+1,y+1,62,30);else if(k===2)g.fillRect(x+1,y+1,30,62)}g.restore();g.fillStyle='#b9ab98';g.fillRect(0,0,512,34);g.fillRect(0,0,34,512);speck(g,512,512,8000,.2,2,16);return tex(c,1/4)}
export function plaster(){const[c,g]=cv(512,512);g.fillStyle='#f2ede6';g.fillRect(0,0,512,512);blotch(g,512,512,20,110,'rgba(110,80,55,.10)',21);blotch(g,512,512,12,70,'rgba(255,255,255,.35)',22);
  const R=rng(23);for(let i=0;i<26;i++){const x=R()*512,l=60+R()*190,q=g.createLinearGradient(0,0,0,l);q.addColorStop(0,'rgba(70,50,38,.2)');q.addColorStop(1,'rgba(70,50,38,0)');g.fillStyle=q;g.fillRect(x,0,2+R()*9,l)}speck(g,512,512,9000,.1,1.6,24);return tex(c,1/5)}
export function slabs(){const[c,g]=cv(512,512),R=rng(31);g.fillStyle='#9d958c';g.fillRect(0,0,512,512);for(let y=0;y<4;y++)for(let x=0;x<8;x++){const v=205+R()*50|0;g.fillStyle=`rgb(${v},${v-6},${v-14})`;g.fillRect(x*64,y*128+(x%2)*40,63,127);g.fillRect(x*64,y*128+(x%2)*40-512,63,127)}speck(g,512,512,14000,.14,1.6,32);return tex(c,1/8)}
export function kerb(a,b){const[c,g]=cv(128,16);g.fillStyle=a;g.fillRect(0,0,64,16);g.fillStyle=b;g.fillRect(64,0,64,16);speck(g,128,16,300,.3,2,41);return tex(c,1)}
export function sideWall(){const S=1024,[c,g]=cv(S,S),[e,f]=cv(S,S),R=rng(51);g.drawImage(plaster().image,0,0,S,S);f.fillStyle='#000';f.fillRect(0,0,S,S);
  for(let y=0;y<4;y++)for(let x=0;x<4;x++){if(R()<.18)continue;const X=x*256+82,Y=y*256+66,w=92,h=112;g.fillStyle='#d8ccb8';g.fillRect(X-9,Y-9,w+18,h+18);const q=g.createLinearGradient(X,Y,X+w,Y+h);q.addColorStop(0,'#2b3a42');q.addColorStop(.5,'#5c717a');q.addColorStop(1,'#1c262b');g.fillStyle=q;g.fillRect(X,Y,w,h);g.fillStyle='#3a2a20';g.fillRect(X+w/2-3,Y,6,h);g.fillRect(X,Y+h*.36,w,5);g.fillStyle='rgba(60,45,35,.35)';g.fillRect(X-14,Y-24,w+28,13);
    if(R()<.3){g.fillStyle='#d9d7d0';g.fillRect(X+w+16,Y+h-34,46,34);g.fillStyle='#777';g.beginPath();g.arc(X+w+34,Y+h-17,12,0,7);g.fill()}
    if(R()<.42){f.fillStyle=['#ffcf8a','#ffe2b0','#e9efff'][R()*3|0];f.fillRect(X+2,Y+2,w/2-6,h-4);f.fillRect(X+w/2+4,Y+2,w/2-6,h-4)}}
  return[tex(c,1/16,1/15.2),tex(e,1/16,1/15.2)]}
// Eight kinds of shop interior, one tile each: the back wall seen through every shop window.
export function interiors(){const[c,g]=cv(2048,1024),R=rng(61),C=(...a)=>a[R()*a.length|0];
  const base=(x,y,w1,w2)=>{const q=g.createLinearGradient(0,y,0,y+512);q.addColorStop(0,w1);q.addColorStop(1,w2);g.fillStyle=q;g.fillRect(x,y,512,512)};
  const shelf=(x,y)=>{g.fillStyle='rgba(60,35,18,.95)';g.fillRect(x+14,y,484,9);g.fillStyle='rgba(255,236,190,.85)';g.fillRect(x+14,y+9,484,3)};
  const T=[
   (x,y)=>{base(x,y,'#f3dfbd','#caa57a');for(let r=0;r<2;r++){g.fillStyle='#8a6a48';g.fillRect(x+20,y+70+r*220,472,6);for(let i=0;i<17;i++){g.fillStyle=C('#fdfaf2','#f3c9d4','#cfe3d6','#f6e3a8','#c9d7ee','#e9dfd0','#d86f6f','#5b7fa8');const X=x+26+i*27;g.beginPath();g.moveTo(X+4,y+78+r*220);g.lineTo(X+22,y+78+r*220);g.lineTo(X+27,y+235+r*220);g.lineTo(X,y+235+r*220);g.fill()}}},
   (x,y)=>{base(x,y,'#7a4a2a','#4b2a17');for(let r=0;r<6;r++){let X=x+18;while(X<x+488){const w=7+R()*13,h=48+R()*20;g.fillStyle=C('#b33a2e','#24507a','#e4c06a','#2f6b52','#efe6d2','#6d3b63','#d77f36','#22252b');g.fillRect(X,y+82+r*78-h,w,h);X+=w+1}shelf(x,y+82+r*78)}},
   (x,y)=>{base(x,y,'#fbf3e4','#dfc9a4');for(let r=0;r<5;r++){for(let i=0;i<10;i++){g.fillStyle=C('#2a1a14','#7d4526','#e8e4dc','#b3322c','#30476b','#c99a5b');const X=x+30+i*46,Y=y+92+r*88;g.beginPath();g.ellipse(X+15,Y-9,18,8,0,0,7);g.fill();g.fillRect(X-2,Y-26,14,20)}shelf(x,y+94+r*88)}},
   (x,y)=>{base(x,y,'#ffe9b8','#e0a95a');for(let r=0;r<4;r++){for(let i=0;i<9;i++){const X=x+24+i*52,Y=y+120+r*96;g.fillStyle='#c9c2b2';g.fillRect(X,Y-10,46,10);const q=C('#f2a33a','#fff4dc','#e0672f','#8fae4c','#d98a96','#7a4322');for(let k=0;k<9;k++){g.fillStyle=q;g.beginPath();g.arc(X+7+(k%5)*8,Y-14-(k/5|0)*9,5.5,0,7);g.fill()}}shelf(x,y+120+r*96)}},
   (x,y)=>{base(x,y,'#3a1620','#1f0b12');for(let r=0;r<3;r++)for(let i=0;i<5;i++){const X=x+40+i*92,Y=y+70+r*140;g.fillStyle='#6d1f33';g.fillRect(X,Y,70,96);g.strokeStyle='#ffd676';g.lineWidth=5;g.beginPath();g.arc(X+35,Y+30,22,.2,Math.PI-.2);g.stroke();g.fillStyle='#fff2c2';for(let k=0;k<7;k++){g.beginPath();g.arc(X+35+22*Math.cos(.2+k*.45),Y+34+22*Math.sin(.2+k*.45),3.5,0,7);g.fill()}}},
   (x,y)=>{base(x,y,'#6b4b32','#3b2517');g.fillStyle='#1c1512';g.fillRect(x+40,y+50,432,130);g.fillStyle='#f7ecd6';g.font='600 26px Mukta,sans-serif';['Chai','Cold coffee','Samosa','Bun makkhan'].forEach((s,i)=>g.fillText(s,x+70+(i%2)*210,y+100+(i>>1)*46));for(let i=0;i<4;i++){g.fillStyle='#ffcf7d';g.beginPath();g.arc(x+80+i*118,y+222,17,0,7);g.fill()}g.fillStyle='#9b6a42';g.fillRect(x+20,y+340,472,172);g.fillStyle='#c78f5c';g.fillRect(x+20,y+330,472,16);for(let i=0;i<9;i++){g.fillStyle=C('#fff','#e4d2b4','#b44');g.fillRect(x+50+i*48,y+306,20,24)}},
   (x,y)=>{base(x,y,'#eaf1f4','#b5c6cf');for(let r=0;r<3;r++)for(let i=0;i<5;i++){const X=x+36+i*92,Y=y+70+r*120;g.fillStyle='#1b2530';g.fillRect(X,Y,72,54);const q=g.createLinearGradient(X,Y,X+72,Y+54);q.addColorStop(0,C('#3aa7d8','#d8583a','#6d4bd0'));q.addColorStop(1,C('#f7d35a','#48d0a2','#1f3d7a'));g.fillStyle=q;g.fillRect(X+4,Y+4,64,46)}g.fillStyle='#fff';g.fillRect(x+20,y+430,472,82)},
   (x,y)=>{base(x,y,'#f7e2c4','#b98a5a');for(let i=0;i<9;i++){const X=x+22+i*53,q=g.createLinearGradient(X,0,X+48,0),k=C('#b0274a','#0f6b64','#d9891c','#5a2a7a','#1f4e9a','#c23a20');q.addColorStop(0,k);q.addColorStop(.5,'#ffe7b0');q.addColorStop(.58,k);q.addColorStop(1,k);g.fillStyle=q;g.fillRect(X,y+44,46,330);g.fillStyle='#e9c25c';g.fillRect(X,y+350,46,14)}g.fillStyle='#fdf6e8';g.fillRect(x+10,y+420,492,92)}];
  T.forEach((f,i)=>{g.save();g.beginPath();g.rect(i%4*512,(i>>2)*512,512,512);g.clip();f(i%4*512,(i>>2)*512);g.restore()});const t=tex(c,1);t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;t.repeat.set(1,1);return t}
// Uniform walnut signboards with warm glowing letters. 1024x128 per cell.
export function signs(names){const rows=Math.ceil(names.length/2),[c,g]=cv(2048,Math.max(1,rows)*128),F=['Rozha One','Yeseva One','Poppins','Kaushan Script'];
  names.forEach((n,i)=>{const x=(i%2)*1024,y=(i>>1)*128;const q=g.createLinearGradient(0,y,0,y+128);q.addColorStop(0,'#24140c');q.addColorStop(1,'#160b06');g.fillStyle=q;g.fillRect(x,y,1024,128);const hi=/[\u0900-\u097f]/.test(n);let f=hi?F[0]:F[i%4],s=hi?84:f==='Poppins'?66:80;const st=()=>g.font=`${f==='Poppins'?600:400} ${s}px "${f}"`;st();while(g.measureText(n).width>590)s-=2,st();
    g.textAlign='center';g.textBaseline='middle';g.shadowColor='#ff9d2e';g.shadowBlur=20;g.fillStyle='#ffd98c';g.fillText(n,x+512,y+(hi?70:66));g.shadowBlur=5;g.fillStyle='#fff0c4';g.fillText(n,x+512,y+(hi?70:66));g.shadowBlur=0});
  const t=tex(c,1);t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;t.repeat.set(1,1);t.userData={rows};return t}
export function banner(text,w,h,bg,fg,font){const[c,g]=cv(w,h);g.fillStyle=bg;g.fillRect(0,0,w,h);let s=h*.7;do{g.font=`400 ${s-=2}px "${font}"`}while(g.measureText(text).width>w*.92);g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';g.fillText(text,w/2,h*.54);return tex(c,1)}
export function leaves(){const[c,g]=cv(256,256),R=rng(71);for(let i=0;i<150;i++){const a=R()*6.283,r=Math.sqrt(R())*100,x=128+Math.cos(a)*r,y=128+Math.sin(a)*r,s=9+R()*10,v=R();g.save();g.translate(x,y);g.rotate(R()*6.283);g.fillStyle=`hsl(${78+v*24},${34+v*16}%,${30+R()*26}%)`;g.beginPath();g.ellipse(0,0,s,s*.42,0,0,7);g.fill();g.strokeStyle='rgba(30,45,15,.35)';g.beginPath();g.moveTo(-s,0);g.lineTo(s,0);g.stroke();g.restore()}return tex(c,1)}
export function blob(){const[c,g]=cv(128,128),q=g.createRadialGradient(64,64,8,64,64,64);q.addColorStop(0,'rgba(0,0,0,.62)');q.addColorStop(.55,'rgba(0,0,0,.4)');q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(0,0,128,128);return tex(c,1)}
export function footShade(){const[c,g]=cv(4,64),q=g.createLinearGradient(0,64,0,0);q.addColorStop(0,'rgba(12,6,3,.6)');q.addColorStop(.35,'rgba(12,6,3,.24)');q.addColorStop(1,'rgba(12,6,3,0)');g.fillStyle=q;g.fillRect(0,0,4,64);return tex(c,1)}
export function plate(t){const[c,g]=cv(256,56);g.fillStyle='#f4f4ee';g.fillRect(0,0,256,56);g.strokeStyle='#111';g.lineWidth=4;g.strokeRect(3,3,250,50);g.fillStyle='#111';g.font='600 36px Poppins,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(t,128,30);const p=tex(c,1);p.flipY=false;return p}
export function gauge(max,step,label){const[c,g]=cv(256,256);g.fillStyle='#f3e6c6';g.beginPath();g.arc(128,128,128,0,7);g.fill();g.fillStyle=g.strokeStyle='#23150c';g.textAlign='center';g.textBaseline='middle';g.font='600 27px Poppins,sans-serif';for(let v=0;v<=max;v+=step/2){const a=(135+270*v/max)*Math.PI/180,big=v%step===0;g.lineWidth=big?6:3;g.beginPath();g.moveTo(128+118*Math.cos(a),128+118*Math.sin(a));g.lineTo(128+(big?98:107)*Math.cos(a),128+(big?98:107)*Math.sin(a));g.stroke();if(big&&max>10)g.fillText(v,128+74*Math.cos(a),128+74*Math.sin(a))}g.font='600 22px Poppins,sans-serif';g.fillText(label,128,186);return tex(c,1)}
export function tactile(){const[c,g]=cv(64,64);g.fillStyle='#d9a928';g.fillRect(0,0,64,64);g.fillStyle='#f0c750';for(let y=0;y<4;y++)for(let x=0;x<4;x++){g.beginPath();g.arc(8+x*16,8+y*16,5,0,7);g.fill()}g.strokeStyle='rgba(60,40,10,.6)';g.strokeRect(0,0,64,64);return tex(c,1/.3)}
export function roadBoard(hi,en){const[c,g]=cv(768,320);g.fillStyle='#0d5b39';g.fillRect(0,0,768,320);g.strokeStyle='#fff';g.lineWidth=9;g.strokeRect(14,14,740,292);g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';const f=(t,y,s,k)=>{do{g.font=k.replace('#',s--)}while(g.measureText(t).width>690);g.fillText(t,384,y)};f(hi,118,98,'400 #px "Rozha One"');f(en,228,64,'600 #px Mukta');return tex(c,1)}
// one painted or lit sign; lines=[[text,relative height]..]
export function label(lines,w,h,{bg='#111',fg='#fff',font='600 # Poppins',line=0,edge=null}={}){const H=h/w>.6?320:h/w>.3?224:128,[c,g]=cv(Math.min(1024,Math.round(H*w/h)),H),W=c.width;if(bg){g.fillStyle=bg;g.fillRect(0,0,W,H)}if(edge){g.strokeStyle=edge;g.lineWidth=H*.05;g.strokeRect(H*.04,H*.04,W-H*.08,H*.92)}g.textAlign='center';g.textBaseline='middle';const tot=lines.reduce((a,l)=>a+l[1],0);let y=0;
  for(const[t,k,col]of lines){const bh=H*k/tot,hi=/[\u0900-\u097f]/.test(t);let s=bh*.74;const f=()=>(hi?'400 # "Rozha One"':font).replace('#',s+'px');g.font=f();while(g.measureText(t).width>W*.92&&s>8){s-=2;g.font=f()}g.fillStyle=g.strokeStyle=col||fg;const cy=y+bh*.54;if(line){g.lineWidth=s*.16;g.lineJoin='round';g.strokeText(t,W/2,cy);g.fillStyle=bg;g.lineWidth=1;g.fillText(t,W/2,cy)}else g.fillText(t,W/2,cy);y+=bh}return tex(c,1)}
export function poster(k){const[c,g]=cv(256,440),P=[['#7a1020','#f2a33a'],['#0d2a52','#e8c15a'],['#1d4a3a','#f0d7a0']][k%3],q=g.createLinearGradient(0,0,0,440);q.addColorStop(0,P[0]);q.addColorStop(1,'#0a0608');g.fillStyle=q;g.fillRect(0,0,256,440);g.fillStyle=P[1];g.beginPath();g.arc(128,170,74,0,7);g.fill();g.fillStyle='#0c0709';for(const[x,s]of[[98,1],[160,.9]]){g.beginPath();g.ellipse(x,160,20*s,26*s,0,0,7);g.fill();g.beginPath();g.ellipse(x,250,44*s,66*s,0,Math.PI,0);g.fill()}g.fillStyle=P[1];g.textAlign='center';g.font='400 46px "Rozha One"';g.fillText(['आज का शो','गंज की शाम','अवध'][k%3],128,330);g.font='600 22px Poppins';g.fillStyle='#fff';g.fillText('12:30  3:45  7:00  10:15',128,384,230);return tex(c,1)}
export function glow(){const[c,g]=cv(128,128),q=g.createRadialGradient(64,64,0,64,64,64);q.addColorStop(0,'rgba(255,255,255,1)');q.addColorStop(.25,'rgba(255,255,255,.45)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,128,128);return tex(c,1)}
