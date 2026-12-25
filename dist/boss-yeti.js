/* Yeti: fuerza bruta. 1 Bola: la levanta y crece; rota a tiempo le cae encima, si no la lanza y estalla en trozos.
   2 Pulso: empuja un bloque de hielo hacia la muralla y cada bola lo empuja de vuelta; hay que aplastarlo con él.
   3 Ventisca: el viento arrastra al héroe hacia los pinchos mientras le tira bolas; al acabar queda sin aliento. */
const SnowYeti=(()=>{
 const {hard,pain,T,box,poly,strike,make,puppet,pin,veil,bar,things,shard}=Duel,SPIKES=74;
 let ball=null,block=null,gale=null;
 const clear=()=>{for(const a of [ball,block])if(a)a.dead=true;ball=block=gale=null};
 function enter(e,n){clear();e.m=n===1?'walk':n===2?'push':'calm';e.q=1.2;e.n=0;e.k=2.4}
 const lob=(e,x=gunX,w=34,t=1.5-.35*hard())=>strike({x:clamp(x,36,384),w,t,kind:'snow',stay:.2,sx:e.x,sy:e.y-e.r,r:w*.38,arc:44});
 // ---- Acto 1 ----
 function lift(e,dt,v){if(Duel.climb(e,dt,e.m==='walk'?70:14)&&state==='end')return;
  if(e.m==='walk'){if((e.q-=v)<=0){ball=puppet(e,e.x,e.y-e.r-44,12,damage*(3+1.6*hard()),veil,{lit:1});e.m='hold';e.q=e.all=4.8-.8*hard();sound(200,.06,.3)}return}
  if(e.m==='hold'){if(ball.dead){ball=null;shake=.5;sound(60,.15,.5);particle(e.x,e.y-e.r,'#ffffff',26);return SnowYeti.unlock(e,5.6-hard(),'¡Toma!')}
   const k=1-e.q/e.all;ball.r=14+17*k;ball.hx=e.x+(calmMotion?0:Math.sin(time*16)*k*3);ball.hy=e.y-e.r-22-ball.r;pin(ball);if((e.q-=v)<=0){const x=clamp(gunX,60,360);ball.dead=true;ball=null;const s=lob(e,x,62,1.25-.2*hard());s.r=26;for(const d of [-1,1])strike({x:clamp(x+d*118,34,386),w:26,t:1.95-.2*hard(),kind:'snow',stay:.2,sx:x,sy:DANGER-20,arc:52,r:10,see:.75});e.m='walk';e.q=2.7-.6*hard()}}}
 // ---- Acto 2 ----
 function shove(e,dt,v){if(e.x+=clamp(210-e.x,-80*dt,80*dt),!block){e.y+=clamp(bossStopY()-e.y,-200*dt,200*dt);if((e.q-=v)>0)return;block=puppet(e,210,e.y-e.r-110,34,1e9,veil,{lit:1,v:0});return}
  // Cada golpe lo devuelve hacia abajo, con un tope para que no baste una sola ráfaga.
  if(block.hp<1e9){block.v=Math.min(150,block.v+(58-12*hard()));block.hp=1e9;block.dead=false}
  block.v=Math.max(0,block.v-190*dt);block.sway=(block.sway||0)+v;block.hx=210+Math.sin(block.sway*.7)*88;block.hy+=(block.v>0?block.v:-(17+8*hard()))*v;pin(block);e.x=block.hx;e.y+=clamp(Math.min(bossStopY(),block.hy+104)-e.y,-240*dt,240*dt);
  if((e.k-=v)<=0){lob(e);e.k=3.4-.8*hard()}
  if(block.hy>bossStopY()-74){e.rise=0;shake=.6;sound(52,.17,.55);particle(e.x,e.y-e.r,'#ffffff',30);return SnowYeti.unlock(e,5.8-hard(),'¡Aplastado!')}
  if(block.hy<DANGER+34){shake=.55;sound(60,.16,.5);pain();if(state==='end')return;block.dead=true;block=null;e.q=1.6}}
 // ---- Acto 3 ----
 function storm(e,dt,v){if(Duel.climb(e,dt,0)&&state==='end')return;
  if(e.m==='calm'){if((e.q-=v)<=0){gale={s:gunX<210?1:-1,t:6.5+1.5*hard(),warn:1.5,flip:hard()>.3?1:0};e.m='gale';e.k=.9;sound(150,.12,.6)}return}
  if(gale.warn>0){gale.warn-=v;return}
  // Empuja el destino, no solo al héroe: hay que seguir deslizando en contra.
  targetX=clamp(targetX+gale.s*(66+36*hard())*v,27,393);gale.t-=v;
  if((gale.s>0?RIGHT-gunX:gunX-LEFT)<SPIKES-8){pain();if(state==='end')return}
  if((e.k-=v)<=0){lob(e,gunX,31,1.4-.3*hard());e.k=2.1-.5*hard()}
  if(gale.flip&&gale.t<3.4){gale.flip=0;gale.s*=-1;gale.warn=1.1}
  if(gale.t<=0){gale=null;SnowYeti.unlock(e,5.2-hard(),'¡Sin aliento!')}}
 const thorns=()=>({x:gale.s>0?RIGHT-SPIKES/2:LEFT+SPIKES/2,w:SPIKES/2,t:Math.max(0,gale.warn),lock:true});
 // ---- Dibujo ----
 function paintBall(a){const j=a.hit>.12?2:0;things.snow(a.x,a.y,a.r+j);const n=4-Math.ceil(a.hp/a.max*4);ctx.strokeStyle=T[0];ctx.lineWidth=2.6;for(let i=0;i<n;i++){const q=i*2.1-1,r=a.r;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(a.x+Math.cos(q)*r*.45+3,a.y+Math.sin(q)*r*.45);ctx.lineTo(a.x+Math.cos(q)*r*.9,a.y+Math.sin(q)*r*.9);ctx.stroke()}bar(a,a.y-a.r-13,40);return true}
 function paintBlock(a){const x=a.x,y=a.y,w=46,h=26;box(3,x-w-4,y-h-4,w*2+8,h*2+8);box(0,x-w-1,y-h-1,w*2+2,h*2+2);box(2,x-w+2,y-h+2,w*2-4,h*2-4);box(3,x-w+2,y-h+2,w*2-4,8);poly([[x-w+10,y+h-6],[x-w+30,y-h+14],[x-w+40,y-h+14],[x-w+20,y+h-6]],3);poly([[x+8,y+h-6],[x+28,y-h+14],[x+33,y-h+14],[x+13,y+h-6]],3);box(1,x-w+2,y+h-7,w*2-4,5);
  // Flechas: hacia dónde va ganando.
  const d=a.v>0?1:-1,q=calmMotion?0:time*22%11;for(const [lw,c] of [[7,0],[3.5,3]]){ctx.strokeStyle=T[c];ctx.lineWidth=lw;ctx.beginPath();const Y=y+d*(h+14+q);ctx.moveTo(x-12,Y-d*7);ctx.lineTo(x,Y);ctx.lineTo(x+12,Y-d*7);ctx.stroke()}return true}
 function top(e,n){if(ball&&!ball.dead)paintBall(ball);if(block&&!block.dead)paintBlock(block);if(!gale)return;const z=thorns(),live=gale.warn<=0;for(let i=0;i<6;i++)shard(z.x-z.w+7+i*12.5,(live?30+i*7%14:10),8);if(!live)Duel.stripe(z.x-z.w,z.w*2,gale.warn<.6,false);
  const s=gale.s;for(let i=0;i<5;i++){const t=calmMotion?i/5:(time*.9+i*.2)%1,x=s>0?LEFT+t*380:RIGHT-t*380,y=52+i*11;for(const [w,c] of [[6,0],[3,3]]){ctx.strokeStyle=T[c];ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+s*(18+i%2*10),y);ctx.stroke()}}
  for(let i=0;i<3;i++){const x=210+s*(i*20-20+(calmMotion?0:time*50%20)),y=DANGER+30;for(const [w,c] of [[9,0],[4.5,3]]){ctx.strokeStyle=T[c];ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x-s*5,y-9);ctx.lineTo(x+s*4,y);ctx.lineTo(x-s*5,y+9);ctx.stroke()}}}
 return make({hp:1,say:['¡EMPUJA EL BLOQUE!','¡AGUANTA LA VENTISCA!'],enter,clear,acts:[lift,shove,storm],top,danger:()=>gale?[thorns()]:[],
  aims:(e,n)=>n===1&&ball?[ball]:n===2&&block?[block]:[e],extra:{get ball(){return ball},get block(){return block},get gale(){return gale}}})})();
