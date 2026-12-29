/* EL OLVIDO LLEGA. Tras el jefe del mundo 4 (Arthur), del 6 (Thomas) y del 8 (Eleanor), con el tablero ya vacío, baja
   The Forgotten y no hay forma de vencerlo: nada le hace daño, el hueco de cada oleada es más estrecho y dura menos, y al
   final no queda ninguno. Cuando cae el último corazón, saga.js sigue con la escena de la caída.
   El combate que sí se puede ganar, el de Oliver, está en boss-forgotten.js. */
const Doom=(()=>{
 const {strike,make,puppet,T}=Duel,WAVES=7,HOLE=[46,39,33,28,24,20,17],SEE=[2.7,2.4,2.1,1.85,1.6,1.4,1.25];
 let bits=[],told=0;
 const clear=()=>{for(const a of bits)a.dead=true;bits=[]};
 function enter(e){clear();Object.assign(e,{paint:Forgotten.paint,q:1,n:0,zone:null,hole:null,near:0});told=0}
 function wave(e){const last=e.n>=WAVES,t=last?1.1:SEE[e.n];
  if(last){e.hole=null;e.zone=[strike({x:210,w:(RIGHT-LEFT)/2+8,t,kind:'skull',stay:.25,soft:true})]}
  else{// El hueco sale lejos del héroe, pero a tiro.
   const w=HOLE[e.n],far=gunX>210?rnd(56,Math.max(70,gunX-90)):rnd(Math.min(350,gunX+90),364),x=clamp(far,LEFT+w+6,RIGHT-w-6);e.hole={x,w};
   e.zone=[[LEFT,x-w],[x+w,RIGHT]].map(([a,b])=>strike({x:(a+b)/2,w:Math.max(4,(b-a)/2),t,kind:'skull',stay:.25,soft:true}));
   if(e.n>1)bits.push(puppet(e,clamp(e.x+rnd(-90,90),40,380),e.y+20,14,damage*2,Forgotten.shade,{climb:1}))}
  e.n++;e.q=t+(last?.5:.7);sound(90-Math.min(e.n,8)*5,.1,.5)}
 function storm(e,dt){
  // Se acerca con cada oleada hasta quedarse encima de la muralla.
  const top=DANGER+e.r+16,want=bossStopY()+(top-bossStopY())*clamp((e.n-1)/WAVES,0,1);e.y+=clamp(want-e.y,-70*dt,70*dt);e.x+=clamp(210+(calmMotion?0:Math.sin(time*.8)*34)-e.x,-80*dt,80*dt);
  for(const a of bits)if(!a.dead){a.y-=(44+e.n*5)*dt;a.x+=Math.sin(time*3+a.phase)*18*dt;a.kx=a.ky=0;if(a.y-a.r<DANGER){a.dead=true;Duel.pain();if(state==='end')return}}bits=bits.filter(a=>!a.dead);
  if((e.q-=dt)<=0)wave(e)}
 // Los golpes rebotan: se oye y, de vez en cuando, se lee.
 function guard(e,direct){if(!direct&&time-told>1.6){told=time;addLabel(e.x,e.y-e.r-10,'Nada','shield');sound(1500,.03,.06)}return 0}
 function top(e){if(!e.arrived)return;const c=e.zone?.[0].t>0&&e.hole;if(!c)return;const b=calmMotion?0:Math.floor(time*5)%2*4;for(const [w,k] of [[8,0],[4,3]]){ctx.strokeStyle=T[k];ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(c.x-11,DANGER+26+b);ctx.lineTo(c.x,DANGER+16+b);ctx.lineTo(c.x+11,DANGER+26+b);ctx.stroke()}}
 const boss=make({hp:1,say:[],enter,clear,acts:[storm],top,extra:{WAVES,clear}});
 // Ni guardia abierta ni poder del héroe: siempre entero.
 Object.assign(boss,{guard,open:()=>false,crack:e=>{told=0;guard(e,false)},turn:()=>'' });
 const move=boss.motion;boss.motion=(e,dt)=>{e.hp=e.max;e.lives=3;e.open=0;e.frozen=0;move(e,dt)};
 return boss})();
