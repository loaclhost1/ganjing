// node tools/stills.mjs [name,name,…] : clean 2560x1440 pictures of the game for posts, into video/stills (needs python serve.py)
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';import {open,ready} from './cdp.mjs';
const D='D:/Lucknow 3D/video/',only=(process.argv[2]||'').split(',').filter(Boolean),b=await open('http://localhost:8431/',{w:1280,h:720,port:9500,dpr:2});mkdirSync(D+'stills',{recursive:true});
// name, shot, frame, sky
const L=[['1-hazratganj-lights','sLights',75],['2-rumi-darwaza-kafila','kafgate',34],['3-wrangler','nwrang',112],['4-hanuman-setu','sSetu',20],['5-sharma-chai','sChai',20],['6-your-stall','sStall',30],['7-bara-imambara','sBara',20],['8-hanuman-mandir','temple',45],['9-day-sunset-night','sSkies',20]];
try{await ready(b,'ganj');await b.js("for(let i=0;i<80&&!__ganj.car.has('scorpio');i++)await new Promise(r=>setTimeout(r,250));await document.fonts.ready;return 1");
 for(const f of['shots.js','night.js'])await b.js(readFileSync(D+f,'utf8'));
 await b.js(`const{G,drone}=VK;G.renderer.setPixelRatio(2);window.dispatchEvent(new Event('resize'));const st=document.createElement('style');st.textContent='#V{display:none!important}';document.head.append(st);
 const all=(await(await fetch('saved.json')).json()).stalls;for(const[k,v]of Object.entries(all))G.AR.ganj.ST.by.get(k)?.set(v);
 const F=G.AR.ganj&&(()=>{const P=G.chai.folk.filter(p=>p.mug?.visible).map(p=>{const g=p.g.position,q=G.W.proj(g.x,g.z,47);return[q.s,q.l]});return[P.reduce((a,p)=>a+p[0],0)/P.length,P.reduce((a,p)=>a+p[1],0)/P.length]})();
 SHOT.add({sSetu:{place:'univ',dur:4,make:()=>({hush:1,...drone([[0,617,4,3.2,595,-32,9.6,54],[4,615,4,3.2,595,-32,9.6,54]],[600,-7.5,0])})},
 sChai:{place:'ganj',dur:4,make:()=>({near:4.6,hush:1,...drone([[0,F[0]+2.6,F[1]-4.4,2.5,F[0]-.3,F[1]+.6,1.55,46],[4,F[0]+2.4,F[1]-4.4,2.5,F[0]-.3,F[1]+.6,1.55,46]],[62,7.6,0])})},
 sBara:{place:'purana',dur:4,make:()=>drone([[0,88,-138,5.2,62,-190,8.6,40],[4,87,-138,5.2,62,-190,8.6,40]],[60,-150,0],{S:60})},
 sLights:{place:'ganj',dur:4,make:()=>drone([[0,300,-3.4,2.5,326,-1.1,5.6,40],[4,304,-3.4,2.5,330,-1.1,5.6,40]],[312,-7.9,0])},
 sSkies:{place:'ganj',dur:4,make:()=>drone([[0,196,-3.6,4.6,150,-.8,5.4,44],[4,192,-3.6,4.6,146,-.8,5.4,44]],[180,-7.9,0],{S:40})},
 sStall:{place:'ganj',dur:4,make:()=>drone([[0,209.6,3.0,1.9,206.6,9.6,2.0,44],[4,209.0,3.0,1.9,206.6,9.6,2.0,44]],[216,7.9,0])}});return G.renderer.domElement.width`).then(w=>console.log('canvas width',w));
 for(const[name,shot,at]of L){if(only.length&&!only.some(o=>name.startsWith(o)))continue;await b.js(`VK.G.setTime('night');await SHOT.open('${shot}');for(let i=0;i<${at};i++)await SHOT.frame(i,false);await SHOT.frame(${at});for(const x of VK.G.peds.bub)x.s.visible=false;VK.G.draw();return 1`);
  if(shot==='sSkies'){for(const k of['day','evening','night']){await b.js(`VK.G.setTime('${k}');VK.G.draw();return 1`);writeFileSync(`${D}_work/sky_${k}.jpg`,await b.shot(97))}await b.js("VK.G.setTime('night');return 1")}
  else writeFileSync(`${D}stills/${name}.jpg`,await b.shot(95));console.log(name)}
}catch(e){console.log('FAILED',e.message)}if(b.errors.length)console.log([...new Set(b.errors)].slice(0,4).join('\n'));b.close();process.exit(0)
