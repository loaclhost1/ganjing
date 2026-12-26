// node tools/look.mjs <out.jpg> <place> "<js>" [w] [h] [port] : opens the game hidden, runs a script, saves a picture
import {writeFileSync} from 'node:fs';import {open,ready} from './cdp.mjs';
const [out,place,js,w=1280,h=760,port=9500,base='http://localhost:8431/']=process.argv.slice(2);const b=await open(base,{w:+w,h:+h,port:+port,mobile:!!process.env.MOBILE});let code=0;
try{const t=Date.now();await ready(b,place);const r=await b.js(js);await new Promise(r=>setTimeout(r,300));writeFileSync(out,await b.shot());console.log(JSON.stringify(r),((Date.now()-t)/1000).toFixed(1)+'s')}catch(e){console.log('FAILED',e.message);code=1}
if(b.errors.length)console.log('console:',[...new Set(b.errors)].slice(0,6).join('\n'));b.close();process.exit(code)
