// Ritmo de partida: node tools/ritmo.cjs <puerto> <semillaIni> <n> <torpe|normal|bueno>  (con dist/ servido en ese puerto)
// torpe: reacciona tarde, apunta al bulto y no usa el poder hasta tarde; bueno: apunta al más cercano y usa el poder pronto.
const {chromium}=require('playwright');(async()=>{const [port,off,n,skill]=[process.argv[2],+process.argv[3],+process.argv[4],process.argv[5]];const b=await chromium.launch(),p=await b.newPage({viewport:{width:393,height:705}});p.on('pageerror',e=>console.log('PAGEERROR',e.message));
await p.goto('http://localhost:'+port);await p.waitForSelector('#splash.ready');await p.evaluate(()=>document.querySelector('#splash').click());await p.waitForSelector('#go');await p.waitForTimeout(400);const out=[],t0=Date.now();
for(let r=off;r<off+n&&Date.now()-t0<55000;r++)out.push(await p.evaluate(([seed,skill])=>{
 let s=seed*7919+1;Math.random=()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
 window.draw=()=>{};start();const lv=[],lost=[],count=[],closest=[],boss=[],rel=[];let i=0,life0=life,sec=0,seen=null,k0=0,kp=[];const every={torpe:80,normal:36,bueno:12}[skill];
 while(state!=='end'&&time<540&&i++<130000){
  if(typeof Bosses!=='undefined'&&Bosses.intro>0)Bosses.intro=0;
  if(state==='relic'){rel.push(Math.round(time));Relics.pick(Relics.offer[Math.floor(Math.random()*Relics.offer.length)])}
  if(state==='upgrade'){lv.push(+time.toFixed(1));chooseCannonUpgrade(cannonOffer[Math.floor(Math.random()*cannonOffer.length)]);continue}
  if(i%every===0){const c=enemies.filter(e=>!e.dead&&e.y<FLOOR);if(c.length){const q=skill==='torpe'?c[Math.floor(Math.random()*c.length)]:c.sort((a,b)=>a.y-b.y)[0];targetX=clamp(q.x+(Math.random()-.5)*({torpe:120,normal:50,bueno:20}[skill]),27,393)}}
  if(power>=100&&i%30===0&&enemies.filter(e=>!e.dead&&e.y<FLOOR).length>({torpe:14,normal:8,bueno:5}[skill]))castPower();
  update(1/120);if(state==='play'&&xp>=need)showCannonUpgrade();
  if(life<life0)lost.push(Math.round(time));life0=life;const ch=enemies.find(e=>e.type==='boss'&&!e.dead);if(ch&&ch!==seen){seen=ch;boss.push([Math.round(time),null])}if(!ch&&seen){boss[boss.length-1][1]=Math.round(time);seen=null}
  if(time>=sec+10){sec+=10;const c=enemies.filter(e=>!e.dead&&e.y-e.r<FLOOR);count.push(c.length);closest.push(c.length?Math.round((Math.min(...c.map(e=>e.y-e.r))-DANGER)/(FLOOR-DANGER)*100):100);kp.push(kills-k0);k0=kills}}
 return {t:Math.round(time),lv,lost,count,closest,boss,rel,kp,cr:crystalTotal,kills}},[r,skill]));
console.log(JSON.stringify(out));await b.close()})()
