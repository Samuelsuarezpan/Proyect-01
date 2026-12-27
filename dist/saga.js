/* Progreso de la historia, unido al del juego: qué jefes ha vencido cada héroe, qué capítulos se han visto y qué héroes
   se pueden elegir. Los capítulos (scenes de story-texts.js) solo salen entre partidas, de uno en uno y en orden.
   localStorage 'toy-attack-saga-v1': {v, by:{héroe:{jefe:1}}, done:{capítulo:1}, at}. Los jefes vencidos en general son
   los trofeos de siempre, así que las partidas guardadas de versiones anteriores ya cuentan. */
const Saga=(()=>{
 const KEY='toy-attack-saga-v1',FOES=['tar','tree','split','lich','breaker','lava','frost','yeti'],NEED={impact:3,rapid:8};
 let by={},done={},todo=[],at=-1,wait=-1,won=0,calm=0;
 try{const m=JSON.parse(localStorage.getItem(KEY)||'{}')||{};for(const h in m.by||{}){by[h]={};for(const k of FOES)if(m.by[h][k])by[h][k]=1}for(const k in m.done||{})if(m.done[k])done[k]=1;todo=(Array.isArray(m.todo)?m.todo:[]).filter(k=>StoryTexts.beats[k]&&!done[k]);at=Number.isFinite(m.at)?m.at:-1}catch{}
 const save=()=>{try{localStorage.setItem(KEY,JSON.stringify({v:1,by,done,at,todo}))}catch{}};
 const has=(k,h)=>h?!!by[h]?.[k]:Progress.has(k)||Object.values(by).some(b=>b[k]),count=h=>FOES.filter(k=>has(k,h)).length;
 // --- Héroes ---
 const alone=()=>!!done.oliver&&!done.end;
 const open=id=>alone()?id==='oliver':({normal:true,impact:!!done.arthur,rapid:!!done.eleanor,oliver:!!done.oliver})[id]||false;
 // Lo que se enseña en una tarjeta cerrada.
 const lock=id=>alone()?{text:'Te espera'}:{text:Math.min(count(),NEED[id])+'/'+NEED[id]+' jefes',k:Math.min(1,count()/NEED[id])};
 const act=()=>done.end?6:done.oliver?5:done.family?4:done.eleanor?3:done.arthur?2:1;
 function record(kind){if(Practice.on||!FOES.includes(kind))return;const c=count(),mom=count('rapid'),kid=count('oliver');(by[starter]??={})[kind]=1;
  if(count()>c)add('m'+count());if(starter==='rapid'&&count('rapid')>mom)add('e'+count('rapid'));if(starter==='oliver'&&count('oliver')>kid)add('o'+count('oliver'));calm=1.1;if(starter==='oliver'&&count('oliver')>=8)wait=8;save()}
 // --- Recuerdos --- Cada jefe vencido devuelve uno; se cuenta en cuanto termina el combate.
 const add=k=>{if(!done[k]&&!todo.includes(k))todo.push(k)};
 const steps=k=>{const b=StoryTexts.beats[k];return b.text.map((t,i)=>({art:i?undefined:b.art,...(Array.isArray(t)?{who:t[0],say:t[1]}:{say:t}),beat:i===b.text.length-1?k:undefined}))};
 const tell=k=>{done[k]=1;todo=todo.filter(q=>q!==k);save()};
 // Lo que toca ahora, en palabras del niño.
 function aim(menu){const a=act(),T=StoryTexts.aims,c=count(),r=count('rapid'),n=8-count('oliver'),k=a===1&&!c?'start':a===3&&starter!=='rapid'?'mom':a===5&&n<=0?'shadow':a;if(a===5&&menu)return null;
  return {text:T[k].replace('{c}',c).replace('{r}',r).replace('{n}',n).replace('Me quedan 1 monstruos','Me queda un monstruo'),kind:a===5?'in':'out',who:'nene'}}
 // Entre los dos jefes de un mundo sale antes el que aún hace falta.
 const wanted=k=>count()<8?!has(k):['rapid','oliver'].includes(starter)?!has(k,starter):true;
 // --- Capítulos ---
 const chapters=[
  ['intro',()=>!Narrative.runs&&!count()],
  ['end',()=>done.won],
  ['arthur',()=>count()>=3],
  ['eleanor',()=>done.arthur&&count()>=8],
  ['photo',()=>done.arthur&&count()>=5],
  ['family',()=>done.eleanor&&done.photo&&count('rapid')>=8],
  ['oliver',()=>done.family&&count('rapid')>=8]];
 // Uno por partida: así cada revelación tiene su sitio aunque se cumplan varias a la vez.
 const due=()=>{const c=chapters.find(([id,ok])=>!done[id]&&ok());return c&&(c[0]==='end'||c[0]==='intro'||Narrative.runs>at)?c[0]:null};
 function gate(next){if(Practice.queued||!Splash.done||!window.cartoonArt?.pocket)return false;const id=due();if(!id){if(!todo.length)return false;Scene.play(todo.flatMap(k=>steps(k).map(s=>s.art==='pantalla'?{...s,art:'negro'}:s)),next);return true}play(id,next);return true}
 function play(id,next){for(const h of ['normal','rapid','impact'])window.SiegeMotion?.warm(h);
  const end=()=>{done[id]=1;if(id!=='intro')at=Narrative.runs;if(!open(starter)){starter=alone()?'oliver':'normal';saveMeta()}save();if(id==='oliver')return showArsenal();next()};
  // Las pistas que falten se cuentan antes: ninguna revelación llega sin ellas.
  const lost=Narrative.missing(StoryTexts.clues[id]||[]);
  if(id==='oliver'){starter='rapid';peek=1;showArsenal()}
  const old=[...new Set([...todo.filter(k=>k[0]!=='o'),...(StoryTexts.needs[id]||[]).filter(k=>!done[k])])].sort((a,b)=>'meo'.indexOf(a[0])-'meo'.indexOf(b[0])||a.localeCompare(b));
  // La foto va siempre antes que Eleanor, aunque los ocho jefes caigan en una sola partida.
  const album=id==='eleanor'&&!done.photo?StoryTexts.scenes.photo:[];
  Scene.play([...old.flatMap(steps),...lost.map(l=>({art:l.kind==='in'?'negro':'pantalla',who:l.who,say:l.text,id:l.id})),...album,...StoryTexts.scenes[id]],()=>{peek=0;if(album.length)done.photo=1;end()},{song:id==='end'?'recuerdo':null})}
 // La silueta que asoma en el selector: 1 oscura, 2 encendida.
 let peek=0;
 // --- El jefe secreto ---
 // Tras el octavo jefe de Oliver sale enseguida; en los reintentos, en el sitio del primer jefe.
 function begin(){wait=starter==='oliver'&&count('oliver')>=8&&!done.won?BOSS_AT:-1;won=0;Kin.reset()}
 const busy=()=>enemies.some(e=>e.type==='boss'&&!e.dead)||Relics.pending||Loot.pending||Paths.pending||Wound.on();
 function update(dt){Kin.update(dt);if(Practice.on)return;
  if(won>0){spawnTimer=doorTimer=9;Loot.wait=0;for(const e of enemies)if(e.type!=='boss'&&!e.dead){e.dead=true;particle(e.x,e.y,'#d8f0a0',6)}won-=dt;if(won<=0){leave();Scene.fade(()=>{if(!gate(showBoards))showBoards()})}return}
  // El recuerdo sale solo, ya sin jefe, premios ni avisos.
  if(todo.length&&!Narrative.busy&&!busy()&&!(hordeAlert>0)&&!cast&&(calm-=dt)<=0){Scene.play(steps(todo[0]),()=>{calm=.8});return}
  if(todo.length||wait<0||starter!=='oliver')return;if(wait>0)wait=Math.max(0,wait-dt);if(wait>0||busy())return;
  if(!Narrative.seen(['a5-olvidar'])&&Narrative.now||Narrative.tell('a5-olvidar'))return;
  wait=-1;bossRoom=stage();spawnBoss('forgotten');lastBoss=1;hordeAlert=2.1;announce='¡JEFE: THE FORGOTTEN!'}
 function win(){done.won=1;won=2.6;save()}
 // La primera vez que se elige a Oliver.
 function pick(then){if(done.me)return then();done.me=1;save();Scene.play(StoryTexts.scenes.me,then)}
 const album=()=>[['arthur','La lápida'],['photo','La foto'],['family','Aquel día'],['end','Una última partida']].filter(([id])=>done[id]);
 function wipe(){by={};done={};todo=[];calm=0;at=-1;wait=-1;won=0;peek=0;try{localStorage.removeItem(KEY)}catch{}}
 return {FOES,NEED,tell,steps,aim,get todo(){return todo},has,count,open,lock,act,record,wanted,due,gate,play,begin,update,win,pick,album,wipe,save,
  get done(){return done},get by(){return by},get peek(){return peek},set peek(v){peek=v},get alone(){return alone()},get waiting(){return wait>=0||won>0},get ending(){return won>0},set wait(v){wait=v},get at(){return at},set at(v){at=v}};
})();
