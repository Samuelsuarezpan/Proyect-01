/* Plinko y pinball. Casillas: cinco huecos en el fondo; uno está encendido y la bola que cae dentro se lleva su premio,
   y la luz pasa a otro. Cada cuatro premios salen un rato las paletas, que devuelven las bolas hacia arriba.
   Con un jefe todo se recoge. */
const Pinball=(()=>{
 const T=['#102c20','#35603b','#8bac50','#c7d98b'],N=5,GOAL=4,SHOW=12,WIDTH=396/N;
 const gifts=[{icon:'coin',give(){Loot.gold(4)}},{icon:'gem',give(x){for(const d of [-14,14])Loot.xpGem(x+d,FLOOR-60,2)}},{icon:'staff',give(){addPower(12)}},{icon:'spread',give(){doubleShots=Math.min(20,doubleShots+4)}}];
 let lit=-1,gift=0,rest=6,won=0,left=0,flash=0,at=0,up=0;
 const paddles=[{x:92,s:1,t:0},{x:328,s:-1,t:0}],L=62,py=()=>FLOOR-74;
 const reset=()=>{lit=-1;rest=6;won=left=flash=up=0;for(const q of paddles)q.t=0};
 const center=i=>LEFT+(i+.5)*WIDTH;
 // Nunca justo debajo del héroe: hay que moverse.
 function light(){const own=Math.floor((gunX-LEFT)/WIDTH),free=[0,1,2,3,4].filter(i=>i!==own&&i!==lit);lit=free[Math.floor(Math.random()*free.length)];gift=(gift+1+Math.floor(Math.random()*(gifts.length-1)))%gifts.length;at=time}
 const open=()=>!Practice.on&&!Lesson.on&&Learn.points>=1&&!Saga.ending&&!enemies.some(e=>e.type==='boss'&&!e.dead);
 function update(dt){flash=Math.max(0,flash-dt);for(const q of paddles)q.t=Math.max(0,q.t-dt);const on=open();up=clamp(up+(on?2:-3)*dt,0,1);
  if(!on){lit=-1;rest=2;left=0;return}left=Math.max(0,left-dt);
  if(lit<0){if((rest-=dt)<=0){light();if(!comboSeen['¡Cuela una bola!']){combo('¡Cuela una bola!',gifts[gift].icon)}}}else if(time-at>14)light()}
 function ball(b){
  if(left>0&&b.vy>0&&(b.flips||0)<3)for(const q of paddles){const y=py(),x2=q.x+q.s*L*.92,y2=y+L*.38,ax=x2-q.x,ay=y2-y,k=clamp(((b.x-q.x)*ax+(b.y-y)*ay)/(ax*ax+ay*ay),0,1);if(Math.hypot(b.x-q.x-ax*k,b.y-y-ay*k)>b.r+8)continue;
    b.flips=(b.flips||0)+1;b.y=y+ay*k-b.r-9;b.vy=-(470+90*k);b.vx=clamp(q.s*(150-190*k)+rnd(-40,40),-300,300);b.visited=[];b.trail=[];resetChain(b);b.chainHits=1;b.life=Math.min(b.life,4);q.t=.2;sound(300,.03,.06);break}
  if(b.slotted||b.y<FLOOR+2||b.vy<=0)return;b.slotted=1;if(lit<0||b.child||up<1||Math.floor((b.x-LEFT)/WIDTH)!==lit)return;
  const x=center(lit),g=gifts[gift];g.give(x);flash=.4;particle(x,FLOOR-10,'#ffe08a',10);addLabel(x,FLOOR-34,'',g.icon);sound(988,.03,.12);
  if(++won%GOAL===0){left=SHOW;combo('¡PALETAS!','rebound');Chip.fx('buy')}lit=-1;rest=4.5}
 function draw(){if(!Pocket.on||up<=0)return;const n=canvas.width/W,q0=Math.round,art=window.cartoonArt;ctx.save();ctx.setTransform(1,0,0,1,0,0);const B=(c,x,y,w,h)=>{ctx.fillStyle=T[c];ctx.fillRect(q0(x),q0(y),q0(w),q0(h))},f=q0(FLOOR*n),h=q0(15*n*up);
  for(let i=0;i<=N;i++){const x=q0((LEFT+i*WIDTH)*n)-(i===N?6:i?3:0);B(0,x-1,f-h-1,8,h+1);B(2,x,f-h,6,h);B(3,x,f-h,2,h)}
  if(lit>=0){const x=q0(center(lit)*n),w=q0(WIDTH*n)-12,p=calmMotion?0:Math.floor(time*4)%2,y=f-h;B(0,x-w/2,y+2,w,h-2);B(3,x-w/2+2,y+4,w-4,h-4);if(art)Pocket.mini(ctx,art,'i:'+gifts[gift].icon,x,y-15-p*2,1,18);for(let i=0;i<3;i++)B(0,x-(3-i)-w/4,y+6+i*2,(3-i)*2,2),B(0,x-(3-i)+w/4,y+6+i*2,(3-i)*2,2)}
  // Los premios que ya cuentan para las paletas.
  for(let i=0;i<won%GOAL;i++)B(3,q0(W*n/2)+(i*10-6),f-4,6,3);
  if(left>0&&(left>2||calmMotion||Math.floor(left*6)%2))for(const q of paddles){const a=q.t>0?-.45:.4,x=q.x*n,y=py()*n;for(const [c,r] of [[0,8],[2,6],[3,3]])for(let i=0;i<=22;i++){const k=i/22,z=q0(r*(1-.4*k))*2,d=L*n*k,o=c===3?-2:0;B(c,q0(x+q.s*Math.cos(a)*d)-z/2,q0(y+Math.sin(a)*d)-z/2+o,z,z)}B(0,x-3,y-3,6,6)}
  ctx.restore()}
 return {reset,update,ball,draw,light,gifts,get lit(){return lit},set lit(v){lit=v;at=time},get won(){return won},set won(v){won=v},get left(){return left},set left(v){left=v},center};
})();
