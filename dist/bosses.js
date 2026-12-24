/* Jefes: cada uno es un acertijo. Por defecto llevan la guardia puesta y casi no reciben daño; hay que
   provocar su punto débil. Dragón: boca abierta. Rey Slime: primero las crías. Minotauro: contra la pared.
   Reina Araña: romper los huevos. El poder del héroe rompe cualquier guardia unos segundos.
   Mientras viven suben poco a poco hacia la muralla. */
const Bosses=(()=>{
 const R=50,CLOSED=.03,OPEN=3,CLIMB=2.6,INTRO=2.6;
 const info={frost:['Golpea la boca','cuando la abra'],tar:['Primero las crías:','si vuelven, se cura'],breaker:['Haz que embista','contra la pared'],split:['Rompe los huevos','que la protegen']};
 const api={intro:0,who:null};
 const minions=e=>enemies.filter(a=>!a.dead&&a.owner===e);
 const isOpen=e=>e.arrived&&(e.open>0||e.bossKind==='frost'&&e.bossWind>0||e.bossKind==='tar'&&!minions(e).length||e.bossKind==='split'&&!minions(e).length);
 const say=(e,t,icon)=>addLabel(e.x,e.y-e.r-14,t,icon);
 function open(e,t){e.open=Math.max(e.open||0,t);e.bossWind=0;e.y+=0;rings.push({x:e.x,y:e.y,r:e.r*2,t:.4,max:.4,c:'#ffe08a'});sound(620,.05,.2)}
 function setup(e){Object.assign(e,{r:R,open:0,step:2.6,mode:'walk',low:1,gulp:0,back:0,rise:0,clink:0,armorSegments:0});api.intro=INTRO;api.who=e;sound(70,.12,.8);sound(105,.08,1.1)}
 // Multiplicador de daño según la guardia.
 function guard(e,b,direct){
  if(!e.arrived)return .05;if(isOpen(e))return direct?1:e.bossKind==='tar'?2.1:OPEN;if(direct)return .5;
  if(time-(e.clink||0)>.3){e.clink=time;sound(1500,.02,.05)}
  return e.bossKind==='tar'?.08:CLOSED}
 function struck(e,n){
  if(e.bossKind==='frost'&&e.bossWind>0){e.gulp+=n;if(e.gulp>=e.max*.05){e.gulp=0;open(e,3.4);e.mode='walk';e.step=2.6;e.back=34;say(e,'¡Zas!','explosive');shake=.4}}
  if(e.bossKind==='tar'&&e.hp>0&&e.hp/e.max<e.low-.13&&!minions(e).length&&e.arrived&&!(e.open>0)){e.low=e.hp/e.max;for(const d of [-1,1]){const a=spawn('mini',e.y-20,clamp(e.x+d*40,30,390));Object.assign(a,{owner:e,kin:1,age:0,side:d,hp:e.max*.04,max:e.max*.04,r:14,reinforcement:true})}sound(300,.05,.2)}}
 // El poder del héroe abre la guardia.
 function crack(e){if(!isOpen(e))say(e,'¡Guardia rota!','explosive');open(e,2.4);if(e.mode!=='walk'){e.mode='walk';e.step=2.4}}
 function minion(e,dt){const o=e.owner;if(o.dead){e.dead=true;particle(e.x,e.y,'#d8f0a0',8);return}
  if(e.egg){e.x=clamp(o.x*.25+210*.75+e.slot*112,36,384);e.y=Math.max(DANGER+34,o.y-104+(e.slot?16:0)+Math.sin(time*2+e.slot)*3);return}
  e.age+=dt;const slow=e.frozen>0?.4:1;if(e.age<.8){e.x=clamp(e.x+e.side*105*dt*slow,24,396);e.y=Math.max(DANGER+30,e.y-85*dt*slow);return}
  const dx=o.x-e.x,dy=o.y-e.y,d=Math.hypot(dx,dy)||1;e.x+=dx/d*24*dt*slow;e.y+=dy/d*24*dt*slow;
  if(d<o.r+4){e.dead=true;o.hp=Math.min(o.max,o.hp+o.max*.04);particle(e.x,e.y,'#b7e778',10);say(o,'','heal');sound(240,.05,.2)}}
 const eggs=e=>{for(const slot of [-1,0,1]){const a=spawn('cocoon',e.y-90,210+slot*112);for(const p of pegs)if(p.fixed&&Math.hypot(p.x-a.x,p.y-e.y+100)<40)breakPeg(p);Object.assign(a,{owner:e,egg:1,slot,hp:e.max*.05,max:e.max*.05,r:17,reinforcement:true})}sound(260,.05,.25)};
 function shoot(e,dx,effect){const c=bossSpecs[e.bossKind].color,sx=e.x,sy=e.y-e.r*.5,tx=clamp(e.bossLockedX+dx,20,400),d=Math.hypot(tx-sx,85-sy)||1;bossShots.push({x:sx,y:sy,vx:(tx-sx)/d*225,vy:(85-sy)/d*225,target:tx,effect:effect||bossSpecs[e.bossKind].effect,color:c,owner:e});particle(sx,sy,c,10);sound(210,.05,.18)}
 function motion(e,dt){
  if(!e.mode)setup(e);const stop=bossStopY();
  // Aplasta los pivotes que pisa: nada queda escondido detrás.
  for(const p of pegs)if(p.fixed&&!p.broken&&p.y<FLOOR&&Math.hypot(p.x-e.x,p.y-e.y)<e.r+p.r)breakPeg(p);
  if(!e.arrived){e.y=Math.max(stop,e.y-70*dt);if(e.y<=stop+.01){e.arrived=true;if(e.bossKind==='split')eggs(e)}return}
  // Sube sin prisa; aturdido, retrocede. Si llega arriba, cuesta una vida.
  if(e.back>0){const d=Math.min(e.back,70*dt);e.back-=d;e.rise=Math.max(-20,e.rise-d)}else if(!(e.open>0)&&e.mode!=='charge')e.rise+=CLIMB*dt*(e.frozen>0?.4:1);
  e.y=stop-e.rise;
  if(e.y-e.r<DANGER){e.rise=0;e.y=stop;life-=1;Relics.phoenix();breach=.55;shake=.5;sound(80,.12,.5);if(life<=0){finish(false);return}lastStand();return}
  if(e.open>0){e.open-=dt;if(e.open<=0&&e.bossKind==='split'&&!minions(e).length)eggs(e);return}
  if(e.bossKind==='split'&&!minions(e).length){open(e,7);e.back=30;say(e,'¡Ahora!','explosive');return}
  const v=dt*(e.frozen>0?.45:1),fast=1+.18*(e.bossPhase-1);
  if(e.mode==='walk'){e.bossPatrol+=v*fast;const goal=210+Math.sin(e.bossPatrol*.62)*(e.bossKind==='breaker'?90:115),m=95*fast*v;e.x+=clamp(goal-e.x,-m,m);e.step-=v*fast;
   if(e.step<=0){e.bossLockedX=gunX;e.gulp=0;sound(480,.04,.2);if(e.bossKind==='breaker'){e.mode='aim';e.step=1.25}else{e.mode='cast';e.bossWind=e.bossKind==='frost'?2.1:1.2}}}
  else if(e.mode==='cast'){e.bossWind-=v;if(e.bossWind<=0){e.bossWind=0;e.mode='walk';e.step=e.bossKind==='frost'?3.6:6.5;for(const d of e.bossKind==='frost'&&e.bossPhase>1?[-62,0,62]:[0])shoot(e,d)}}
  else if(e.mode==='aim'){e.goal=goal(e);e.step-=v*fast;if(e.step<=0){e.mode='charge';sound(95,.1,.4)}}
  else if(e.mode==='charge'){const d=e.goal-e.x,m=400*v;if(Math.abs(d)<=m){e.x=e.goal;e.mode='walk';const wall=e.goal<=LEFT+e.r+1||e.goal>=RIGHT-e.r-1;
    if(wall){open(e,4.2);e.step=2.4;e.back=34;shake=.6;particle(e.goal<210?LEFT:RIGHT,e.y,'#ffe6b0',26);say(e,'¡Aturdido!','explosive');sound(60,.16,.5)}else{e.step=2.6;e.bossLockedX=gunX;shoot(e,0)}}
   else e.x+=Math.sign(d)*m}}
 // El minotauro va hacia tu columna; cerca de un borde no frena y se estampa.
 const goal=e=>gunX<112?LEFT+e.r:gunX>308?RIGHT-e.r:clamp(gunX,LEFT+e.r+6,RIGHT-e.r-6);
 // Premio: cristales y, si falta, una vida.
 function reward(e){Relics.drop(e.bossKind);Progress.award(e.bossKind);for(let i=-2;i<3;i++)dropCrystal(clamp(e.x+i*26,30,390),e.y-10,3);if(life<MAX_LIFE){life++;addLabel(e.x,e.y-30,'+1','heart')}}
 const INK='#102c20',ink=c=>Pocket.on?c:null;
 // Debajo de las figuras: hilos de la reina y recorrido de la embestida.
 function under(){for(const e of enemies){if(e.type!=='boss'||e.dead)continue;const lo=ink('#c7d98b')||'#fff3c4',dk=ink(INK)||'#3b2050';
   const line=(x,y,X,Y,c,w,d=[])=>{ctx.setLineDash(d);ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(X,Y);ctx.stroke();ctx.setLineDash([])};
   for(const a of minions(e))if(a.egg){line(e.x,e.y-20,a.x,a.y,lo,4.5);line(e.x,e.y-20,a.x,a.y,dk,1.6)}
   if(e.mode==='aim'){const g=goal(e),s=Math.sign(g-e.x)||1,wall=g===LEFT+e.r||g===RIGHT-e.r;for(let x=e.x+s*(e.r+10),i=0;s*(g+s*e.r-x)>4;x+=s*17,i++){const on=calmMotion||Math.floor(time*12)%3===i%3;ctx.beginPath();ctx.moveTo(x,e.y-13);ctx.lineTo(x+s*12,e.y);ctx.lineTo(x,e.y+13);ctx.lineWidth=on?7:4;ctx.strokeStyle=on?dk:ink('#35603b')||'#ff9b6e';ctx.stroke()}
    if(wall){const x=g<210?LEFT:RIGHT;ctx.fillStyle=dk;for(let i=-3;i<4;i++)ctx.fillRect(g<210?x:x-9,e.y+i*14-5,9,9)}}}}
 // Encima: guardia cerrada (anillo roto y escudo) o punto débil (flechas).
 function over(e){if(e.type!=='boss'||e.dead||!e.arrived)return;const lo=ink('#c7d98b')||'#ffffff',dk=ink(INK)||'#3b2050',t=calmMotion?0:time;
  if(isOpen(e)){const y=e.y-e.r-(Pocket.on?34:46)+Math.abs(Math.sin(t*7))*8,mouth=e.bossKind==='frost'&&e.bossWind>0;for(const [w,c] of [[9,lo],[4.5,dk]]){ctx.strokeStyle=c;ctx.lineWidth=w;for(const d of [0,11]){ctx.beginPath();ctx.moveTo(e.x-13,y+d-6);ctx.lineTo(e.x,y+d+5);ctx.lineTo(e.x+13,y+d-6);ctx.stroke()}}
   if(e.open>0&&!mouth)for(let i=0;i<3;i++){const a=t*4+i*2.1,x=e.x+Math.cos(a)*36,Y=e.y-e.r+Math.sin(a)*9;circle(x,Y,5,dk);circle(x,Y,3,lo)}}
  else{ctx.lineCap='butt';for(const [w,c] of [[7,lo],[3.5,dk]]){ctx.strokeStyle=c;ctx.lineWidth=w;for(let i=0;i<6;i++){const a=t*.7+i*Math.PI/3;ctx.beginPath();ctx.arc(e.x,e.y,e.r+14,a+(w>5?-.03:0),a+.62+(w>5?.03:0));ctx.stroke()}}
   const y=e.y-e.r-(Pocket.on?27:40);for(const [g,c] of [[3,lo],[0,dk]]){ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(e.x-11-g,y-11-g);ctx.lineTo(e.x+11+g,y-11-g);ctx.lineTo(e.x+11+g,y+2);ctx.lineTo(e.x,y+13+g*1.4);ctx.lineTo(e.x-11-g,y+2);ctx.fill()}ctx.fillStyle=lo;ctx.fillRect(e.x-2,y-7,4,13);ctx.fillRect(e.x-6,y-3,12,4)}}
 // Presentación: el juego se detiene un momento, con el jefe, su nombre y la pista.
 function card(){const e=api.who;if(api.intro<=0||!e)return;const p=Pocket.on,k=INTRO-api.intro,s=calmMotion?1:Math.min(1,k*3.2),out=Math.min(1,api.intro*5),mid=DANGER+(FLOOR-DANGER)*.46,h=126*Math.min(s,out),dk=p?INK:'#2a1440',lo=p?'#c7d98b':'#fff3c4';
  if(!p){ctx.fillStyle='#14082699';ctx.fillRect(9,DANGER,402,FLOOR-DANGER)}
  ctx.fillStyle=lo;ctx.fillRect(9,mid-h-5,402,h*2+10);ctx.fillStyle=dk;ctx.fillRect(9,mid-h-2,402,3);ctx.fillRect(9,mid+h-1,402,3);
  ctx.save();ctx.beginPath();ctx.rect(9,mid-h+2,402,h*2-4);ctx.clip();ctx.fillStyle=p?'#8bac50':'#ffd36b';if(!calmMotion||1)for(let i=0;i<9;i++){const y=mid-112+i*28,x=((i*97-(calmMotion?0:k*(300+i*30)))%460+460)%460-30;ctx.fillRect(x,y,70,3);ctx.fillRect((x+230)%460-30,y+9,34,3)}
  spriteEnemy({...e,x:210+(1-s)*260,y:mid-48,hit:0,bossWind:0,open:0,bossPhase:1});
  ctx.fillStyle=dk;ctx.fillRect(9,mid+24,402,34);txt(bossSpecs[e.bossKind].name.toLowerCase().replace(/(^| )./g,c=>c.toUpperCase()),210,mid+41,p?22:26,lo,'center',900);
  if(k>.35||calmMotion)info[e.bossKind].forEach((t,i)=>txt(t,210,mid+76+i*20,p?12:17,dk,'center',800));ctx.restore()}
 // Bordes de la arena marcados mientras dura el combate.
 function arena(){if(!enemies.some(e=>e.type==='boss'&&!e.dead))return;const a=calmMotion?0:time*14%24;ctx.save();ctx.beginPath();ctx.rect(LEFT-3,DANGER,10,FLOOR-DANGER);ctx.rect(RIGHT-7,DANGER,10,FLOOR-DANGER);ctx.clip();ctx.fillStyle=Pocket.on?'#35603b':'#c8283c';for(let y=DANGER-24+a;y<FLOOR+24;y+=24)for(const x of [LEFT-3,RIGHT-7]){ctx.beginPath();ctx.moveTo(x,y+10);ctx.lineTo(x+10,y);ctx.lineTo(x+10,y+11);ctx.lineTo(x,y+21);ctx.fill()}ctx.restore()}
 return Object.assign(api,{setup,guard,struck,crack,minion,motion,reward,under,over,card,arena,isOpen,minions});
})();
