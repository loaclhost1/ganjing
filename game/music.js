// Background music: tunes made for this game, and the Hanuman Chalisa with temple music at the two mandirs. Sound only, no pictures.
export const TUNES=[['sham','Shaam','शाम','A 90s love song mood'],['baarish','Baarish','बारिश','A 90s dance song mood'],['thand','Thand','ठंड','A Christmas and winter mood'],['raat','Raat','रात','Slow city pop'],['chalo','Chalo','चलो','Dance pop'],['yaadein','Yaadein','यादें','An old song mood, 1950s and 60s']];
// Goswami Tulsidas wrote this about 400 years ago, so the words are free for everyone. One verse per line, | is the breath in the middle.
const CHALISA=`श्रीगुरु चरन सरोज रज, निज मनु मुकुरु सुधारि। | बरनऊँ रघुबर बिमल जसु, जो दायकु फल चारि॥
बुद्धिहीन तनु जानिके, सुमिरौं पवन कुमार। | बल बुद्धि बिद्या देहु मोहिं, हरहु कलेस बिकार॥
जय हनुमान ज्ञान गुन सागर। | जय कपीस तिहुँ लोक उजागर॥
राम दूत अतुलित बल धामा। | अंजनि पुत्र पवनसुत नामा॥
महाबीर बिक्रम बजरंगी। | कुमति निवार सुमति के संगी॥
कंचन बरन बिराज सुबेसा। | कानन कुंडल कुंचित केसा॥
हाथ बज्र औ ध्वजा बिराजै। | काँधे मूँज जनेऊ साजै॥
संकर सुवन केसरीनंदन। | तेज प्रताप महा जग बंदन॥
विद्यावान गुनी अति चातुर। | राम काज करिबे को आतुर॥
प्रभु चरित्र सुनिबे को रसिया। | राम लखन सीता मन बसिया॥
सूक्ष्म रूप धरि सियहिं दिखावा। | बिकट रूप धरि लंक जरावा॥
भीम रूप धरि असुर सँहारे। | रामचंद्र के काज सँवारे॥
लाय सजीवन लखन जियाये। | श्रीरघुबीर हरषि उर लाये॥
रघुपति कीन्ही बहुत बड़ाई। | तुम मम प्रिय भरतहि सम भाई॥
सहस बदन तुम्हरो जस गावैं। | अस कहि श्रीपति कंठ लगावैं॥
सनकादिक ब्रह्मादि मुनीसा। | नारद सारद सहित अहीसा॥
जम कुबेर दिगपाल जहाँ ते। | कबि कोबिद कहि सके कहाँ ते॥
तुम उपकार सुग्रीवहिं कीन्हा। | राम मिलाय राज पद दीन्हा॥
तुम्हरो मंत्र बिभीषन माना। | लंकेस्वर भए सब जग जाना॥
जुग सहस्र जोजन पर भानू। | लील्यो ताहि मधुर फल जानू॥
प्रभु मुद्रिका मेलि मुख माहीं। | जलधि लाँघि गये अचरज नाहीं॥
दुर्गम काज जगत के जेते। | सुगम अनुग्रह तुम्हरे तेते॥
राम दुआरे तुम रखवारे। | होत न आज्ञा बिनु पैसारे॥
सब सुख लहै तुम्हारी सरना। | तुम रक्षक काहू को डर ना॥
आपन तेज सम्हारो आपै। | तीनों लोक हाँक तें काँपै॥
भूत पिसाच निकट नहिं आवै। | महाबीर जब नाम सुनावै॥
नासै रोग हरै सब पीरा। | जपत निरंतर हनुमत बीरा॥
संकट तें हनुमान छुड़ावै। | मन क्रम बचन ध्यान जो लावै॥
सब पर राम तपस्वी राजा। | तिन के काज सकल तुम साजा॥
और मनोरथ जो कोई लावै। | सोई अमित जीवन फल पावै॥
चारों जुग परताप तुम्हारा। | है परसिद्ध जगत उजियारा॥
साधु संत के तुम रखवारे। | असुर निकंदन राम दुलारे॥
अष्ट सिद्धि नौ निधि के दाता। | अस बर दीन जानकी माता॥
राम रसायन तुम्हरे पासा। | सदा रहो रघुपति के दासा॥
तुम्हरे भजन राम को पावै। | जनम जनम के दुख बिसरावै॥
अंत काल रघुबर पुर जाई। | जहाँ जन्म हरिभक्त कहाई॥
और देवता चित्त न धरई। | हनुमत सेइ सर्ब सुख करई॥
संकट कटै मिटै सब पीरा। | जो सुमिरै हनुमत बलबीरा॥
जै जै जै हनुमान गोसाईं। | कृपा करहु गुरुदेव की नाईं॥
जो सत बार पाठ कर कोई। | छूटहि बंदि महा सुख होई॥
जो यह पढ़ै हनुमान चालीसा। | होय सिद्धि साखी गौरीसा॥
तुलसीदास सदा हरि चेरा। | कीजै नाथ हृदय महँ डेरा॥
पवनतनय संकट हरन, मंगल मूरति रूप। | राम लखन सीता सहित, हृदय बसहु सुर भूप॥`.split('\n').map(v=>v.replaceAll('|',' '));
const near=(d,a,b)=>Math.max(0,Math.min(1,(b-d)/(b-a)));
// c: {audio() gives [context, output], sound(), on() game is running, touring() the Kafila is driving, talking() somebody speaks, voice, get, set}
export function makeMusic(c){let ctx=null,bus,pick=c.get('tune','all'),i=Math.floor(Math.random()*TUNES.length),list={more:[],chalisa:null},shrine=null,verse=0,wait=2,saying=false,last='';const D=[],dead=new Set();
 fetch('music/list.json').then(r=>r.ok?r.json():null).then(j=>{if(!j)return;list={more:(j.more||[]).filter(m=>/^[\w .-]+\.mp3$/i.test(m.file)),chalisa:/^[\w .-]+\.mp3$/i.test(j.chalisa||'')?j.chalisa:null};c.menu?.()}).catch(()=>{});
 const all=()=>[...TUNES.map(t=>t[0]),...list.more.map(m=>m.file)],file=n=>'music/'+(/\.mp3$/i.test(n)?n:n+'.mp3');
 // two players that take turns. Phones only let a page play what a tap has started once, so both are started by the first tap
 function build(){[ctx,bus]=(()=>{const[a,o]=c.audio(),g=a.createGain();g.connect(o);return[a,g]})();for(let k=0;k<3;k++){const el=new Audio(),g=ctx.createGain();el.preload='auto';g.gain.value=0;ctx.createMediaElementSource(el).connect(g).connect(bus);const d={el,g,n:'',v:0,t:0};el.onended=()=>{if(d.temple||d.kaf||pick!=='all'){el.currentTime=0;el.play().catch(()=>{})}else next()};el.onerror=()=>{if(d.n){dead.add(d.n);d.n='';if(!d.temple&&!d.kaf)next()}};D.push(d)}D[2].temple=true}
 const load=(d,n)=>{if(d.n===n)return;d.n=n;d.el.src=file(n)},next=()=>{const a=all();for(let k=0;k<a.length;k++){i=(i+1)%a.length;if(!dead.has(a[i]))break}};
 const want=()=>c.touring()?'kafila':pick==='off'?null:pick==='all'?all()[i%all().length]:all().includes(pick)&&!dead.has(pick)?pick:null;
 const set=(d,v)=>{if(Math.abs(v-d.v)<.004&&(v>0)===(d.v>0))return;d.v=v;d.g.gain.setTargetAtTime(v,ctx.currentTime,.5)};
 const run=(d,on)=>{if(on){d.t=0;if(d.el.paused&&d.n)d.el.play().catch(()=>{})}else if(!d.el.paused&&(d.t+=.25)>2.5)d.el.pause()};
 async function recite(k){saying=true;const at=verse;const ok=await c.voice.recite(CHALISA[at],{rate:.82,vol:.35+.65*k});saying=false;if(ok){verse=(at+1)%CHALISA.length;wait=verse?.45:9}else wait=2.5}
 let clock=0;return{get pick(){return pick},get list(){return[...TUNES,...list.more.map(m=>[m.file,m.name||m.file,'',''])]},get now(){return{tune:D.filter(d=>d.v>.01).map(d=>d.n),verse,saying,k:last,playing:D.map(d=>!d.el.paused&&d.el.currentTime>0),err:[...dead]}},
  tap(){if(ctx)return;build();const n=want()||all()[0];load(D[0],n);load(D[1],n);load(D[2],list.chalisa||'mandir');for(const d of D){const p=d.el.play();p?.then?.(()=>{if(d.v<=.01)d.el.pause()}).catch(()=>{})}},
  choose(n){pick=n;c.set('tune',n);dead.delete(n);if(n==='all')next()},skip:next,
  shrine(p,a=9,b=30){shrine=p&&{x:p.x,z:p.z,a,b};verse=0},
  update(dt,me){clock+=dt;if(clock<.25)return;clock=0;if(!ctx)return;const on=c.on()&&c.sound(),k=on&&shrine?near(Math.hypot(me.x-shrine.x,me.z-shrine.z),shrine.a,shrine.b):0,talk=c.talking(),n=on?want():null;last=k;
   let a=D[0].n===n&&n?D[0]:D[1].n===n&&n?D[1]:null;if(n&&!a){a=D[0].v<=D[1].v?D[0]:D[1];load(a,n)}
   for(const d of D){const v=d.temple?k*(talk?.3:saying&&!list.chalisa?.42:.85):d===a?(1-k)*(talk?.22:c.touring()?.75:.62):0;d.kaf=d.n==='kafila';set(d,v);run(d,v>0)}
   wait-=.25;if(on&&k>.45&&!list.chalisa&&!saying&&!talk&&wait<=0&&!c.touring()&&c.voice.hindi)recite(k);else if(saying&&k<.12)c.voice.hush()}}}
