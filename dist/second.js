/* Segunda vuelta (mundos 5 a 8). Los mismos cuatro sitios, pero de noche y con mal tiempo. Cada uno cambia su regla:
   Bosque: pararrayos; la bola que lo toca hace caer un rayo sobre la tropa. Cripta: fuegos fatuos entre la niebla; la bola
   que los cruza se parte en dos. Volcán: géiseres que avisan y lanzan las bolas hacia arriba. Cumbre: una bola de nieve
   cruza el tablero y arrolla; cada bola que la toca la agranda.
   Además cada jefe trae un golpe que en la primera vuelta no tenía (`boss`): se para, avisa y lo suelta. */
const Second=(()=>{
 const T=['#102c20','#35603b','#8bac50','#c7d98b'],NIGHT=[0,0,1,2];
 const worlds=[
  {name:'BOSQUE DE NOCHE',icon:'electric',text:'El pararrayos atrae el rayo'},
  {name:'CRIPTA CON NIEBLA',icon:'split',text:'Los fuegos parten la bola'},
  {name:'VOLCÁN EN ERUPCIÓN',icon:'rebound',text:'Los géiseres lanzan las bolas'},
  {name:'CUMBRE CON VENTISCA',icon:'frost',text:'Agranda la bola de nieve'}];
 const on=(n=stage())=>(n>=4||Daily.night)&&!Practice.on,is=n=>on()&&roomIndex()===n;
 const field=e=>!e.dead&&!(e.grave>0)&&e.y-e.r<FLOOR,plain=e=>field(e)&&e.type!=='boss'&&!e.owner&&!e.mini;
 // Daño de las cosas del mundo: una parte de la vida de la tropa, y a jefes y minijefes como un golpe del héroe.
 const smite=(e,k)=>hurt(e,plain(e)?Math.max(damage*.6,e.max*k):damage*1.2,null,null,true);
 let rod=null,rest=3,bolt=null,lights=[],spouts=[],snow=null,seed=0;
 function reset(){rod=bolt=snow=null;lights=[];spouts=[];rest=3;cast=null;turn=0;pause=6}
 const enter=()=>{const t=turn;reset();turn=t};
 // --- Bosque: pararrayos ---
 function rods(dt){
  if(bolt&&(bolt.t-=dt)<=0)bolt=null;if(rod&&(rod.broken||rod.y>FLOOR-20))rod=null;if(rod)return;if((rest-=dt)>0)return;
  const can=pegs.filter(p=>p.slot&&!p.broken&&p.y>DANGER+40&&p.y<FLOOR-60&&!['normal','multiball','teleport','cannon'].includes(p.kind)),far=can.filter(p=>Math.abs(p.x-gunX)>70),a=far.length?far:can;if(!a.length)return;
  rod=a[Math.floor(Math.random()*a.length)];rings.push({x:rod.x,y:rod.y,r:30,t:.4,max:.4,c:'#ffe08a'});sound(880,.02,.08)}
 function touch(b,p){if(!rod||p!==rod||b.child)return;const near=enemies.filter(e=>field(e)).map(e=>[Math.hypot(e.x-p.x,e.y-p.y),e]).filter(q=>q[0]<150+q[1].r).sort((a,b)=>a[0]-b[0]).slice(0,5);
  bolt={x:p.x,y:p.y,t:.32,n:Math.random()*9|0};for(const [,e] of near){arcs.push({x:p.x,y:p.y,x2:e.x,y2:e.y,t:.24});smite(e,.45)}
  rings.push({x:p.x,y:p.y,r:120,t:.45,max:.45,c:'#ffe08a'});flash=Math.max(flash,calmMotion?0:.12);shake=Math.max(shake,.22);sound(70,.12,.4);sound(1300,.03,.08);rod=null;rest=6}
 // --- Cripta: fuegos fatuos ---
 function wisps(dt){if((rest-=dt)<=0&&lights.length<3){rest=3.4;const side=lights.length%2?1:-1,at=DANGER+90+Math.random()*(FLOOR-DANGER-210);lights.push({x:210+side*60,y:at,b:at,p:Math.random()*6,s:side,t:0,rest:0})}
  for(const l of lights){l.t+=dt;l.rest=Math.max(0,l.rest-dt);l.x=210+Math.sin(l.p+l.t*.42*l.s)*150;l.y=l.b+(calmMotion?0:Math.sin(l.t*1.3+l.p)*12)}}
 function spark(b){if(b.child||b.lit||b.captured)return;for(const l of lights){if(l.rest>0||Math.hypot(b.x-l.x,b.y-l.y)>b.r+13)continue;b.lit=true;l.rest=1.1;l.uses=(l.uses||0)+1;
   if(balls.length+pinReleaseQueue.length<42){b.vx-=70;pinReleaseQueue.push({...newBall(clamp(b.x+8,LEFT+b.r,RIGHT-b.r),b.y,b.vx+140,b.vy,b.power*.7),r:b.r,child:true,lit:true,splitDone:true,shardsDone:true,budget:{left:0}})}
   particle(l.x,l.y,'#ffe08a',8);sound(740,.03,.12);if(l.uses>=6){l.gone=true}return}}
 // --- Volcán: géiseres ---
 const WARN=1.7,RUN=2.6,HALF=30;
 function geysers(dt){if((rest-=dt)<=0){rest=6.4;const a=[72,141,210,279,348].filter(x=>Math.abs(x-gunX)>40&&!spouts.some(s=>s.x===x)),x=a[Math.floor(Math.random()*a.length)];spouts.push({x,t:-WARN,hits:new Set()});sound(110,.05,.5)}
  for(const s of spouts){const was=s.t;s.t+=dt;if(was<0&&s.t>=0){shake=Math.max(shake,.18);sound(60,.12,.6)}if(s.t<0)continue;const top=height(s);for(const e of enemies)if(field(e)&&!s.hits.has(e)&&Math.abs(e.x-s.x)<HALF+e.r*.5&&e.y+e.r>top){s.hits.add(e);smite(e,.3);if(plain(e))e.ky=Math.min(e.ky||0,0)}}
  spouts=spouts.filter(s=>s.t<RUN)}
 const height=s=>FLOOR-(FLOOR-DANGER)*.62*Math.min(1,s.t*5,(RUN-s.t)*4);
 function blow(b,s){if(b.captured||s.t<0||Math.abs(b.x-s.x)>HALF||b.y<height(s)||(b.blow||0)>=2||b.vy<0)return;b.blow=(b.blow||0)+1;b.vy=-(520+40*Math.random());b.vx+=(Math.random()-.5)*150;b.visited=[];b.life=Math.min(b.life,4);b.tempElement='explosive';b.tempHits=2;sound(330,.02,.06)}
 // --- Cumbre: bola de nieve ---
 function roll(dt){if(!snow){if((rest-=dt)>0||Bosses.duel())return;const s=gunX<210?-1:1,low=enemies.filter(plain).sort((a,b)=>a.y-b.y)[0];snow={s,x:210+s*230,y:clamp(low?low.y:DANGER+200,DANGER+110,FLOOR-90),r:20,t:-1.5,a:0,hits:new Set()};sound(200,.04,.4);return}
  snow.t+=dt;if(snow.t<0)return;const v=(62+snow.r)*dt;snow.x-=snow.s*v;snow.a+=v/snow.r*-snow.s;
  for(const e of enemies)if(field(e)&&!snow.hits.has(e)&&Math.hypot(e.x-snow.x,e.y-snow.y)<snow.r+e.r*.8){snow.hits.add(e);smite(e,.2+.012*(snow.r-20));if(plain(e))e.ky=Math.max(e.ky||0,60+snow.r)}
  if(snow.x*-snow.s>210*-snow.s+235){snow=null;rest=8}}
 function pack(b){if(!snow||snow.t<0||b.captured)return;const dx=b.x-snow.x,dy=b.y-snow.y,d=Math.hypot(dx,dy)||1,R=snow.r+b.r;if(d>=R)return;const nx=dx/d,ny=dy/d,v=b.vx*nx+b.vy*ny;b.x=snow.x+nx*(R+.5);b.y=snow.y+ny*(R+.5);if(v<0){b.vx-=1.9*v*nx;b.vy-=1.9*v*ny}if((b.snow||0)>time)return;b.snow=time+.4;snow.r=Math.min(46,snow.r+1.6);particle(b.x,b.y,'#ffffff',3);sound(260+snow.r*6,.02,.06)}
 function update(dt){if(!on())return;const n=roomIndex();if(n===0)rods(dt);else if(n===1){wisps(dt);lights=lights.filter(l=>!l.gone)}else if(n===2)geysers(dt);else roll(dt)}
 function ball(b){if(!on())return;const n=roomIndex();if(n===1)spark(b);else if(n===2)for(const s of spouts)blow(b,s);else if(n===3)pack(b)}

 // ---- El golpe nuevo de cada jefe. `k`: dureza (Duel.hard). Todos dejan sitio libre y avisan más de un segundo. ----
 const clampX=x=>clamp(x,34,386);
 const moves={
  // Tres goterones seguidos, cada uno donde estés.
  tar:{n:3,gap:.62,go:(e,i,k)=>({x:clampX(gunX),w:33,t:1.35-.2*k,kind:'slime',sx:e.x,sy:e.y-e.r,arc:70,stay:.35})},
  // Bellotas a los dos lados y luego en el centro.
  tree:{n:3,gap:.55,at:0,go(e,i,k,s){if(!i)s.x=clampX(gunX);const X=s.x+[-62,62,0][i];return X<20||X>400?null:{x:X,w:29,t:1.55-.2*k,kind:'rock',sx:e.x+[-40,40,0][i],sy:e.y-e.r-40,arc:46,r:12,stay:.2}}},
  // Red que se cierra desde los dos bordes: queda libre el hueco.
  split:{n:3,gap:.5,go(e,i,k,s){if(!i)s.x=clamp(gunX+(gunX<210?1:-1)*(70+50*k),90,330);const a=LEFT,b=RIGHT,l=s.x-52-a,r=b-s.x-52,q=(2-i)/3,o=[];for(const [x0,w,side] of [[a,l,-1],[b-r,r,1]]){const part=w/3,x=side<0?x0+part*(i+.5):x0+w-part*(i+.5);if(part>5)o.push({x,w:part/2+2,t:1.9-.2*k-i*.05,kind:'web',sx:e.x,sy:e.y-20,arc:20,r:9,stay:.35,soft:i<2})}return o}},
  // Hilera de calaveras que te persigue.
  lich:{n:4,gap:.42,go:(e,i,k)=>({x:clampX(gunX),w:27,t:1.2-.15*k,kind:'skull',sx:e.x,sy:e.y-e.r-20,arc:26,stay:.18})},
  // Temblor que recorre la muralla de un lado a otro y se salta una casilla.
  breaker:{n:6,gap:.3,go(e,i,k,s){const w=(RIGHT-LEFT)/6;if(!i){s.d=gunX<210?1:-1;const own=Math.floor((gunX-LEFT)/w);s.free=clamp(own+(own<3?1:-1)*(1+Math.round(Math.random())),0,5)}const z=s.d>0?i:5-i;return z===s.free?null:{x:LEFT+w*(z+.5),w:w/2,t:1.75-.2*k,kind:'rock',drop:1,r:13,stay:.3,soft:i%2}}},
  // Tres bombas de lava a la vez: una encima y dos cerrando el paso.
  lava:{n:1,gap:.1,go:(e,i,k)=>{const x=clampX(gunX);return [-118,0,118].map(d=>x+d).filter(X=>X>24&&X<396).map(X=>({x:X,w:31,t:1.6-.2*k,kind:'lava',sx:e.x,sy:e.y-e.r,arc:80,r:13,stay:1.1}))}},
  // Aliento que barre desde el lado contrario y deja a salvo el último tercio.
  frost:{n:5,gap:.26,go(e,i,k,s){const w=(RIGHT-LEFT)*.68/5;if(!i)s.d=gunX<210?1:-1;const from=s.d>0?LEFT:RIGHT;return {x:from+s.d*w*(i+.5),w:w/2+1,t:1.7-.25*k,kind:'ice',sx:e.x,sy:e.y-e.r*.6,arc:10,stay:.45,soft:i%2}}},
  // Una bola grande que va botando por la muralla.
  yeti:{n:4,gap:.55,go(e,i,k,s){if(!i){s.d=gunX<210?1:-1;s.x=s.d>0?70:350;s.px=e.x;s.py=e.y-e.r}const x=s.x+s.d*i*93,o={x,w:36,t:i?.62*1+.55:1.5-.15*k,see:i?1.15:9,kind:'snow',sx:s.px,sy:s.py,arc:i?64:90,r:17,stay:.16};s.px=x;s.py=DANGER-8;return o}}};
 let cast=null,turn=0,pause=6;
 const calm=e=>e.arrived&&!(e.grace>0)&&!e.phased&&!(e.bossWind>0)&&!Bosses.isOpen(e)&&!Bosses.hides(e)&&!Bosses.danger().length&&!['rush','drag','roll','fall','up','air','drop','crouch','blow','gulp','show','mix','pick','hold','fly'].includes(e.m)&&!e.swing;
 // Mientras prepara y suelta el golpe, el jefe deja lo que estaba haciendo: nunca coinciden dos ataques. true: no toca moverse.
 function boss(e,dt){if(!on()||!moves[e.bossKind]||e.doom)return false;
  if(cast?.e===e){cast.age+=dt;Duel.strikes(dt);if(state==='end')return true;const m=moves[e.bossKind];if(e.dead||e.grace>0){cast=null;Duel.sweep();return false}
   if(cast.i<m.n&&cast.age>=.55+cast.i*m.gap){const o=m.go(e,cast.i,Duel.hard(),cast.s);cast.i++;for(const q of [].concat(o||[]))Duel.strike(q);if(o)sound(240-cast.i*18,.04,.12)}
   if(cast.i>=m.n&&!Duel.zones().length&&!Duel.busy){cast=null;pause=9.5-2.5*Duel.hard()}return !!cast}
  if(e.arrived&&!Bosses.isOpen(e))pause-=dt;if(pause>0||!calm(e))return false;cast={e,i:0,age:0,s:{}};turn++;sound(150,.08,.4);shake=Math.max(shake,.15);rings.push({x:e.x,y:e.y,r:e.r*2.4,t:.5,max:.5,c:'#ffe08a'});return true}

 // ---- Dibujo ----
 const box=(c,x,y,w,h)=>{ctx.fillStyle=T[c];ctx.fillRect(x,y,w,h)};
 const zig=(x,y0,y1,n,w)=>{for(const [c,q] of [[0,w+4],[3,w]]){ctx.strokeStyle=T[c];ctx.lineWidth=q;ctx.lineJoin='miter';ctx.beginPath();ctx.moveTo(x+18,y0);for(let i=1;i<6;i++)ctx.lineTo(x+((i+n)%2?-13:13),y0+(y1-y0)*i/6);ctx.lineTo(x,y1);ctx.stroke()}};
 // Bajo las piezas: lluvia, niebla, ceniza o nieve. Poca cosa y del tono de al lado, para no tapar la partida.
 function under(){if(!on()||!Pocket.on)return;const n=roomIndex(),t=calmMotion?0:time,m=Bosses.duel()?.6:1,H=FLOOR-DANGER;ctx.save();
  if(n===0)for(let i=0;i<26*m;i++){const y=DANGER+((i*83+t*(430+i%4*50))%(H+40))-20,x=LEFT+((i*97+4000-y*.22)%396);box(i%3?1:3,x,y,2,i%3?13:9)}
  else if(n===1)for(let i=0;i<6*m;i++){const y=DANGER+40+i*(H-50)/6,x=((i*167+t*(9+i%3*5)*(i%2?1:-1))%560+560)%560-80;for(let j=0;j<5;j++)box(3,x-60+j*13+i%2*7,y+j*5,150-j*20+i%3*20,2);for(let j=0;j<3;j++)box(1,x-40+j*17,y+3+j*8,100-j*22,2)}
  else if(n===2)for(let i=0;i<24*m;i++){const y=DANGER+((i*71+t*(26+i%5*9))%(H+20))-10,x=LEFT+((i*113+Math.sin(t*.7+i)*14+400)%396);box(i%4?1:3,x,y,i%3?4:2,2)}
  else for(let i=0;i<34*m;i++){const v=60+i%5*22,y=DANGER+((i*61+t*v)%(H+20))-10,x=LEFT+((i*89+t*v*.8+4000)%396);box(3,x,y,i%4?3:5,i%4?3:5)}
  for(const s of spouts){const w=HALF;if(s.t<0){const b=calmMotion||Math.floor(time*8)%2;for(const [c,g] of [[0,3],[b?3:1,0]])box(c,s.x-w-g,FLOOR-12-g,w*2+g*2,12+g);for(let i=0;i<3;i++)box(3,s.x-20+i*18,FLOOR-22-(t*50+i*9)%22,4,6)}
   else{const y=height(s),f=calmMotion?0:Math.floor(time*12);for(const [c,g] of [[0,0],[1,4],[3,11]]){ctx.fillStyle=T[c];ctx.beginPath();ctx.moveTo(s.x-w+g,FLOOR+2);for(let i=0;i<7;i++)ctx.lineTo(s.x+(i-3)/3*(w-g),y+g*1.6+((i*5+f)%4)*7+Math.abs(i-3)*7);ctx.lineTo(s.x+w-g,FLOOR+2);ctx.fill()}for(let i=0;i<4;i++)box(2,s.x-14+i*8,y+40+((i*43-t*260)%(FLOOR-y-40)+(FLOOR-y-40))%(FLOOR-y-40||1),4,16)}}
  ctx.restore()}
 // Por encima de las piezas.
 function over(){if(!on()||!Pocket.on)return;const t=calmMotion?0:time;
  if(rod){const y=rod.y-rod.r-9,b=calmMotion||Math.floor(time*6)%2;for(const [c,g] of [[3,2],[0,0]]){ctx.fillStyle=T[c];ctx.fillRect(rod.x-2-g,y-20-g,4+g*2,22+g*2);ctx.fillRect(rod.x-9-g,y-10-g,18+g*2,4+g*2)}for(const s of [-1,1])if(b)box(3,rod.x+s*13-2,y-20,4,8),box(0,rod.x+s*19-1,y-14,3,5);circle(rod.x,rod.y,rod.r+7+(b?2:0),null,T[3],2.5)}
  if(bolt)zig(bolt.x,DANGER+12,bolt.y,bolt.n,5);
  for(const l of lights){const k=l.rest>0?.5:1,f=calmMotion?0:Math.floor(t*8+l.p)%3,r=11*k;for(const [c,g] of [[0,3.5],[3,0]]){ctx.fillStyle=T[c];ctx.beginPath();ctx.arc(l.x,l.y+2,r+g,0,Math.PI);ctx.lineTo(l.x-4,l.y-r*1.1-g);ctx.lineTo(l.x+(f-1)*3,l.y-r*2-g*1.6);ctx.lineTo(l.x+6,l.y-r-g);ctx.fill()}if(k===1){box(0,l.x-5,l.y-1,3,5);box(0,l.x+2,l.y-1,3,5)}}
  if(snow){const {s,y,r}=snow;if(snow.t<0){if(calmMotion||Math.floor(time*7)%2)for(let i=0;i<3;i++){const x=(s>0?RIGHT-14:LEFT+14)-s*i*15;for(const [c,w] of [[0,9],[3,4]]){ctx.strokeStyle=T[c];ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x,y-11);ctx.lineTo(x-s*10,y);ctx.lineTo(x,y+11);ctx.stroke()}}}
   else{const x=snow.x;circle(x,y,r+3,T[0]);circle(x,y,r,T[3]);for(let i=0;i<5;i++){const a=snow.a+i*1.26,q=r*(.4+i%2*.28);circle(x+Math.cos(a)*q,y+Math.sin(a)*q,r*.13+1.5,T[2])}for(let i=0;i<4;i++)box(3,x+s*(r+8+i*9),y+r*.7-((i*7+t*30)%16),4,4)}}}
 return {on,is,worlds,NIGHT,reset,enter,update,touch,ball,under,over,boss,moves,get here(){return on()?worlds[roomIndex()]:null},get cast(){return cast},get rod(){return rod},get lights(){return lights},get spouts(){return spouts},get snow(){return snow},set pause(v){pause=v},set rest(v){rest=v}};
})();
