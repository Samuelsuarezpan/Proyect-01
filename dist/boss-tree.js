/* Árbol: está enraizado, no persigue; quita sitio. Tres actos, uno por vida.
   1 Raíces: solo se abre acertando sus tres runas marcadas. Brotan raíces en media muralla: hay que ir al hueco.
   2 Fruta: suelta frutas que suben hacia el héroe. Reventadas a tiempo vuelven a él y lo abren; si llegan, explotan.
   3 Zarzas: espinas en toda la muralla menos un hueco que se mueve. Mientras duran, el tronco está abierto. */
const OldTree=(()=>{
 const {hard,act,pain,climbed,T,box,stripe}=Duel,LANES=6,laneW=()=>(RIGHT-LEFT)/LANES,NEED=3;
 let roots=[],fruits=[],marks=[],thorn=null,seeds=[];
 function clear(){roots=[];fruits=[];marks=[];seeds=[];thorn=null}
 function setup(e){clear();Duel.reset();Object.assign(e,{lives:3,q:2,got:0,bored:0});e.max*=1.1;e.hp=e.max}
 const open=e=>e.arrived&&(e.open>0||act(e)===3&&thorn?.m==='live');
 function guard(e,direct){if(e.grace>0)return 0;return open(e)?direct?1:act(e)===3?2.9:2.6:direct?.4:.06}
 function turn(e){clear();Object.assign(e,{q:1.7,got:0,bored:0});if(act(e)===3)gems.push({x:210,y:DANGER+70,age:0,phase:0,gone:false,rare:'heal'});return act(e)===2?'¡DEVUÉLVELE LA FRUTA!':'¡SIGUE EL HUECO!'}
 function unlock(e,t){e.open=Math.max(e.open||0,t);rings.push({x:e.x,y:e.y,r:e.r*2,t:.4,max:.4,c:'#ffe08a'});sound(620,.05,.2);addLabel(e.x,e.y-e.r-14,'¡Se abre!','explosive')}
 // ---- Acto 1 ----
 // Tres runas repartidas por el tablero, por encima del árbol si se puede.
 function pickRunes(e){const free=pegs.filter(p=>p.kind==='normal'&&!p.broken&&p.y>DANGER+20&&p.y<e.y-20&&!marks.includes(p)).sort(()=>Math.random()-.5);
  while(marks.length<NEED-e.got&&free.length){free.sort((a,b)=>Math.min(999,...marks.map(m=>Math.abs(m.x-b.x)))-Math.min(999,...marks.map(m=>Math.abs(m.x-a.x))));marks.push(free.shift())}}
 function rune(e,p){if(act(e)!==1||e.open>0||!e.arrived||!marks.includes(p))return;marks=marks.filter(m=>m!==p);e.got++;arcs.push({x:p.x,y:p.y,x2:e.x,y2:e.y,t:.3});sound(500+e.got*120,.045,.14);particle(p.x,p.y,'#ffe08a',12);
  if(e.got>=NEED){e.got=0;marks=[];unlock(e,6-1.5*hard());shake=.3}}
 // Raíces en la zona del héroe, en una vecina y en otra lejana: siempre queda un hueco al lado.
 function sprout(){const w=laneW(),me=clamp(Math.floor((gunX-LEFT)/w),0,LANES-1),side=me===0?1:me===LANES-1?-1:Math.random()<.5?-1:1,far=[...Array(LANES).keys()].filter(i=>Math.abs(i-me)>1&&i!==me+side*2&&i!==me-side*2),hit=[me,me+side];if(far.length)hit.push(far[Math.floor(Math.random()*far.length)]);wave(hit);
  // Más adelante, una segunda tanda justo donde estaba el hueco.
  if(hard()>0)wave([...Array(LANES).keys()].filter(i=>!hit.includes(i)),.95)}
 function wave(list,later=0){for(const i of list)roots.push({i,x:LEFT+(i+.5)*laneW(),w:laneW()/2,t:1.6-.55*hard()+later,up:0,late:later});sound(150,.07,.35)}
 function growRoots(dt){for(const r of roots){if(r.t>0){r.t-=dt;if(r.t<=0){r.up=.55;shake=.28;sound(75,.1,.3);particle(r.x,DANGER-4,'#ffe08a',8)}continue}r.up-=dt;if(r.up>.12&&Math.abs(gunX-r.x)<r.w-3){pain();if(state==='end')return}}roots=roots.filter(r=>r.t>0||r.up>0)}
 // ---- Acto 2 ----
 function drop(e){const n=2+(hard()>.5?1:0),a=spawn('mini',e.y-e.r-8,clamp(e.x+(fruits.length%2?46:-46),40,380));Object.assign(a,{owner:e,fruit:1,r:17,max:damage*(2+hard()*1.2),reinforcement:true,paint,age:9,to:gunX});a.hp=a.max;fruits.push(a);sound(300,.06,.22);return n}
 const speed=()=>58+26*hard(),BLAST=60;
 function flyFruits(e,dt){for(const a of fruits){
   if(a.dead){if(a.boom)continue;a.boom=1;seeds.push({x:a.x,y:a.y,k:0});sound(700,.05,.15);continue}
   const v=dt*(a.frozen>0?.45:1),left=(a.y-DANGER-4)/speed();if(left>1.15)a.to+=clamp(gunX-a.to,-70*v,70*v);a.lock=left<=1.15;a.left=left;a.x+=clamp(a.to-a.x,-90*v,90*v);a.y-=speed()*v;
   if(a.y<=DANGER+4){a.boom=1;a.dead=true;shake=.5;sound(52,.16,.5);rings.push({x:a.x,y:DANGER-4,r:BLAST*1.6,t:.45,max:.45,c:'#ffe08a'});for(let i=0;i<10;i++)chip(a.x,DANGER-8,3.4+i*.32,160+i%3*30,4);if(Math.abs(gunX-a.x)<BLAST){pain();if(state==='end')return}}}
  fruits=fruits.filter(a=>!a.dead);
  for(const s of seeds){s.k+=dt/.5;if(s.k>=1){shake=.35;sound(60,.12,.35);particle(e.x,e.y-20,'#ffe08a',18);unlock(e,3.2);hurt(e,e.max*.05,null,null,true);if(e.dead||act(e)!==2)return}}seeds=seeds.filter(s=>s.k<1)}
 // ---- Acto 3 ----
 const gap=()=>62-12*hard();
 function brambles(e,dt){const v=dt*(e.frozen>0?.6:1);
  if(!thorn){if((e.q-=v)>0)return;thorn={m:'warn',q:1.9-.3*hard(),cx:clamp(gunX,110,310),dir:gunX<210?1:-1};sound(150,.08,.4);return}
  thorn.q-=v;
  if(thorn.m==='warn'){if(thorn.q<=0){thorn.m='live';thorn.q=7.5;shake=.3;sound(75,.12,.4)}return}
  // El hueco va y viene; con media vida menos, más rápido y a veces cambia de idea.
  const fast=(52+34*hard())*(e.hp<e.max*.5?1.3:1);thorn.cx+=thorn.dir*fast*v;if(thorn.cx<LEFT+gap()+8)thorn.dir=1;if(thorn.cx>RIGHT-gap()-8)thorn.dir=-1;
  if(thorn.q>.3&&Math.abs(gunX-thorn.cx)>gap()){pain();if(state==='end')return}
  if(thorn.q<=0){thorn=null;e.q=2.1-.6*hard()}}
 function motion(e,dt){Duel.tick(dt);const n=act(e),v=dt*(e.frozen>0?.5:1);
  if(e.open>0)e.open-=dt;else if(n<3)e.rise+=1.7*v;if(n===3)e.rise=Math.max(0,e.rise-14*v);
  e.x+=clamp(210-e.x,-60*dt,60*dt);e.y=bossStopY()-e.rise;if(climbed(e)&&state==='end')return;
  if(n===1){growRoots(dt);if(state==='end'||e.open>0)return;marks=marks.filter(p=>!p.broken&&pegs.includes(p));if(marks.length<NEED-e.got){pickRunes(e);if(!marks.length&&(e.bored+=dt)>5){e.bored=0;e.got=0;unlock(e,4)}}
   if((e.q-=v)<=0){sprout();e.q=5.4-2*hard()}}
  else if(n===2){flyFruits(e,dt);if(state==='end'||e.dead||act(e)!==2)return;if((e.q-=v)<=0){const most=hard()>.5?3:2;if(fruits.length<most)drop(e);e.q=2.7-.6*hard()}}
  else brambles(e,dt)}
 function crack(e){if(act(e)===2)for(const a of fruits){a.boom=1;a.dead=true}if(act(e)===3){thorn=null;e.q=3}roots=[];e.got=0;marks=[];unlock(e,2.8)}
 // Zonas donde ahora no se puede estar (dibujo y pruebas).
 function danger(e){const n=act(e);if(n===1){const t=Math.min(...roots.map(r=>r.t>0?r.t:0));return roots.filter(r=>r.t<=t+.5).map(r=>({x:r.x,w:r.w,t:Math.max(0,r.t),lock:true}))}
  if(n===2)return fruits.filter(a=>a.lock).map(a=>({x:a.to,w:BLAST,t:a.left,lock:true}));
  if(thorn){const l=(thorn.cx-gap())/2,r=(thorn.cx+gap()+420)/2;return [{x:l,w:l,t:thorn.m==='warn'?thorn.q:0,lock:true},{x:r,w:420-r,t:thorn.m==='warn'?thorn.q:0,lock:true}]}return []}
 // ---- Dibujo ----
 const tri=(x,y,w,h,g,c)=>{ctx.fillStyle=T[c];ctx.beginPath();ctx.moveTo(x-w-g,y+g);ctx.lineTo(x+w*.25,y-h-g*2);ctx.lineTo(x+w+g,y+g);ctx.fill()};
 // Raíz: púa curva con su lado claro.
 function spike(x,h,w=9){tri(x,DANGER+9,w,h,3,0);tri(x,DANGER+9,w,h,0,2);tri(x-w*.35,DANGER+9,w*.4,h*.7,0,3)}
 function paint(a){const q=a.r+(a.hit>.12?2:0),y=a.y+(calmMotion?0:Math.sin(time*6+a.phase)*1.5);circle(a.x,y,q+2.5,T[3]);circle(a.x,y,q,T[0]);circle(a.x,y,q-3,a.lock&&!calmMotion&&Math.floor(time*12)%2?T[3]:T[2]);circle(a.x-5,y-5,4,T[3]);box(0,a.x-2,y-q-7,4,8);ellipse(a.x+8,y-q-4,8,4,T[0]);ellipse(a.x+8,y-q-4,5,2,T[2]);
  // Cara de enfado: ojos en cuña y colmillos.
  ctx.fillStyle=T[0];for(const d of [-1,1]){ctx.beginPath();ctx.moveTo(a.x+d*2,y+2);ctx.lineTo(a.x+d*11,y-6);ctx.lineTo(a.x+d*9,y+4);ctx.fill()}box(0,a.x-7,y+6,14,5);box(3,a.x-5,y+6,3,3);box(3,a.x+2,y+6,3,3);const w=30;box(0,a.x-w/2-2,y+q+5,w+4,7);box(3,a.x-w/2,y+q+7,w*Math.max(0,a.hp/a.max),3);return true}
 function under(e){if(act(e)===1&&!(e.open>0)&&e.arrived){const t=calmMotion?0:time;
   for(const p of marks){const q=20+Math.sin(t*6)*2.5;for(const [w,c] of [[8,3],[4,0]]){ctx.strokeStyle=T[c];ctx.lineWidth=w;for(let i=0;i<4;i++){const a=t*1.8+i*Math.PI/2;ctx.beginPath();ctx.arc(p.x,p.y,q,a,a+1.05);ctx.stroke()}}}
   for(let i=0;i<NEED;i++){const x=e.x+(i-1)*17,y=e.y+e.r+20;box(3,x-8,y-8,16,16);box(0,x-6,y-6,12,12);if(i<e.got)box(3,x-3,y-3,6,6)}}
  for(const s of seeds){const x=s.x+(e.x-s.x)*s.k,y=s.y+(e.y-20-s.y)*s.k-Math.sin(s.k*Math.PI)*40;circle(x,y,12,T[0]);circle(x,y,9,T[3])}}
 function top(e){
  for(const r of roots){const x0=r.x-r.w+2,w=r.w*2-4;if(r.t>0){if(r.late&&r.t>1.1)continue;const lock=r.t<.6;stripe(x0,w,lock,false);const h=5+(1-Math.min(1,r.t/1.3))*10;for(let i=0;i<3;i++)spike(x0+w*(.2+i*.3),h,6)}
   else{const k=calmMotion?1:Math.min(1,(.55-r.up)*14,r.up*7);for(let i=0;i<3;i++)spike(x0+w*(.2+i*.3),(i===1?66:48)*k,10)}}
  for(const a of fruits)if(!a.dead){const lock=a.lock;if(lock)stripe(a.to-BLAST,BLAST*2,a.left<.55);else ellipse(a.to,DANGER+4,BLAST*.55,5,null,T[0],2.5)}
  if(thorn){const g=gap(),a=thorn.cx-g,b=thorn.cx+g,warn=thorn.m==='warn',lock=warn&&thorn.q<.6;
   if(warn){stripe(9,Math.max(0,a-9),lock,false);stripe(b,Math.max(0,411-b),lock,false)}
   const k=warn?.22:calmMotion?1:Math.min(1,(7.5-thorn.q)*8+.22,thorn.q*5);for(let x=17,i=0;x<410;x+=15,i++)if(x<a-5||x>b+5)spike(x,(26+i*7%13)*k,8);
   // El hueco: dos postes y una flecha hacia donde va.
   for(const s of [a,b-4])for(let y=52;y<DANGER+8;y+=13){box(0,s-1,y-1,6,10);box(3,s,y,4,8)}
   const run=calmMotion?0:time*26%14;for(let i=0;i<3;i++){const x=thorn.cx+thorn.dir*(-20+i*14+run),y=DANGER+4;for(const [w,c] of [[7,0],[3.5,3]]){ctx.strokeStyle=T[c];ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x-thorn.dir*4,y-6);ctx.lineTo(x+thorn.dir*3,y);ctx.lineTo(x-thorn.dir*4,y+6);ctx.stroke()}}}}
 return {setup,open,guard,struck(){},turn,motion,crack,danger,under,top,rune,hidden:()=>false,act,get marks(){return marks},get roots(){return roots},get fruits(){return fruits},get thorn(){return thorn},gap,BLAST};
})();
