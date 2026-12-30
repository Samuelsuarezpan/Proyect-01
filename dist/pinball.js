/* Plinko y pinball. Casillas: cinco huecos en el fondo; uno está encendido y la bola que cae dentro se lleva su premio,
   y la luz pasa a otro. Cada tres premios sale un rato un artilugio, por turnos: las paletas, que golpean las bolas hacia
   arriba, o la rampa, un carril pegado al muro que las lleva de vuelta a lo alto con más fuerza.
   Cada poco sale una bola dorada: pega el doble y cobra doble el premio. Con un jefe se recoge todo menos la dorada. */
const Pinball=(()=>{
 const T=['#102c20','#35603b','#8bac50','#c7d98b'],N=5,GOAL=3,SHOW=12,WIDTH=396/N;
 const gifts=[{icon:'coin',give(){Loot.gold(4)}},{icon:'gem',give(x){for(const d of [-14,14])Loot.xpGem(x+d,FLOOR-60,2)}},{icon:'staff',give(){addPower(12)}},{icon:'spread',give(){doubleShots=Math.min(20,doubleShots+4)}}];
 const EVERY=20,RIDE=.75,MOUTH=60;let shiny=EVERY,golden=false,side=0,riders=[],toys=0;
 let lit=-1,gift=0,rest=6,won=0,left=0,flash=0,at=0,up=0;
 const paddles=[{x:92,s:1,t:0},{x:328,s:-1,t:0}],L=62,py=()=>FLOOR-74;
 const reset=()=>{lit=-1;rest=6;won=left=flash=up=side=toys=0;shiny=EVERY;golden=false;riders=[];for(const q of paddles)q.t=0};
 const center=i=>LEFT+(i+.5)*WIDTH;
 // Nunca justo debajo del héroe: hay que moverse.
 function light(){const own=Math.floor((gunX-LEFT)/WIDTH),free=[0,1,2,3,4].filter(i=>i!==own&&i!==lit);lit=free[Math.floor(Math.random()*free.length)];gift=(gift+1+Math.floor(Math.random()*(gifts.length-1)))%gifts.length;at=time}
 const open=()=>!Practice.on&&!Lesson.on&&Learn.points>=1&&!Saga.ending&&!enemies.some(e=>e.type==='boss'&&!e.dead);
 // --- Bola dorada: la primera del siguiente disparo. ---
 const gilt=()=>!Practice.on&&!Lesson.on&&Learn.points>=1&&!Saga.ending;
 function gild(b){if(!golden)return;golden=false;shiny=Daily.has('oro')?5:EVERY;b.gold=true;b.power*=2;sound(1175,.03,.1);sound(1568,.025,.16);if(!comboSeen['¡Bola dorada!'])combo('¡Bola dorada!','coin')}
 function shine(b){if(!b.gold||b.captured)return;const n=canvas.width/W,q=calmMotion?0:Math.floor(time*8)%4,X=Math.round(b.x*n),Y=Math.round(b.y*n),r=Math.round((b.r+4)*n);ctx.save();ctx.setTransform(1,0,0,1,0,0);const B=(c,x,y,w,h)=>{ctx.fillStyle=T[c];ctx.fillRect(x,y,w,h)};
  // Corona de destellos que gira: se distingue de cualquier otra bola sin salir de los cuatro tonos.
  for(let i=0;i<8;i++){const a=i*Math.PI/4+q*.2,l=(i+q)%2?3:1,x=Math.round(X+Math.cos(a)*(r+l)),y=Math.round(Y+Math.sin(a)*(r+l));B(0,x-2,y-2,5,5);B(3,x-1,y-1,3,3)}ctx.restore()}
 // --- Rampa ---
 const mouthY=()=>FLOOR-100,wallX=()=>side<0?LEFT+9:RIGHT-9;
 function climb(b){if(!side||left<=0||b.vy<=0||b.captured||(b.ramps||0)>=2)return false;const d=side<0?b.x-LEFT:RIGHT-b.x,y=mouthY();if(d>MOUTH||b.y<y||b.y>y+26)return false;
  b.captured=true;b.ramps=(b.ramps||0)+1;riders.push({b,t:0,x:b.x,y:b.y});sound(440,.03,.1);return true}
 const spot=r=>{const y=mouthY()+8,top=DANGER+52,k=r.t/RIDE,w=wallX();if(k<.14)return [r.x+(w-r.x)*k/.14,r.y+(y-r.y)*k/.14];if(k<.88)return [w,y+(top-y)*(k-.14)/.74];return [w-side*(k-.88)/.12*26,top]};
 function ride(dt){for(const r of riders){r.t+=dt;if(Math.floor(r.t*12)!==Math.floor((r.t-dt)*12))sound(440+r.t*700,.012,.04);if(r.t<RIDE)continue;const b=r.b,s=side||Math.sign(r.x-210),[x,y]=spot({...r,t:RIDE});Object.assign(b,{captured:false,x,y,vx:-s*(130+Math.random()*90),vy:40,visited:[],trail:[],slotted:0,life:Math.min(b.life,3)});b.power*=1.25;pinReleaseQueue.push(b);particle(x,y,'#ffe08a',6);r.done=1}riders=riders.filter(r=>!r.done)}
 function drawRamp(n){if(!side||left<=0||!(left>2||calmMotion||Math.floor(left*6)%2))return;const B=(c,x,y,w,h)=>{ctx.fillStyle=T[c];ctx.fillRect(Math.round(x*n),Math.round(y*n),Math.round(w*n),Math.round(h*n))},y=mouthY(),top=DANGER+46,x=side<0?LEFT:RIGHT-18,f=calmMotion?0:time*70%22;
  B(0,x-1,top-3,20,y-top+20);B(2,x+2,top,14,y-top+14);for(let Y=y+8-f;Y>top+6;Y-=22){B(3,x+6,Y,6,3);B(3,x+4,Y+3,10,3)}
  // Boca: embudo que recoge, y pico por el que sale.
  for(const [c,g] of [[0,0],[3,3],[1,7]]){ctx.fillStyle=T[c];ctx.beginPath();const X=v=>Math.round((side<0?LEFT+v:RIGHT-v)*n),Yy=v=>Math.round(v*n);ctx.moveTo(X(-1),Yy(y+30-g));ctx.lineTo(X(20-g),Yy(y+30-g));ctx.lineTo(X(MOUTH+4-g*1.6),Yy(y-3+g));ctx.lineTo(X(MOUTH-8-g),Yy(y-3+g));ctx.lineTo(X(16),Yy(y+12+g*.4));ctx.lineTo(X(-1),Yy(y+12+g*.4));ctx.fill()}
  B(0,side<0?LEFT:RIGHT-36,top-6,36,5);B(3,side<0?LEFT+2:RIGHT-34,top-5,32,2);
  for(const r of riders){const [a,b]=spot(r);Pocket.ball(ctx,{...r.b,x:a,y:b,trail:[]},n)}}
 function update(dt){ride(dt);if(gilt()&&!golden&&(shiny-=dt)<=0)golden=true;flash=Math.max(0,flash-dt);for(const q of paddles)q.t=Math.max(0,q.t-dt);const on=open();up=clamp(up+(on?2:-3)*dt,0,1);
  if(!on){lit=-1;rest=2;left=0;return}left=Math.max(0,left-dt);if(left<=0&&!riders.length)side=0;
  if(lit<0){if((rest-=dt)<=0){light();if(!comboSeen['¡Cuela una bola!']){combo('¡Cuela una bola!',gifts[gift].icon)}}}else if(time-at>14)light()}
 function ball(b){
  if(climb(b))return;
  if(left>0&&!side&&b.vy>0&&(b.flips||0)<3)for(const q of paddles){const y=py(),x2=q.x+q.s*L*.92,y2=y+L*.38,ax=x2-q.x,ay=y2-y,k=clamp(((b.x-q.x)*ax+(b.y-y)*ay)/(ax*ax+ay*ay),0,1);if(Math.hypot(b.x-q.x-ax*k,b.y-y-ay*k)>b.r+8)continue;
    b.flips=(b.flips||0)+1;b.y=y+ay*k-b.r-9;b.vy=-(470+90*k);b.vx=clamp(q.s*(150-190*k)+rnd(-40,40),-300,300);b.visited=[];b.trail=[];resetChain(b);b.chainHits=1;b.life=Math.min(b.life,4);q.t=.2;sound(300,.03,.06);break}
  if(b.slotted||b.y<FLOOR+2||b.vy<=0)return;b.slotted=1;if(lit<0||b.child&&!b.gold||up<1||Math.floor((b.x-LEFT)/WIDTH)!==lit)return;
  const x=center(lit),g=gifts[gift];g.give(x);if(b.gold){g.give(x);addLabel(x,FLOOR-52,'x2',g.icon)}flash=.4;particle(x,FLOOR-10,'#ffe08a',10);addLabel(x,FLOOR-34,'',g.icon);sound(988,.03,.12);
  if(++won%GOAL===0){left=SHOW;if(toys++%2){side=gunX<210?1:-1;combo('¡RAMPA!','bolt')}else combo('¡PALETAS!','rebound');Chip.fx('buy')}lit=-1;rest=4.5}
 function draw(){if(!Pocket.on||up<=0)return;const n=canvas.width/W,q0=Math.round,art=window.cartoonArt;ctx.save();ctx.setTransform(1,0,0,1,0,0);const B=(c,x,y,w,h)=>{ctx.fillStyle=T[c];ctx.fillRect(q0(x),q0(y),q0(w),q0(h))},f=q0(FLOOR*n),h=q0(15*n*up);
  for(let i=0;i<=N;i++){const x=q0((LEFT+i*WIDTH)*n)-(i===N?6:i?3:0);B(0,x-1,f-h-1,8,h+1);B(2,x,f-h,6,h);B(3,x,f-h,2,h)}
  if(lit>=0){const x=q0(center(lit)*n),w=q0(WIDTH*n)-12,p=calmMotion?0:Math.floor(time*4)%2,y=f-h;B(0,x-w/2,y+2,w,h-2);B(3,x-w/2+2,y+4,w-4,h-4);if(art)Pocket.mini(ctx,art,'i:'+gifts[gift].icon,x,y-15-p*2,1,18);for(let i=0;i<3;i++)B(0,x-(3-i)-w/4,y+6+i*2,(3-i)*2,2),B(0,x-(3-i)+w/4,y+6+i*2,(3-i)*2,2)}
  // Los premios que ya cuentan para las paletas.
  for(let i=0;i<won%GOAL;i++)B(3,q0(W*n/2)+(i*10-6),f-4,6,3);
  drawRamp(n);if(left>0&&!side&&(left>2||calmMotion||Math.floor(left*6)%2))for(const q of paddles){const a=q.t>0?-.45:.4,x=q.x*n,y=py()*n;for(const [c,r] of [[0,8],[2,6],[3,3]])for(let i=0;i<=22;i++){const k=i/22,z=q0(r*(1-.4*k))*2,d=L*n*k,o=c===3?-2:0;B(c,q0(x+q.s*Math.cos(a)*d)-z/2,q0(y+Math.sin(a)*d)-z/2+o,z,z)}B(0,x-3,y-3,6,6)}
  ctx.restore()}
 return {reset,update,ball,draw,light,gild,shine,get golden(){return golden},set golden(v){golden=v},get side(){return side},set side(v){side=v},get riders(){return riders},gifts,get lit(){return lit},set lit(v){lit=v;at=time},get won(){return won},set won(v){won=v},get left(){return left},set left(v){left=v},center};
})();
