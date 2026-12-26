/* Pocket Siege V0.89 — selección de animación exclusivamente visual.
   No modifica e, daño, colisiones, estados, tiempos ni RNG. */
(function(root){
 const clamp=(a,b=0,c=1)=>Math.max(b,Math.min(c,a)),loop=(t,p=1)=>((t/p)%1+1)%1;
 const r=(name,p,looping=false)=>({name,progress:clamp(p),loop:looping});
 function boss(e,t,env={}){
  const k=e.bossKind||e.owner?.bossKind||(e.skin==='b:tar'?'tar':null),b=e.twin?e.owner||e:e,n=4-clamp(b.lives||3,1,3),m=b.m,q=b.q||0,open=b.open>0;
  const idle=()=>r('idle',loop(t,1.3),true),cy=(name,p=1)=>r(name,loop(t,p),true);
  const timed=(name,d)=>r(name,1-q/Math.max(.001,d)),zones=env.zones||[],z=zones.find(z=>z.t>0);
  if(e.frozen>0&&!open)return r('idle',0);
  switch(k){
   case 'frost': if(open)return cy('choked');if(m==='gulp')return timed('gulp',b.all||3.4);if(m==='blow')return env.jet?.t>0?r('gulp',1):cy('blow',.7);if(m==='rise')return timed('rise',1.1);if(m==='fly')return cy('fly',.65);if(m==='fall')return r('fall',clamp((b.v||0)/900));if(n===3)return cy('siege');return idle();
   case 'tar': if(e.half){if(m==='stuck')return cy('halfStuck');if(m==='crouch')return timed('halfCrouch',.65);if(['up','track','lock','land','drop'].includes(m))return cy('jump',.65);return cy('half');}
    if(m==='crouch')return timed('crouch',.65);if(['up','track','lock','land','drop'].includes(m))return cy('jump',.65);if(m==='stuck')return cy('stuck');if(n===1){if(b.bossWind>0)return r('spit',1-b.bossWind/.75);if(open||env.kids===0)return cy('open');return cy('brood')}return idle();
   case 'breaker': if(open)return cy('stunned');if(m==='aim')return timed('aim',2-.6*(env.hard||0));if(m==='rush')return timed('rush',.3);if(m==='back')return timed('back',.7);if(m==='grip')return timed('grip',1.5);if(m==='out')return env.axe?.m==='fly'?r('throw',1-env.axe.t/env.axe.all):cy('unarmed');if(m==='stomp')return timed('stomp',1);if(m==='roll')return cy('quake',.5);return idle();
   case 'split': if(open)return cy(n===3?'exhausted':'open');if(n===2){if(m==='climb')return timed('climb',1.5);if(m==='hang')return cy('hang',1.1);if(m==='aim')return timed('aim',1.15);if(m==='bite')return timed('bite',.55);if(m==='fall')return r('fall',(b.v||0)/900);}const shot=env.shots?.find(s=>s.t>0&&s.t/s.all>.75);if(shot)return r(shot.kind==='web'?'web':'venom',clamp((1-shot.t/shot.all)*4));return cy(n===3?'weave':'nest');
   case 'tree': if(n===3&&env.thorn)return env.thorn.m==='warn'?r('brambleWarn',1-env.thorn.q/1.9):cy('brambleLive');if(open)return cy(n===2?'return':'open');if(n===1){const rt=env.roots?.find(a=>a.t>0);return rt? r('roots',1-rt.t/1.6):cy('runes')}if(n===2){if(q<.28)return r('fruit',1-q/.28);if(env.fruits?.some(a=>!a.dead&&Math.abs(a.y-b.y+b.r+8)<18))return r('fruit',.7);return idle();}return idle();
   case 'lich': if(open)return cy('exhausted');if(n===1&&['show','mix','pick'].includes(m))return cy(m,1.2);if(n===2){if(m==='gone'||m==='wait')return r('portal',1-q/(b.all||1.9));if(m==='out')return q>2.2?r('emerge',1-(q-2.2)/.5):cy('curse',.7)}if(n===3&&env.rite)return cy(env.rite.show?'riteShow':'riteCast',.9);return idle();
   case 'lava': if(open)return cy(n===1?'broken':n===2?'noFists':'exhausted');if(n===1)return z?r('spit',1-z.t/1.75):r('heat',clamp((b.heat||0)/10));if(n===2){const a=env.fists?.find(a=>a.wind>0);return a?r('fistWind',1-a.wind/a.all):cy('fists')}return z?r('eruptionCast',1-z.t/1.35):cy('eruption');
   case 'yeti': if(open)return cy(n===3?'exhausted':'crushed');if(n===1){if(m==='hold')return timed('hold',b.all||4.8);return z?r('throw',1-z.t/1.25):idle()}if(n===2)return cy(env.block?.v>0?'resist':'push',.8);if(n===3&&env.gale)return env.gale.warn>0?r('galeWarn',1-env.gale.warn/1.5):cy('gale',.7);return idle();
   default:return null;
  }
 }
 function hero(id,o){
  const t=o.t||0;if(o.defeat)return r('defeat',o.defeat);if(o.hurt)return r('hurt',o.hurt);if(o.calm)return r('idle',0);
  if(o.cast){let elapsed=o.cast.t??o.cast.k*(id==='impact'?.75:1.7);if(id==='impact'){if(elapsed<.28)return r('powerCharge',elapsed/.28);if(elapsed<.48)return r('powerRelease',(elapsed-.28)/.2);return r('recover',(elapsed-.48)/.27)}
   if(id==='rapid')return elapsed<1.584?r('powerRelease',loop(elapsed,.072),true):r('recover',(elapsed-1.584)/.116);
   return elapsed<.15?r('powerCharge',elapsed/.15):elapsed<1.36?r('powerHold',loop(elapsed,.34),true):r('powerRelease',(elapsed-1.36)/.34)}
  const rate=o.rate||1,fire=o.fireTimer||0,A=Math.min(.24,rate*.36),B=Math.min(.42,rate*.6),gone=rate-fire;
  if(o.active&&o.fired&&gone>=0&&gone<B){return gone<B*.42?r('shoot',gone/(B*.42)):r('recover',(gone-B*.42)/(B*.58))}
  if(o.active&&fire<A)return r('anticipation',1-fire/A);return r('idle',loop(t,1.5),true)
 }
 // El atlas no se reproduce por reloj propio: toma el fotograma de la fase real.
 const frame=(state,count=24,calm=false)=>calm?(state.name==='idle'?0:Math.floor(count/2)):Math.min(count-1,Math.floor(state.progress*count));
 const obj={boss,hero,frame};if(typeof module!=='undefined')module.exports=obj;else root.PocketSiegeStateMotion=obj
})(typeof window!=='undefined'?window:globalThis);
