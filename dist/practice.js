/* Repetir un jefe ya vencido, desde el libro de monstruos (book.js): duelo directo con el que se elija.
   La partida empieza en el mundo del jefe y con las mejoras que se suelen llevar a esas alturas. No guarda nada:
   ni oro, ni bajas, ni trofeos, ni récord, ni novedades. */
const Practice=(()=>{
 const list=[['tar','Slime',0],['tree','Árbol',0],['split','Araña',1],['lich','Lich',1],['breaker','Minotauro',2],['lava','Coloso',2],['frost','Dragón',3],['yeti','Yeti',3],['forgotten','The Forgotten',3]];
 let on=null,next=null,won=0,born=0;
 // Lo llama start(): una partida normal siempre apaga la práctica.
 function begin(){on=next;next=null;won=0}
 function fight(kind){if(kind==='forgotten'&&starter!=='oliver'){starter='oliver';saveMeta()}next=kind;start();const room=list.find(q=>q[0]===kind)[2];time=room*ROOM_TIME+BOSS_AT;born=time;nextHorde=time+rnd(27,40);
  for(let i=0,n=Math.round(time/60*1.7);i<n;i++){const o=cannonUpgrades.filter(u=>Loot.allowed(u)&&cannonLevels[u.id]<u.max);if(i%3===2||!o.length)grantBall();else grantCannon(o[Math.floor(Math.random()*o.length)].id);upgradeCount++}
  need=xpNeed(upgradeCount);xp=0;setDamage();spawnBoss(kind);lastBoss=1;hordeAlert=2.1;announce='¡JEFE: '+bossSpecs[kind].name+'!'}
 // Partida de prueba con las bolas nuevas (style.js): normal, con sus jefes, pero sin guardar nada.
 function free(){next='libre';start();time=born=25}
 // «Otro jefe» lleva a la página del libro donde está el último.
 function menu(){if(on==='libre')return Style.show();const q=list.find(q=>q[0]===on);Book.show(q?q[2]:0)}
 function update(dt){if(won>0&&(won-=dt)<=0)over(true)}
 function over(win){state='end';ended=true;const kind=on;Moments.reset();overlay.classList.remove('hidden','menuPanel');
  Fort.stage(win?'vencido':'final',{title:win?'¡VENCIDO!':'',html:(win?'<div class="foe">'+figure('b:'+kind)+'</div>':Tomb.html(time-born,{note:kind==='libre'?'Prueba':list.find(q=>q[0]===kind)[1]})),foot:'<button class="fGo" id="go">Otra vez</button><div class="fGrid two">'+'<button class="fBtn wide" id="others">'+Fort.icon('skull',{small:true})+(kind==='libre'?'Otro héroe':'Otro jefe')+'</button>'+'<button class="fBtn wide" id="boardAgain">Ir al menú</button></div>'});
  panel.querySelector('#go').onclick=()=>kind==='libre'?Style.go():fight(kind);panel.querySelector('#others').onclick=menu;panel.querySelector('#boardAgain').onclick=showBoards;if(!win)Tomb.open()}
 return {get queued(){return next},begin,fight,free,menu,update,over,list,beat(k){Relics.drop(on==='libre'?k:on,1.6);if(on!=='libre')won=2.4},again(){on==='libre'?Style.go():fight(on)},get on(){return on}};
})();
