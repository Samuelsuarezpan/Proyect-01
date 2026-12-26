/* Botón «Jefes» del menú: duelo directo con el que se elija, para probarlos.
   La partida empieza en el mundo del jefe y con las mejoras que se suelen llevar a esas alturas. No guarda nada:
   ni oro, ni bajas, ni trofeos, ni récord, ni novedades. Para retirarlo basta quitar este archivo y sus llamadas. */
const Practice=(()=>{
 const list=[['tar','Slime',0],['tree','Árbol',0],['split','Araña',1],['lich','Lich',1],['breaker','Minotauro',2],['lava','Coloso',2],['frost','Dragón',3],['yeti','Yeti',3]],done=list.map(q=>q[0]);
 let on=null,next=null,won=0,born=0;
 // Lo llama start(): una partida normal siempre apaga la práctica.
 function begin(){on=next;next=null;won=0}
 function fight(kind){next=kind;start();const room=list.find(q=>q[0]===kind)[2];time=room*ROOM_TIME+BOSS_AT;born=time;nextHorde=time+rnd(27,40);
  for(let i=0,n=Math.round(time/60*1.7);i<n;i++){const o=cannonUpgrades.filter(u=>Loot.allowed(u)&&cannonLevels[u.id]<u.max);if(i%3===2||!o.length)grantBall();else grantCannon(o[Math.floor(Math.random()*o.length)].id);upgradeCount++}
  need=xpNeed(upgradeCount);xp=0;setDamage();spawnBoss(kind);lastBoss=1;hordeAlert=2.1;announce='¡JEFE: '+bossSpecs[kind].name+'!'}
 function menu(){state='menu';Moments.reset();Bosses.intro=0;overlay.classList.remove('hidden','menuPanel');
  panel.innerHTML='<h2>Jefes</h2><p>Práctica: no guarda nada</p><div class="beasts duels">'+list.map(([id,name])=>'<button class="beast'+(done.includes(id)?' won':'')+'" data-duel="'+id+'" aria-label="Luchar contra '+name+(done.includes(id)?', duelo nuevo':'')+'">'+figure('b:'+id,{trim:8,flat:1})+'<em>'+name+'</em></button>').join('')+'</div><button class="secondary" id="back">Volver</button>';
  panel.querySelector('#back').onclick=showBoards;panel.querySelectorAll('[data-duel]').forEach(b=>b.onclick=()=>fight(b.dataset.duel))}
 function update(dt){if(won>0&&(won-=dt)<=0)over(true)}
 function over(win){state='end';ended=true;const kind=on;Moments.reset();overlay.classList.remove('hidden','menuPanel');
  panel.innerHTML=(win?'<h2>¡Vencido!</h2><div class="foe">'+figure('b:'+kind)+'</div>':Tomb.html(time-born,{note:list.find(q=>q[0]===kind)[1]}))+'<button class="go" id="go">'+tile('redo')+'Otra vez</button><button class="secondary guideBtn" id="others">'+tile('skull')+'Otro jefe</button><button class="secondary" id="boardAgain">Volver al menú</button>';
  panel.querySelector('#go').onclick=()=>fight(kind);panel.querySelector('#others').onclick=menu;panel.querySelector('#boardAgain').onclick=showBoards;if(!win)Tomb.open()}
 return {begin,fight,menu,update,over,list,beat(){Relics.drop(on,1.6);won=2.4},again(){fight(on)},get on(){return on}};
})();
