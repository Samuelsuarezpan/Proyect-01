/* Base común de los duelos de jefe: dureza según el mundo, golpe al héroe, respiro tras un golpe y la franja rayada
   que avisa en la muralla. Cada jefe pone sus actos en su propio módulo. */
const Duel=(()=>{
 let safe=0;const T=Color16.ui,box=(c,x,y,w,h)=>{ctx.fillStyle=T[c]||c;ctx.fillRect(x,y,w,h)};
 // 0 en el primer mundo (se aprende) y 1 a partir del sexto.
 const hard=()=>clamp(stage()/5,0,1),act=e=>4-clamp(e.lives,1,3);
 // Un corazón menos. Después hay un respiro para que dos avisos seguidos no cuenten doble.
 function pain(){if(safe>0)return;safe=2.4;life-=1;Graves.blame('b:'+Bosses.duel()?.bossKind);Relics.phoenix();breach=.55;Wound.hit(gunX);Chip.fx('life');addLabel(gunX,DANGER+26,'-1','heart');if(life<=0)return finish(false);if(life===1){announce='¡ÚLTIMA VIDA!';hordeAlert=2.1}power=Math.min(100,power+25)}
 function climbed(b){if(b.y-b.r>=DANGER)return false;b.rise=0;b.y=bossStopY();pain();shake=.5;return true}
 // Franja en el borde de la muralla: despacio mientras apunta, deprisa cuando ya va a caer.
 function stripe(x0,w,lock,posts=true){const on=calmMotion||Math.floor(time*(lock?14:6))%2===0;
  ctx.save();ctx.beginPath();ctx.rect(x0,DANGER-3,w,15);ctx.clip();ctx.fillStyle=GameplayColor.C.ink;ctx.fillRect(x0,DANGER-3,w,15);ctx.fillStyle=lock?GameplayColor.C.danger:GameplayColor.C.warning;for(let x=-20+(calmMotion?0:time*40%20);x<w+20;x+=20){ctx.beginPath();ctx.moveTo(x0+x,DANGER+12);ctx.lineTo(x0+x+10,DANGER+12);ctx.lineTo(x0+x+20,DANGER-3);ctx.lineTo(x0+x+10,DANGER-3);ctx.fill()}ctx.restore();
  if(posts)for(const s of [x0,x0+w-4])for(let y=44;y<DANGER-3;y+=14){box(0,s-1,y-1,6,10);ctx.fillStyle=lock?GameplayColor.C.danger:GameplayColor.C.warning;ctx.fillRect(s,y,4,8)}}
 // ---- Golpes anunciados: franja en la muralla, algo que llega volando y daño al caer (y mientras queda ardiendo). ----
 let list=[];
 function strike(o){const s={w:38,t:1.3,stay:.12,kind:'rock',...o};s.all=s.t;list.push(s);return s}
 function strikes(dt){for(const s of list){if(s.t>0){s.t-=dt;if(s.t>0)continue;s.full=s.stay;shake=Math.max(shake,s.soft?.12:.3);sound(70,.09,.28);if(!s.soft)for(let i=0;i<6;i++)chip(s.x,DANGER-8,3.5+i*.38,130+i%3*30,4)}else s.stay-=dt;
   const on=s.stay>0&&Math.abs(gunX-s.x)<s.w-3;s.on=on?(s.on||0)+dt:0;
   // Al caer daña siempre; lo que queda ardiendo, solo si te quedas encima (se puede cruzar corriendo).
   if(on&&(s.full-s.stay<.16||s.on>.3)){pain();if(state==='end')return}}list=list.filter(s=>s.t>0||s.stay>0)}
 const busy=()=>list.some(s=>s.stay>0);
 const zones=()=>list.filter(s=>s.t<(s.see||9)).map(s=>({x:s.x,w:s.w,t:Math.max(0,s.t),lock:true}));
 const poly=(p,c)=>{ctx.fillStyle=typeof c==='string'?c:T[c];ctx.beginPath();p.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.fill()};
 const ring=(x,y,r,w=4,a=0,b=7)=>{for(const [q,c] of [[w+4,3],[w,0]]){ctx.strokeStyle=T[c];ctx.lineWidth=q;ctx.beginPath();ctx.arc(x,y,r,a,b);ctx.stroke()}};
 // Lo que vuela. Todos con borde claro para verse sobre cualquier fondo.
 const things={
  rock(x,y,r){circle(x,y,r+3,T[3]);circle(x,y,r,T[0]);circle(x-1,y-1,r-3.5,T[1]);circle(x-r*.3,y-r*.35,r*.28,T[2])},
  lava(x,y,r){circle(x,y,r+3,T[3]);circle(x,y,r,T[0]);circle(x,y,r-3.5,T[2]);circle(x-r*.2,y-r*.2,r*.4,T[3])},
  snow(x,y,r){circle(x,y,r+3,T[0]);circle(x,y,r,T[3]);circle(x+r*.3,y+r*.35,r*.42,T[2]);circle(x-r*.15,y-r*.1,r*.5,T[3])},
  skull(x,y,r){circle(x,y,r+4,T[3]);circle(x,y,r+1,T[0]);circle(x,y-1,r-2,T[3]);box(3,x-r*.45,y+r*.3,r*.9,r*.55);box(0,x-r*.55,y-r*.25,r*.42,r*.45);box(0,x+r*.13,y-r*.25,r*.42,r*.45);box(0,x-1,y+r*.4,2,r*.4)},
  ice(x,y,r){poly([[x-r*.7-3,y-3],[x,y-r*1.7-4],[x+r*.7+3,y-3],[x,y+r+4]],0);poly([[x-r*.7,y-2],[x,y-r*1.7],[x+r*.7,y-2],[x,y+r]],3);poly([[x,y-r*1.7],[x+r*.7,y-2],[x,y+r]],2)}};
 Object.assign(things,{slime(x,y,r){circle(x,y,r+3,T[3]);circle(x,y,r,T[0]);circle(x,y,r-3,T[2]);circle(x-r*.25,y-r*.3,r*.25,T[3])},
  web(x,y,r){circle(x,y,r+3,T[0]);circle(x,y,r,T[3]);box(0,x-r,y-1,r*2,2);box(0,x-1,y-r,2,r*2)}});
 // Lo que queda en la muralla mientras hace daño.
 // Llama: gota redonda con la punta torcida.
 const drop=(x,h,w,c,b)=>{ctx.fillStyle=typeof c==='string'?c:T[c];ctx.beginPath();ctx.moveTo(x+b,DANGER+9-h);ctx.bezierCurveTo(x+w*.3,DANGER+9-h*.6,x+w*1.35,DANGER+9-h*.42,x+w*.8,DANGER+10);ctx.lineTo(x-w*.8,DANGER+10);ctx.bezierCurveTo(x-w*1.35,DANGER+9-h*.35,x-w*.4,DANGER+9-h*.45,x+b,DANGER+9-h);ctx.fill()};
 const flame=(x,h,w=9)=>{const b=calmMotion?0:Math.sin(time*9+x)*3;drop(x,h+16,w+4,GameplayColor.C.ink,b);drop(x,h+8,w,GameplayColor.P.fire[2],b);drop(x,h*.55+4,w*.55,GameplayColor.P.fire[3],b*.5)};
 const shard=(x,h,w=9)=>{poly([[x-w-3,DANGER+12],[x+w*.2,DANGER-h-6],[x+w+3,DANGER+12]],0);poly([[x-w,DANGER+9],[x+w*.2,DANGER-h],[x+w,DANGER+9]],GameplayColor.P.frost[2]);poly([[x-w,DANGER+9],[x+w*.2,DANGER-h],[x-w*.1,DANGER+9]],GameplayColor.P.frost[3])};
 function ground(s){const n=Math.max(2,Math.round(s.w/(s.kind==='lava'||s.kind==='skull'?11:15))),k=Math.min(1,s.stay*6,(s.full-s.stay)*14+.35);for(let i=0;i<n;i++){const x=s.x-s.w+s.w*2*(i+.5)/n,f=calmMotion?0:Math.floor(time*9+i*3)%3*4;if(s.kind==='lava')flame(x,(24+f+i%2*7)*k);else if(s.kind==='ice'||s.kind==='snow')shard(x,(24+i%2*12)*k);else if(s.kind==='rock')shard(x,(18+i%3*8)*k,7);else if(s.kind==='slime'){circle(x,DANGER+4,12*k,T[0]);circle(x,DANGER+4,9*k,T[2])}else if(s.kind==='web'){box(0,x-9,DANGER-22*k,18,3);box(0,x-1.5,DANGER-30*k,3,30*k+8);box(3,x-8,DANGER-12*k,16,2)}else flame(x,(30+f)*k,7)}}
 function drawStrikes(){for(const s of list){if(s.t>0){if(s.t>(s.see||9))continue;stripe(s.x-s.w,s.w*2,s.t<.55,s.w<60);
    if(s.sx!==undefined){const k=1-s.t/s.all,X=s.sx+(s.x-s.sx)*k,Y=s.sy+(DANGER-6-s.sy)*k-Math.sin(k*Math.PI)*(s.arc??34),r=s.r||11;things[s.kind](X,Y,r);if(Pocket.on)GameplayColor.threatMarker(ctx,X,Y,r)}else if(s.drop&&s.t<.4){const Y=DANGER-8-s.t/.4*110,r=s.r||11;things[s.kind](s.x,Y,r);if(Pocket.on)GameplayColor.threatMarker(ctx,s.x,Y,r)}}
   else if(s.full>.05)ground(s)}}
 // Paseo: sube poco a poco si no está abierto; llegar arriba cuesta un corazón.
 function climb(e,dt,amp=40,up=1.7,sp=90){if(!(e.open>0))e.rise+=up*dt;e.x+=clamp(210+(calmMotion?0:Math.sin(time*.8)*amp)-e.x,-sp*dt,sp*dt);const y=bossStopY()-e.rise;if(y-e.r<DANGER){e.rise=0;pain();shake=.5;return true}e.y+=clamp(y-e.y,-300*dt,300*dt);return false}
 // ---- Esqueleto de un duelo de tres actos. `d`: hp, enter(e,n), acts[], say[], y opcionales clear, danger, aims, under, top, hidden, hit. ----
 function make(d){
  const open=e=>e.arrived&&(e.open>0||!!e.soft);
  const tidyUp=e=>{list=[];e.soft=false;e.phased=false;d.clear?.(e)};
  function unlock(e,t,word='¡Ahora!'){tidyUp(e);e.open=t;e.was=true;rings.push({x:e.x,y:e.y,r:e.r*2,t:.4,max:.4,c:'#ffe08a'});sound(620,.05,.2);addLabel(e.x,e.y-e.r-14,word,'explosive')}
  const o={open,act,unlock,draws:true,hidden:e=>!!d.hidden?.(e),struck(){},
   setup(e){safe=0;list=[];Object.assign(e,{lives:3,open:0,soft:false,was:false,phased:false,bossWind:0,m:'',q:1,n:0});d.clear?.(e);e.max*=d.hp||1;e.hp=e.max;d.enter(e,1)},
   // Al golpe de bola le sigue `hit`, para lo que se cuenta a golpes.
   guard(e,direct){if(e.grace>0||e.phased)return 0;if(open(e))return direct?1:2.6;if(!direct)d.hit?.(e,act(e));return direct?.4:.06},
   turn(e){tidyUp(e);e.open=0;e.was=false;const n=act(e);d.enter(e,n);if(n===3)gems.push({x:210,y:DANGER+70,age:0,phase:0,gone:false,rare:'heal'});return d.say[n-2]},
   motion(e,dt){o.tick(dt);const n=act(e),v=dt*(e.frozen>0?.5:1);strikes(dt);if(state==='end')return;
    if(e.open>0){e.open-=dt;if(climb(e,dt,14,0)&&state==='end')return;if(e.open>0)return}
    if(e.was){e.was=false;d.enter(e,n)}d.acts[n-1](e,dt,v,o)},
   tick(dt){safe=Math.max(0,safe-dt)},
   crack(e){if(d.busy?.(e))return;unlock(e,2.8)},
   danger:e=>[...zones(),...(d.danger?.(e,act(e))||[])],
   aims:e=>open(e)?[e]:d.aims?.(e,act(e))||[e],
   under(e){d.under?.(e,act(e))},top(e){drawStrikes();d.top?.(e,act(e))}};
  return Object.defineProperties(o,Object.getOwnPropertyDescriptors(d.extra||{}))}
 // Marioneta de un jefe: pieza que se puede golpear y que dibuja él.
 function puppet(e,x,y,r,hp,paint,more={}){const a=spawn('mini',y,x);Object.assign(a,{x,y,hx:x,hy:y,owner:e,fruit:1,r,max:hp,hp,reinforcement:true,paint,age:9,...more});return a}
 const pin=a=>{a.x=a.hx;a.y=a.hy;a.kx=a.ky=0};
 // Para dibujar una pieza por delante de su jefe: `paint` la oculta de la capa normal y el duelo la pinta en `top`.
 const veil=()=>true;
 const bar=(a,y,w=34)=>GameplayColor.health(ctx,a.x-w/2,y,w,6,a.hp/a.max);
 // Casillas que faltan por llenar, bajo el jefe.
 const pips=(x,y,n,m)=>{const g=Math.min(12,150/m);for(let i=0;i<m;i++){const X=x+(i-(m-1)/2)*g;box(3,X-g/2-1,y-6,g+2,12);box(0,X-g/2+1,y-4,g-2,8);if(i<n)box(3,X-g/2+3,y-2,g-6,4)}};
 return {T,sweep(){list=[]},get busy(){return busy()},climb,box,strike,strikes,zones,drawStrikes,things,ground,flame,shard,poly,ring,make,march:1,
  // En un duelo la amenaza es el jefe: en los mundos avanzados las tropas marchan más despacio mientras dura.
  pace(){this.march=Bosses.duel()?1-clamp((hard()-.2)*1.6,0,.6):1},puppet,pin,veil,bar,pips,hard,act,pain,climbed,stripe,reset(){safe=0;list=[]},tick(dt){safe=Math.max(0,safe-dt)},get safe(){return safe}};
})();
