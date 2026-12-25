/* Rey Slime: un duelo en tres actos, uno por vida. Siempre se avisa antes de golpear y siempre se puede esquivar.
   1 La corte: las crías lo protegen; escupe baba que deja charcos en la muralla (dentro vas lento).
   2 El salto: salta fuera de la pantalla, su sombra sigue al héroe, se queda quieta y cae. Si te pilla, un corazón.
     Después queda aplastado en el tablero: es el momento de pegarle.
   3 Partido en dos: las mitades se turnan para saltar; si no caen las dos en poco rato, la primera vuelve. */
const SlimeKing=(()=>{
 const HALF_R=31,REFORM=10,WAVES=[.68,.36];
 let puddles=[],blobs=[],safe=0;
 // 0 en el primer mundo (se aprende) y 1 a partir del sexto.
 const hard=()=>clamp(Math.floor(time/ROOM_TIME)/5,0,1),act=e=>4-clamp(e.lives,1,3);
 const kids=e=>enemies.filter(a=>!a.dead&&a.owner===e&&!a.half),halves=e=>enemies.filter(a=>!a.dead&&a.owner===e&&a.half);
 const leapOf=half=>({track:half?.85:1.05,lock:(half?.88:.98)-.36*hard(),speed:(half?125:140)+95*hard(),wide:(half?38:50)+8*hard(),stuck:(half?1.8:3.5)-.4*hard()});
 function setup(e){puddles=[];blobs=[];safe=0;Object.assign(e,{lives:3,m:'walk',q:1.6,wave:0,leaps:0,gone:0});e.max*=1.15;e.hp=e.max}
 const open=e=>e.arrived&&!e.phased&&(e.open>0||act(e)===1&&!kids(e).length||act(e)===2&&e.m==='stuck');
 function guard(e,direct){if(e.ending)return 1;if(e.grace>0||e.phased)return 0;return open(e)?direct?1:act(e)===1?2.8:2.6:direct?.4:.06}
 function brood(e,n){for(let i=0;i<n;i++){const d=n===1?0:i/(n-1)*2-1,a=spawn('mini',e.y-20,clamp(e.x+d*46,30,390));Object.assign(a,{owner:e,kin:1,age:0,side:d||(i%2?1:-1),hp:e.max*.035,max:e.max*.035,r:14,reinforcement:true})}sound(300,.05,.2)}
 function struck(e){if(act(e)!==1||e.hp<=0||!e.arrived)return;if(e.wave<=WAVES.length&&e.wave>0&&e.hp/e.max<WAVES[e.wave-1]&&!kids(e).length){e.wave++;if(hard()||e.wave<3)brood(e,e.wave+1)}}
 // Cambio de acto (lo llama revive al perder una vida).
 function turn(e){puddles=[];blobs=[];Object.assign(e,{m:'walk',q:1.5,phased:false,leaps:0,bossWind:0});
  if(act(e)===3){gems.push({x:210,y:DANGER+70,age:0,phase:0,gone:false,rare:'heal'});e.phased=true;for(const s of [-1,1])cut(e,s,1)}
  return act(e)===2?'¡ESQUIVA SU SOMBRA!':'¡SE PARTE EN DOS!'}
 function cut(e,s,k){const h=spawn('mini',e.y,clamp(e.x+s*50,LEFT+HALF_R,RIGHT-HALF_R));Object.assign(h,{owner:e,half:1,side:s,skin:'b:tar',r:HALF_R,max:e.max*.5,hp:e.max*.5*k,m:'walk',q:s<0?1.6:3.9,rise:e.rise||0,reinforcement:true,patrol:s});particle(h.x,h.y,'#b7e778',18);return h}
 // Un golpe sobre la muralla. Tras recibir uno hay un respiro.
 function smash(x,wide){shake=.55;sound(48,.17,.5);sound(120,.08,.2);rings.push({x,y:DANGER-6,r:wide*1.7,t:.45,max:.45,c:'#ffe08a'});for(const d of [-1,1])for(let i=0;i<4;i++)chip(x+d*wide*.5,DANGER-8,d<0?3.6+i*.25:-.45-i*.25,150+i*25,4);
  puddles.push({x,w:wide*.8,t:2.6});if(Math.abs(gunX-x)<wide&&safe<=0)pain()}
 function pain(){safe=2.4;life-=1;Relics.phoenix();flash=.3;breach=.55;Chip.fx('life');addLabel(gunX,DANGER+26,'-1','heart');if(life<=0)return finish(false);power=Math.min(100,power+25)}
 function climbed(b){if(b.y-b.r>=DANGER)return false;b.rise=0;b.y=bossStopY();if(safe<=0)pain();shake=.5;return true}
 function leap(b,dt,o){const next=(m,q)=>{b.m=m;b.q=q;return true};b.q-=dt;
  if(b.m==='track')b.zx=clamp(b.zx+clamp(gunX-b.zx,-o.speed*dt,o.speed*dt),LEFT+20,RIGHT-20);
  if(b.q>0)return;
  if(b.m==='crouch'){b.phased=true;b.zx=b.x;sound(420,.07,.3);for(const d of [-1,1])smoke(b.x+d*24,b.y+b.r,12);return next('up',.34)}
  if(b.m==='up')return next('track',o.track);
  if(b.m==='track'){sound(880,.05,.09);return next('lock',o.lock)}
  if(b.m==='lock'){smash(b.zx,o.wide);return next('land',.3)}
  if(b.m==='land')return next('drop',.3);
  if(b.m==='drop'){b.phased=false;b.x=clamp(b.zx,LEFT+b.r,RIGHT-b.r);shake=.3;sound(70,.12,.3);particle(b.x,b.y+b.r,'#b7e778',14);return next('stuck',o.stuck)}
  if(b.m==='stuck')return next('walk',b.half?2.2:1.5)}
 const busy=b=>b.m!=='walk';
 function clear(b){for(const p of pegs)if(p.fixed&&!p.broken&&p.y<FLOOR&&Math.hypot(p.x-b.x,p.y-b.y)<b.r+p.r)breakPeg(p)}
 function motion(e,dt){
  const v=dt*(e.frozen>0?.5:1),stop=bossStopY(),n=act(e);safe=Math.max(0,safe-dt);
  for(const p of puddles){p.t-=dt;if(Math.abs(gunX-p.x)<p.w)cannonSlow=Math.max(cannonSlow,.3)}puddles=puddles.filter(p=>p.t>0);
  for(const b of blobs){b.k+=dt/b.fly;if(b.k>=1){puddles.push({x:b.to,w:34,t:4.6});sound(200,.05,.15);particle(b.to,DANGER-8,'#b7e778',10);if(Math.abs(gunX-b.to)<34)cannonSlow=1.6}}blobs=blobs.filter(b=>b.k<1);
  if(e.open>0)e.open-=dt;
  if(n===3)return split(e,v,stop);
  if(n===1&&!e.wave){e.wave=1;brood(e,2)}
  if(n===1&&!(e.open>0))e.rise+=2.4*v;if(n===2)e.rise=Math.max(0,e.rise-16*v);
  e.y=stop-e.rise;if(climbed(e)&&state==='end')return;
  if(!busy(e)){
   e.bossPatrol+=v;const goal=210+Math.sin(e.bossPatrol*.7)*(n===1?115:85),m=100*v;e.x+=clamp(goal-e.x,-m,m);
   if(e.bossWind>0){e.bossWind-=v;if(e.bossWind<=0){e.bossWind=0;e.q=3.6-hard();const many=hard()>.3?[-66,0,66]:e.wave>1?[-38,38]:[0];for(const d of many)blobs.push({x:e.x,y:e.y-e.r*.6,to:clamp(e.bossLockedX+d,LEFT+30,RIGHT-30),k:0,fly:.85});sound(260,.06,.22)}return}
   e.q-=v;if(e.q>0)return;
   if(n===1){e.bossWind=.75;e.bossLockedX=gunX;sound(480,.04,.15)}else{e.m='crouch';e.q=.65;e.again=hard()>0&&e.hp<e.max*.5&&!e.leaps;sound(150,.08,.4)}
   return}
  const was=e.m;leap(e,v,leapOf(false));if(state==='end')return;
  // Con media vida menos encadena dos saltos antes de quedar aplastado.
  if(was==='land'&&e.m==='drop'&&e.again&&!e.leaps){e.leaps=1;e.m='up';e.q=.34;e.x=e.zx}
  if(was==='stuck'&&e.m==='walk')e.leaps=0}
 function split(e,v,stop){let list=halves(e);e.y=stop;
  if(!list.length){e.ending=true;e.phased=false;e.lives=1;e.x=e.lastX||e.x;e.y=e.lastY||e.y;hurt(e,1e12,null,null,true);return}
  if(list.length===1){const h=list[0];e.gone+=v;if(e.gone>=REFORM){e.gone=0;e.x=h.x;e.y=h.y;cut(e,h.side<0?1:-1,.5);announce='¡HA VUELTO!';hordeAlert=1.6;sound(240,.07,.3)}}else e.gone=0;
  for(const h of list){h.age=9;h.hit=Math.max(0,h.hit);const w=v*(h.frozen>0?.5:1);h.rise+=busy(h)?0:2.2*w;h.y=stop-h.rise;if(climbed(h)&&state==='end')return;clear(h);
   if(busy(h)){leap(h,w,leapOf(true));if(state==='end')return}
   else{h.patrol+=w;const goal=list.length>1?210+h.side*92+Math.sin(h.patrol)*48:210+Math.sin(h.patrol*.9)*130,m=95*w;h.x=clamp(h.x+clamp(goal-h.x,-m,m),LEFT+h.r,RIGHT-h.r);h.q-=w;if(h.q<=0){if(list.some(o=>o!==h&&busy(o)&&o.m!=='stuck'))h.q=.4;else{h.m='crouch';h.q=.55;sound(170,.07,.35)}}}
   e.lastX=h.x;e.lastY=h.y}
  e.hp=Math.max(1,list.reduce((s,h)=>s+Math.max(0,h.hp),0))}
 function crack(e){const n=act(e);if(n===3)return;if(n===1){for(const a of kids(e))a.dead=true;e.open=2.6}else if(!e.phased){e.q=Math.max(2.6,e.m==='stuck'?e.q:0);e.m='stuck'}if(!e.phased)addLabel(e.x,e.y-e.r-14,'¡Guardia rota!','explosive')}
 // ---- Dibujo ----
 const T=['#102c20','#35603b','#8bac50','#c7d98b'],box=(c,x,y,w,h)=>{ctx.fillStyle=T[c];ctx.fillRect(x,y,w,h)};
 const air=e=>[e,...halves(e)].filter(b=>b.phased&&b.m&&b.m!=='walk'&&!(b===e&&act(e)===3));
 // Zonas peligrosas ahora mismo: x, medio ancho y segundos que faltan (también lo usan las pruebas).
 function danger(e){return air(e).filter(b=>b.m==='track'||b.m==='lock').map(b=>{const o=leapOf(!!b.half);return {x:b.zx,w:o.wide,t:b.m==='lock'?b.q:b.q+o.lock,lock:b.m==='lock'}})}
 function under(e){for(const b of [e,...halves(e)]){if(b.phased||!b.m)continue;if(b.m==='stuck'){const w=b.r*1.35;ellipse(b.x,b.y+b.r-1,w+3,13,T[0]);ellipse(b.x,b.y+b.r-1,w,10,T[2]);ellipse(b.x-w*.3,b.y+b.r-3,w*.35,3,T[3])}
   if(b.m==='crouch')for(const d of [-1,1])for(let i=0;i<3;i++){const y=b.y+b.r-6-i*13-(calmMotion?0:time*50%13);box(0,b.x+d*(b.r+13)-5,y,10,5);box(3,b.x+d*(b.r+13)-3,y+1,6,3)}}}
 function puddle(p){const k=Math.min(1,p.t*2,1),w=p.w*k,y=DANGER+3;ellipse(p.x,y,w+3,9,T[0]);ellipse(p.x,y,w,6.5,T[2]);ellipse(p.x-w*.35,y-2,w*.3,2,T[3]);for(let i=0;i<3;i++){const x=p.x+(i-1)*w*.55,h=7+i*5%8;box(0,x-4,y+3,9,h+3);box(2,x-2.5,y+3,6,h)}if(!calmMotion){const b=(time*1.4+p.x)%1;circle(p.x+w*.4,y-2-b*5,2.5,T[3],T[0],1.5)}}
 function top(e){
  for(const p of puddles)puddle(p);
  for(const b of blobs){const x=b.x+(b.to-b.x)*b.k,y=b.y+(DANGER-4-b.y)*b.k-Math.sin(b.k*Math.PI)*46;ellipse(b.to,DANGER+4,34*(.4+.6*b.k),6,null,T[0],2.5);circle(x,y,13,T[0]);circle(x,y,10.5,T[2]);circle(x-3,y-3,3.5,T[3])}
  const art=window.cartoonArt,k=canvas.width/W;
  for(const b of air(e)){const o=leapOf(!!b.half);
   if(b.m==='track'||b.m==='lock'){const lock=b.m==='lock',grow=lock?1:clamp(1-b.q/o.track,.25,1),x0=b.zx-o.wide,w=o.wide*2,on=calmMotion||Math.floor(time*(lock?14:6))%2===0;
    // Franja rayada en la muralla: ahí va a caer.
    ctx.save();ctx.beginPath();ctx.rect(x0,DANGER-3,w,15);ctx.clip();box(lock&&on?3:0,x0,DANGER-3,w,15);ctx.fillStyle=T[lock&&on?0:3];for(let x=-20+(calmMotion?0:time*40%20);x<w+20;x+=20){ctx.beginPath();ctx.moveTo(x0+x,DANGER+12);ctx.lineTo(x0+x+10,DANGER+12);ctx.lineTo(x0+x+20,DANGER-3);ctx.lineTo(x0+x+10,DANGER-3);ctx.fill()}ctx.restore();
    for(const s of [x0,x0+w-4])for(let y=44;y<DANGER-3;y+=14){box(0,s-1,y-1,6,10);box(lock||on?3:2,s,y,4,8)}
    ellipse(b.zx,HERO_Y-3,o.wide*.8*grow,8*grow,T[0]);
    if(lock)for(let i=0;i<2;i++){const y=50+i*13+(calmMotion?0:(1-b.q/o.lock)*18);for(const [g,c] of [[3,0],[0,3]]){ctx.fillStyle=T[c];ctx.beginPath();ctx.moveTo(b.zx-13-g,y-g);ctx.lineTo(b.zx+13+g,y-g);ctx.lineTo(b.zx,y+12+g);ctx.fill()}}}
   let x=b.zx,y=null;if(b.m==='up'){const q=1-b.q/.34;x=b.x;y=b.y-(b.y+90)*q*(.4+.6*q)}else if(b.m==='lock'&&b.q<.14)y=DANGER-b.r-(b.q/.14)*170;else if(b.m==='land')y=DANGER-b.r+4;else if(b.m==='drop')y=DANGER-b.r+4+(b.y-DANGER+b.r-4)*(1-b.q/.3)**2;
   if(y!==null&&art?.pocket){const id=enemyKey(b),f=Object.assign(Object.create(b),{x,phased:false});figureOf(art,id,f,Pocket.feet(art,id,y,b.r,k),k)}}
  // Cuenta atrás para que vuelva la mitad caída.
  if(act(e)===3&&e.gone>0){const h=halves(e)[0];if(h&&!h.phased){const w=52,y=h.y-h.r-22;box(0,h.x-w/2-3,y-3,w+6,11);box(1,h.x-w/2,y,w,5);box(3,h.x-w/2,y,w*(1-e.gone/REFORM),5)}}}
 const hidden=e=>e.phased;
 return {setup,open,guard,struck,turn,motion,crack,danger,under,top,hidden,act,halves,kids,get puddles(){return puddles}};
})();
