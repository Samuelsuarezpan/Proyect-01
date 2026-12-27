/* Economía de la partida. Gemas: experiencia que sueltan los enemigos y hay que recoger (vuelan al héroe si se
   pone en su columna o si las toca una bola). Oro: solo para el Taller y para cambiar cartas. Seis poderes como
   mucho por partida; los jefes dejan un cofre con 1, 3 o 5 mejoras, y las evoluciones solo salen de ahí. */
const Loot=(()=>{
 const SLOTS=6,GOLD=25,MAX=70,TOUGH_XP=new Set(['tank','brute','shield','shell','jumper','regen','deflector','ghost','skater','breeder','pusher','fuser','fused','carrier','thief','shard','turtle','mummy','eye']);
 let evolved=new Set(),wait=0,picked=0,blast=0,chime=0,chimeAt=-9,taken=0,prize=null;
 const count={};
 function reset(){evolved=new Set();wait=picked=blast=chime=taken=0;chimeAt=-9;prize=null}
 const worth=e=>e.type==='boss'?10:TOUGH_XP.has(e.type)?2:1;
 const put=(x,y,o)=>gems.push({x:clamp(x,LEFT+10,RIGHT-10),y:clamp(y,DANGER+15,FLOOR-14),age:0,phase:rnd(0,6.28),gone:false,...o});
 // Gema de experiencia. Con el suelo lleno, su valor se suma a la más cercana.
 function xpGem(x,y,value){if(y<DANGER-10||y>FLOOR+30)return;const own=gems.filter(g=>g.xp&&!g.gone&&!g.fly);
  if(own.length>=MAX){let best=own[0],d=1e9;for(const g of own){const q=Math.hypot(g.x-x,g.y-y);if(q<d){d=q;best=g}}best.value+=value;return}put(x,y,{xp:true,value})}
 function kill(e){const v=worth(e);Events.kill(e);Book.kill(e);Goals.add('baja');if(e.type==='boss'){for(let i=-2;i<3;i++)xpGem(e.x+i*22,e.y+(i%2?14:0),3);for(const g of gems)if(!g.rare)g.fly=g.fly||1;wait=.9;return}
  if(!(e.reinforcement&&Math.random()<.25))xpGem(e.x,e.y,v);if(Math.random()<(v>1?.05:.015))put(e.x+rnd(-12,12),e.y-8,{value:1})}
 const reach=()=>(22+20*cannonLevels.gemMagnet)*(1+.25*Progress.level('iman'));
 function grab(g){if(g.fly||g.gone)return;if(g.xp){g.fly=1;if(cannonLevels.gemBlast&&++blast>=3){blast=0;burst(g)}}else{g.gone=true;if(g.rare){applyRare(g);Chip.fx('buy')}else{Fx.collect(g.x,g.y);gold(g.value);sound(1180,.014,.07)}}}
 // Gema ígnea: cada tercera gema estalla al levantarse; con Reacción en cadena, además suelta una bola.
 function burst(g){const rad=44+9*cannonLevels.gemBlast;rings.push({x:g.x,y:g.y,r:rad,t:.3,max:.3,c:'#ffba87'});for(const e of [...enemies])if(!e.dead&&Math.hypot(e.x-g.x,e.y-g.y)<rad)hurt(e,damage*(.35+.2*cannonLevels.gemBlast)*(cannonLevels.collector?1.5:1),null,null,true);if(evolved.has('reaction'))extra(g.x,g.y,rnd(-80,80),-240,.5)}
 function extra(x,y,vx,vy,k){if(balls.length+pinReleaseQueue.length<34)pinReleaseQueue.push(newBall(x,y,vx,vy,damage*k))}
 function gold(n){crystals+=n;crystalTotal+=n;collectionPulse=.25}
 function arrive(g){g.gone=true;picked++;taken++;collectionPulse=.25;xp+=g.value*(1+.06*Progress.level('saber'))*(activeBuild()?.name==='RECOLECTORA'?1.3:1)*(cannonLevels.gemMagnet&&cannonLevels.miner?1.15:1);Relics.gem(1);Goals.add('gema');
  if(time-chimeAt>.05){chime=time-chimeAt<.5?Math.min(9,chime+1):0;chimeAt=time;sound(620*Math.pow(2,[0,2,4,7,9,12,14,16,19,21][chime]/12),.012,.06)}
  if(cannonLevels.collector&&++crystalCharge>=30){crystalCharge=0;crystalBuff=5;combo('¡COLECCIONISTA!')}
  if(cannonLevels.gemSplit&&++crystalBurst>=(cannonLevels.gemSplit===2?16:24)){crystalBurst=0;for(let i=0;i<(cannonLevels.split?2:1);i++)extra(gunX,TOP+12,rnd(-60,60),95,1)}}
 function update(dt){const r=reach(),hy=DANGER-14;
  for(const g of gems){if(g.gone)continue;if(g.fly){g.v=Math.min(1250,(g.v||60)+1500*dt);const dx=gunX-g.x,dy=hy-g.y,d=Math.hypot(dx,dy);if(d<16||d<g.v*dt){arrive(g);continue}g.x+=dx/d*g.v*dt;g.y+=dy/d*g.v*dt}
   else if(g.age>.4&&Math.abs(g.x-gunX)<r)grab(g)}
  if(wait>0&&(wait-=dt)<=0)open()}
 function touch(b){for(const g of gems)if(!g.gone&&!g.fly&&g.age>.25&&(b.x-g.x)**2+(b.y-g.y)**2<(b.r+(g.rare?20:12))**2)grab(g)}
 // Objetos del suelo.
 const items={heal:'heal',iman:'gemMagnet',bomba:'explosive',reloj:'clock',double:'spread'},bag=['heal','heal','iman','iman','iman','bomba','bomba','reloj','reloj','double'];
 function rareKind(){const own=bag.filter(k=>Learn.item(k));let k=own[Math.floor(Math.random()*own.length)];return k==='heal'&&life>=MAX_LIFE&&Learn.item('iman')?'iman':k}
 function use(k){if(k==='iman'){for(const g of gems)if(g.xp)g.fly=g.fly||1;combo('¡IMÁN!','gemMagnet')}
  else if(k==='bomba'){flash=.2;shake=.35;combo('¡BOMBA!','explosive');sound(70,.1,.45);rings.push({x:210,y:(DANGER+FLOOR)/2,r:120,t:.5,max:.5,c:'#ffba87'});for(const e of [...enemies])if(!e.dead&&e.type!=='boss'&&e.y-e.r<FLOOR)hurt(e,e.max*.75,null,null,true)}
  else if(k==='reloj'){combo('¡TIEMPO!','clock');sound(1200,.03,.3);for(const e of enemies)if(!e.dead&&e.type!=='boss'&&e.y-e.r<FLOOR)e.frozen=Math.max(e.frozen,4)}}
 // Cartas
 const full=()=>ownedIds().length>=SLOTS,allowed=u=>cannonLevels[u.id]>0||!full();
 const fillers=[{id:'gold',icon:'coin',name:'ORO',text:'+25 monedas'},{id:'food',icon:'heal',name:'CORAZÓN',text:'+1 vida'}];
 function filler(id){if(id==='gold')gold(GOLD);else if(life<MAX_LIFE)life++;else return gold(10),true;return true}
 // De las cartas que se reparten, ¿alguna era de un poder ya al máximo? Devuelve cuál.
 function maxed(draws,left){const done=cannonUpgrades.filter(u=>cannonLevels[u.id]>=u.max).map(u=>u.id);if(ballLevel>DAMAGE_MAX)done.push('damage');if(!done.length)return null;const miss=left/(left+done.length);return left<3||Math.random()>Math.pow(miss,Math.max(1,draws))?done[Math.floor(Math.random()*done.length)]:null}
 const slots=()=>'<span class="slots" aria-label="Poderes: '+ownedIds().length+' de '+SLOTS+'">'+Array.from({length:Math.max(0,SLOTS-ownedIds().length)},()=>'<i></i>').join('')+'</span>';
 const ready=()=>evolutionDefs.filter(e=>!evolved.has(e.id)&&cannonLevels[e.a]>=rankMax(e.a)&&cannonLevels[e.b]>=rankMax(e.b));
 // Cofre: primero las evoluciones que estén listas; lo demás sube poderes que ya llevas.
 function open(){if(state!=='play'){wait=.1;return}
  const r=Math.random(),n=r<.1?5:r<.35?3:1,got=[];let evo=false;
  for(let i=0;i<n;i++){const ev=ready()[0];if(ev){evolved.add(ev.id);evo=true;got.push({icon:ev.a,name:ev.name,text:'¡Evolución!',evo:true});continue}
   const own=cannonUpgrades.filter(u=>cannonLevels[u.id]>0&&cannonLevels[u.id]<u.max),u=own[Math.floor(Math.random()*own.length)];
   if(u){grantCannon(u.id);got.push({icon:u.id,name:u.name,text:'Nivel '+cannonLevels[u.id]+'/'+u.max})}else if(ballLevel<=DAMAGE_MAX){grantBall();got.push({icon:'damage',name:'DAÑO',text:'Nivel '+(ballLevel-1)+'/'+DAMAGE_MAX})}else{gold(20);got.push({icon:'coin',name:'ORO',text:'+20'})}}
  const coins=Math.round((10+5*n)*(1+.2*Math.min(5,stage())));gold(coins);prize={got,coins};
  dragging=false;dragId=null;state='chest';Narrative.emit(evo?'power:evolve':'chest:open');overlay.classList.remove('hidden');Chip.fx('chest');
  Fort.stage('cofre',{title:'¡COFRE!',top:Moments.canvas('cofre',Fort.width(),n>3?100:116),html:got.map((g,i)=>'<div class="fNote fPrize'+(g.evo?' evo':'')+'" style="animation-delay:'+(1.75+i*.25).toFixed(2)+'s">'+Fort.icon(g.icon,{small:true,dark:g.evo})+'<b>'+nice(g.name)+'</b><small>'+g.text+'</small></div>').join('')+Learn.row(),foot:'<span class="fGold late">'+Fort.icon('coin',{small:true,alt:'Oro'})+'<b>+'+coins+'</b></span><button class="fGo late" id="go">Seguir</button>'});Moments.open('mCofre');
  panel.querySelector('#go').onclick=close}
 function close(){if(state!=='chest')return false;Moments.close();state='play';overlay.classList.add('hidden');prize=null;return true}
 return {SLOTS,GOLD,maxed,reset,kill,xpGem,update,touch,grab,gold,items,rareKind,use,allowed,full,fillers,filler,slots,ready,open,close,reach,get evolved(){return evolved},get taken(){return taken},get prize(){return prize},get pending(){return wait>0},set wait(v){wait=v}};
})();
