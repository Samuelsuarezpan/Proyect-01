/* Coloso de lava: calor y ritmo. 1 Coraza: los golpes seguidos la calientan hasta partirla; si se para, se enfría. Escupe
   lava que queda ardiendo en la muralla. 2 Puños: carga uno sobre media muralla; a golpes se le cae. Con los dos en el
   suelo queda abierto. 3 Erupción: la muralla estalla por turnos, unas casillas sí y otras no; hay que ir saltando. */
const LavaGiant=(()=>{
 const {hard,T,box,strike,make,puppet,pin,pips,things}=Duel,PLATES=10,LANES=6,laneW=66;
 let fists=[],turnOf=0,beat=null;
 const clear=()=>{for(const a of fists)a.dead=true;fists=[];beat=null};
 function enter(e,n){clear();e.heat=0;e.q=n===1?1.6:n===2?1:1.2;e.m='';e.n=0;if(n===2)for(const s of [-1,1])fists.push(fist(e,s))}
 const fist=(e,s)=>puppet(e,e.x+s*96,e.y-10,25,damage*(3.4+2*hard()),paint,{side:s,wind:0,down:0,lit:1});
 // ---- Acto 1 ----
 function armor(e,dt,v){if(Duel.climb(e,dt,50)&&state==='end')return;e.heat=Math.max(0,e.heat-(.4+.3*hard())*dt);if(e.heat>=PLATES)return LavaGiant.unlock(e,5.6-hard(),'¡Coraza rota!');
  if((e.q-=v)<=0){strike({x:clamp(gunX,36,384),w:31,t:1.75-.45*hard(),stay:2.2+1.6*hard(),kind:'lava',sx:e.x,sy:e.y-e.r,r:12,arc:60});e.q=3.8-1.1*hard()}}
 // ---- Acto 2 ----
 function fight(e,dt,v){if(Duel.climb(e,dt,18)&&state==='end')return;
  for(const a of fists){if(a.dead&&!a.down){a.dead=false;a.down=99;a.wind=0;e.q=1.3-.4*hard();a.hp=a.max;shake=.35;sound(64,.12,.4);particle(a.x,a.y,'#ffb23e',18);if(!enemies.includes(a))enemies.push(a)}
   const up=a.wind>0?(1-a.wind/a.all)*46:0;a.phased=a.down>0;a.hx=e.x+a.side*(a.down>0?74:96);a.hy=e.y+(a.down>0?46:-10-up);pin(a)}
  if(fists.every(a=>a.down>0))return LavaGiant.unlock(e,5.8-hard(),'¡Sin puños!');
  const busy=fists.find(a=>a.wind>0);
  if(busy){busy.wind-=v;if(busy.wind<=0){busy.wind=0;busy.hp=busy.max;for(let i=0;i<8;i++)chip(210+busy.side*(20+i*22),DANGER-6,3.9+i*.2,140,4);e.q=1.1-.4*hard()}return}
  if((e.q-=v)<=0){let a=fists[turnOf++%2];if(a.down>0)a=fists[turnOf++%2];a.wind=a.all=3.1-.8*hard();a.zone=strike({x:210+a.side*93,w:105,t:a.all,kind:'rock',stay:.2,of:a});sound(120,.09,.4)}}
 // Un puño caído a tiempo no llega a golpear.
 const cancel=()=>{for(const a of fists)if(a.zone&&(a.dead||a.down>0)&&a.zone.t>0){a.zone.t=-1;a.zone.stay=0;a.zone=null}};
 // ---- Acto 3 ----
 const lane=i=>LEFT+laneW*(i+.5);
 function erupt(e,dt,v){if(Duel.climb(e,dt,0)&&state==='end')return;if((e.q-=v)>0)return;const beats=5+Math.round(2*hard());if(!beat)beat={i:0,odd:Math.floor((gunX-LEFT)/laneW)%2};
  if(beat.i>=beats)return LavaGiant.unlock(e,5-.8*hard(),'¡Sin aliento!');
  const t=1.35-.35*hard();for(let i=0;i<LANES;i++)if(i%2===beat.odd)strike({x:lane(i),w:laneW/2+4,t,kind:'lava',stay:.3,soft:i>1});beat.odd=1-beat.odd;beat.i++;e.q=t+.12}
 // ---- Dibujo ----
 function paint(a){if(a.down>0){rock(a.x,a.y,21,0);return true}const w=a.wind>0,k=w?1-a.wind/a.all:0,j=w&&!calmMotion?Math.sin(time*46)*k*2.5:0;rock(a.x+j,a.y,a.r+(a.hit>.12?2:0),w?1+Math.floor((calmMotion?0:time*8)%2):0);if(w)Duel.bar(a,a.y+a.r+7,42);return true}
 function rock(x,y,r,hot){for(const [g,c] of [[4,3],[0,0]]){ctx.fillStyle=T[c];ctx.beginPath();ctx.roundRect(x-r-g,y-r*.85-g,r*2+g*2,r*1.7+g*2,9);ctx.fill()}ctx.fillStyle=T[hot===2?2:1];ctx.beginPath();ctx.roundRect(x-r+4,y-r*.85+4,r*2-8,r*1.7-8,6);ctx.fill();for(let i=1;i<4;i++)box(0,x-r+4+i*(r*2-8)/4-1.5,y-r*.85+4,3,r*.75);box(hot?3:2,x-r*.5,y+r*.15,r,3.5);box(hot?3:2,x-1,y+r*.15,3.5,r*.42)}
 function top(e,n){if(n===1&&!(e.open>0)&&e.arrived)pips(e.x,e.y+e.r+20,Math.floor(e.heat),PLATES)}
 function under(e,n){if(n===2)for(const a of fists){if(a.down>0){paint(a);continue}for(const [w,c] of [[13,3],[8,0]]){ctx.strokeStyle=T[c];ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(e.x+a.side*(window.SiegeMotion?52:30),e.y-(window.SiegeMotion?34:6));ctx.lineTo(a.x,a.y);ctx.stroke()}}}
 const giant=make({hp:1,say:['¡TÍRALE LOS PUÑOS!','¡SALTA ENTRE LAS LLAMAS!'],enter,clear,acts:[armor,(e,dt,v)=>{fight(e,dt,v);cancel()},erupt],top,under,
  hit(e,n){if(n===1){e.heat+=1;if(e.heat<PLATES)sound(300+e.heat*45,.025,.07)}},aims:(e,n)=>n===2?[fists.find(a=>a.wind>0)||fists.find(a=>!a.down)||e]:[e],extra:{get fists(){return fists},PLATES}});
 return giant})();
