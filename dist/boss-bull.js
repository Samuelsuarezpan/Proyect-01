/* Minotauro: hay que provocarlo. 1 Embestida: carga hacia la columna del héroe; solo se aturde si se estrella contra el
   escudo de hierro, así que hay que esperarlo allí y apartarse. 2 Hacha: la clava y la arrastra hacia un lado; hay que
   quedarse detrás, y mientras no la tiene está indefenso. 3 Terremoto: una ola recorre la muralla y se cruza justo
   detrás de cada golpe; después embiste. */
const Minotaur=(()=>{
 const {hard,pain,T,box,poly,strike,stripe,make,shard}=Duel,W2=50,LANES=6,laneW=()=>(RIGHT-LEFT)/LANES;
 let iron=null,axe=null,wave=null;
 const clear=()=>{axe=null;wave=null};
 const place=()=>{const o=[78,210,342].filter(x=>!iron||Math.abs(x-iron.x)>40);iron={x:o[Math.floor(Math.random()*o.length)],t:time}};
 function enter(e,n){clear();e.soft=false;e.n=0;if(n!==2){if(!iron||n===1&&e.m!=='walk')place()}else iron=null;e.m=n===2?'grip':n===3?'stomp':'walk';e.q=n===3?1:1.7}
 // ---- Embestida ----
 function charge(e,dt,v,after){
  if(e.m==='walk'){if(Duel.climb(e,dt,60)&&state==='end')return;if((e.q-=v)<=0){e.m='aim';e.q=2-.6*hard();e.zx=gunX;sound(95,.08,.4)}return}
  if(e.m==='aim'){e.q-=v;if(e.q>.85-.15*hard())e.zx+=clamp(clamp(gunX,LEFT+30,RIGHT-30)-e.zx,-260*v,260*v);e.x+=clamp(e.zx-e.x,-170*v,170*v)+(calmMotion?0:Math.sin(time*50)*.8);if(e.q<=0){e.m='rush';e.fy=e.y;e.q=.3;sound(70,.1,.4)}return}
  if(e.m==='rush'){e.q-=dt;const k=clamp(1-e.q/.3,0,1),to=DANGER+e.r*.8;e.x+=(e.zx-e.x)*Math.min(1,dt*14);e.y=e.fy+(to-e.fy)*k*k;if(k<1)return;
   shake=.6;sound(48,.18,.55);for(const d of [-1,1])smoke(e.x+d*30,DANGER+14,14);const clang=iron&&Math.abs(e.zx-iron.x)<44;
   if(Math.abs(gunX-e.zx)<W2){pain();if(state==='end')return}
   if(clang){for(let i=0;i<10;i++)chip(iron.x,DANGER+6,3.6+i*.3,170,4);sound(1200,.08,.3);iron=null;e.rise=0;Minotaur.unlock(e,5.4-hard(),'¡Aturdido!');return}
   e.m='back';e.q=.7;return}
  if(e.m==='back'){Duel.climb(e,dt,0);if((e.q-=v)<=0){e.q=1.6-.7*hard();e.m='walk';if(after)after()}}}
 // ---- Hacha ----
 function throwAxe(e,dt,v){
  if(Duel.climb(e,dt,30)&&state==='end')return;
  if(e.m==='grip'){if((e.q-=v)>0)return;const x=clamp(gunX,60,360),free=hard()>.5&&x>150&&x<270,s=free?(Math.random()<.5?-1:1):x>210?1:-1;axe={x,s,t:1.6-.4*hard(),all:1.6-.4*hard(),m:'fly',back:hard()>.3};e.m='out';sound(180,.07,.3);return}
  if(!axe)return;
  if(axe.m==='fly'){axe.t-=v;if(axe.t<=0){axe.m='drag';shake=.35;sound(60,.12,.4);e.soft=true}}
  else if(axe.m==='drag'){axe.x+=axe.s*(165+75*hard())*v;if(axe.s>0?axe.x>RIGHT-18:axe.x<LEFT+18){axe.m='stay';axe.t=1.3}}
  else if(axe.m==='stay'){if((axe.t-=v)<=0){axe.m='home';axe.t=.6;axe.fx=axe.x}}
  else if((axe.t-=v)<=0){axe=null;e.soft=false;e.m='grip';e.q=1.5-.5*hard();return}
  if(axe.m==='drag'&&Math.abs(gunX-axe.x)<34)pain()}
 const reach=()=>{const a=axe.x-axe.s*40,b=axe.s>0?RIGHT:LEFT;return {x:(a+b)/2,w:Math.abs(b-a)/2}};
 // ---- Terremoto ----
 function quake(e,dt,v){
  if(e.m!=='stomp'&&e.m!=='roll')return charge(e,dt,v,()=>{e.m='stomp';e.q=.8});
  if(Duel.climb(e,dt,0)&&state==='end')return;
  if(e.m==='stomp'){if((e.q-=v)<=0){const s=gunX<210?1:-1,step=.5-.15*hard();wave={s,step,t:1.6-.25*hard(),i:-1};e.m='roll';shake=.4;sound(52,.16,.5)}return}
  wave.t-=v;if(wave.t>0)return;wave.i++;if(wave.i>=LANES){e.n++;wave=null;if(e.n%2===0){if(!iron)place();e.m='walk';e.q=.7}else{e.m='stomp';e.q=.7}return}
  const x=lane(wave.i);wave.t+=wave.step;wave.hit={i:wave.i,t:time};shake=Math.max(shake,.22);sound(66+wave.i*4,.08,.2);for(let i=0;i<4;i++)chip(x,DANGER-6,3.8+i*.6,120,4);if(Math.abs(gunX-x)<laneW()/2+1)pain()}
 const lane=i=>LEFT+laneW()*((wave.s>0?i:LANES-1-i)+.5);
 function danger(e,n){const o=[];if(e.m==='aim'&&e.q<=.9||e.m==='rush')o.push({x:e.zx,w:W2,t:e.m==='aim'?e.q+.3:e.q,lock:true});if(axe&&(axe.m==='fly'||axe.m==='drag'))o.push({...reach(),t:axe.m==='fly'?axe.t:0,lock:true});
  // De la ola solo cuenta lo inmediato: se cruza por detrás.
  if(wave&&wave.i<LANES-1){const t=wave.t;if(t<.7)o.push({x:lane(wave.i+1),w:laneW()/2,t,lock:true})}return o}
 // ---- Dibujo ----
 function blade(x,y,a,q=1){ctx.save();ctx.translate(x,y);ctx.rotate(a);for(const g of [4,0]){const c=g?3:0;box(c,-3-g/2,-24*q-g/2,6+g,48*q+g);for(const s of [-1,1])poly([[s*2,-21*q-g/2],[s*(21*q+g),-27*q-g],[s*(25*q+g),-12*q],[s*(19*q+g),2*q+g],[s*2,-6*q+g/2]],c)}for(const s of [-1,1])poly([[s*5,-18*q],[s*18*q,-22*q],[s*20*q,-12*q],[s*15*q,-3*q],[s*5,-9*q]],2);box(2,-1.5,-20*q,3,40*q);ctx.restore()}
 function top(e,n){
  if(iron&&n!==2&&e.m!=='stomp'&&e.m!=='roll'){const x=iron.x,p=calmMotion?0:Math.sin(time*5)*2,y=DANGER+3;for(const [g,c] of [[4,3],[0,0],[-4,2]])poly([[x-27-g,y-14-g],[x+27+g,y-14-g],[x+27+g,y+6],[x,y+22+g*1.3],[x-27-g,y+6]],c);box(0,x-3,y-14,6,30);box(0,x-24,y-4,48,6);for(const d of [-17,17])circle(x+d,y-9,2.6,T[0]);
   if(e.m==='walk'||e.m==='aim'&&e.q>.9)for(const [g,c] of [[3,0],[0,3]])poly([[x-10-g,y+31+g+p],[x+10+g,y+31+g+p],[x,y+20-g*1.5+p]],c)}
  if(e.m==='aim')stripe(e.zx-W2,W2*2,e.q<.9);
  if(axe){const r=reach(),t=calmMotion?0:time;if(axe.m==='fly'){stripe(r.x-r.w,r.w*2,axe.t<.55,false);const k=1-axe.t/axe.all;blade(e.x+(axe.x-e.x)*k,e.y-40+(DANGER-20-e.y+40)*k-Math.sin(k*Math.PI)*40,t*13);
     for(let i=0;i<3;i++){const x=axe.x+axe.s*(22+i*22+(calmMotion?0:time*50%22)),y=DANGER-22;for(const [w,c] of [[8,0],[4,3]]){ctx.strokeStyle=T[c];ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x-axe.s*5,y-8);ctx.lineTo(x+axe.s*4,y);ctx.lineTo(x-axe.s*5,y+8);ctx.stroke()}}}
   else if(axe.m==='home'){const k=1-axe.t/.6;blade(axe.fx+(e.x-axe.fx)*k,DANGER-16+(e.y-40-DANGER+16)*k,t*13)}
   else{if(axe.m==='drag'){stripe(axe.s>0?axe.x:LEFT,axe.s>0?RIGHT-axe.x:axe.x-LEFT,true,false);for(let i=0;i<4;i++)shard(axe.x-axe.s*(14+i*13),20-i*4,6)}blade(axe.x,DANGER-18,axe.m==='drag'?axe.s*.5+(calmMotion?0:Math.sin(time*40)*.12):axe.s*.3)}}
  if(wave){const w=laneW();for(let i=Math.max(0,wave.i+1);i<LANES;i++){const t=wave.t+(i-wave.i-1)*wave.step;if(wave.i<0||t<1.1)stripe(lane(i)-w/2+2,w-4,t<.4,false)}
   if(wave.hit){const k=1-(time-wave.hit.t)/.3;if(k>0)for(let i=0;i<4;i++)shard(lane(wave.hit.i)-w*.36+i*w*.24,(30+i%2*18)*k,8)}
   if(wave.i<0)for(let i=0;i<4;i++){const x=lane(0)+wave.s*(i*20+(calmMotion?0:time*46%20)),y=DANGER-22;for(const [q,c] of [[8,0],[4,3]]){ctx.strokeStyle=T[c];ctx.lineWidth=q;ctx.beginPath();ctx.moveTo(x-wave.s*5,y-8);ctx.lineTo(x+wave.s*4,y);ctx.lineTo(x-wave.s*5,y+8);ctx.stroke()}}}}
 return make({hp:1,say:['¡QUÉDATE DETRÁS DEL HACHA!','¡CRUZA LA OLA!'],enter,clear,acts:[(e,dt,v)=>charge(e,dt,v),throwAxe,quake],top,danger,busy:e=>e.m==='rush',
  aims:(e,n)=>iron&&n!==2&&(e.m==='walk'||e.m==='aim')?[{x:iron.x,lure:1}]:[e],extra:{get iron(){return iron},get axe(){return axe},get wave(){return wave}}})})();
