// Speech. On the hosted page Claude's own voices read the lines; elsewhere the best voice the browser has is picked for each language.
export const VOICES=[['buttery','Buttery'],['airy','Airy'],['glassy','Glassy'],['rounded','Rounded']],PACES=[[.85,'Slow'],[1,'Normal'],[1.15,'Quick']];
const HI=/[\u0900-\u097f]/;
// break a text into sentences, then join neighbours of the same script, so Hindi and English parts each get the right voice
export function toLines(text,voice=0,rate=1){const out=[];for(const raw of String(text).split(/(?<=[.!?।॥])\s+|\n+/)){const t=raw.trim();if(!t)continue;const hi=HI.test(t),l=out[out.length-1];if(l&&l.hi===hi&&l.text.length+t.length<340)l.text+=' '+t;else out.push({text:t,hi,voice,rate})}return out}
export function makeVoice(onReady){let t=null,off=false,live=0,cb=null,busy=0,calm=0;const hosted=!!window.claude?.use,syn=window.speechSynthesis;
 if(hosted)window.claude.use('tts').then(v=>{t=v;if(t)t.onLine?.(e=>cb?.(+e.id||0));onReady?.()}).catch(()=>{});
 let list=[];const load=()=>{list=syn?.getVoices()||[]};load();syn?.addEventListener?.('voiceschanged',load);
 const best=(hi,k)=>{const want=hi?/^hi/i:/^en/i,sc=v=>(/natural|neural|online|premium|enhanced/i.test(v.name)?6:0)+(/google/i.test(v.name)?3:0)+(/[-_]IN$/i.test(v.lang)?4:0),c=list.filter(v=>want.test(v.lang)).sort((a,b)=>sc(b)-sc(a));if(!c.length)return null;const top=c.filter(v=>sc(v)>=sc(c[0])-1);return top[k%top.length]};
 const say=(l,me,on)=>new Promise((ok,no)=>{const u=new SpeechSynthesisUtterance(l.text),v=best(l.hi,l.voice||0);if(v)u.voice=v;u.lang=v?.lang||(l.hi?'hi-IN':'en-IN');u.rate=(l.rate||1)*.97;u.pitch=[1,1.12,1.05,.86][l.voice||0];u.volume=l.vol??1;let began=0;const t0=performance.now(),w=setInterval(()=>{if(me!==live||((began||performance.now()-t0>5000)&&!syn.speaking&&!syn.pending)){clearInterval(w);ok()}},250);u.onstart=()=>{began=1;on?.()};u.onend=()=>{clearInterval(w);ok()};u.onerror=e=>{clearInterval(w);me!==live?ok():no(e)};syn.speak(u)});
 return{get ok(){return!off&&(!!t||!!syn)},get claude(){return!!t},get talking(){return!!busy},get hindi(){return!!syn&&!!best(true,0)},
  // the temple's own voice: always the browser's, and it gives way as soon as anybody else speaks
  async recite(text,o){if(!syn||busy||calm||syn.speaking)return false;const me=live;calm=1;try{await say({text,hi:true,voice:3,...o},me);return me===live}catch{return false}finally{calm=0}},hush(){if(calm){live++;syn.cancel()}},
  stop(){live++;cb=null;busy=0;t?.stop?.().catch?.(()=>{});syn?.cancel()},
  // lines: [{text,voice,rate,hi}]; on(i) is called as line i starts
  async speak(lines,on){this.stop();const me=live;if(!lines.length||off)return;busy=me;try{return await this.lines(lines,on,me)}finally{if(busy===me)busy=0}},
  async lines(lines,on,me){if(t){cb=on||null;try{await t.speak(lines.map((l,i)=>({text:l.text,voice:VOICES[l.voice||0][0],rate:l.rate||1,id:String(i),...(l.lang?{language:l.lang}:{})})))}catch(e){if(e?.code==='not_granted')off=true;throw e}return}
   if(!syn)throw Error('none');for(let i=0;i<lines.length;i++){if(me!==live)return;await say(lines[i],me,()=>on?.(i))}}}}
