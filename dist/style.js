/* Una bola distinta para cada héroe. EN PRUEBA: solo actúa en las partidas de «Probar bolas» (menú), que no guardan nada.
   Mago: se carga en los pivotes y estalla. Guerrero: pesada, aplasta a los débiles y empuja al resto. Arquera: flecha que salta;
   cada pivote la manda hacia un enemigo y de ahí pasa a otros, hasta tres. Vuela sobre los muros. Oliver: bola pequeña, rápida y muy saltarina, floja, pero sus padres disparan cruzado con él.
   Para dejarlas fijas: `on` siempre cierto y quitar show/go/end, el botón del menú (index.html) y Practice.free. */
const Style=(()=>{
 let trial=false,neu=true,home=null,turn=0,stuck=[];
 const on=()=>trial&&neu,FLY=560,JUMPS=3,FULL=5,SIDES=[['impact',54],['rapid',366]];
 // Fuerza y espera entre tiros respecto a los de siempre.
 const TUNE={normal:[.92,1],impact:[1.5,1.3],rapid:[.76,1],oliver:[.67,1]};
 const force=()=>on()?TUNE[starter][0]:1,wait=()=>on()?TUNE[starter][1]:1;
 // Lo llama launch() con cada bola recién disparada.
 function dress(b,kin){if(!on())return b;b.style=starter;b.grow=starter==='impact'?4:starter==='oliver'?(kin?-1:-2.6):starter==='rapid'?-1.5:0;b.r=Math.max(4,b.r+b.grow);if(starter==='rapid'){b.vx=0;b.vy=FLY;b.hits=new Set();b.turns=0}if(starter==='oliver'&&!kin){b.vy=300;b.quick=1}return b}
 const near=x=>Math.abs(gunX-x)<62,here=()=>on()&&starter==='oliver'&&!cast?SIDES.filter(q=>!near(q[1])):[];
 function family(){if(!here().length||balls.length>=40)return;const s=SIDES[turn++%2];if(near(s[1]))return;const b=dress(newBall(s[1],TOP+10,clamp((gunX-s[1])/.72,-270,270),95,shotPower(1)*.8),1);b.kin=1;balls.push(b)}
 // Las flechas pasan por encima de los muros.
 const over=b=>b.style==='rapid'&&!b.child;
 // La de Oliver rebota una vez en el suelo y vuelve a subir.
 function floor(b){if(!b.quick||b.child||b.landed||b.y<FLOOR-b.r||b.vy<=0)return;b.landed=1;b.y=FLOOR-b.r;b.vy=-560;b.vx=clamp(b.vx*1.2+(b.vx<0?-40:40),-300,300);resetChain(b);b.visited=[];particle(b.x,b.y,'#fff0a0',3)}
 // La flecha no rebota hasta las runas escondidas del Árbol: las enciende al pasar cerca.
 function runes(b){if(b.child)return;for(const p of OldTree.marks)if(Math.hypot(p.x-b.x,p.y-b.y)<46){p.pulse=1;Bosses.rune(p);return}}
 // Gravedad propia. Una bola que se atasca vuelve a ser normal.
 function fall(b,dt){if(b.style==='rapid'){if(b.life>4)b.style='';runes(b);if(b.ghost&&Math.hypot(b.x-b.ghost.x,b.y-b.ghost.y)>44)b.ghost=null;const v=Math.hypot(b.vx,b.vy)||1;b.vx*=FLY/v;b.vy*=FLY/v;b.dir=way(b);return b.vy}if(b.style==='impact'){if(b.life>5)b.style='';return Math.min(b.vy+dt*800,500)}if(b.quick&&!b.child){if(b.life>8)b.quick=0;return Math.min(b.vy+dt*900,620)}return Math.min(b.vy+dt*620,475)}
 // Oliver: bola saltarina, sale de cada pivote con más fuerza de la que trae.
 const spring=b=>b.quick&&!b.child?.22:0;
 function peg(b,p,nx,ny){if(b.quick&&!b.child){const v=Math.hypot(b.vx,b.vy)||1,k=Math.max(1,430/v);b.vx=clamp(b.vx*k,-350,350);b.vy*=k;if(ny<.2&&b.vy>-260)b.vy=-260;return}
  if(b.style==='impact'){b.vx*=.6;if(b.vy<0)b.vy*=.35;if(!calmMotion)shake=Math.max(shake,.03)}
  else if(b.style==='rapid'){b.turns++;b.ghost=p;if(!aim(b,300)){b.vy=Math.max(260,Math.abs(b.vy));b.vx=clamp(b.vx,-260,260)}else if(!calmMotion){rings.push({x:b.x,y:b.y,r:20,t:.16,max:.16,c:'#ffe08a'});sound(1180,.014,.05)}}
  else if(b.style==='normal'&&(b.magic||0)<FULL&&b.lastPeg!==p){b.lastPeg=p;b.magic=(b.magic||0)+1;if(b.magic===FULL)sound(980,.02,.1)}}
 // Guerrero: si el golpe basta para tumbarlo, la bola sigue de largo.
 function crush(b,e){if(b.style!=='impact'||e.type==='boss'||e.owner||b.power*bounceMultiplier(b)<e.hp)return false;b.through=e;ballImpact(e,b);b.power*=.88;b.vy=Math.max(b.vy,240);return true}
 function mult(e,b){if(!b.style)return 1;
  if(b.style==='normal')return b.magic?1:.8;
  // Contra un jefe solo no tiene a dónde saltar: ahí cada flecha pega más.
  if(b.style==='rapid')return e.type==='boss'?2.2:1;
  if(b.style==='oliver'){const me=b.kin?'duoKin':'duoMe',other=b.kin?'duoMe':'duoKin';e[me]=time;if(time-(e[other]??-9)<.9){rings.push({x:e.x,y:e.y,r:e.r+16,t:.24,max:.24,c:'#ffe08a'});return 1.6}}
  return 1}
 function impact(e,b){if(b.style==='normal'&&b.magic){const n=b.magic,R=36+n*9;b.magic=0;b.lastPeg=null;rings.push({x:e.x,y:e.y,r:R,t:.32,max:.32,c:n>2?'#ffba87':'#ffe08a'});
   for(const a of [...enemies])if(a!==e&&!a.dead&&a.y-a.r<FLOOR+4&&Math.hypot(a.x-e.x,a.y-e.y)<R+a.r*.4)hurt(a,b.power*.14*n,null,b)}
  // Solo da un golpe por tiro: contra los jefes cuenta doble para romper la guardia.
  else if(b.style==='rapid'&&e.type==='boss'&&!e.dead)Bosses.guard(e,b,false);
  else if(b.style==='impact'&&!e.dead&&e.type!=='boss'&&!e.owner)e.ky=Math.max(e.ky,165)}
 // --- Flecha que salta ---
 // Pone rumbo al enemigo más cercano que no haya tocado ya. Devuelve si lo hay.
 function aim(b,reach){let best=null,d0=reach;for(const e of enemies){if(!onBoard(e)||e.phased||e.grave>0||b.hits.has(e))continue;const d=Math.hypot(e.x-b.x,e.y-b.y)-e.r;if(d<d0){d0=d;best=e}}
  if(!best)return false;const dx=best.x-b.x,dy=best.y-b.y,d=Math.hypot(dx,dy)||1;b.vx=dx/d*FLY;b.vy=dy/d*FLY;return true}
 // Tras desviarse en un pivote lo atraviesa; con dos desvíos ya no mira más pivotes.
 const skip=(b,p)=>b.style==='rapid'&&!b.child&&(b.ghost===p||b.turns>=2);
 // Al dar, salta a otro enemigo cercano. Si no hay, o ya van tres, se queda clavada un momento.
 function stick(b,e){if(b.style!=='rapid'||b.child)return;b.hits.add(e);b.through=e;if(b.hits.size<JUMPS&&aim(b,190)){b.power*=.85;return}
  b.captured=true;if(!e.dead)stuck.push({e,x:clamp(b.x-e.x,-e.r*.7,e.r*.7),y:-e.r*.55,t:time,s:b.dir??4});if(stuck.length>10)stuck.shift()}
 // --- Dibujo ---
 // Flecha en 16 direcciones: astil, punta y plumas.
 const way=b=>(Math.round(Math.atan2(b.vy,b.vx)/(Math.PI/8))+16)%16,ARROW=s=>()=>{const n=27,g=Array.from({length:n},()=>Array(n).fill('.')),a=s*Math.PI/8,c=Math.cos(a),d=Math.sin(a),put=(u,v,q)=>{const x=Math.round(13+c*u-d*v),y=Math.round(13+d*u+c*v);if(g[y]?.[x]!==undefined&&(q!=='0'||g[y][x]==='.'))g[y][x]=q};
  const fill=q=>{const o=q==='0'?1:0;for(let u=-10-o;u<=7;u+=.4)for(let v=-.4-o;v<=.4+o;v+=.4)put(u,v,q==='0'?q:'1');for(let u=4-o;u<=12+o;u+=.4){const w=(12-u)*.55+o;for(let v=-w;v<=w;v+=.4)put(u,v,q==='0'?q:v>0?'0':'1')}for(let u=-12-o;u<=-6+o;u+=.4)for(let v=-3-o;v<=3+o;v+=.4)if(Math.abs(v)>.8&&u+Math.abs(v)<-5+o&&u+Math.abs(v)>-12-o)put(u,v,q==='0'?q:'2')};fill('0');fill('f');return g.map(r=>r.join(''))},DIAMOND=['....0....','...030...','..03330..','.0333330.','033323330','.0332330.','..03230..','...030...','....0....'],SPARK=['.3.','333','.3.'],DOT=['000','030','000'];
 const iron=n=>()=>Array.from({length:n},(_,y)=>Array.from({length:n},(_,x)=>{const R=n/2,a=x+.5-R,c=y+.5-R,d=Math.hypot(a,c);return d>R?'.':d>R-1.4?0:Math.hypot(a+R*.35,c+R*.35)<R*.24?3:Math.abs(a-c)<1.2&&d>R*.35?0:a+c>R*.45?0:1}).join(''));
 function draw(b){if(!b.style)return false;const k=canvas.width/W,bit=(id,g,x,y)=>Pocket.bitmap(ctx,'st:'+id,g,x,y,k);
  if(b.style==='rapid'){if(!calmMotion)for(let i=1;i<4;i++){const s=Math.max(1,4-i)/k;ctx.fillStyle=Pocket.tones[i<3?1:2];ctx.fillRect(Math.round((b.x-b.vx*(.012+i*.011))*k)/k,Math.round((b.y-b.vy*(.012+i*.011))*k)/k,s,s)}const s=way(b);bit('arrow'+s,ARROW(s),b.x,b.y);return true}
  if(b.style==='impact'){const n=Math.max(11,Math.round(b.r*2*k)+2);bit('iron'+n,iron(n),b.x,b.y);return true}
  if(b.kin){bit('kin',()=>DIAMOND,b.x,b.y);return true}
  if(b.magic){Pocket.ball(ctx,b,k);for(let i=0;i<b.magic;i++){const a=(calmMotion?0:b.life*7)+i*Math.PI*2/b.magic;bit(b.magic===FULL?'spark':'dot',()=>b.magic===FULL?SPARK:DOT,b.x+Math.cos(a)*(b.r+7),b.y+Math.sin(a)*(b.r+7))}return true}
  return false}
 function drawKin(){const k=canvas.width/W;stuck=stuck.filter(q=>time>=q.t&&time-q.t<.7&&!q.e.dead);
  for(const [id,x] of here()){Pocket.shade(ctx,x,HERO_Y-3,26,k);const o={t:time,rate:fireRate,fireTimer,fired:true,active:state==='play',cast:null,calm:calmMotion};SiegeMotion.hero(ctx,id,o,x,HERO_Y,k)||Pocket.sprite(ctx,cartoonArt,'h:'+id,30,x,HERO_Y,k)}}
 function drawStuck(){const k=canvas.width/W;for(const q of stuck)if(!q.e.dead)Pocket.bitmap(ctx,'st:arrow'+q.s,ARROW(q.s),q.e.x+q.x,q.e.y+q.y,k)}
 // --- Pantalla de prueba ---
 const SAY={normal:'Rebota y estalla',impact:'Aplasta a su paso',rapid:'Salta entre enemigos',oliver:'Tiros en familia'};
 const row=()=>'<button class="fRow" id="ballBtn" aria-pressed="'+neu+'">'+Fort.icon('caliber')+'<b>Bolas</b><em>'+(neu?'Nuevas':'De antes')+'</em></button>';
 function flip(){neu=!neu;stuck=[];if(trial){for(const b of balls){b.style='';b.kin=0}setDamage();fireRate=effectiveRate();fireTimer=Math.min(fireTimer,fireRate)}}
 function end(){if(home!==null)starter=home;home=null;trial=false;stuck=[]}
 function show(){end();state='menu';Fort.open('trial',{title:'PRUEBA',back:showBoards,html:row()+'<p class="fTip">Elige héroe. No guarda nada.</p>'+starters.map(s=>'<button class="fBtn fHero" data-try="'+s.id+'">'+Fort.face(s.id,52)+'<span><b>'+s.name+'</b><small>'+SAY[s.id]+'</small></span>'+Fort.bit('right')+'</button>').join('')});
  panel.querySelector('#ballBtn').onclick=()=>{Fort.tick();flip();show()};panel.querySelectorAll('[data-try]').forEach(b=>b.onclick=()=>{Fort.tick();go(b.dataset.try)})}
 function go(id=starter){home??=starter;starter=id;trial=true;turn=0;stuck=[];Practice.free()}
 return {TUNE,skip,floor,spring,over,force,wait,dress,family,fall,peg,crush,mult,impact,stick,draw,drawKin,drawStuck,row,flip,end,show,go,get trial(){return trial},get on(){return on()}};
})();
