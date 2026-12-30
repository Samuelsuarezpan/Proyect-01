/* Progreso de la historia, unido al del juego: qué jefes ha vencido cada héroe, qué capítulos se han visto y qué héroes
   se pueden elegir. Los capítulos (scenes de story-texts.js) solo salen entre partidas, de uno en uno y en orden.
   localStorage 'toy-attack-saga-v1': {v, by:{héroe:{jefe:1}}, done:{capítulo:1}, at}. Los jefes vencidos en general son
   los trofeos de siempre, así que las partidas guardadas de versiones anteriores ya cuentan. */
const Saga=(()=>{
 const KEY='toy-attack-saga-v1',FOES=['tar','tree','split','lich','breaker','lava','frost','yeti'],LAST={normal:4,impact:6,rapid:8};
 let foe=null,spoke=0,hush=0,by={},done={},todo=[],at=-1,wait=-1,won=0,calm=0;
 try{const m=JSON.parse(localStorage.getItem(KEY)||'{}')||{};for(const h in m.by||{}){by[h]={};for(const k of FOES)if(m.by[h][k])by[h][k]=1}for(const k in m.done||{})if(m.done[k])done[k]=1;todo=(Array.isArray(m.todo)?m.todo:[]).filter(k=>StoryTexts.beats[k]&&!done[k]);at=Number.isFinite(m.at)?m.at:-1}catch{}
 const save=()=>{try{localStorage.setItem(KEY,JSON.stringify({v:1,by,done,at,todo}))}catch{}};
 const has=(k,h)=>h?!!by[h]?.[k]:Progress.has(k)||Object.values(by).some(b=>b[k]),count=h=>FOES.filter(k=>has(k,h)).length;
 // --- Héroes ---
 const alone=()=>!!done.oliver&&!done.end;
 const open=id=>alone()?id==='oliver':done.end?true:({normal:!done.arthur,impact:!!done.arthur&&!done.eleanor,rapid:!!done.eleanor,oliver:!!done.oliver})[id]||false;
 // A quién le toca: El Olvido se los va llevando y no se puede volver con los que ya no están, hasta el final.
 const heir=()=>done.oliver?'oliver':done.eleanor?'rapid':done.arthur?'impact':'normal';
 // Lo que se enseña en una tarjeta cerrada.
 const lock=id=>alone()?{text:'Te espera'}:id==='normal'||id==='impact'&&done.eleanor?{text:'Caído'}:{text:'Mundo '+(id==='rapid'?LAST.impact:LAST.normal)};
 const act=()=>done.end?6:done.oliver?5:done.family?4:done.eleanor?3:done.arthur?2:1;
 function record(kind){if(Practice.on||Daily.on||!FOES.includes(kind))return;const previous=count(starter);(by[starter]??={})[kind]=1;
  const gained=count(starter),prefix={normal:'a',impact:'t',rapid:'e',oliver:'o'}[starter];if(!done.end&&prefix&&gained>previous)add(prefix+gained);
  calm=1.1;if(starter==='oliver'&&gained>=8)wait=8;save()}
 // --- Escenas tras un jefe (beats) --- Salen en cuanto termina el combate.
 const add=k=>{if(StoryTexts.beats[k]&&!done[k]&&!todo.includes(k))todo.push(k)};
 const steps=k=>{const b=StoryTexts.beats[k];return b.text.map((t,i)=>({art:Array.isArray(t)&&t[2]||(i?undefined:b.art),...(Array.isArray(t)?{who:t[0]==='nene'?undefined:t[0],say:t[1]}:{say:t}),slow:k==='o8',beat:i===b.text.length-1?k:undefined}))};
 const tell=k=>{done[k]=1;todo=todo.filter(q=>q!==k);save()};
 // Lo que toca ahora, en palabras del niño.
 function aim(menu){const a=act(),T=StoryTexts.aims,c=count(),r=count('rapid'),n=8-count('oliver'),k=a===1&&!c?'start':a<3&&c>=8||a===3&&starter==='rapid'&&r>=8?'all':a===3&&starter!=='rapid'?'mom':a===5&&n<=0?'shadow':a;if(a===5&&menu)return null;
  return {text:T[k].replace('{c}',c).replace('{r}',r).replace('{n}',n).replace('Me quedan 1.','Me queda uno.'),kind:'out',who:'nene'}}
 // Entre los dos jefes de un mundo sale antes el que aún hace falta.
 const wanted=k=>count()<8?!has(k):['rapid','oliver'].includes(starter)?!has(k,starter):true;
 // --- Capítulos ---
 const chapters=[
  // Con red muy lenta la primera partida puede empezar sin el arte: el prólogo sale entonces en la siguiente.
  ['intro',()=>Narrative.runs<3&&!count()],
  ['end',()=>done.won],
  ['arthur',()=>done['cae-normal']],
  ['eleanor',()=>done['cae-impact']],
  // Tras caer Eleanor, las tres lápidas dan paso a Oliver sin partida de por medio.
  ['family',()=>done['cae-rapid']],
  ['oliver',()=>done.family]];
 const due=()=>chapters.find(([id,ok])=>!done[id]&&ok())?.[0]||null;
 // La historia empieza al pulsar JUGAR por primera vez: hasta entonces, ni escenas ni frases en los menús.
 const fresh=()=>!done.intro&&due()==='intro';
 function gate(next){if(Practice.queued||!Splash.done||!window.cartoonArt?.pocket)return false;const id=due();if(id==='intro'&&next!==start)return false;
  // La primera partida de Oliver empieza cruzando la puerta, aunque se pulse JUGAR sin pasar por su tarjeta.
  if(!id&&!todo.length&&next===start&&starter==='oliver'&&alone()&&!done.me){pick(start);return true}
  if(!id){if(!todo.length)return false;Scene.play(todo.flatMap(k=>steps(k).map(s=>s.art==='pantalla'?{...s,art:'negro'}:s)),next);return true}play(id,next);return true}
 // Si acaba de caer jugando, el Olvido ya ha llegado y ya se han hablado: la escena sigue desde el golpe.
 const FALL={arthur:'normal',eleanor:'impact',family:'rapid'},cut=S=>S.findIndex(s=>/^cae:/.test(s.art||'')),tail=id=>{const S=StoryTexts.scenes[id],n=spoke===id?cut(S):0;spoke=0;return S.slice(Math.max(0,n))};
 // Las pistas que falten se cuentan antes: ninguna revelación llega sin ellas.
 const clues=id=>Narrative.missing(StoryTexts.clues[id]||[]).flatMap(l=>(Array.isArray(l.text)?l.text:[l.text]).map((t,i)=>({art:l.kind==='in'?'negro':'pantalla',who:l.kind==='in'&&l.who!=='nene'?l.who:undefined,say:t,slow:!!l.slow,...(Array.isArray(t)?{who:t[0]==='nene'?undefined:t[0],say:t[1]}:{}),id:i?undefined:l.id})));
 function play(id,next){for(const h of ['normal','rapid','impact'])window.SiegeMotion?.warm(h);
  const end=()=>{done[id]=1;if(id!=='intro')at=Narrative.runs;if(!open(starter)){starter=heir();saveMeta()}save();if(id==='oliver')return showArsenal();next()};
  const lost=clues(id);
  if(id==='oliver'){starter='rapid';showArsenal()}
  Scene.play([...todo.filter(k=>k[0]!=='o').flatMap(steps),...lost,...tail(id)],end,{song:songs[id]||null})}
 // --- El jefe secreto ---
 // Tras el octavo jefe de Oliver sale enseguida; en los reintentos, en el sitio del primer jefe.
 function begin(){wait=!Daily.on&&starter==='oliver'&&count('oliver')>=8&&!done.won?BOSS_AT:-1;won=0;foe=null;spoke=0;hush=2.4;Kin.reset()}
 const busy=()=>enemies.some(e=>e.type==='boss'&&!e.dead)||Relics.pending||Loot.pending||Wound.on();
 // --- El Olvido viene a por el héroe: tras vencer al jefe de su último mundo (LAST). Lo demás, en doom.js ---
 const near=()=>!Practice.on&&!Daily.on&&!done.end&&!!LAST[starter]&&open(starter)&&!done['cae-'+starter]&&(bossRoom===stage()&&!Bosses.duel()?stage()+1:stage())>=LAST[starter];
 const empty=()=>{spawnTimer=doorTimer=9;nextHorde=Math.max(nextHorde,time+9);for(const e of enemies)if(e.type!=='boss'&&!e.owner&&!e.dead){e.dead=true;particle(e.x,e.y,'#d8f0a0',6)}};
 const mine=()=>Object.keys(FALL).find(k=>FALL[k]===starter);
 function summon(){spoke=0;foe=spawnBoss('forgotten',true);bossRoom=stage();lastBoss=1;hordeAlert=2.1;announce='¡ALGO SE ACERCA!'}
 // Al plantarse, el héroe le habla; después empieza.
 function stand(){empty();if(spoke||!foe.arrived||Bosses.intro>0)return;const id=mine(),S=StoryTexts.scenes[id];spoke=id;Scene.play(S.slice(0,cut(S)).map(({id,beat,...s})=>({...s,art:'pantalla'})),()=>{})}
 // Lo llama finish(): true si se lo ha llevado él. Queda apuntado por si se cierra el juego antes de la escena.
 function fall(){if(!foe||Practice.on)return false;done['cae-'+starter]=1;save();return true}
 function mourn(){foe=null;if(!gate(showBoards))showBoards()}
 function update(dt){Kin.update(dt);if(foe)return stand();if(Practice.on)return;
  if(won>0){spawnTimer=doorTimer=9;Loot.wait=0;for(const e of enemies)if(e.type!=='boss'&&!e.dead){e.dead=true;particle(e.x,e.y,'#d8f0a0',6)}won-=dt;if(won<=0){leave();Scene.fade(()=>{if(!gate(showBoards))showBoards()})}return}
  // El recuerdo sale solo, ya sin jefe, premios ni avisos.
  if(todo.length&&!Narrative.busy&&!busy()&&!(hordeAlert>0)&&!cast&&(calm-=dt)<=0){Scene.play(steps(todo[0]),()=>{calm=.8});return}
  if(!todo.length&&near()){if(!busy()&&!(hordeAlert>0)){empty();if((hush-=dt)<=0){const l=clues(mine()).map(q=>({...q,art:'pantalla'}));if(l.length)Scene.play(l,()=>{hush=.6});else summon()}}return}
  if(todo.length||wait<0||starter!=='oliver')return;if(wait>0)wait=Math.max(0,wait-dt);if(wait>0||busy())return;
  if(!Narrative.seen(['a5-olvidar'])&&Narrative.now||Narrative.tell('a5-olvidar'))return;
  wait=-1;bossRoom=stage();spawnBoss('forgotten');lastBoss=1;hordeAlert=2.1;announce='¡JEFE: THE FORGOTTEN!'}
 function win(){done.won=1;won=2.6;save()}
 // La primera vez que se elige a Oliver.
 function pick(then){if(done.me)return then();done.me=1;save();Scene.play(StoryTexts.scenes.me,then)}
 const album=()=>[['intro','Prólogo'],['arthur','Cae Arthur'],['eleanor','Cae Thomas'],['family','Cae Eleanor'],['end','Una última partida']].filter(([id])=>done[id]);
 function wipe(){by={};done={};todo=[];calm=0;at=-1;wait=-1;won=0;foe=null;try{localStorage.removeItem(KEY)}catch{}}
 // Música de cada capítulo (audio.js); los que no están suenan en silencio.
 const songs={intro:'aventura',me:'aventura',arthur:'lapidas',eleanor:'lapidas',family:'lapidas',end:'recuerdo'};
 return {songs,fresh,FOES,LAST,summon,fall,mourn,near,scene:id=>{foe=null;spoke=id;return tail(id)},tell,steps,aim,get todo(){return todo},has,count,open,heir,lock,act,record,wanted,due,gate,play,begin,update,win,pick,album,wipe,save,
  get done(){return done},get by(){return by},get alone(){return alone()},get waiting(){return wait>=0||won>0},get ending(){return won>0||!!foe},set wait(v){wait=v},get at(){return at},set at(v){at=v}};
})();


