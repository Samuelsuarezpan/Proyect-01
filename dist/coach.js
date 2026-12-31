/* Aprender a jugar. Dos ayudas que comparten los gráficos del juego:
   - Consejos: en las primeras partidas sale un cartel pequeño cuando hace falta, sin parar el juego. Cada
     uno se va al hacer lo que pide (o solo, al rato) y no vuelve a salir.
   - Cómo jugar: páginas cortas con una escena animada y el catálogo de piezas. Desde el menú y la pausa. */
const Coach=(()=>{
 const KEY='toy-attack-coach-v1',[D,,M,L]=Color16.ui,G=Color16.ramps.grass;
 let done={};try{done=JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch{}
 const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(done))}catch{}};
 let now=null,shown=0,rest=0,walked=0,lastX=null,kills0=0,taken0=0,seenChain=false;
 const lit=()=>Board.slots.filter(s=>s.lit).length,front=()=>enemies.filter(e=>!e.dead&&!e.owner&&e.y-e.r<FLOOR).sort((a,b)=>a.y-b.y)[0];
 // when: cuándo sale; ok: lo que hay que hacer; max: segundos en pantalla; at: dónde señala la flecha.
 const steps=[
  {id:'power',icon:()=>heroPowers[starter].icon,a:'TOCA EL BOTÓN A',b:'poder del héroe',when:()=>power>=100&&!cast,ok:()=>!!cast||power<100,max:14,at:()=>({x:powerButton().x,y:FLOOR-14})},
  {id:'wall',icon:'wall',a:'¡QUE NO LLEGUEN!',b:'cada uno quita vida',when:()=>{const e=front();return e&&e.y<DANGER+(FLOOR-DANGER)*.42},ok:()=>false,max:5,at:()=>front()},
  {id:'move',icon:'swipe',a:'DESLIZA EL DEDO',b:'mueve al héroe',when:()=>time>.4,ok:()=>walked>170,max:12},
  {id:'aim',icon:'target',a:'PONTE ENCIMA',b:'dispara él solo',when:()=>done.move&&!!front(),ok:()=>kills-kills0>=4,max:12,at:()=>front()},
  {id:'side',icon:'swipe',a:'EL MURO PARA EL TIRO',b:'ve al otro lado',when:()=>done.aim&&Divide.other()!==0,ok:()=>shown>.8&&Divide.other()===0,max:8,at:()=>front()},
  {id:'gems',icon:'gem',a:'RECOGE LAS GEMAS',b:'subes de nivel',when:()=>done.aim&&gems.some(g=>g.xp&&!g.fly&&g.age>1.2),ok:()=>shown>1&&Loot.taken-taken0>=6,max:9,at:()=>gems.filter(g=>g.xp&&!g.fly&&!g.gone).sort((a,b)=>Math.abs(a.x-gunX)-Math.abs(b.x-gunX))[0]},
  {id:'chain',icon:'rebound',a:'MÁS REBOTES',b:'más daño',when:()=>done.aim&&time>40,ok:()=>seenChain&&shown>4,max:8,at:()=>pegs.find(p=>p.slot&&!p.broken&&p.kind==='bumper')||pegs.find(p=>p.slot&&!p.broken&&p.kind!=='normal')},
  {id:'rune',icon:'rune',a:'ENCIENDE LAS RUNAS',b:'todas dan un pleno',when:()=>done.chain&&time>75,ok:()=>shown>4&&lit()>=5,max:9,at:()=>pegs.find(p=>p.slot&&!p.broken&&p.kind==='normal'&&!p.lamp)}];
 const busy=()=>Bosses.intro>0||hordeAlert>0||comboFlash>0||(Worlds.note>0&&done.move);
 function wipe(){done={};now=null;try{localStorage.removeItem(KEY)}catch{}}
 function begin(){now=null;shown=rest=walked=0;lastX=null}
 function update(dt){if(Lesson.on)return;
  if(lastX!==null&&hasDragged)walked+=Math.abs(gunX-lastX);lastX=gunX;
  if(balls.some(b=>(b.chainHits||0)>=3))seenChain=true;
  if(now){if(!busy())shown+=dt;if(now.ok()||shown>now.max){done[now.id]=1;save();Narrative.emit('coach:complete',now.id);now=null;rest=5;sound(990,.03,.12)}return}
  if((rest-=dt)>0||busy())return;
  now=steps.find(s=>!done[s.id]&&s.when())||null;if(now){Narrative.emit('coach:show',now.id);shown=0;kills0=kills;taken0=Loot.taken;seenChain=false}}
 const arrowMap=['..00000..','..03330..','..03330..','000333000','033333330','.0333330.','..03330..','...030...','....0....'];
 // Cartel de una fila de píxeles reales, bajo la muralla.
 function draw(){
  if(!now||state!=='play'||busy())return;const n=canvas.width/W,w=canvas.width,box=(x,y,a,b,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,a,b)};
  ctx.save();ctx.setTransform(1,0,0,1,0,0);
  // Siempre con su texto: la frase de Oliver acompaña, pero no explica qué hay que hacer.
  const pop=calmMotion?1:Math.min(1,shown*6),tw=Math.max(now.a.length,now.b.length)*8,pw=tw+36,x=Math.round((w-pw)/2),y=Math.round((DANGER+20)*n-(1-pop)*8);
  box(x-1,y-2,pw+2,30,D);box(x-2,y-1,pw+4,28,D);box(x,y,pw,26,L);box(x+2,y+2,24,22,D);
  Pocket.mini(ctx,window.cartoonArt,'i:'+(typeof now.icon==='function'?now.icon():now.icon),x+14,y+13,1,20);
  Pocket.text(ctx,now.a,x+30,y+8,8,D,'left',1);Pocket.text(ctx,now.b,x+30,y+19,8,Color16.ui[1],'left',1);
  const p=now.at?.();if(p){const bob=calmMotion?0:Math.round(Math.sin(time*7)*2),ay=Math.round((p.y-(p.r||0)-(p.type?18:4))*n)-6+bob;if(ay>y+34)Pocket.bitmap(ctx,'coach-arrow',()=>arrowMap,Math.round(p.x*n),ay,1)}
  if(now.id==='move'&&!calmMotion){const s=Math.round(Math.sin(time*4)*3),hx=Math.round(gunX*n),hy=Math.round(92*n);for(const d of [-1,1])for(let i=0;i<5;i++)box(hx+d*(30+s+4-i)-(d<0?1:0),hy-i,2,i*2+1,L)}
  ctx.restore()}
 const pending=()=>Lesson.on||steps.some(s=>!done[s.id]);
 function skip(){for(const s of steps)done[s.id]=1;now=null;save();Lesson.stop()}

 // --- Cómo jugar ---
 const SW=176,SH=92;
 const pieces=[['normal','Runa','todas = pleno'],['bumper','Tambor','rebota fuerte'],['multiplier','Doblón','+13% de daño'],['target','Diana','3 = doble tiro'],['crystal','Cristal','suelta oro'],
  ['multiball','Tragabolas','3 = multibola'],['spinner','Aspas','desvían la bola'],['triangle','Rampa','empuja a un lado'],['teleport','Portal','lleva a otro'],['divider','Divisor','parte la bola'],
  ['blastpeg','Bomba','daña alrededor'],['icepeg','Hielo','congela cerca'],['elemental','Elemento','carga la bola'],['magnet','Imán','atrae la bola'],['boost','Turbo','acelera la bola'],
  ['elastic','Muelle','bota más alto'],['bankpeg','Puño','lanza al centro'],['deflect','Flecha','lanza de lado'],['fragile','Barril','aguanta 3 golpes'],['cannon','Mortero','dispara tu bola'],['lever','Palanca','baja los muros']];
 const fakes={};// En el catálogo las piezas grandes van algo reducidas de radio para caber en su casilla.
 const fake=(kind,x=0,y=0)=>{const k=kind+x+','+y,p=fakes[k]||(fakes[k]={x,y,kind,r:kind==='bumper'||kind==='multiball'?17:kind==='target'?17:kind==='normal'?9:14,dir:1,hits:3,storage:[],element:'explosive',angle:.5,pulse:0,disabled:0,cooldown:0});return p};
 const peg=(g,p,t)=>Pocket.pegs(g,p,1,{time:t,calm:calmMotion,triangle:()=>trianglePoints(p).map(([x,y])=>[x-p.x,y-p.y])});
 const S=(g,id,n,x,feet)=>Pocket.sprite(g,window.cartoonArt,id,n,Math.round(x),Math.round(feet),1),walk=(t,o=0)=>Math.floor(((t/.9+o)%1)*24);
 const bx=(g,x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h)};
 const orb=(g,x,y)=>{x=Math.round(x);y=Math.round(y);bx(g,x-3,y-2,7,5,D);bx(g,x-2,y-3,5,7,D);bx(g,x-2,y-2,5,5,L);bx(g,x,y,2,2,M)};
 const icon=(g,id,x,y)=>Pocket.bitmap(g,'t:'+id,()=>Pocket.tiny[id],x,y,1);
 const path=(pts,k)=>{let q=k*(pts.length-1),i=Math.min(pts.length-2,Math.floor(q)),f=q-i,[a,b]=pts[i],[c,d]=pts[i+1];return [a+(c-a)*f,b+(d-b)*(pts[i+2]&&d>b?f*f:f)]};
 const wall=(g,y)=>{bx(g,0,y,SW,10,D);bx(g,0,y+1,SW,8,Color16.ui[1]);for(let x=4;x<SW;x+=16)bx(g,x,y+1,1,8,D);bx(g,0,y+1,SW,1,M)};
 const scenes=[
  {t:'Desliza',s:'El héroe dispara solo. Ponlo encima de los monstruos.',d(g,t){const u=Math.sin(t*1.6),x=SW/2+u*50;for(const [i,X] of [[0,38],[1,88],[2,138]]){S(g,'e:bud',walk(t,i*.3),X,86)}
    const k=(t*1.4)%1;orb(g,x,44+k*24);S(g,'h:'+starter,walk(t),x,54);const X=x|0;for(const d of [-1,1])for(let i=0;i<5;i++)bx(g,X+d*(34+4-i)-(d<0?1:0),34-i,2,i*2+1,D)}},
  {t:'Rebota',s:'Cada rebote suma daño. Todas las runas encendidas dan un pleno.',d(g,t){const k=(t/2.6)%1,pts=[[60,0],[44,30],[88,14],[118,36],[136,20],[128,70]],[x,y]=path(pts,Math.min(1,k*1.15)),n=Math.floor(k*1.15*5);
    const A=[[38,40],[92,28],[124,48]];A.forEach(([X,Y],i)=>{const p=fake('normal',X,Y);p.lamp=n>i;p.pulse=n===i+1&&(k*1.15*5)%1<.3?1:0;peg(g,p,t)});S(g,'e:runner',k>.87?24:walk(t),128,88);if(k<.87)orb(g,x,y);const m=['×1','×1','×1,3','×1,3','×1,7','×1,7'][Math.min(5,n)];Pocket.text(g,m,6,10,8,D,'left',1)}},
  {t:'Crece',s:'Ponte encima de las gemas y volarán a ti. Suben de nivel. El oro es para el Taller.',d(g,t){const k=(t/2.8)%1,x=SW/2-52+Math.min(1,k*1.6)*52;S(g,'h:'+starter,walk(t),x,46);for(const [i,X] of [[0,SW/2-52],[1,SW/2],[2,SW/2+52]]){const f=i===1?Math.max(0,(k-.62)/.3):i===0?1:0;if(f<1)icon(g,'gem',X+(x-X)*f,78-f*f*46)}bx(g,38,6,100,7,D);bx(g,39,7,98,5,L);bx(g,39,7,40+(k>.92?14:0),5,Color16.ui[1]);icon(g,'coin',SW/2+52,60)}},
  {t:'Defiende',s:'Si un monstruo llega a la muralla, pierdes una vida.',d(g,t){const k=(t/3.4)%1;wall(g,14);for(let i=0;i<2;i++)icon(g,i===1&&k>.8&&Math.floor(t*8)%2?'empty':'heart',SW/2-6+i*12,7);S(g,'e:tank',walk(t),SW/2,96-k*36);S(g,'e:mini',walk(t,.3),SW/2-46,104-k*22);S(g,'e:mini',walk(t,.6),SW/2+46,104-k*22)}},
  {t:'Castillo',s:'Gasta el oro en el Taller. Tu castillo crece y las mejoras duran para siempre.',d(g,t){const k=(t/4)%1,s=k<.3?0:k<.55?2:k<.8?4:7;bx(g,0,0,SW,SH,D);Pocket.castle(g,SW,0,74,t,calmMotion,s);bx(g,0,74,SW,18,D);for(let i=0;i<3;i++){const u=k/.27-i;if(u>0&&u<1)icon(g,'coin',28+u*60,82-Math.sin(u*Math.PI)*34)}Pocket.text(g,'+'+[0,,1,,2,,,3][s],SW/2,83,8,L,'center',1)}},
  {t:'Poder',s:'Cada baja llena la columna del héroe. Cuando salga la A, toca el botón.',d(g,t){const k=(t/3)%1,on=k>.7,X=136,Y=48,disc=(r,c)=>{for(let j=-r;j<=r;j++){const h=Math.round(Math.sqrt(r*r-j*j));bx(g,X-h,Y+j,h*2+1,1,c)}};disc(23,D);disc(21,Color16.ui[1]);disc(18,D);Pocket.text(g,'A',X,Y,16,L,'center',1);
    S(g,'h:'+starter,walk(t),50,80);Aura.draw(g,50,80,1,{t,charge:Math.min(1,k/.7),ready:on,now:1});if(on)Pocket.bitmap(g,'coach-arrow',()=>arrowMap,X,Y-34+Math.round(Math.sin(t*9)*2),1)}},
  {t:'Jefes',s:'Llevan guardia: su cartel dice el truco para abrirla.',d(g,t){const e=window.cartoonArt?.cast?.index['b:frost'];S(g,'b:frost',e?walk(t*.7):0,SW/2,90);icon(g,'skull',14,12);icon(g,'skull',SW-14,12)}}];
 const pages=Math.ceil(pieces.length/5),total=scenes.length+pages;let page=0;
 function guide(back,from=0){
  state='menu';page=from;const sc=scenes[page],own=pieces.slice((page-scenes.length)*5,(page-scenes.length)*5+5);
  Fort.open('guide',{title:(sc?sc.t:'Piezas').toUpperCase(),back,html:(sc?'<canvas class="scene" width="'+SW+'" height="'+SH+'" data-scene="'+page+'"></canvas><p class="lesson">'+sc.s+'</p>':'<div class="bits">'+own.map(([k,n,s])=>'<div class="bit"><canvas width="50" height="40" data-piece="'+k+'"></canvas><span><b>'+n+'</b><small>'+s+'</small></span></div>').join('')+'</div>')
   +'<div class="dots">'+Array.from({length:total},(_,i)=>'<i class="'+(i===page?'on':'')+'"></i>').join('')+'</div><div class="fGrid two"><button class="fBtn wide" id="prev" aria-label="Anterior"'+(page?'':' disabled')+'>'+Fort.bit('left')+'</button><button class="fBtn wide" id="next" aria-label="Siguiente"'+(page<total-1?'':' disabled')+'>'+Fort.bit('right')+'</button></div>'+(page||Resume.has()?'':'<button class="fBtn wide" id="practise">Practicar</button>')});
  const again=panel.querySelector('#practise');if(again)again.onclick=()=>{Fort.tick();Lesson.repeat()};
  Narrative.visit('guide');panel.querySelector('#prev').onclick=()=>{Fort.tick();guide(back,page-1)};panel.querySelector('#next').onclick=()=>{Fort.tick();guide(back,page+1)};tick(performance.now()/1000)}
 // Anima la página abierta.
 function tick(t){if(calmMotion)t=.9;for(const c of panel.querySelectorAll('canvas[data-scene]')){const g=c.getContext('2d');bx(g,0,0,SW,SH,G[2]);for(let y=0;y<SH;y+=16)for(let x=(y/16%2)*16;x<SW;x+=32)bx(g,x+7,y+7,2,2,G[3]);Pocket.free(()=>scenes[c.dataset.scene].d(g,t))}
  for(const c of panel.querySelectorAll('canvas[data-piece]')){const g=c.getContext('2d'),p=fake(c.dataset.piece,25,20);g.clearRect(0,0,50,40);p.lamp=t%2>1;Pocket.free(()=>peg(g,p,t))}}
 const learn=id=>{if(!done[id]){done[id]=1;save()}};
 return {learn,wipe,begin,update,draw,guide,tick,skip,pending,get now(){return Lesson.on?'lesson':now?.id},get done(){return done},steps,total}
})();
