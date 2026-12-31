/* Una bola distinta para cada héroe.
   Mago: se carga en los pivotes y estalla. Guerrero: pesada, aplasta a los débiles y empuja al resto. Arquera: cae y
   rebota como siempre, pero se parte en dos en un pivote y cada mitad otra vez en el siguiente. Oliver: bola pequeña, rápida y muy saltarina, floja, pero sus padres disparan cruzado con él. */
const Style=(()=>{
 let turn=0;
 const FULL=5,SIDES=[['impact',54],['rapid',366]];
 // Fuerza y espera entre tiros respecto a los de siempre.
 const TUNE={normal:[.92,1],impact:[1.5,1.3],rapid:[.97,1],oliver:[.67,1]};
 const force=()=>TUNE[starter][0],wait=()=>TUNE[starter][1];
 const extra=kin=>starter==='impact'?4:starter==='oliver'?(kin?-1:-2.6):starter==='rapid'?.6:0,size=()=>Math.max(4,ballRadius()+extra(1));
 // Lo llama launch() con cada bola recién disparada.
 function dress(b,kin){b.style=starter;b.grow=extra(kin);b.r=Math.max(4,b.r+b.grow);if(starter==='oliver'&&!kin){b.vy=300;b.quick=1}return b}
 const near=x=>Math.abs(gunX-x)<62,here=()=>starter==='oliver'&&!cast?SIDES.filter(q=>!near(q[1])):[];
 function family(){if(!here().length||balls.length>=40)return;const s=SIDES[turn++%2];if(near(s[1]))return;const b=dress(newBall(s[1],TOP+10,clamp((gunX-s[1])/.72,-270,270),95,shotPower(1)*.8),1);b.kin=1;balls.push(b)}
 // La de Oliver rebota una vez en el suelo y vuelve a subir.
 function floor(b){if(!b.quick||b.child||b.landed||b.y<FLOOR-b.r||b.vy<=0)return;b.landed=1;b.y=FLOOR-b.r;b.vy=-560;b.vx=clamp(b.vx*1.2+(b.vx<0?-40:40),-300,300);resetChain(b);b.visited=[];particle(b.x,b.y,'#fff0a0',3)}
 // Gravedad propia. Una bola que se atasca vuelve a ser normal.
 function fall(b,dt){if(b.style==='impact'){if(b.life>5)b.style='';return Math.min(b.vy+dt*800,500)}if(b.quick&&!b.child){if(b.life>8)b.quick=0;return Math.min(b.vy+dt*900,620)}return Math.min(b.vy+dt*620,475)}
 // Encajada entre dos piezas: si en medio segundo no ha salido de su sitio, se cuela en vez de rebotar sin fin.
 // Dormida sobre un muro plano: un empujón de lado.
 // Lo mismo si va y viene de lado a lado sin bajar, y si ya se ha dormido dos veces cruza también el muro.
 function free(b,dt){if(b.slip>0){if((b.slip-=dt)<=0)b.thru=false;return}
  if(b.hangY===undefined||Math.abs(b.y-b.hangY)>44){b.hangY=b.y;b.hang=b.taps=0}else if((b.hang+=dt)>1.1&&b.taps>3&&b.y>DANGER&&b.y<FLOOR){b.slip=.4;b.hang=b.taps=0;b.vx*=.3;b.vy=Math.max(b.vy,240);return}
  if(b.still===undefined||Math.hypot(b.x-b.sx,b.y-b.sy)>26){b.sx=b.x;b.sy=b.y;b.still=b.knocks=0;return}
  b.still+=dt;if(b.y<DANGER||b.y>FLOOR||b.still<.5)return;const side=b.vx<0?-1:1;
  if(b.knocks>1){b.slip=.4;b.vx=side*90;b.vy=Math.max(b.vy,200)}else if(b.still>.7){if((b.naps=(b.naps||0)+1)>1){b.naps=0;b.slip=.3;b.thru=true;b.vy=220;b.still=0;return}b.vx=side*(b.x<LEFT+b.r+6||b.x>RIGHT-b.r-6?-190:190);b.vy=Math.min(b.vy,-120)}else return;b.still=b.knocks=0}
 // Oliver: bola saltarina, sale de cada pivote con más fuerza de la que trae.
 const spring=b=>b.quick&&!b.child?.22:0;
 function peg(b,p,nx,ny){if(b.quick&&!b.child){const v=Math.hypot(b.vx,b.vy)||1,k=Math.max(1,430/v);b.vx=clamp(b.vx*k,-350,350);b.vy*=k;if(ny<.2&&b.vy>-260)b.vy=-260;return}
  if(b.style==='impact'){b.vx*=.6;if(b.vy<0)b.vy*=.35;if(!calmMotion)shake=Math.max(shake,.03)}
  else if(b.style==='rapid')part(b,p);
  else if(b.style==='normal'&&(b.magic||0)<FULL&&b.lastPeg!==p){b.lastPeg=p;b.magic=(b.magic||0)+1;if(b.magic===FULL)sound(980,.02,.1)}}
 // Guerrero: si el golpe basta para tumbarlo, la bola sigue de largo.
 function crush(b,e){if(b.style!=='impact'||e.type==='boss'||e.mini||e.owner||b.power*bounceMultiplier(b)<e.hp)return false;b.through=e;ballImpact(e,b);b.power*=.88;b.vy=Math.max(b.vy,240);return true}
 function mult(e,b){if(!b.style)return 1;
  if(b.style==='normal')return b.magic?1:.8;
  if(b.style==='oliver'){const me=b.kin?'duoKin':'duoMe',other=b.kin?'duoMe':'duoKin';e[me]=time;if(time-(e[other]??-9)<.9){rings.push({x:e.x,y:e.y,r:e.r+16,t:.24,max:.24,c:'#ffe08a'});return 1.6}}
  return 1}
 function impact(e,b){if(b.style==='normal'&&b.magic){const n=b.magic,R=36+n*9;b.magic=0;b.lastPeg=null;rings.push({x:e.x,y:e.y,r:R,t:.32,max:.32,c:n>2?'#ffba87':'#ffe08a'});
   for(const a of [...enemies])if(a!==e&&!a.dead&&a.y-a.r<FLOOR+4&&Math.hypot(a.x-e.x,a.y-e.y)<R+a.r*.4)hurt(a,b.power*.14*n,null,b)}
  else if(b.style==='impact'&&!e.dead&&e.type!=='boss'&&!e.owner)e.ky=Math.max(e.ky,165)}
 // Arquera: la bola se abre en dos, una a cada lado del pivote. Dos veces como mucho: 1, 2 y 4 bolas, cada vez más pequeñas.
 function part(b,p){if(b.child||(b.gen||0)>1||b.lastPeg===p||balls.length>36)return;
  const side=b.x<p.x?-1:1,v=Math.max(120,Math.abs(b.vx)),x=clamp(p.x*2-b.x,LEFT+b.r,RIGHT-b.r);
  b.gen=(b.gen||0)+1;b.lastPeg=p;b.r=Math.max(4,b.r*.82);b.grow=b.r-ballRadius();b.power*=.62;b.vx=side*v;
  balls.push({...b,x,vx:-side*v,trail:[],contacts:new Map(),chainHits:(b.chainHits||0)+1,bounces:(b.bounces||0)+1,visited:[...(b.visited||[]),p],chainContacts:[...(b.chainContacts||[]),p],chainKinds:[...(b.chainKinds||[])]});
  particle(p.x,p.y-p.r,'#fff0a0',4);sound(760+b.gen*220,.018,.06)}
 // --- Dibujo ---
 const DIAMOND=['....0....','...030...','..03330..','.0333330.','033323330','.0332330.','..03230..','...030...','....0....'],SPARK=['.3.','333','.3.'],DOT=['000','030','000'];
 const iron=n=>()=>Array.from({length:n},(_,y)=>Array.from({length:n},(_,x)=>{const R=n/2,a=x+.5-R,c=y+.5-R,d=Math.hypot(a,c);return d>R?'.':d>R-1?3:d>R-2.1?0:Math.hypot(a+R*.35,c+R*.35)<R*.24?3:Math.abs(a-c)<1.2&&d>R*.35?0:a+c>R*.45?0:1}).join(''));
 function draw(b){const mine=starter==='oliver'&&!b.kin;if(!b.style&&!mine)return false;const k=canvas.width/W,bit=(id,g,x,y)=>Pocket.bitmap(ctx,'st:'+id,g,x,y,k,id.startsWith('iron')?GameplayColor.P.iron:id.startsWith('oli')?GameplayColor.P.oliver:id==='kin'?GameplayColor.P.split:GameplayColor.P.ball);
  // Bola con dos plumas, que apuntan al revés de donde va.
  if(b.style==='rapid'){const v=Math.hypot(b.vx,b.vy)||1,x=-b.vx/v,y=-b.vy/v,n=Math.max(1,2-(b.gen||0));Pocket.ball(ctx,b,k);ctx.fillStyle=GameplayColor.C.paper;for(const s of [-1,1])for(let i=1;i<=3+n;i++){const u=b.r+i*1.4,w=s*(1.5+i*.9);ctx.fillRect(Math.round((b.x+x*u-y*w)*k)/k,Math.round((b.y+y*u+x*w)*k)/k,2/k,2/k)}return true}
  if(b.style==='impact'){if(b.explosive||b.frost||b.venom||b.electric){Pocket.ball(ctx,b,k);return true}const n=Math.max(11,Math.round(b.r*2*k)+2);bit('iron'+n,iron(n),b.x,b.y);return true}
  if(b.kin){if(b.explosive||b.frost||b.venom||b.electric){Pocket.ball(ctx,b,k);return true}bit('kin',()=>DIAMOND,b.x,b.y);return true}
  // La de Oliver es pequeña y rápida: va casi negra, también sus trozos, con brillo y estela marcada, para no perderla de vista.
  if(mine){if(b.explosive||b.frost||b.venom||b.electric){Pocket.ball(ctx,b,k);return true}for(let i=0;i<b.trail.length;i++){const q=b.trail[i],s=Math.max(2,Math.round(b.r*k*1.3*(i+1)/b.trail.length))/k;ctx.fillStyle=GameplayColor.P.oliver[i<2?1:2];ctx.fillRect(Math.round((q[0]-s/2)*k)/k,Math.round((q[1]-s/2)*k)/k,s,s)}
   const n=Math.max(9,Math.round(b.r*2*k)+2);bit('oli'+n,()=>Array.from({length:n},(_,y)=>Array.from({length:n},(_,x)=>{const R=n/2,d=Math.hypot(x+.5-R,y+.5-R);return d>R?'.':d>R-1.1?3:d>R-2.1?0:Math.hypot(x+.5-R*.68,y+.5-R*.68)<R*.34?3:1}).join('')),b.x,b.y);return true}
  if(b.magic){Pocket.ball(ctx,b,k);for(let i=0;i<b.magic;i++){const a=(calmMotion?0:b.life*7)+i*Math.PI*2/b.magic;bit(b.magic===FULL?'spark':'dot',()=>b.magic===FULL?SPARK:DOT,b.x+Math.cos(a)*(b.r+7),b.y+Math.sin(a)*(b.r+7))}return true}
  return false}
 function drawKin(){const k=canvas.width/W;
  for(const [id,x] of here()){Pocket.shade(ctx,x,HERO_Y-3,26,k);const o={t:time,rate:fireRate,fireTimer,fired:true,active:state==='play',cast:null,calm:calmMotion};SiegeMotion.hero(ctx,id,o,x,HERO_Y,k)||Pocket.sprite(ctx,cartoonArt,'h:'+id,30,x,HERO_Y,k)}}
 return {TUNE,size,free,floor,spring,force,wait,dress,family,fall,peg,crush,mult,impact,draw,drawKin};
})();
