/* Partida a medias. Cada pocos segundos, y al salir del juego, se apunta lo que se lleva; el menú ofrece «Seguir».
   Al volver, el tablero empieza limpio y se conserva todo lo demás: tiempo, mundo, corazones, cartas, reliquias y oro.
   Si había un jefe, vuelve el mismo y con las vidas que le quedaban. localStorage 'toy-attack-run-v1'. */
const Resume=(()=>{
 const KEY='toy-attack-run-v1',EVERY=3,num=(v,a=0,b=1e9)=>{v=Number(v);return Number.isFinite(v)?Math.max(a,Math.min(b,v)):a};
 let run=null,wait=0,act=0;
 try{const m=JSON.parse(localStorage.getItem(KEY)||'null');if(m&&m.v===1&&num(m.time)>0&&num(m.life)>0&&m.cards)run=m}catch{}
 const store=()=>{try{run?localStorage.setItem(KEY,JSON.stringify(run)):localStorage.removeItem(KEY)}catch{}};
 const chief=()=>enemies.find(e=>e.type==='boss'&&!e.dead);
 // Lo llaman update(), la pausa y la salida del juego.
 function save(){if(Practice.on||Daily.on||Lesson.on||ended||life<=0||Saga.ending||Depart.played<5||!['play','talk','scene','pause','upgrade','relic','chest'].includes(state))return;const b=chief();
  run={v:1,hero:starter,time,held,mini:Mini.seen,room:Depart.room,bossRoom,boss:b?.bossKind||(act?run?.boss:'')||'',lives:act||b?.lives||0,life,score,kills,xp,wave,waveTime,crystals,crystalTotal,charge:crystalCharge,burst:crystalBurst,power,powerUses,ups:upgradeCount,ball:ballLevel,cards:cannonLevels,
   hordes:hordeCount,horde:nextHorde-time,rerolls,free:Progress.free,saved:Progress.saved,owed:Math.max(0,Progress.earned-Progress.saved),relics:Relics.list.filter(r=>Relics.has(r.id)).map(r=>r.id),reborn:Relics.reborn,relic:Relics.pending,chest:Loot.pending,evolved:[...Loot.evolved],won:Learn.won,goals:Goals.now.map(q=>[q.id,q.n])};store()}
 // Descartarla, sin cobrar nada: la partida acabó y ya se cobró.
 function clear(){run=null;act=0;store()}
 // Empezar otra teniendo una a medias: se cobra lo que faltara, como al dejarla desde la pausa.
 function drop(){if(!run)return;totalKills+=Math.floor(num(run.kills));saveMeta();if(num(run.owed))Progress.gift(Math.round(num(run.owed)));clear()}
 const has=()=>!!run&&starters.some(s=>s.id===run.hero)&&Saga.open(run.hero);
 const info=()=>starters.find(s=>s.id===run.hero).name+' · '+clock(num(run.time)-num(run.room,0,3)*ROOM_TIME)+' · N'+(num(run.ups)+1);
 let going=null;
 // Lo llama start(): una partida nueva descarta la que hubiera; la práctica no la toca.
 function begin(){if(!going&&!Practice.on&&!Daily.on)drop();wait=EVERY;act=0}
 function go(){if(!has()||Saga.gate(go))return;const r=going=run;starter=r.hero;saveMeta();const goals=Goals.now.map(q=>({...q}));Depart.force(num(r.room,0,3));start();
  time=num(r.time);held=num(r.held);const n=stage();bossRoom=num(r.bossRoom,-1);Mini.seen=num(r.mini,-1);
  for(const u of cannonUpgrades)for(let i=Math.min(u.max,Math.floor(num(r.cards[u.id])));i>0;i--)grantCannon(u.id);for(const k in HEIR)if(num(r.cards[k])>0&&!FUSED[k]&&cannonLevels[HEIR[k]]<rankMax(HEIR[k]))grantCannon(HEIR[k]);for(const k in FUSED)if(num(r.cards[k])>0&&!num(r.cards[FUSED[k][0]])&&!cannonLevels[FUSED[k][0]])grantCannon(FUSED[k][0]);for(let i=Math.min(DAMAGE_MAX+1,Math.floor(num(r.ball,1)));i>1;i--)grantBall();
  upgradeCount=Math.floor(num(r.ups));need=xpNeed();setDamage();xp=num(r.xp);life=Math.min(MAX_LIFE,Math.floor(num(r.life,1)));score=num(r.score);kills=Math.floor(num(r.kills));wave=num(r.wave,1);waveTime=num(r.waveTime);
  crystals=num(r.crystals);crystalTotal=num(r.crystalTotal);crystalCharge=num(r.charge);crystalBurst=num(r.burst);power=num(r.power,0,100);powerUses=num(r.powerUses);hordeCount=Math.floor(num(r.hordes));nextHorde=time+num(r.horde,8,120);rerolls=num(r.rerolls);
  Progress.resume(num(r.saved),num(r.free));Relics.restore(r.relics||[],!!r.reborn);for(const id of r.evolved||[])if(evolutionDefs.some(e=>e.id===id))Loot.evolved.add(id);Learn.resume(!!r.won);
  for(const q of Goals.now){const old=goals.find(o=>o.id===q.id),k=(r.goals||[]).find(g=>g[0]===q.id);if(old)q.n=Math.max(old.n,num(k?.[1]))}
  if(r.relic)Relics.drop('',1.2);if(r.chest)Loot.wait=1;
  Fx.reset();labels=[];initPegs();
  // El jefe vuelve a entrar; al llegar a su sitio pasa a la vida por la que iba.
  if(r.boss==='forgotten')Saga.wait=2;else if(bossSpecs[r.boss]&&r.boss){bossRoom=n;spawnBoss(r.boss);lastBoss=1;hordeAlert=2.1;announce='¡JEFE: '+bossSpecs[r.boss].name+'!'}else if(starter==='oliver'&&Saga.waiting)Saga.wait=Math.max(6,BOSS_AT-time);
  if(r.boss&&num(r.lives,1,3)<3)act=num(r.lives,1,3);going=null;run=r}
 function update(dt){if(act){const e=chief();if(e?.arrived&&Bosses.intro<=0){const k=act;act=0;if(k<e.lives){e.lives=k+1;Bosses.revive(e)}}}if((wait-=dt)<=0){wait=EVERY;save()}}
 addEventListener('pagehide',save);
 return {has,info,go,begin,save,clear,drop,update,get going(){return !!going}};
})();
