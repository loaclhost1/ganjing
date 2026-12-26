// Puts the game online, or updates it: npm run launch
import {spawnSync} from 'node:child_process';
import {readFileSync,writeFileSync,existsSync,rmSync} from 'node:fs';
import {randomInt} from 'node:crypto';
const HERE=new URL('./',import.meta.url),f=p=>new URL(p,HERE),dry=process.argv.includes('--dry-run');
// Cloudflare's tool runs on the real screen, because the first launch asks what your web address should be
// which Cloudflare account to use, from account-id.txt when there is one
const ACCOUNT=existsSync(f('account-id.txt'))?{CLOUDFLARE_ACCOUNT_ID:readFileSync(f('account-id.txt'),'utf8').trim()}:{};
const REPORT='.launch-report.json',wrangler=(args,quiet)=>spawnSync(process.execPath,['node_modules/wrangler/bin/wrangler.js',...args],{cwd:HERE,stdio:quiet?'ignore':'inherit',env:{...process.env,...ACCOUNT,WRANGLER_OUTPUT_FILE_PATH:REPORT}}).status===0;
if(!dry&&!wrangler(['whoami','--json'],true)){console.log('\nLog in to Cloudflare first:\n\n  npm run login\n');process.exit(1)}
// the owner's own login for the game: made once, kept in this folder and in Cloudflare's secret store
const CODE=f('my-owner-code.txt');if(!existsSync(CODE)){const L='23456789ABCDEFGHJKMNPQRSTUVWXYZ',s=n=>Array.from({length:n},()=>L[randomInt(L.length)]).join('');writeFileSync(CODE,`BOSS-${s(5)}-${s(5)}-${s(5)}\n`)}
const SECRET=f('.owner-secret.json');writeFileSync(SECRET,JSON.stringify({ADMIN_CODE:readFileSync(CODE,'utf8').trim()}));
const PAGE=f('../game/index.html'),SITE=f('site.json');let site=existsSync(SITE)?JSON.parse(readFileSync(SITE,'utf8')).url:'';
// the picture and words that show when the link is shared
const share=u=>{const t=readFileSync(PAGE,'utf8'),tags=u?`<!--share--><meta name="twitter:card" content="summary_large_image"><meta property="og:type" content="website"><meta property="og:title" content="Walk through Lucknow in 3D"><meta property="og:description" content="Hazratganj, Rumi Darwaza, Lucknow University and Shaheed Path in your browser. Take a free stall for your shop."><meta property="og:url" content="${u}/"><meta property="og:image" content="${u}/share.jpg"><meta name="twitter:image" content="${u}/share.jpg"><!--/share-->`:'<!--share--><!--/share-->',n=t.replace(/<!--share-->.*?<!--\/share-->/s,tags);if(n===t)return false;writeFileSync(PAGE,n);return true};
// a copy of the stalls goes out with the game, so they still show if the server has used up its free day
if(site&&!dry)try{const r=await fetch(site+'/api/state',{signal:AbortSignal.timeout(15000)});if(!r.ok)throw Error(r.status);writeFileSync(f('../game/saved.json'),await r.text())}catch(e){console.log('Kept the older copy of the stalls:',e.message)}
const deploy=()=>{rmSync(f(REPORT),{force:true});const args=['deploy','--message','Lucknow 3D',...(dry?['--dry-run']:['--secrets-file','.owner-secret.json'])];if(!wrangler(args)){console.log('\nThe launch did not finish. The message above says why. Run it again after that is fixed.\n');process.exitCode=1;return null}
 if(!existsSync(f(REPORT)))return'';for(const l of readFileSync(f(REPORT),'utf8').split('\n').filter(Boolean)){const r=JSON.parse(l);if(r.type==='deploy')for(const t of r.targets||[]){const u=String(t).match(/[\w.-]+\.workers\.dev/)?.[0];if(u)return'https://'+u}}return''};
try{if(site)share(site);const url=deploy();if(url&&url!==site){writeFileSync(SITE,JSON.stringify({url:site=url}));if(share(url))deploy()}
 if(!dry&&url!==null)console.log(`\nThe game is online: ${site||'see the address above'}\nYour owner login: open Stalls, My login in the game. The user ID is owner and the password is the code in server/my-owner-code.txt. Do not share it.\n`)}finally{rmSync(SECRET,{force:true});rmSync(f(REPORT),{force:true})}
