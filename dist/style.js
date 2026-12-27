/* Una bola distinta para cada héroe. EN PRUEBA: solo actúa en las partidas de «Probar bolas» (menú), que no guardan nada.
   Mago: se carga en los pivotes y estalla. Guerrero: pesada, aplasta a los débiles y empuja al resto. Arquera: flecha recta
   que pasa sobre los muros, pega más de lejos y al repetir objetivo. Oliver: bola pequeña, rápida y muy saltarina, floja, pero sus padres disparan cruzado con él.
   Para dejarlas fijas: `on` siempre cierto y quitar show/go/end, el botón del menú (index.html) y Practice.free. */
const Style=(()=>{
 let trial=false,neu=true,home=null,mark=null,streak=0,turn=0,stuck=[];
 const on=()=>trial&&neu,FULL=5,SIDES=[['impact',54],['rapid',366]];
 // Fuerza y espera entre tiros respecto a los de siempre.
 const TUNE={normal:[.92,1],impact:[1.5,1.3],rapid:[1.7,.88],oliver:[.67,1]};
 const force=()=>on()?TUNE[starter][0]:1,wait=()=>on()?TUNE[starter][1]:1;
 // Lo llama launch() con cada bola recién disparada.
 function dress(b,kin){if(!on())return b;b.style=starter;b.grow=starter==='impact'?4:starter==='oliver'?(kin?-1:-2.6):starter==='rapid'?-1.5:0;b.r=Math.max(4,b.r+b.grow);if(starter==='rapid'){b.vx*=.4;b.vy=430}if(starter==='oliver'&&!kin){b.vy=300;b.quick=1}return b}
 const near=x=>Math.abs(gunX-x)<62,here=()=>on()&&starter==='oliver'&&!cast?SIDES.filter(q=>!near(q[1])):[];
 function family(){if(!here().length||balls.length>=40)return;const s=SIDES[turn++%2];if(near(s[1]))return;const b=dress(newBall(s[1],TOP+10,clamp((gunX-s[1])/.72,-270,270),95,shotPower(1)*.8),1);b.kin=1;balls.push(b)}
 // Las flechas pasan por encima de los muros.
 const over=b=>b.style==='rapid'&&!b.child;
 // La de Oliver rebota una vez en el suelo y vuelve a subir.
 function floor(b){if(!b.quick||b.child||b.landed||b.y<FLOOR-b.r||b.vy<=0)return;b.landed=1;b.y=FLOOR-b.r;b.vy=-560;b.vx=clamp(b.vx*1.2+(b.vx<0?-40:40),-300,300);resetChain(b);b.visited=[];particle(b.x,b.y,'#fff0a0',3)}
 // La flecha no rebota hasta las runas escondidas del Árbol: las enciende al pasar cerca.
 function runes(b){if(b.child)return;for(const p of OldTree.marks)if(Math.hypot(p.x-b.x,p.y-b.y)<46){p.pulse=1;Bosses.rune(p);return}}
 // Gravedad propia. Una bola que se atasca vuelve a ser normal.
 function fall(b,dt){if(b.style==='rapid'){if(b.life>3)b.style='';runes(b);b.vx*=Math.exp(-3*dt);return Math.min(b.vy+dt*900,600)}if(b.style==='impact'){if(b.life>5)b.style='';return Math.min(b.vy+dt*800,500)}if(b.quick&&!b.child){if(b.life>8)b.quick=0;return Math.min(b.vy+dt*900,620)}return Math.min(b.vy+dt*620,475)}
 // Oliver: bola saltarina, sale de cada pivote con más fuerza de la que trae.
 const spring=b=>b.quick&&!b.child?.22:0;
 function peg(b,p,nx,ny){if(b.quick&&!b.child){const v=Math.hypot(b.vx,b.vy)||1,k=Math.max(1,430/v);b.vx=clamp(b.vx*k,-350,350);b.vy*=k;if(ny<.2&&b.vy>-260)b.vy=-260;return}
  if(b.style==='impact'){b.vx*=.6;if(b.vy<0)b.vy*=.35;if(!calmMotion)shake=Math.max(shake,.03)}
  else if(b.style==='rapid'){b.vy=Math.max(b.vy,300);b.vx=(Math.abs(nx)>.04?Math.sign(nx):Math.random()<.5?-1:1)*75}
  else if(b.style==='normal'&&(b.magic||0)<FULL&&b.lastPeg!==p){b.lastPeg=p;b.magic=(b.magic||0)+1;if(b.magic===FULL)sound(980,.02,.1)}}
 // Guerrero: si el golpe basta para tumbarlo, la bola sigue de largo.
 function crush(b,e){if(b.style!=='impact'||e.type==='boss'||e.owner||b.power*bounceMultiplier(b)<e.hp)return false;b.through=e;ballImpact(e,b);b.power*=.88;b.vy=Math.max(b.vy,240);return true}
 function mult(e,b){if(!b.style)return 1;
  if(b.style==='normal')return b.magic?1:.8;
  if(b.style==='rapid'){streak=mark===e?Math.min(5,streak+1):0;mark=e;return (.7+.75*clamp((e.y-DANGER)/(FLOOR-DANGER),0,1))*(1+.12*streak)}
  if(b.style==='oliver'){const me=b.kin?'duoKin':'duoMe',other=b.kin?'duoMe':'duoKin';e[me]=time;if(time-(e[other]??-9)<.9){rings.push({x:e.x,y:e.y,r:e.r+16,t:.24,max:.24,c:'#ffe08a'});return 1.6}}
  return 1}
 function impact(e,b){if(b.style==='normal'&&b.magic){const n=b.magic,R=36+n*9;b.magic=0;b.lastPeg=null;rings.push({x:e.x,y:e.y,r:R,t:.32,max:.32,c:n>2?'#ffba87':'#ffe08a'});
   for(const a of [...enemies])if(a!==e&&!a.dead&&a.y-a.r<FLOOR+4&&Math.hypot(a.x-e.x,a.y-e.y)<R+a.r*.4)hurt(a,b.power*.14*n,null,b)}
  // Solo da un golpe por tiro: contra los jefes cuenta doble para romper la guardia.
  else if(b.style==='rapid'&&e.type==='boss'&&!e.dead)Bosses.guard(e,b,false);
  else if(b.style==='impact'&&!e.dead&&e.type!=='boss'&&!e.owner)e.ky=Math.max(e.ky,165)}
 // La flecha se queda clavada un momento.
 function stick(b,e){if(b.style!=='rapid'||b.child)return;b.captured=true;if(!e.dead)stuck.push({e,x:clamp(b.x-e.x,-e.r*.7,e.r*.7),y:-e.r*.55,t:time});if(stuck.length>10)stuck.shift()}
 // --- Dibujo ---
 const ARROW=['00...00','010.010','0110110','0110110','.01110.','..010..','..010..','..010..','..010..','..010..','..010..','..010..','..010..','.00000.','0222220','0022200','.00200.','..000..','...0...'],DIAMOND=['....0....','...030...','..03330..','.0333330.','033323330','.0332330.','..03230..','...030...','....0....'],SPARK=['.3.','333','.3.'],DOT=['000','030','000'];
 const iron=n=>()=>Array.from({length:n},(_,y)=>Array.from({length:n},(_,x)=>{const R=n/2,a=x+.5-R,c=y+.5-R,d=Math.hypot(a,c);return d>R?'.':d>R-1.4?0:Math.hypot(a+R*.35,c+R*.35)<R*.24?3:Math.abs(a-c)<1.2&&d>R*.35?0:a+c>R*.45?0:1}).join(''));
 function draw(b){if(!b.style)return false;const k=canvas.width/W,bit=(id,g,x,y)=>Pocket.bitmap(ctx,'st:'+id,g,x,y,k);
  if(b.style==='rapid'){if(!calmMotion){const n=1/k;ctx.fillStyle=Pocket.tones[1];ctx.fillRect(Math.round(b.x*k)/k,Math.round((b.y-30)*k)/k,n,Math.round(16*k)/k)}bit('arrow',()=>ARROW,b.x,b.y);return true}
  if(b.style==='impact'){const n=Math.max(11,Math.round(b.r*2*k)+2);bit('iron'+n,iron(n),b.x,b.y);return true}
  if(b.kin){bit('kin',()=>DIAMOND,b.x,b.y);return true}
  if(b.magic){Pocket.ball(ctx,b,k);for(let i=0;i<b.magic;i++){const a=(calmMotion?0:b.life*7)+i*Math.PI*2/b.magic;bit(b.magic===FULL?'spark':'dot',()=>b.magic===FULL?SPARK:DOT,b.x+Math.cos(a)*(b.r+7),b.y+Math.sin(a)*(b.r+7))}return true}
  return false}
 function drawKin(){const k=canvas.width/W;stuck=stuck.filter(q=>time>=q.t&&time-q.t<.7&&!q.e.dead);
  for(const [id,x] of here()){Pocket.shade(ctx,x,HERO_Y-3,26,k);const o={t:time,rate:fireRate,fireTimer,fired:true,active:state==='play',cast:null,calm:calmMotion};SiegeMotion.hero(ctx,id,o,x,HERO_Y,k)||Pocket.sprite(ctx,cartoonArt,'h:'+id,30,x,HERO_Y,k)}}
 function drawStuck(){const k=canvas.width/W;for(const q of stuck)if(!q.e.dead)Pocket.bitmap(ctx,'st:arrow',()=>ARROW,q.e.x+q.x,q.e.y+q.y,k)}
 // --- Pantalla de prueba ---
 const SAY={normal:'Rebota y estalla',impact:'Aplasta a su paso',rapid:'Salta los muros',oliver:'Tiros en familia'};
 const row=()=>'<button class="fRow" id="ballBtn" aria-pressed="'+neu+'">'+Fort.icon('caliber')+'<b>Bolas</b><em>'+(neu?'Nuevas':'De antes')+'</em></button>';
 function flip(){neu=!neu;mark=null;streak=0;stuck=[];if(trial){for(const b of balls){b.style='';b.kin=0}setDamage();fireRate=effectiveRate();fireTimer=Math.min(fireTimer,fireRate)}}
 function end(){if(home!==null)starter=home;home=null;trial=false;stuck=[];mark=null}
 function show(){end();state='menu';Fort.open('trial',{title:'PRUEBA',back:showBoards,html:row()+'<p class="fTip">Elige héroe. No guarda nada.</p>'+starters.map(s=>'<button class="fBtn fHero" data-try="'+s.id+'">'+Fort.face(s.id,52)+'<span><b>'+s.name+'</b><small>'+SAY[s.id]+'</small></span>'+Fort.bit('right')+'</button>').join('')});
  panel.querySelector('#ballBtn').onclick=()=>{Fort.tick();flip();show()};panel.querySelectorAll('[data-try]').forEach(b=>b.onclick=()=>{Fort.tick();go(b.dataset.try)})}
 function go(id=starter){home??=starter;starter=id;trial=true;turn=0;stuck=[];mark=null;Practice.free()}
 return {TUNE,floor,spring,over,force,wait,dress,family,fall,peg,crush,mult,impact,stick,draw,drawKin,drawStuck,row,flip,end,show,go,get trial(){return trial},get on(){return on()}};
})();
