/* Reina Araña: teje. Enreda al héroe y obliga a elegir a qué disparar. Tres actos, uno por vida.
   1 El nido: tres huevos la protegen; rotos todos, se abre. Los que maduran sueltan arañas. Lanza telas: quien queda
     preso tiene un instante para soltarse antes de que caiga el veneno.
   2 El hilo: se cuelga de la muralla y salta a morder. Hay que cortar el hilo a bolazos para que caiga.
   3 La red: deja telas que frenan allí donde estaba el héroe y lanza veneno en ráfaga; después queda agotada. */
const SpiderQueen=(()=>{
 const {hard,act,pain,climbed,T,box,stripe}=Duel,NEST=12,WEB=44;
 let eggs=[],shots=[],webs=[],thread=null,trapped=0;
 const drops=()=>35+9*hard();
 function clear(){eggs=[];shots=[];webs=[];thread=null;trapped=0}
 function setup(e){clear();Duel.reset();Object.assign(e,{lives:3,m:'nest',q:.8,w:2.4,n:0});e.max*=.9;e.hp=e.max}
 const open=e=>e.arrived&&e.open>0;
 function guard(e,direct){if(e.grace>0)return 0;return open(e)?direct?1:2.7:direct?.4:.06}
 function turn(e){for(const a of eggs)a.dead=true;clear();Object.assign(e,{m:act(e)===2?'climb':'weave',q:1.5,n:0,open:0});if(act(e)===3)gems.push({x:210,y:DANGER+70,age:0,phase:0,gone:false,rare:'heal'});return act(e)===2?'¡CORTA EL HILO!':'¡CUIDADO CON LA RED!'}
 function unlock(e,t){e.open=Math.max(e.open||0,t);rings.push({x:e.x,y:e.y,r:e.r*2,t:.4,max:.4,c:'#ffe08a'});sound(620,.05,.2);addLabel(e.x,e.y-e.r-14,'¡Ahora!','explosive')}
 // Avisa en la muralla y cae al cabo de `t`. Tela: atrapa. Veneno: quita un corazón.
 function spit(e,kind,x,t,w){shots.push({kind,x:clamp(x,LEFT+20,RIGHT-20),w,t,all:t,sx:e.x,sy:e.y-24});sound(kind==='web'?420:250,.05,.18)}
 function fly(e,dt){for(const s of shots){s.t-=dt;if(s.t>0)continue;s.done=true;const hit=Math.abs(gunX-s.x)<s.w;
   if(s.kind==='web'){particle(s.x,DANGER-6,'#ffe08a',6);if(act(e)===3)webs.push({x:s.x,w:WEB,t:7.5});if(hit&&act(e)===1&&trapped<=0){trapped=.75;cannonFreeze=Math.max(cannonFreeze,.75);sound(120,.08,.2);spit(e,'venom',gunX,1.75-.2*hard(),drops())}}
   else{shake=.3;sound(70,.1,.3);for(let i=0;i<7;i++)chip(s.x,DANGER-8,3.5+i*.35,130+i%3*30,4);if(hit){pain();if(state==='end')return}}}
  shots=shots.filter(s=>!s.done)}
 // ---- Acto 1 ----
 const SPOTS=[[-140,-78],[140,-78],[-140,46],[140,46],[-64,-142],[64,-142]];
 function lay(e){const s=[...SPOTS].sort(()=>Math.random()-.5),pick=[s.find(p=>p[0]<0),s.find(p=>p[0]>0)];pick.push(s.find(p=>!pick.includes(p)));
  for(const [dx,dy] of pick){const a=spawn('mini',e.y+dy,e.x+dx);Object.assign(a,{x:e.x+dx,y:e.y+dy,hx:e.x+dx,hy:e.y+dy,owner:e,fruit:1,r:19,max:damage*(1.8+hard()),reinforcement:true,paint,age:9,hatch:NEST-3*hard()});a.hp=a.max;eggs.push(a)}sound(300,.06,.22);e.m='guard'}
 function brood(a,dt){a.x=a.hx;a.y=a.hy;a.kx=a.ky=0;a.hatch-=dt;if(a.hatch>0)return;a.dead=true;particle(a.x,a.y,'#ffe08a',10);sound(520,.06,.2);for(const d of [-1,1]){const k=spawn('crab',a.y,clamp(a.x+d*17,30,390));k.reinforcement=true;k.max*=.3;k.hp=k.max}}
 // ---- Acto 2 ----
 const CUTS=()=>5+Math.round(3*hard()),biteW=()=>44+8*hard();
 function hang(e){const s=gunX<210?1:-1,ax=210+s*(35+Math.random()*75);thread={ax,cut:0,need:CUTS(),swing:0,from:e.x};e.m='hang';e.q=2.2;e.sy=e.y;e.k=0}
 const hangY=()=>DANGER+168;
 function snap(e){e.m='fall';e.v=0;thread=null;shots=[];sound(900,.05,.2);shake=.2}
 // Una bola corta una hebra al cruzar el hilo (la pesada del Guerrero, dos); la misma no repite hasta alejarse un momento.
 function saw(e){const x1=thread.ax,y1=DANGER,x2=e.x,y2=e.y-e.r*.7,L=(x2-x1)**2+(y2-y1)**2;for(const b of balls){if(b.captured||time-(b.sawAt??-9)<.35)continue;const k=clamp(((b.x-x1)*(x2-x1)+(b.y-y1)*(y2-y1))/L,0,1);if(k<.12||Math.hypot(b.x-x1-(x2-x1)*k,b.y-y1-(y2-y1)*k)>b.r+6)continue;b.sawAt=time;thread.cut+=b.style==='impact'?2:1;thread.hit=time;particle(b.x,b.y,'#ffe08a',5);sound(560+thread.cut*70,.035,.09);if(thread.cut>=thread.need)return snap(e)}}
 function dangle(e,dt,v){
  if(e.m==='climb'){if((e.q-=v)<=0)hang(e);return}
  if(e.m==='fall'){e.v+=900*dt;e.y=Math.min(bossStopY(),e.y+e.v*dt);if(e.y>=bossStopY()){e.m='climb';e.q=5-1.2*hard();e.rise=0;shake=.5;sound(52,.16,.5);for(const d of [-1,1])smoke(e.x+d*36,e.y+e.r,14);unlock(e,e.q)}return}
  if(e.m==='hang'){thread.swing+=v;e.k=Math.min(1,e.k+v/1.1);const k=e.k*e.k*(3-2*e.k);e.x=thread.from+(thread.ax-thread.from)*k+(calmMotion?.5:1)*Math.sin(thread.swing*1.5)*46*k;e.y=e.sy+(hangY()-e.sy)*k;if(e.k<1)return;saw(e);if(e.m!=='hang')return;
   if((e.q-=v)<=0){e.m='aim';e.q=1.15-.3*hard();thread.zx=clamp(gunX,40,380);sound(170,.08,.35)}return}
  if(e.m==='aim'){e.x+=clamp(thread.zx-e.x,-40*v,40*v);saw(e);if(e.m!=='aim')return;if((e.q-=v)<=0){e.m='bite';e.q=.55;e.bx=e.x;e.by=e.y;e.hitAt=false;sound(230,.07,.3)}return}
  if(e.m==='bite'){e.q-=dt;const k=1-Math.max(0,e.q)/.55,u=k<.4?k/.4:1-(k-.4)/.6;e.x=e.bx+(thread.zx-e.bx)*u;e.y=e.by+(DANGER+22-e.by)*u;if(k>=.4&&!e.hitAt){e.hitAt=true;shake=.35;sound(80,.1,.35);if(Math.abs(gunX-thread.zx)<biteW()){pain();if(state==='end')return}}if(e.q<=0){e.m='hang';e.q=2.3-.8*hard();e.k=0;thread.from=e.x;e.sy=e.y}}}
 // ---- Acto 3 ----
 function weave(e,dt,v){for(const w of webs)w.t-=dt;webs=webs.filter(w=>w.t>0);if(webs.some(w=>Math.abs(gunX-w.x)<w.w))cannonSlow=Math.max(cannonSlow,.12);
  if(open(e)||(e.q-=v)>0)return;const burst=3+Math.round(hard());
  // Tela donde está el héroe, después veneno siguiéndolo, y descanso.
  if(e.n===0){spit(e,'web',gunX,1.1,WEB);if(webs.length>2)webs.shift();e.q=1.5-.25*hard();e.n=1}
  else if(e.n<=burst){spit(e,'venom',gunX,1.5-.45*hard(),drops());e.q=1.2-.4*hard();e.n++}
  else{e.n=0;e.q=.9;unlock(e,3.8-.8*hard())}}
 function motion(e,dt){Duel.tick(dt);trapped=Math.max(0,trapped-dt);const n=act(e),v=dt*(e.frozen>0?.5:1);if(e.open>0)e.open-=dt;
  fly(e,dt);if(state==='end')return;
  if(n===2)return dangle(e,dt,v);
  if(!(e.open>0))e.rise+=1.8*v;e.x+=clamp(210+(calmMotion?0:Math.sin(time*.8)*(n===3?70:16))-e.x,-70*dt,70*dt);const y=bossStopY()-e.rise;e.y+=clamp(y-e.y,-150*dt,150*dt);if(climbed(e)&&state==='end')return;
  if(n===3)return weave(e,dt,v);
  for(const a of eggs)if(!a.dead)brood(a,v);
  const left=eggs.filter(a=>!a.dead);if(e.m==='guard'&&!left.length){const broke=eggs.some(a=>a.hatch>0);eggs=[];e.m='nest';e.q=broke?6.2-1.2*hard():1.2;if(broke)unlock(e,e.q-.2)}else eggs=left;
  if(e.m==='nest'&&(e.q-=v)<=0)lay(e);
  if(!(e.open>0)&&(e.w-=v)<=0){spit(e,'web',gunX,1.25-.3*hard(),WEB);e.w=4.4-1.2*hard()}}
 function crack(e){if(act(e)===1){for(const a of eggs)a.dead=true;eggs=[];e.m='nest';e.q=3.2}if(act(e)===2){if(thread&&e.m!=='bite')return snap(e);if(e.m==='bite'||e.m==='fall')return}shots=[];unlock(e,2.8)}
 function danger(e){const o=shots.map(s=>({x:s.x,w:s.w,t:s.t,lock:true}));if(act(e)===2&&(e.m==='aim'||e.m==='bite'&&!e.hitAt))o.push({x:thread.zx,w:biteW(),t:e.m==='aim'?e.q+.22:e.q-.33,lock:true});return o}
 // A qué conviene apuntar (lo usan las pruebas).
 const aims=e=>open(e)?[e]:act(e)===1?eggs:thread&&e.k>=1?[{x:thread.ax+(e.x-thread.ax)*.6}]:[];
 // ---- Dibujo ----
 const line=(x1,y1,x2,y2,w,c)=>{ctx.strokeStyle=T[c];ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke()};
 // Telaraña redonda: radios y dos anillos, clara con borde oscuro.
 function web(x,y,r,flat=1,thin=0){for(const [w,c] of thin?[[4.5,0],[1.8,3]]:[[6,0],[2.6,3]]){ctx.strokeStyle=T[c];ctx.lineWidth=w;ctx.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4+.2;ctx.moveTo(x,y);ctx.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r*flat)}for(const q of thin?[.8]:[.5,.88])for(let i=0;i<=8;i++){const a=i*Math.PI/4+.2,X=x+Math.cos(a)*r*q,Y=y+Math.sin(a)*r*q*flat;i?ctx.lineTo(X,Y):ctx.moveTo(X,Y)}ctx.stroke()}}
 function paint(a){const k=1-a.hatch/NEST,ripe=a.hatch<2.5,s=ripe&&!calmMotion?Math.sin(time*38)*2:0,x=a.x+s,y=a.y,h=a.r+4+(a.hit>.12?2:0),w=a.r-1;ellipse(x,y,w+3,h+3,T[3]);ellipse(x,y,w,h,T[0]);ellipse(x,y,w-3,h-3,T[ripe&&!calmMotion&&Math.floor(time*8)%2?3:2]);ellipse(x-5,y-8,4,5,T[3]);
  // Grietas conforme madura.
  ctx.strokeStyle=T[0];ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(x-9,y+1);ctx.lineTo(x-4,y-3);ctx.lineTo(x+1,y+3);if(k>.45){ctx.lineTo(x+6,y-3);ctx.lineTo(x+11,y+2)}if(ripe){ctx.moveTo(x+1,y+3);ctx.lineTo(x-3,y+12)}ctx.stroke();
  box(0,x-17,y+h+4,34,7);box(3,x-15,y+h+6,30*Math.max(0,a.hp/a.max),3);return true}
 function under(e){if(act(e)===1&&!open(e))for(const a of eggs)if(!a.dead)for(const [w,c] of [[5,3],[2,0]])line(e.x,e.y,a.x,a.y,w,c)}
 function top(e){
  for(const w of webs){const f=Math.min(1,w.t*2,(7.5-w.t)*5);web(w.x,DANGER-4,w.w*f,.42)}
  if(thread&&e.m!=='fall'){const y2=e.y-e.r*.7,q=time-(thread.hit??-9)<.12&&!calmMotion?3:0,mx=(thread.ax+e.x)/2+q,my=(DANGER+y2)/2,left=thread.need-thread.cut;
   for(const [w,c] of [[left>2?9:7,0],[left>2?5:3,3]]){ctx.strokeStyle=T[c];ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(thread.ax,DANGER-2);ctx.quadraticCurveTo(mx,my,e.x,y2);ctx.stroke()}
   web(thread.ax,DANGER-2,20,.5);
   // Hebras que faltan por cortar, junto al hilo.
   if(e.k>=1||e.m!=='hang'){const n=thread.need,x0=clamp(mx+16,20,400-n*9);box(0,x0-3,my-7,n*9+4,14);for(let i=0;i<n;i++)box(i<left?3:1,x0+i*9,my-4,6,8)}}
  if(e.m==='aim'&&thread)stripe(thread.zx-biteW(),biteW()*2,e.q<.6);
  for(const s of shots){const venom=s.kind==='venom',k=1-s.t/s.all;if(venom)stripe(s.x-s.w,s.w*2,s.t<.55);else for(const [w,c] of [[5,0],[2.4,3]]){ctx.strokeStyle=T[c];ctx.lineWidth=w;ctx.setLineDash([9,6]);ctx.beginPath();ctx.ellipse(s.x,DANGER-1,s.w,13,0,0,7);ctx.stroke();ctx.setLineDash([])}
   const x=s.sx+(s.x-s.sx)*k,y=s.sy+(DANGER-6-s.sy)*k-Math.sin(k*Math.PI)*34;if(venom){circle(x,y,12,T[3]);circle(x,y,10,T[0]);circle(x,y,6.5,T[1]);circle(x-3,y-3,2.6,T[3])}else web(x,y,15)}
  if(trapped>0||cannonFreeze>0){web(gunX,HERO_Y-32,38,1,1);if(!calmMotion&&trapped>0)box(3,gunX-17,HERO_Y-4,34*trapped/.75,4)}}
 return {setup,open,guard,struck(){},turn,motion,crack,danger,under,top,aims,hidden:()=>false,act,get eggs(){return eggs},get shots(){return shots},get webs(){return webs},get thread(){return thread},get trapped(){return trapped}};
})();
