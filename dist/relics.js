/* Reliquias: cada jefe vencido deja elegir una de dos. Cambian una regla durante el resto de la partida;
   caben cinco, así que no hay dos partidas iguales. La primera carta es siempre la del jefe vencido. */
const Relics=(()=>{
 const SLOTS=5;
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
 let own=new Set(),offer=[],wait=0,count={},reborn=false;
 const has=id=>own.has(id),every=(k,n,by=1)=>{count[k]=(count[k]||0)+by;if(count[k]<n)return false;count[k]%=n;return true};
 function reset(){own=new Set();offer=[];wait=0;count={};reborn=false}
 function drop(kind){const free=list.filter(r=>!has(r.id));if(own.size>=SLOTS||!free.length){for(let i=0;i<3;i++)dropCrystal(rnd(60,360),rnd(DANGER+60,FLOOR-60),5);return}
  const first=free.find(r=>r.boss===kind),rest=free.filter(r=>r!==first).sort(()=>Math.random()-.5);offer=[first,...rest].filter(Boolean).slice(0,2).map(r=>r.id);wait=3.4}
 const icons=()=>[...own].map(id=>{const r=list.find(r=>r.id===id);return '<span class="relic">'+tile(r.icon,'Reliquia '+r.name)+'</span>'}).join('');
 function show(){if(state!=='play'||!offer.length)return false;dragging=false;dragId=null;state='relic';overlay.classList.remove('hidden');Chip.fx('relic');
  panel.innerHTML='<h2>Reliquia</h2><p>Elige una para toda la partida</p><div class="altars wait">'+offer.map((id,i)=>{const n=list.findIndex(r=>r.id===id),r=list[n];return '<button class="altar" data-relic="'+id+'" style="--d:'+(1+i*.35).toFixed(2)+'s">'+Moments.canvas('altar',104,104,i+','+n)+'<strong>'+r.name+'</strong><small>'+r.text+'</small></button>'}).join('')+'</div><div class="loadout">'+icons()+Array.from({length:SLOTS-own.size},()=>'<span class="relic slot"></span>').join('')+'</div>';
  Moments.open('mReliquia');const row=panel.querySelector('.altars');setTimeout(()=>row.classList.remove('wait'),calmMotion?0:1500);
  panel.querySelectorAll('[data-relic]').forEach(b=>b.onclick=()=>choose(b));return true}
 // La elegida brilla un momento antes de volver a la partida.
 function choose(b){const row=panel.querySelector('.altars');if(row.classList.contains('done'))return;row.classList.add('done');b.classList.add('won');Chip.fx('life2');const id=b.dataset.relic;setTimeout(()=>pick(id),calmMotion?250:950)}
 function pick(id){if(state!=='relic'||!offer.includes(id))return false;Moments.close();own.add(id);offer=[];state='play';overlay.classList.add('hidden');const r=list.find(r=>r.id===id);combo(r.name.toUpperCase(),r.icon);particle(gunX,TOP-8,'#ffe08a',30);flash=.18;for(const [q,t] of [[60,.5],[130,.8],[230,1.1]])rings.push({x:gunX,y:DANGER-14,r:q,t,max:t,c:'#ffe08a'});return true}
 function update(dt){if(wait>0&&(wait-=dt)<=0)show();if(has('reloj')&&every('reloj',18,dt)){for(const e of enemies)if(!e.dead&&e.type!=='boss'&&e.y-e.r<FLOOR)e.frozen=Math.max(e.frozen,3);rings.push({x:210,y:(DANGER+FLOOR)/2,r:260,t:.5,max:.5,c:'#b3edff'});sound(1200,.03,.3)}}
 const spare=(x,y,vx,vy,k)=>{if(balls.length+pinReleaseQueue.length<34)pinReleaseQueue.push(newBall(x,y,vx,vy,damage*k))};
 return {list,reset,drop,show,pick,update,has,icons,get offer(){return offer},get size(){return own.size},get pending(){return wait>0||offer.length>0},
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
