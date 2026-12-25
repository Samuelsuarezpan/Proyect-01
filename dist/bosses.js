/* Jefes: cada uno es un acertijo. Por defecto llevan la guardia puesta y casi no reciben daño; hay que
   provocar su punto débil. Dragón: boca abierta. Rey Slime: primero las crías. Minotauro: contra la pared.
   Reina Araña: romper los huevos. El poder del héroe rompe cualquier guardia unos segundos.
   Mientras viven suben poco a poco hacia la muralla. */
const Bosses=(()=>{
 const R=50,CLOSED=.03,OPEN=3,CLIMB=2.6,INTRO=3.7,ART={frost:0,tar:1,breaker:2,split:3,tree:4,lich:5,lava:6,yeti:7},HOME=[['tar','tree'],['split','lich'],['breaker','lava'],['frost','yeti']],RUNES=4,HEAT=8;
 const info={frost:['Golpea la boca','cuando la abra'],tar:['Cuidado con su sombra','y pégale al caer'],breaker:['Haz que embista','contra la pared'],split:['Rompe los huevos','que la protegen'],tree:['Golpea runas:','a la cuarta se abre'],lich:['Mira dónde','va a aparecer'],lava:['Muchos golpes','seguidos lo agrietan'],yeti:['Rompe la bola','antes de que la lance']};
 const api={intro:0,who:null};
 // Jefes con duelo propio, cada uno en su módulo. Los demás siguen las reglas de este.
 const solo={tar:SlimeKing},own=e=>solo[e.bossKind];
 const minions=e=>enemies.filter(a=>!a.dead&&a.owner===e);
 const isOpen=e=>own(e)?own(e).open(e):e.arrived&&(e.open>0||e.bossKind==='frost'&&e.bossWind>0||e.bossKind==='tar'&&!minions(e).length||e.bossKind==='split'&&!minions(e).length||e.bossKind==='lich'&&!e.phased);
 const say=(e,t,icon)=>addLabel(e.x,e.y-e.r-14,t,icon);
 function open(e,t){e.open=Math.max(e.open||0,t);e.bossWind=0;e.y+=0;rings.push({x:e.x,y:e.y,r:e.r*2,t:.4,max:.4,c:'#ffe08a'});sound(620,.05,.2)}
 function setup(e){Object.assign(e,{r:R,open:0,step:2.6,mode:'walk',low:1,gulp:0,back:0,rise:0,clink:0,grace:0,lives:time<ROOM_TIME?2:time<ROOM_TIME*4?3:4,armorSegments:0});own(e)?.setup(e);api.intro=INTRO;api.who=e;beats=0;dragging=false;dragId=null}
 let seen=[],beats=0;
 // Cada mundo tiene sus dos jefes: no repite hasta haber visto ambos.
 function next(){const own=HOME[roomIndex()],left=own.filter(k=>!seen.includes(k)),pool=left.length?left:own,k=pool[Math.floor(Math.random()*pool.length)];if(!left.length)seen=seen.filter(q=>!own.includes(q));seen.push(k);return k}
 // Árbol: cuatro golpes a runas. Coloso: golpes seguidos (el calor baja solo).
 function rune(p){for(const e of enemies)if(e.bossKind==='tree'&&!e.dead&&e.arrived&&!(e.open>0)&&time-(e.runeAt||0)>.15){e.runeAt=time;e.marks=(e.marks||0)+1;arcs.push({x:p.x,y:p.y,x2:e.x,y2:e.y,t:.3});sound(500+e.marks*90,.04,.12);if(e.marks>=RUNES){e.marks=0;e.back=26;open(e,5.2);say(e,'¡Se abre!','explosive')}}}
 function heat(e){if(e.bossKind!=='lava'||e.open>0||!e.arrived)return;e.marks=Math.min(HEAT,(e.marks||0)+1);if(e.marks>=HEAT){e.marks=0;e.back=30;shake=.4;open(e,4.2);say(e,'¡Agrietado!','explosive')}}
 // Multiplicador de daño según la guardia.
 function guard(e,b,direct){
  if(!e.arrived)return .05;if(own(e)){const n=own(e).guard(e,direct);if(n<.5&&n>0&&time-(e.clink||0)>.3){e.clink=time;sound(1500,.02,.05)}return n}if(e.grace>0)return 0;if(e.phased)return .1;if(isOpen(e))return direct?1:e.bossKind==='tar'?2.1:e.bossKind==='lich'&&!(e.open>0)?1.25:OPEN;if(direct)return .5;if(b)heat(e);
  if(time-(e.clink||0)>.3){e.clink=time;sound(1500,.02,.05)}
  return e.bossKind==='tar'?.08:CLOSED}
 function struck(e,n){if(own(e))return own(e).struck(e,n);
  if(e.bossKind==='frost'&&e.bossWind>0){e.gulp+=n;if(e.gulp>=e.max*.05){e.gulp=0;open(e,3.4);e.mode='walk';e.step=2.6;e.back=34;say(e,'¡Zas!','explosive');shake=.4}}
  if(e.bossKind==='tar'&&e.hp>0&&e.hp/e.max<e.low-.13&&!minions(e).length&&e.arrived&&!(e.open>0)){e.low=e.hp/e.max;for(const d of [-1,1]){const a=spawn('mini',e.y-20,clamp(e.x+d*40,30,390));Object.assign(a,{owner:e,kin:1,age:0,side:d,hp:e.max*.04,max:e.max*.04,r:14,reinforcement:true})}sound(300,.05,.2)}}
 // Cada vida es una barra entera. Al perder una se rehace, cierra la guardia, llama a los suyos y pelea más deprisa.
 function revive(e){if(!(e.lives>1))return false;e.lives--;Object.assign(e,{hp:e.max,low:1.2,open:0,gulp:0,marks:0,grace:1.3,bossWind:0,bossPhase:e.bossPhase+1,phased:false,mode:'walk',step:2,back:42});
  for(const a of minions(e))a.dead=true;if(e.bossKind==='split')eggs(e);for(const lane of [1,4])Troops.fit(laneEnemy(Troops.door(),Math.min(FLOOR-16,e.y+62),lane,true));for(let i=-1;i<2;i++)dropCrystal(clamp(e.x+i*30,30,390),e.y-10,2);
  shake=.45;rings.push({x:e.x,y:e.y,r:150,t:.7,max:.7,c:'#ffe08a'});announce=own(e)?own(e).turn(e):e.lives>1?'¡LE QUEDAN '+e.lives+' VIDAS!':'¡ÚLTIMA VIDA DEL JEFE!';hordeAlert=2.1;sound(135,.06,.25);sound(66,.1,.5);return true}
 // El poder del héroe abre la guardia.
 function crack(e){if(own(e))return own(e).crack(e);e.phased=false;if(!isOpen(e))say(e,'¡Guardia rota!','explosive');open(e,2.4);if(e.mode!=='walk'){e.mode='walk';e.step=2.4}}
 function minion(e,dt){const o=e.owner;if(e.half){if(o.dead)e.dead=true;return}if(e.snowball&&!o.dead){e.x=o.x;e.y=o.y-o.r-24;return}if(o.dead){e.dead=true;particle(e.x,e.y,'#d8f0a0',8);return}
  if(e.egg){e.x=clamp(o.x*.25+210*.75+e.slot*112,36,384);e.y=Math.max(DANGER+34,o.y-104+(e.slot?16:0)+Math.sin(time*2+e.slot)*3);return}
  e.age+=dt;const slow=e.frozen>0?.4:1;if(e.age<.8){e.x=clamp(e.x+e.side*105*dt*slow,24,396);e.y=Math.max(DANGER+30,e.y-85*dt*slow);return}
  const dx=o.x-e.x,dy=o.y-e.y,d=Math.hypot(dx,dy)||1;e.x+=dx/d*24*dt*slow;e.y+=dy/d*24*dt*slow;
  if(d<o.r+4){e.dead=true;o.hp=Math.min(o.max,o.hp+o.max*.04);particle(e.x,e.y,'#b7e778',10);say(o,'','heal');sound(240,.05,.2)}}
 const eggs=e=>{for(const slot of [-1,0,1]){const a=spawn('cocoon',e.y-90,210+slot*112);for(const p of pegs)if(p.fixed&&Math.hypot(p.x-a.x,p.y-e.y+100)<40)breakPeg(p);Object.assign(a,{owner:e,egg:1,slot,hp:e.max*.05,max:e.max*.05,r:17,reinforcement:true})}sound(260,.05,.25)};
 function shoot(e,dx,effect){const c=bossSpecs[e.bossKind].color,sx=e.x,sy=e.y-e.r*.5,tx=clamp(e.bossLockedX+dx,20,400),d=Math.hypot(tx-sx,85-sy)||1;bossShots.push({x:sx,y:sy,vx:(tx-sx)/d*225,vy:(85-sy)/d*225,target:tx,effect:effect||bossSpecs[e.bossKind].effect,color:c,owner:e});particle(sx,sy,c,10);sound(210,.05,.18)}
 function motion(e,dt){
  if(!e.mode)setup(e);const stop=bossStopY();e.grace=Math.max(0,(e.grace||0)-dt);
  // Aplasta los pivotes que pisa: nada queda escondido detrás.
  for(const p of pegs)if(p.fixed&&!p.broken&&p.y<FLOOR&&Math.hypot(p.x-e.x,p.y-e.y)<e.r+p.r)breakPeg(p);
  // Entra a pisotones: tiembla la máquina y las tropas se apartan.
  if(!e.arrived){e.y=Math.max(stop,e.y-70*dt);e.stomp=(e.stomp||0)-dt;if(e.stomp<=0){e.stomp=.42;shake=.2;sound(62,.12,.22);for(const d of [-1,1])smoke(e.x+d*34,e.y+e.r,13)}if(e.y<=stop+.01){e.arrived=true;shake=.55;sound(48,.16,.6);rings.push({x:e.x,y:e.y,r:190,t:.6,max:.6,c:'#ffe08a'});for(const a of enemies)if(a!==e&&!a.dead&&!a.owner&&Math.hypot(a.x-e.x,a.y-e.y)<150)a.ky=(a.ky||0)+130;if(e.bossKind==='split')eggs(e)}return}
  if(own(e))return own(e).motion(e,dt);
  // Sube sin prisa; aturdido, retrocede. Si llega arriba, cuesta una vida.
  if(e.back>0){const d=Math.min(e.back,70*dt);e.back-=d;e.rise=Math.max(-20,e.rise-d)}else if(!(e.open>0)&&e.mode!=='charge')e.rise+=CLIMB*(1+.35*(e.bossPhase-1))*dt*(e.frozen>0?.4:1);
  e.y=stop-e.rise;
  if(e.y-e.r<DANGER){e.rise=0;e.y=stop;life-=1;Relics.phoenix();breach=.55;shake=.5;sound(80,.12,.5);if(life<=0){finish(false);return}lastStand();return}
  if(e.open>0){e.open-=dt;if(e.open<=0&&e.bossKind==='split'&&!minions(e).length)eggs(e);return}
  if(e.bossKind==='split'&&!minions(e).length){open(e,7);e.back=30;say(e,'¡Ahora!','explosive');return}
  const v=dt*(e.frozen>0?.45:1),fast=1+.18*(e.bossPhase-1);
  if(e.bossKind==='lava')e.marks=Math.max(0,(e.marks||0)-dt*1.1);
  if(e.bossKind==='lich'){ // Aparece, ataca, se desvanece y reaparece donde marcó el círculo.
   e.step-=v*fast;if(e.phased){e.x+=clamp(e.goal-e.x,-260*dt,260*dt);if(e.step<=0){e.x=e.goal;e.phased=false;e.step=3.2;rings.push({x:e.x,y:e.y,r:90,t:.4,max:.4,c:'#d8cbff'});sound(240,.06,.3);
     if((e.casts=(e.casts||0)+1)%2)for(const d of [-1,1]){const a=spawn('cog',e.y+30,clamp(e.x+d*70,30,390));a.lane=null;a.reinforcement=true}else{e.bossLockedX=gunX;shoot(e,0)}}}
   else if(e.step<=0){const to=[84,210,336].filter(x=>Math.abs(x-e.x)>50);e.goal=to[Math.floor(Math.random()*to.length)];e.phased=true;e.step=1.5;particle(e.x,e.y,'#d8cbff',20);sound(620,.04,.3)}return}
  if(e.bossKind==='yeti'&&e.mode==='lift'){const b=minions(e)[0];if(!b){e.mode='walk';e.step=3.4;e.back=26;shake=.4;open(e,4.8);say(e,'¡Toma!','explosive');return}
   e.step-=v*fast;if(e.step<=0){b.dead=true;e.mode='walk';e.step=3.4;e.bossLockedX=gunX;for(const d of e.bossPhase>1?[-62,0,62]:[0])shoot(e,d);e.rise+=12}return}
  if(e.mode==='walk'){e.bossPatrol+=v*fast;const goal=210+Math.sin(e.bossPatrol*.62)*(e.bossKind==='breaker'?90:115),m=95*fast*v;e.x+=clamp(goal-e.x,-m,m);e.step-=v*fast;
   if(e.step<=0&&e.bossKind==='yeti'){const a=spawn('cocoon',e.y-e.r-24,e.x);Object.assign(a,{owner:e,snowball:1,hp:e.max*.075,max:e.max*.075,r:25,reinforcement:true});e.mode='lift';e.step=4.4;sound(200,.06,.3)}
   else if(e.step<=0){e.bossLockedX=gunX;e.gulp=0;sound(480,.04,.2);if(e.bossKind==='breaker'){e.mode='aim';e.step=1.25}else{e.mode='cast';e.bossWind=e.bossKind==='frost'?2.1:1.2}}}
  else if(e.mode==='cast'){e.bossWind-=v;if(e.bossWind<=0){e.bossWind=0;e.mode='walk';e.step=e.bossKind==='frost'?3.6:6.5;for(const d of e.bossKind==='frost'&&e.bossPhase>1?[-62,0,62]:[0])shoot(e,d)}}
  else if(e.mode==='aim'){e.goal=goal(e);e.step-=v*fast;if(e.step<=0){e.mode='charge';sound(95,.1,.4)}}
  else if(e.mode==='charge'){const d=e.goal-e.x,m=400*v;if(Math.abs(d)<=m){e.x=e.goal;e.mode='walk';const wall=e.goal<=LEFT+e.r+1||e.goal>=RIGHT-e.r-1;
    if(wall){open(e,4.2);e.step=2.4;e.back=34;shake=.6;particle(e.goal<210?LEFT:RIGHT,e.y,'#ffe6b0',26);say(e,'¡Aturdido!','explosive');sound(60,.16,.5)}else{e.step=2.6;e.bossLockedX=gunX;shoot(e,0)}}
   else e.x+=Math.sign(d)*m}}
 // El minotauro va hacia tu columna; cerca de un borde no frena y se estampa.
 const goal=e=>gunX<112?LEFT+e.r:gunX>308?RIGHT-e.r:clamp(gunX,LEFT+e.r+6,RIGHT-e.r-6);
 // Premio: cristales y, si falta, una vida.
 function reward(e){Chip.fx('win');Learn.win();if(Learn.relics)Relics.drop(e.bossKind);Progress.award(e.bossKind);for(let i=-2;i<3;i++)dropCrystal(clamp(e.x+i*26,30,390),e.y-10,3);if(life<MAX_LIFE){life++;addLabel(e.x,e.y-30,'+1','heart')}}
 const INK='#102c20',ink=c=>Pocket.on?c:null;
 // Debajo de las figuras: hilos de la reina y recorrido de la embestida.
 function under(){for(const e of enemies){if(e.type!=='boss'||e.dead)continue;own(e)?.under(e);const lo=ink('#c7d98b')||'#fff3c4',dk=ink(INK)||'#3b2050';
   const line=(x,y,X,Y,c,w,d=[])=>{ctx.setLineDash(d);ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(X,Y);ctx.stroke();ctx.setLineDash([])};
   for(const a of minions(e))if(a.egg){line(e.x,e.y-20,a.x,a.y,lo,4.5);line(e.x,e.y-20,a.x,a.y,dk,1.6)}
   if(e.mode==='aim'){const g=goal(e),s=Math.sign(g-e.x)||1,wall=g===LEFT+e.r||g===RIGHT-e.r;for(let x=e.x+s*(e.r+10),i=0;s*(g+s*e.r-x)>4;x+=s*17,i++){const on=calmMotion||Math.floor(time*12)%3===i%3;ctx.beginPath();ctx.moveTo(x,e.y-13);ctx.lineTo(x+s*12,e.y);ctx.lineTo(x,e.y+13);ctx.lineWidth=on?7:4;ctx.strokeStyle=on?dk:ink('#35603b')||'#ff9b6e';ctx.stroke()}
    if(wall){const x=g<210?LEFT:RIGHT;ctx.fillStyle=dk;for(let i=-3;i<4;i++)ctx.fillRect(g<210?x:x-9,e.y+i*14-5,9,9)}}}}
 // Bola de nieve sobre la cabeza del yeti: se agrieta con los golpes.
 function ball(e){const q=e.r+(e.hit>.12?2:0);circle(e.x,e.y,q+2.5,'#c7d98b');circle(e.x,e.y,q,'#102c20');circle(e.x,e.y,q-3,'#c7d98b');circle(e.x+5,e.y+6,q-10,'#8bac50');circle(e.x-2,e.y-2,q-9,'#c7d98b');const n=3-Math.ceil(e.hp/e.max*3);ctx.strokeStyle='#102c20';ctx.lineWidth=2.4;for(let i=0;i<=n;i++){if(!n)break;const a=i*2.1-1;ctx.beginPath();ctx.moveTo(e.x,e.y);ctx.lineTo(e.x+Math.cos(a)*q*.45+4,e.y+Math.sin(a)*q*.45);ctx.lineTo(e.x+Math.cos(a)*q*.85,e.y+Math.sin(a)*q*.85);ctx.stroke()}return true}
 const marks=(e,n,m)=>{for(let i=0;i<m;i++){const x=e.x+(i-(m-1)/2)*13,y=e.y+e.r+19;ctx.fillStyle='#c7d98b';ctx.fillRect(x-6,y-6,12,12);ctx.fillStyle='#102c20';ctx.fillRect(x-4.5,y-4.5,9,9);if(i<n){ctx.fillStyle='#c7d98b';ctx.fillRect(x-2.5,y-2.5,5,5)}}};
 // Encima: guardia cerrada (anillo roto y escudo) o punto débil (flechas).
 function over(e){if(e.type!=='boss'||e.dead||!e.arrived)return;const lo=ink('#c7d98b')||'#ffffff',dk=ink(INK)||'#3b2050',t=calmMotion?0:time;if(own(e)?.hidden(e))return;
  if(e.phased){const q=30+Math.sin(t*12)*4;for(const [w,c] of [[8,lo],[4,dk]]){ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.arc(e.goal,e.y,q,0,7);ctx.stroke()}for(let i=0;i<4;i++){const a=t*3+i*Math.PI/2;circle(e.goal+Math.cos(a)*q,e.y+Math.sin(a)*q,6,lo);circle(e.goal+Math.cos(a)*q,e.y+Math.sin(a)*q,4,dk)}circle(e.x,e.y,5,dk);return}
  if(!(e.open>0)&&e.bossKind==='tree'){marks(e,e.marks||0,RUNES);for(const p of pegs)if(p.kind==='normal'&&!p.broken){const q=15+Math.sin(t*6)*2.5;ctx.strokeStyle=dk;ctx.lineWidth=2.4;ctx.beginPath();ctx.arc(p.x,p.y,q,0,7);ctx.stroke()}}
  if(!(e.open>0)&&e.bossKind==='lava')marks(e,Math.floor(e.marks||0),HEAT);
  if(isOpen(e)){const y=e.y-e.r-(Pocket.on?34:46)+Math.abs(Math.sin(t*7))*8,mouth=e.bossKind==='frost'&&e.bossWind>0;for(const [w,c] of [[9,lo],[4.5,dk]]){ctx.strokeStyle=c;ctx.lineWidth=w;for(const d of [0,11]){ctx.beginPath();ctx.moveTo(e.x-13,y+d-6);ctx.lineTo(e.x,y+d+5);ctx.lineTo(e.x+13,y+d-6);ctx.stroke()}}
   if(e.open>0&&!mouth)for(let i=0;i<3;i++){const a=t*4+i*2.1,x=e.x+Math.cos(a)*36,Y=e.y-e.r+Math.sin(a)*9;circle(x,Y,5,dk);circle(x,Y,3,lo)}}
  else{ctx.lineCap='butt';for(const [w,c] of [[7,lo],[3.5,dk]]){ctx.strokeStyle=c;ctx.lineWidth=w;for(let i=0;i<6;i++){const a=t*.7+i*Math.PI/3;ctx.beginPath();ctx.arc(e.x,e.y,e.r+14,a+(w>5?-.03:0),a+.62+(w>5?.03:0));ctx.stroke()}}
   const y=e.y-e.r-(Pocket.on?27:40);for(const [g,c] of [[3,lo],[0,dk]]){ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(e.x-11-g,y-11-g);ctx.lineTo(e.x+11+g,y-11-g);ctx.lineTo(e.x+11+g,y+2);ctx.lineTo(e.x,y+13+g*1.4);ctx.lineTo(e.x-11-g,y+2);ctx.fill()}ctx.fillStyle=lo;ctx.fillRect(e.x-2,y-7,4,13);ctx.fillRect(e.x-6,y-3,12,4)}}
 // Llegada: alarma, la ilustración cae de golpe con su nombre y la pista. El juego espera; un toque la salta.
 function skip(){if(api.intro>.25&&api.intro<INTRO-1.5)api.intro=.25}
 function card(){const e=api.who;if(api.intro<=0||!e)return;const k=INTRO-api.intro,n=canvas.width/W,px=1/n,dk=INK,lo='#c7d98b',mi='#8bac50',de='#35603b',top=DANGER,H0=FLOOR-DANGER,cx=210;
  const box=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)},beat=(t,f)=>{if(k>=t&&beats<=t){beats=t+.001;f()}};
  for(const t of [0,.3,.6])beat(t,()=>{sound(t===.3?330:440,.07,.22);sound(70,.1,.25)});beat(.95,()=>{sound(48,.18,.7);sound(96,.12,.5);sound(1400,.03,.12)});
  const shut=calmMotion?1:Math.min(1,k*5,api.intro*5),half=H0/2*shut;box(9,top,402,half,dk);box(9,FLOOR+1-half,402,half,dk);if(shut<1)return;box(9,top,402,H0+1,dk);
  // Bandas de peligro que corren arriba y abajo.
  ctx.save();ctx.beginPath();ctx.rect(9,top,402,H0+1);ctx.clip();const run=calmMotion?0:k*60%32;for(const [y,s] of [[top+4,1],[FLOOR-20,-1]]){box(9,y,402,16,lo);ctx.fillStyle=dk;for(let x=-32+(s>0?run:32-run);x<430;x+=32){ctx.beginPath();ctx.moveTo(x,y+16);ctx.lineTo(x+16,y);ctx.lineTo(x+32,y);ctx.lineTo(x+16,y+16);ctx.fill()}}
  if(k<.95){if(calmMotion||Math.floor(k*6.5)%2===0){txt('¡Peligro!',cx,top+H0/2-14,30,lo,'center',900);txt('Llega un jefe',cx,top+H0/2+20,14,mi,'center',900)}ctx.restore();return}
  const art=window.cartoonArt?.bosses,w=272,h=232,q=k-.95,room=H0-44-92*Math.max(1,px),fall=calmMotion?0:Math.max(0,1-q*8),jolt=calmMotion||q>.45?0:Math.sin(q*70)*(1-q/.45)*7,X=Math.round((cx+jolt)*n-w/2)/n,Y=Math.round((top+26+Math.max(0,(room-h*px)/2)-fall*340)*n)/n;
  box(X-5*px,Y-5*px,(w+10)*px,(h+10)*px,lo);box(X-3*px,Y-3*px,(w+6)*px,(h+6)*px,dk);
  if(art){const row=ART[e.bossKind]*236,z=calmMotion?1:Math.min(1,Math.max(0,(q-.1)/.42)),up=z>=1?0:Math.round(236*(1-(1+2.2*Math.pow(z-1,3)+1.2*Math.pow(z-1,2))));ctx.imageSmoothingEnabled=false;ctx.drawImage(art,0,row,w,h,X,Y,w*px,h*px);
   // El jefe salta desde abajo, se pasa un poco y se queda respirando.
   ctx.save();ctx.beginPath();ctx.rect(X,Y,w*px,h*px);ctx.clip();ctx.drawImage(art,w+(calmMotion?0:Math.floor(q*13)%12)*236,row,236,236,X+18*px,Y+(up-2)*px,236*px,236*px);ctx.restore()}else{box(X,Y,w*px,h*px,mi);spriteEnemy({...e,x:cx,y:Y+h*px/2,hit:0,bossWind:0,open:0,phased:false})}
  if(q>.12&&q<.2&&!calmMotion)box(X,Y,w*px,h*px,lo);
  const y=Y+(h+14)*px,slide=calmMotion?0:Math.max(0,1-(q-.25)*7)*420;
  if(q>.25||calmMotion){box(9-slide,y,402,34,lo);txt(bossSpecs[e.bossKind].name.toLowerCase().replace(/(^| )./g,c=>c.toUpperCase()).replace(' De ',' de '),cx-slide,y+17,24,dk,'center',900)}
  if(q>.6||calmMotion)info[e.bossKind].forEach((t,i)=>txt(t,cx,y+50+i*19*Math.max(1,px*.9),13,lo,'center',800));
  ctx.restore()}
 // Bordes de la arena marcados mientras dura el combate.
 function arena(){if(!enemies.some(e=>e.type==='boss'&&!e.dead))return;const a=calmMotion?0:time*14%24;ctx.save();ctx.beginPath();ctx.rect(LEFT-3,DANGER,10,FLOOR-DANGER);ctx.rect(RIGHT-7,DANGER,10,FLOOR-DANGER);ctx.clip();ctx.fillStyle=Pocket.on?'#35603b':'#c8283c';for(let y=DANGER-24+a;y<FLOOR+24;y+=24)for(const x of [LEFT-3,RIGHT-7]){ctx.beginPath();ctx.moveTo(x,y+10);ctx.lineTo(x+10,y);ctx.lineTo(x+10,y+11);ctx.lineTo(x,y+21);ctx.fill()}ctx.restore()}
 const chief=()=>enemies.find(e=>e.type==='boss'&&!e.dead&&own(e)),top=()=>{const e=chief();if(e)own(e).top(e)},danger=()=>{const e=chief();return e?own(e).danger(e):[]};
 return Object.assign(api,{next,top,danger,duel:()=>!!chief(),rune,ball,skip,reset(){seen=[]},ART,setup,guard,struck,revive,crack,minion,motion,reward,under,over,card,arena,isOpen,minions});
})();
