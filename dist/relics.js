/* Reliquias: cada jefe vencido da una tirada de dos rodillos; se elige una de las dos que salgan y dura toda la partida.
   Caben cinco. Sale cualquiera (la del jefe vencido, algo más a menudo) y una de cada seis tiradas da las dos. */
const Relics=(()=>{
 const SLOTS=5,DOUBLE=1/6;
 const list=[
  {id:'fuego',boss:'frost',icon:'breath',name:'Aliento',text:'Cada 5 tiros, uno de fuego'},
  {id:'suelo',boss:'tar',icon:'jelly',name:'Gelatina',text:'Las bolas botan en el suelo'},
  {id:'cuerno',boss:'breaker',icon:'horn',name:'Cuerno',text:'Atraviesa al primer enemigo'},
  {id:'seda',boss:'split',icon:'web',name:'Seda',text:'Frena a las tropas junto a la muralla'},
  {id:'runas',boss:'lava',icon:'rune',name:'Runa viva',text:'Las runas estallan al encenderse'},
  {id:'muros',boss:'tree',icon:'bricks',name:'Muros',text:'+20% daño por bote en pared'},
  {id:'corona',icon:'crown',name:'Corona',text:'Cada 50 gemas, 3 bolas gratis'},
  {id:'reloj',boss:'yeti',icon:'hourglass',name:'Reloj',text:'Congela a todos cada 18 s'},
  {id:'fenix',icon:'phoenix',name:'Fénix',text:'Revives una vez'},
  {id:'almas',boss:'lich',icon:'ghost',name:'Almas',text:'Cada 6 bajas, una bola'},
  {id:'talisman',icon:'amulet',name:'Talismán',text:'Tu poder enciende las runas'}];
 let own=new Set(),offer=[],lucky=false,wait=0,count={},reborn=false;
 const has=id=>own.has(id),every=(k,n,by=1)=>{count[k]=(count[k]||0)+by;if(count[k]<n)return false;count[k]%=n;return true};
 function reset(){own=new Set();offer=[];lucky=false;wait=0;count={};reborn=false}
 function drop(kind,after=3.4){const free=list.filter(r=>!has(r.id));if(own.size>=SLOTS||!free.length){for(let i=0;i<3;i++)dropCrystal(rnd(60,360),rnd(DANGER+60,FLOOR-60),5);return}
  const bag=free.flatMap(r=>r.boss===kind&&kind?[r.id,r.id,r.id]:[r.id]);offer=[];while(offer.length<Math.min(2,free.length)){const id=bag[Math.floor(Math.random()*bag.length)];if(!offer.includes(id))offer.push(id)}
  lucky=offer.length===2&&own.size<=SLOTS-2&&Math.random()<DOUBLE;wait=after}
 // Las que se llevarían de los mundos ya pasados (depart.js).
 function give(n){while(n-->0&&own.size<SLOTS){const free=list.filter(r=>!has(r.id));own.add(free[Math.floor(Math.random()*free.length)].id)}}
 const icons=()=>[...own].map(id=>{const r=list.find(r=>r.id===id);return '<span class="relic">'+tile(r.icon,'Reliquia '+r.name)+'</span>'}).join('');
// Dos rodillos: se paran solos o al tocar. Lo que sale ya está sorteado; tocar solo adelanta la parada.
 function show(){if(state!=='play'||!offer.length)return false;dragging=false;dragId=null;state='relic';Narrative.emit('relic:see');overlay.classList.remove('hidden');Chip.fx('relic');
  const free=list.filter(r=>!has(r.id)).map(r=>list.indexOf(r));
  Fort.stage('reliquia',{top:'<div class="hall">'+Fort.art('santuario',88)+'<h2>Reliquia</h2><p id="spinTip">¡Toca para parar!</p></div>',html:'<div class="altars wait">'+offer.map((id,i)=>{const n=list.findIndex(r=>r.id===id),r=list[n];return '<button class="fBox altar" data-relic="'+id+'">'+Moments.canvas('altar',104,104,i+','+n)+'<b'+(/\S{8}/.test(r.name)?' class="slim"':'')+'>'+r.name+'</b><small>'+r.text+'</small></button>'}).join('')+'</div><div class="loadout">'+icons()+Array.from({length:SLOTS-own.size},()=>'<span class="relic slot"></span>').join('')+'</div>'});
  const mine=offer,row=panel.querySelector('.altars'),cards=[...panel.querySelectorAll('[data-relic]')],tip=panel.querySelector('#spinTip'),born=performance.now(),now=()=>(performance.now()-born)/1000,stops=calmMotion?[0,0]:[2.4,3.8],alive=()=>state==='relic'&&offer===mine&&row.isConnected;let set=0,timer;
  Moments.spin(free,stops);Moments.open('mReliquia');
  const next=()=>{clearTimeout(timer);timer=setTimeout(()=>{if(!alive())return;cards[set].classList.add('set');Chip.fx('pick');if(++set<cards.length)next();else setTimeout(done,calmMotion?0:450)},Math.max(0,stops[set]-now())*1000)};
  const done=()=>{if(!alive())return;if(!lucky){tip.textContent='Elige una';return row.classList.remove('wait')}
   Narrative.emit('relic:both');panel.querySelector('h2').textContent='¡Dos!';tip.textContent='Premio doble';row.classList.add('both');cards.forEach(c=>c.classList.add('won'));Chip.fx('record');setTimeout(()=>{if(alive())pick(mine[0])},2000)};
  // Un toque frena el rodillo que sigue girando.
  panel.querySelector('.fort').onpointerdown=()=>{if(!alive()||set>=cards.length||now()<.5)return;const t=now()+.35;if(t<stops[set]){const cut=stops[set]-t;for(let i=set;i<stops.length;i++)stops[i]=Math.max(t+(i-set)*.7,stops[i]-cut);next()}};
  next();cards.forEach(b=>b.onclick=()=>choose(b));return true}
 // La elegida brilla un momento antes de volver a la partida.
 function choose(b){const row=panel.querySelector('.altars');if(row.classList.contains('done')||row.classList.contains('wait'))return;row.classList.add('done');b.classList.add('won');Chip.fx('life2');const id=b.dataset.relic;setTimeout(()=>pick(id),calmMotion?250:950)}
 function pick(id){if(state!=='relic'||!offer.includes(id))return false;Moments.close();const both=lucky;for(const q of both?offer:[id])own.add(q);offer=[];lucky=false;state='play';overlay.classList.add('hidden');const r=list.find(r=>r.id===id);combo(both?'¡PREMIO DOBLE!':r.name.toUpperCase(),r.icon);particle(gunX,TOP-8,'#ffe08a',30);flash=.18;for(const [q,t] of [[60,.5],[130,.8],[230,1.1]])rings.push({x:gunX,y:DANGER-14,r:q,t,max:t,c:'#ffe08a'});return true}
 function update(dt){if(wait>0&&(wait-=dt)<=0)show();if(has('reloj')&&every('reloj',18,dt)){for(const e of enemies)if(!e.dead&&e.type!=='boss'&&e.y-e.r<FLOOR)e.frozen=Math.max(e.frozen,3);rings.push({x:210,y:(DANGER+FLOOR)/2,r:260,t:.5,max:.5,c:'#b3edff'});sound(1200,.03,.3)}}
 const spare=(x,y,vx,vy,k)=>{if(balls.length+pinReleaseQueue.length<34)pinReleaseQueue.push(newBall(x,y,vx,vy,damage*k))};
 return {list,reset,give,drop,restore(ids,r){own=new Set(ids.filter(id=>list.some(q=>q.id===id)).slice(0,SLOTS));reborn=r},get reborn(){return reborn},show,pick,update,has,icons,get offer(){return offer},get lucky(){return lucky},set lucky(v){lucky=v},get size(){return own.size},get pending(){return wait>0||offer.length>0},
  shoot(b){if(has('cuerno'))b.pierce=1;if(has('fuego')&&every('fuego',5)){b.explosive=Math.max(2,b.explosive||0);b.power*=1.5;b.r*=1.2}},
  floor(b){if(has('suelo')&&!b.floored&&b.vy>0&&b.y>FLOOR-b.r){b.floored=true;b.y=FLOOR-b.r;b.vy=-440;b.vx+=rnd(-50,50);particle(b.x,FLOOR-3,'#b7e778',4)}},
  wall(b){if(has('muros')&&(b.walled||0)<4){b.walled=(b.walled||0)+1;b.power*=1.2;particle(b.x,b.y,'#ffe08a',3)}},
  rune(p){if(has('runas'))pinArea(p,{power:damage},'#ffb07b',64,.9)},
  gem(n){if(has('corona')&&every('corona',50,n))for(const d of [-1,0,1])spare(gunX+d*12,TOP+10,d*90,95,1)},
  kill(e){if(has('almas')&&every('almas',6))spare(e.x,e.y-6,rnd(-90,90),-260,.7)},
  cast(){if(has('talisman'))Board.lightAll()},
  silk:e=>e.type!=='boss'&&e.y<WARNING_Y+20&&has('seda')?.6:1,
  phoenix(){if(life>0||reborn||!has('fenix'))return;reborn=true;life=1;combo('¡FÉNIX!','heal')}};
})();
