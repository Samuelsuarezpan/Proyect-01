/* EL OLVIDO, el jefe secreto de Oliver: el miedo a olvidar. Sombra de píxeles que se deshacen. Solo sale con él.
   1 El olvido: lleva tres escudos robados dando vueltas; se recuperan a golpes y cada uno le devuelve un recuerdo y un tercio del poder, mientras suelta sombras que trepan. Ayuda Arthur.
   2 El miedo: tapa casi toda la muralla y hay que meterse en el hueco; cada golpe lo ensancha. Thomas cubre un sitio.
   3 La despedida: se echa encima sin parar y solo los golpes lo hacen retroceder. Eleanor lo frena con flechas.
   Los familiares ayudan con sombras y empujones, pero nunca le quitan vida: el combate lo termina Oliver. */
const Forgotten=(()=>{
 const {hard,T,box,strike,make,puppet,pin,pips}=Duel,WAVES=4,PUSH=16,hash=n=>{const v=Math.sin(n*127.1)*43758.5453;return v-Math.floor(v)};
 let bits=[],kin=null,fog=0,lost=[];const MEMO=['rec-abuelo','rec-padre','rec-madre'];
 const clear=()=>{for(const a of bits)a.dead=true;bits=[];lost=[];kin=null};
 function enter(e,n){clear();e.m='';e.age0=0;e.helped=false;e.q=n===1?2.2:1.4;e.n=0;e.gap=0;e.push=0;if(n===1)for(let i=0;i<3;i++)bits.push(puppet(e,e.x,e.y,17,damage*(3.6+2.4*hard()),frameArt,{memo:i}))}
 // Llega un familiar, hace lo suyo y se despide al irse.
 // Si se va muy rápido, llega antes: la fase no se abre hasta que ha venido, o nos perderíamos el reencuentro.
 const early=(e,after)=>{if(e.helped)return true;e.age0=Math.max(e.age0,after);return false};
 function visit(e,dt,after,id,line,ttl,act){e.age0+=dt;if(e.helped||e.age0<after)return;if(!kin){const x=gunX>210?gunX-74:gunX+74;kin=Kin.call(id,x,ttl);kin.guard=id==='impact';kin.k=0;Chip.fx('ready')}act(kin,dt);if(kin.t>=ttl-.05){e.helped=true;kin=null;Narrative.tell(line)}}
 // ---- 1 ----
 const shade=e=>puppet(e,clamp(e.x+rnd(-90,90),40,380),e.y+20,14,damage*1.5,shadeArt,{climb:1});
 function forget(e,dt,v){if(Duel.climb(e,dt,34,.8)&&state==='end')return;
  for(const a of bits)if(a.memo!==undefined&&a.dead&&!a.told){a.told=true;lost.push(MEMO[a.memo]);addPower(34);combo('¡RECUERDO!','multi');rings.push({x:a.x,y:a.y,r:46,t:.6,max:.6,c:'#ffe08a'})}
  // De uno en uno; en los reintentos ya no se repiten.
  if(lost.length&&(Practice.on||Narrative.seen([lost[0]])||!Narrative.on||Narrative.tell(lost[0])))lost.shift();
  const left=bits.filter(a=>a.memo!==undefined&&!a.dead);left.forEach(a=>{const k=(calmMotion?0:time*.9)+a.memo*2.094;a.hx=clamp(e.x+Math.cos(k)*92,34,386);a.hy=e.y-6+Math.sin(k)*40;pin(a)});
  for(const a of bits)if(a.climb&&!a.dead){a.y-=(26+10*hard())*v;a.x+=Math.sin(time*3+a.phase)*18*v;a.kx=a.ky=0;if(a.y-a.r<DANGER){a.dead=true;Duel.pain();if(state==='end')return}}bits=bits.filter(a=>!a.dead);
  if(!left.length&&!lost.length&&early(e,9))return Forgotten.unlock(e,6-hard(),'¡Recuperados!');
  if((e.q-=v)<=0){e.q=4.2-1.2*hard();if(e.n++%2&&bits.filter(a=>a.climb).length<3){const a=shade(e);bits.push(a)}else strike({x:clamp(gunX,36,384),w:30,t:1.7-.4*hard(),stay:.25,kind:'skull',sx:e.x,sy:e.y-e.r,r:11,arc:50})}
  visit(e,dt,9,'normal','fin-abuelo',3.6,k=>{while(k.k<4&&k.t>k.k*.55+.5){k.k++;const c=bits.filter(a=>!a.dead),a=c.find(a=>a.climb)||c[0],m=a?{x:a.x,y:a.y}:{x:e.x+rnd(-60,60),y:e.y};meteors.push({...m,t:.55,max:.55,spin:rnd(0,6)})}})}
 // ---- 2 ----
 function fear(e,dt,v){if(Duel.climb(e,dt,16,0)&&state==='end')return;
  if(e.zone&&e.zone[0].t>0){const c=e.hole,wide=Math.min(74,c.w+e.gap);e.zone[0].x=(LEFT+c.x-wide)/2;e.zone[0].w=Math.max(4,(c.x-wide-LEFT)/2);e.zone[1].x=(RIGHT+c.x+wide)/2;e.zone[1].w=Math.max(4,(RIGHT-c.x-wide)/2)}
  visit(e,dt,6.5,'impact','fin-padre',5.6,k=>{if(e.zone&&e.zone[0].t>0){e.hole.x+=clamp(k.x-e.hole.x,-300*dt,300*dt);e.gap=Math.max(e.gap,26)}});
  if((e.q-=v)>0)return;if(e.n>=WAVES)return Forgotten.unlock(e,5.6-.8*hard(),'¡Sin fuerzas!');
  // El hueco sale lejos de donde está Oliver, pero siempre a tiro.
  const far=gunX>210?rnd(56,Math.max(70,gunX-90)):rnd(Math.min(350,gunX+90),364),t=2.7-.7*hard();e.hole={x:clamp(far,56,364),w:30-4*hard()};e.gap=0;e.zone=[1,2].map(()=>strike({x:210,w:50,t,kind:'skull',stay:.25,soft:true}));e.n++;e.q=t+.9;sound(90,.1,.5)}
 // ---- 3 ----
 function bye(e,dt,v){fog=clamp(fog+dt*.5,0,1);if(!(e.open>0))e.rise+=(9+4*hard())*v;if(Duel.climb(e,dt,26,0)&&state==='end')return;
  if(e.push>=PUSH&&early(e,7)){e.push=0;return Forgotten.unlock(e,6-hard(),'¡Ahora!')}
  if((e.q-=v)<=0){e.q=3.4-hard();strike({x:clamp(gunX,36,384),w:30,t:1.5-.3*hard(),stay:.25,kind:'skull',sx:e.x,sy:e.y-e.r,r:11,arc:44})}
  visit(e,dt,7,'rapid','fin-madre',4,k=>{while(k.k<14&&k.t>.5+k.k*.2){k.k++;arrows.push({x:clamp(e.x+rnd(-34,34),LEFT+5,RIGHT-5),y:TOP+6,hit:new Set([e])});if(k.k%2)back(e,1)}})}
 const back=(e,n)=>{e.push+=n;e.rise=Math.max(0,e.rise-7*n);sound(260+e.push*30,.025,.07)};
 // ---- Dibujo ----
 // Cuerpo a bloques: los de fuera parpadean y se desprenden hacia arriba.
 function body(g,x,y,t,s=1,o={}){const M=g.getTransform(),P=(v,k,o)=>Math.round(v*k+o),R4=(X,Y,w,h)=>{const x0=P(X,M.a,M.e),y0=P(Y,M.d,M.f);g.fillRect(x0,y0,P(X+w,M.a,M.e)-x0+1,P(Y+h,M.d,M.f)-y0+1)},c=4*s,R=o.r||58,n=Math.ceil(R/4)+3,q=Math.floor(t*7),lost=o.lost||0;
  // Se pinta en puntos enteros del lienzo: así no quedan juntas entre bloques.
  g.save();g.setTransform(1,0,0,1,0,0);
  for(let j=-n;j<=n;j++)for(let i=-n;i<=n;i++){const X=i*4,Y=j*4,wob=Math.sin(j*.7+t*2)*4+Math.sin(j*.31-t*1.3)*3,d=Math.hypot((X-wob)*(Y>10?.8:1.02),Y*(Y>0?1.1:.98))/R,h=hash(i*31+j*57);if(d>1.12)continue;
   if(d>.78-lost*.4&&hash(i*13+j*7+q)<(d-.7+lost*.35)*2.3)continue;g.fillStyle=T[d>.95?1:h>.93?1:0];R4(x+X*s,y+Y*s,c,c)}
  for(let i=0;i<16;i++){const k=((t*.45+i*.137)%1+1)%1,a=hash(i+3)*2-1;g.fillStyle=T[k>.6?1:0];const z=(k>.7?3:5)*s;R4(x+a*R*.9*s+Math.sin(t+i)*5*s,y-(R*.5+k*R*.9)*s,z,z)}
  // Un solo ojo, como en las láminas: puntas altas, ceño en el centro y párpado de abajo recto. Al quedar expuesto se abre de par en par.
  const open=o.open,L=o.look||0,W=open?36:32;g.fillStyle=T[3];
  for(let i=-W;i<W;i+=2){const k=Math.abs(i+1)/W,up=(open?-3:3)-Math.round(k*8)*2,low=(open?25:17)-Math.round(Math.max(0,k-.4)*(open?35:24))*2;
   if(o.blink)R4(x+i*s,y+6*s,2*s,4*s);else if(low>up)R4(x+i*s,y+up*s,2*s,(low-up)*s)}
  if(!o.blink){const z=open?14:8;g.fillStyle=T[0];R4(x+(L*8-z/2)*s,y+(open?4:6)*s,z*s,z*s);if(open){g.fillStyle=T[3];R4(x+(L*8-5)*s,y+6*s,4*s,4*s)}}
  g.restore()}
 function paint(e){const t=calmMotion?0:time,j=e.hit>.12&&!calmMotion?Math.sin(time*60)*2:0;Pocket.shade(ctx,e.x,e.y+e.r+4,46,canvas.width/W);body(ctx,e.x+j,e.y,t,1,{lost:e.lives>1?0:.35,open:e.open>0,blink:!calmMotion&&time%3.4<.14,look:clamp((gunX-e.x)/120,-1,1)});return true}
 function frameArt(a){const y=a.y+(calmMotion?0:Math.sin(time*3+a.memo)*2);
  // Tres escudos del castillo, con el emblema de cada familiar: estrella, martillo y arco.
  const E=(c,k)=>{for(let i=0;i<34-k*2;i++){const w=Math.round((i<18-k?17:17*Math.sqrt(Math.max(0,1-((i-18+k)/(17-k))**2)))-k);if(w>0)box(c,a.x-w,y-17+k+i,w*2,1)}};E(3,0);E(0,2);E(2,5);
  if(a.memo===0){box(0,a.x-1.5,y-11,3,17);box(0,a.x-8.5,y-4,17,3);box(0,a.x-4,y-6.5,8,8);box(3,a.x-1.5,y-4,3,3)}else if(a.memo===1){box(0,a.x-9,y-10,18,8);box(3,a.x-7,y-8,5,2);box(0,a.x-2,y-2,4,11)}else{box(0,a.x-10,y-3,20,2);box(0,a.x+7,y-5,2,6);for(let i=-8;i<9;i++)box(0,a.x-1+Math.round(Math.sqrt(Math.max(0,81-i*i))*.7)-2,y-2+i,3,1);box(0,a.x-3,y-11,1,18)}
  if(a.hp<a.max)Duel.bar(a,y+19,34);return true}
 function shadeArt(a){const f=calmMotion?0:Math.floor(time*8);for(let i=-3;i<4;i++)for(let j=-3;j<4;j++){if(Math.hypot(i,j)>3.4||Math.hypot(i,j)>3&&hash(i*3+j*11+f)<.5)continue;box(0,a.x+i*4-2,a.y+j*4-2,5,5)}box(3,a.x-8,a.y-5,3,3);box(3,a.x+5,a.y-5,3,3);box(3,a.x-6,a.y-3,12,3);box(3,a.x-4,a.y,8,3);box(0,a.x-1.5,a.y-1,3,3);return true}
 function under(e,n){if(n===3&&fog>0){const y=e.y-e.r-16;ctx.fillStyle=T[1];for(let q=y;q<FLOOR;q+=8)for(let x=LEFT+((q/8|0)%2)*8;x<RIGHT;x+=16)if(hash(x*.7+(q|0)*.13)<fog*.8)ctx.fillRect(x,q,4,4)}}
 function top(e,n){if(!e.arrived||e.open>0)return;if(n===1)pips(e.x,e.y+e.r+20,3-bits.filter(a=>a.memo!==undefined&&!a.dead).length,3);if(n===2){pips(e.x,e.y+e.r+20,Math.max(0,e.n-1),WAVES);const c=e.zone?.[0].t>0&&e.hole;if(c){const b=calmMotion?0:Math.floor(time*5)%2*4;for(const [w,k] of [[8,0],[4,3]]){ctx.strokeStyle=T[k];ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(c.x-11,DANGER+26+b);ctx.lineTo(c.x,DANGER+16+b);ctx.lineTo(c.x+11,DANGER+26+b);ctx.stroke()}}}if(n===3)pips(e.x,e.y+e.r+20,Math.min(PUSH,Math.floor(e.push)),PUSH)}
 const boss=make({hp:1,say:['¡BUSCA EL HUECO!','¡HAZLO RETROCEDER!'],enter(e,n){fog=0;e.zone=null;e.paint=paint;enter(e,n)},clear,acts:[forget,fear,bye],under,top,
  hit(e,n){if(n===2)e.gap+=9;if(n===3)back(e,1)},aims:(e,n)=>n===1?[bits.find(a=>a.climb)||bits[0]||e]:[e],
  extra:{paint,shade:shadeArt,get bits(){return bits},get kin(){return kin},WAVES,PUSH,body,
   // Figura para menús, tumbas y la derrota.
   figure(g,x,feet,n=0,s=.8){body(g,Math.round(x),Math.round(feet-50*s),calmMotion?0:n/12,s,{});return true}}});
 return boss})();
