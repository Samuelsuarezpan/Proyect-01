/* Repetir un jefe ya vencido, desde el libro de monstruos (book.js): duelo directo con el que se elija.
   La partida empieza en el mundo del jefe y con las mejoras que se suelen llevar a esas alturas. No guarda nada:
   ni oro, ni bajas, ni trofeos, ni récord, ni novedades. */
const Practice=(()=>{
 const list=[['tar','Slime',0],['tree','Árbol',0],['split','Araña',1],['lich','Lich',1],['breaker','Minotauro',2],['lava','Coloso',2],['frost','Dragón',3],['yeti','Yeti',3],['forgotten','The Forgotten',3]];
 let mine='',doomed='',on=null,next=null,won=0,born=0;
 // Lo llama start(): una partida normal siempre apaga la práctica.
 function begin(){on=next;next=null;won=0;if(!on)doomed=''}
 function fight(kind){Daily.stop();if(kind==='forgotten'&&starter!=='oliver'){starter='oliver';saveMeta()}next=kind;start();const room=list.find(q=>q[0]===kind)[2];time=room*ROOM_TIME+BOSS_AT;born=time;nextHorde=time+rnd(27,40);
  for(let i=0,n=Math.round(time/60*1.7);i<n;i++){const o=cannonUpgrades.filter(u=>Loot.allowed(u)&&cannonLevels[u.id]<u.max);if(i%3===2||!o.length)grantBall();else grantCannon(o[Math.floor(Math.random()*o.length)].id);upgradeCount++}
  need=xpNeed(upgradeCount);xp=0;setDamage();spawnBoss(kind);lastBoss=1;hordeAlert=2.1;announce='¡JEFE: '+bossSpecs[kind].name+'!'}
 // PROVISIONAL (TRY_END): probar la llegada del Olvido con cada héroe, sin guardar nada. Al salir vuelve el héroe de antes.
 function doom(hero){Daily.stop();mine||=starter;doomed=starter=hero;next='forgotten';start();time=(Saga.LAST[hero]-1)*ROOM_TIME+BOSS_AT;born=time;nextHorde=time+99;
  for(let i=0,n=Math.round(time/60*1.4);i<n;i++){const o=cannonUpgrades.filter(u=>Loot.allowed(u)&&cannonLevels[u.id]<u.max);if(i%3===2||!o.length)grantBall();else grantCannon(o[Math.floor(Math.random()*o.length)].id);upgradeCount++}
  need=xpNeed(upgradeCount);xp=0;setDamage();Saga.summon()}
 // PROVISIONAL (TRY_END): un minijefe suelto. Tampoco guarda nada.
 function small(i){Daily.stop();next='mini'+i;start();time=i*ROOM_TIME+MINI_AT;born=time;roomSeen=i;nextHorde=time+99;gear(1.7);Mini.call(i)}
 function gear(k){for(let i=0,n=Math.round(time/60*k);i<n;i++){const o=cannonUpgrades.filter(u=>Loot.allowed(u)&&cannonLevels[u.id]<u.max);if(i%3===2||!o.length)grantBall();else grantCannon(o[Math.floor(Math.random()*o.length)].id);upgradeCount++}need=xpNeed(upgradeCount);xp=0;setDamage()}
 const mini=()=>!!on&&on.startsWith('mini');
 function home(){if(!mine)return;starter=mine;mine=doomed='';saveMeta()}
 // «Otro jefe» lleva a la página del libro donde está el último.
 function menu(){const q=list.find(q=>q[0]===on);Book.show(q?q[2]:0)}
 function update(dt){if(mini()&&!won&&Mini.result&&!Mini.busy())won=1.2;if(won>0&&(won-=dt)<=0)over(true)}
 function over(win){if(mini()){on=null;ended=true;Moments.reset();return Scene.preview(showBoards)}if(doomed){const id={normal:'arthur',impact:'eleanor',rapid:'family'}[doomed];on=null;return Scene.play([...Saga.scene(id),...(id==='family'?StoryTexts.scenes.oliver:[])].map(({id,beat,...s})=>s),()=>{home();Scene.preview(showBoards)},{song:Saga.songs[id]||null})}state='end';ended=true;const kind=on;Moments.reset();overlay.classList.remove('hidden','menuPanel');
  Fort.stage(win?'vencido':'final',{title:win?'¡VENCIDO!':'',html:(win?'<div class="foe">'+figure('b:'+kind)+'</div>':Tomb.html(time-born,{note:list.find(q=>q[0]===kind)[1]})),foot:'<button class="fGo" id="go">Otra vez</button><div class="fGrid two">'+'<button class="fBtn wide" id="others">'+Fort.icon('skull',{small:true})+'Otro jefe'+'</button>'+'<button class="fBtn wide" id="boardAgain">Ir al menú</button></div>'});
  panel.querySelector('#go').onclick=()=>fight(kind);panel.querySelector('#others').onclick=menu;panel.querySelector('#boardAgain').onclick=showBoards;if(!win)Tomb.open()}
 return {get queued(){return next},begin,fight,menu,update,over,list,beat(){Relics.drop(on,1.6);won=2.4},doom,small,get mini(){return mini()},home,get doomed(){return doomed},again(){mini()?small(+on.slice(4)):doomed?doom(doomed):fight(on)},get on(){return on}};
})();
