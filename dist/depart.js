/* Punto de partida. Thomas tiene que llegar al mundo 6, y Eleanor y Oliver vencer a los ocho jefes; repetir todo el camino
   en cada intento cansa: pueden salir desde cualquier mundo al que ya hayan llegado. Los enemigos y los jefes son los
   mismos que yendo a pie; a cambio se sale con lo que se suele llevar a esas alturas (medido con partidas simuladas).
   localStorage 'toy-attack-depart-v1': {héroe: mundo más lejano, de 0 a 3}. */
const Depart=(()=>{
 const KEY='toy-attack-depart-v1',WHO=['impact','rapid','oliver'],NAMES=['Bosque','Cripta','Volcán','Cumbre'];
 // Al llegar a cada mundo: niveles subidos, hordas pasadas y reliquias. Las tres últimas cartas las elige quien juega.
 const LEVELS=[0,3,7,10],HORDES=[0,1,4,8],PICKS=3;
 let far={},room=0,chosen=null,from=0;
 try{const m=JSON.parse(localStorage.getItem(KEY)||'{}')||{};for(const h of WHO)far[h]=Math.max(0,Math.min(3,Math.floor(Number(m[h])||0)))}catch{}
 const foes=i=>Practice.list.filter(q=>q[2]===i&&Saga.FOES.includes(q[0])).map(q=>q[0]);
 // Las partidas de antes no guardaban el mundo, pero sí los jefes vencidos.
 const reach=h=>Math.max(far[h]||0,...Saga.FOES.map(k=>Saga.has(k,h)?Practice.list.find(q=>q[0]===k)[2]:0));
 function visit(n){n=Math.min(3,n);if(Practice.on||!WHO.includes(starter)||n<=(far[starter]||0))return;far[starter]=n;try{localStorage.setItem(KEY,JSON.stringify(far))}catch{}}
 // Antes de empezar: devuelve true si hay que preguntar.
 function ask(next){if(chosen!==null||Practice.queued||!WHO.includes(starter)||starter==='oliver'&&Saga.count(starter)>=8)return false;const last=reach(starter);if(!last)return false;show(last,next);return true}
 function show(last,next){state='menu';overlay.classList.remove('hidden');
  const gone=i=>foes(i).filter(k=>!Saga.has(k,starter)).map(k=>Practice.list.find(q=>q[0]===k)[1]),all=Array.from({length:last+1},(_,i)=>last-i),top=starter==='impact'?last:all.find(i=>gone(i).length)??last;
  const row=i=>{const g=gone(i);return '<button class="fRow dWorld'+(i===top?' on':'')+'" data-room="'+i+'"><span><b>'+NAMES[i]+'</b><small>'+(starter==='impact'?'Mundo '+(i+1):g.length?(g.length>1?'Faltan ':'Falta ')+g.join(' y '):'Completo')+'</small></span>'+foes(i).map(k=>Fort.icon(Saga.has(k,starter)?'trophy':'skull',{small:true})).join('')+Fort.bit('right')+'</button>'};
  Fort.open('depart',{title:'SALIDA',back:showBoards,html:'<h3>Empezar en</h3>'+row(top)+(all.length>1?'<h3>O más atrás</h3>':'')+all.filter(i=>i!==top).map(row).join('')});
  panel.querySelectorAll('[data-room]').forEach(b=>b.onclick=()=>{Fort.tick();chosen=+b.dataset.room;next()})}
 // Lo llama start() al poner el reloj: hora del camino a la que se sale.
 function clock(){room=chosen||0;chosen=null;return from=room*ROOM_TIME}
 // Con la partida ya preparada: cartas, reliquias y experiencia para elegir las últimas.
 function pack(){if(!room||Resume.going)return;const n=LEVELS[room],auto=Math.max(0,n-PICKS);
  for(let i=0;i<auto+room;i++){const can=cannonUpgrades.filter(u=>Learn.card(u.id)&&Loot.allowed(u)&&cannonLevels[u.id]<u.max&&!(u.id==='heavy'&&cannonLevels.light)&&!(u.id==='light'&&cannonLevels.heavy)&&totalKills>=(u.meta||0)),own=can.filter(u=>cannonLevels[u.id]),bag=own.length&&Math.random()<.5?own:can;
   if((i%3===2||!bag.length)&&ballLevel<=DAMAGE_MAX)grantBall();else if(bag.length)grantCannon(bag[Math.floor(Math.random()*bag.length)].id)}
  upgradeCount=auto;need=xpNeed();for(let i=auto;i<n;i++)xp+=xpNeed(i);setDamage();if(Learn.relics)Relics.give(room)}
 return {ask,force(n){chosen=n},clock,pack,visit,reach,wipe(){far={};chosen=null;room=from=0;try{localStorage.removeItem(KEY)}catch{}},get from(){return from},get room(){return room},get hordes(){return HORDES[room]},get played(){return time-from}};
})();
