/* Tropas: llegan en grupos de una misma familia, con jefe de grupo y huecos entre grupos. Cada mundo tiene
   las suyas. También las habilidades de los ocho enemigos de V0.55. */
const Troops=(()=>{
 // r, vida, velocidad base (como la tabla de spawn).
 const types={wolf:[13,4.2,30],bee:[10,2.4,34],mummy:[14,4.1,18],eye:[13,4.2,22],lizard:[14,4.8,22],turtle:[16,5.8,14],snowman:[14,4.4,18],penguin:[12,3.9,28]};
 // t: tropa, L: cabecilla, s: apoyo, at: segundo del mundo desde el que sale, w: mundo, f: formación propia.
 // Cada mundo solo saca a los suyos.
 const squads=[
  {name:'SLIMES',t:['bud','mini'],L:['splitter'],s:['healer'],at:0,w:0},{name:'GOBLINS',t:['runner'],L:['saboteur','builder'],s:['thief'],at:0,w:0},
  {name:'LOBOS',t:['wolf'],L:['wolf'],at:13,w:0,f:[['.L.','t.t'],['..L..','.t.t.','t...t']]},{name:'ABEJAS',t:['bee'],L:['bee'],s:['regen'],at:29,w:0,f:[['t.t.','.L.t','t.t.'],['.tt','tLs','.tt']]},{name:'SETAS',t:['healer','bud'],L:['breeder'],s:['regen'],at:49,w:0},
  {name:'HUESOS',t:['cog','linked'],L:['pusher'],at:0,w:1,grave:1,f:[['t.t','tLt'],['tt.','.Lt','tt.']]},{name:'MURCIÉLAGOS',t:['zigzag','jumper'],L:['skater'],at:0,w:1,f:[['t...','.L..','..t.','...t'],['t.t','.L.','t.t']]},{name:'ARAÑAS',t:['crab','sweeper'],L:['crab'],at:16,w:1,f:[['t.t','.L.'],['.t.','t.t','.L.']]},{name:'MOMIAS',t:['mummy'],L:['mummy'],at:31,w:1,grave:1,f:[['t.t','.L.'],['tLt','t.t']]},{name:'OJOS',t:['eye'],L:['eye'],s:['zigzag'],at:44,w:1},{name:'FANTASMAS',t:['ghost','chameleon'],L:['ghost'],s:['parasite'],at:57,w:1},
  {name:'DIABLILLOS',t:['ember','explosive'],L:['ember'],at:0,w:2},{name:'ORCOS',t:['tank','breaker'],L:['brute'],s:['commander'],at:0,w:2,f:[['tLt','t.t'],['t.t','.L.','ts.']]},{name:'SALAMANDRAS',t:['lizard'],L:['lizard'],at:16,w:2},{name:'TORTUGAS',t:['turtle'],L:['turtle'],at:31,w:2,f:[['t.t','.L.'],['tt','Lt']]},{name:'GÓLEMS',t:['crystalline'],L:['carrier'],s:['fuser'],at:49,w:2},
  {name:'PINGÜINOS',t:['penguin'],L:['penguin'],at:0,w:3,f:[['tttt','.L..'],['t.t.','.t.L','t.t.']]},{name:'MUÑECOS',t:['snowman'],L:['snowman'],at:0,w:3},{name:'CABALLEROS',t:['shield','shell'],L:['deflector'],s:['protector'],at:16,w:3,f:[['tttt','.Ls.'],['ttt','tLt','.s.']]},{name:'MAGOS',t:['cryo','magnetic'],L:['artillery'],s:['generator'],at:36,w:3}];
 const shapes=[['.L.','ttt','tst'],['ttt','tLt','.s.'],['t.t','tLt','tst'],['tt','Lt','st','tt'],['.tt.','tLst','.tt.'],['t..','tL.','tst'],['..t','.Lt','tst']];
 // Carácter de cada mundo: bosque, muchos y ligeros; cripta, salen de tumbas y se lanzan; volcán, lentos y duros
 // que avanzan a pisotones; cumbre, filas que patinan juntas.
 const nature=[{hp:.78,v:1},{hp:.92,v:.88},{hp:1.2,v:.8},{hp:1.05,v:.96}],GRAVE=1.1;
 const hoppers=new Set(['bud','mini','splitter']),heavies=new Set(['tank','brute','breaker','commander','crystalline','carrier']),divers=new Set(['zigzag','jumper']),gliders=new Set(['snowman','shield','shell','deflector','protector','cryo','magnetic','artillery','generator']);
 const fit=e=>{const n=nature[roomIndex()];e.hp=e.max*=n.hp;e.speed*=n.v;return e};
 // Paso propio: k multiplica la marcha (de media, casi 1) y lift levanta el dibujo.
 function step(e){const still=e.frozen>0;if(hoppers.has(e.type)){const u=(e.moveAge*1.15+e.phase/6.283)%1;return u<.55?[1.82,still?0:Math.sin(u/.55*Math.PI)*8]:[0,0]}
  if(heavies.has(e.type)){const u=(time*.95+(e.block||0)%3*.2)%1;return u<.5?[1.9,still?0:Math.sin(u*2*Math.PI)*4]:[.1,0]}
  if(divers.has(e.type)){const u=((e.moveAge+e.phase)/2.8)%1;return u<.7?[.35,0]:[2.5,0]}return [1,0]}
 const any=a=>a[Math.floor(Math.random()*a.length)];let last='';
 // Tras un salto o un pisotón: 0..1 mientras dura el polvo, -1 si no toca.
 const landed=e=>{if(!heavies.has(e.type))return -1;const u=(time*.95+(e.block||0)%3*.2)%1;return u>=.5&&u<.8?(u-.5)/.3:-1};
 // Con el jefe pendiente no se preparan todavía las tropas del mundo siguiente.
 const local=t=>{if(bossLeft())t=Math.min(t,held+(stage()+1)*ROOM_TIME-.01);const w=roomIndex(t),into=stage(t)>3?999:roomTime(t)%ROOM_TIME;return squads.filter(q=>q.w===w).slice(0,Learn.squads()).filter((q,i)=>into>=Math.max(q.at,Learn.points<6?i*30:0))};
 function choose(at=time){const ok=local(at),q=any(ok.length>1?ok.filter(q=>q.name!==last):ok);last=q.name;return q}
 // Al cambiar de mundo, los que aún no han entrado se quedan fuera.
 function enter(){enemies=enemies.filter(e=>e.type==='boss'||e.owner||e.y-e.r<FLOOR);rushes=[];plannedBlock=null;spawnTimer=Math.min(spawnTimer,.6)}
 const lanesOf=(o,n)=>Array.from({length:n},(_,i)=>o+i);
 // Tamaño del grupo: de tres al empezar a completo; la cabecilla nunca falta.
 const cap=()=>3+Math.round(5*crowd());
 function trim(shape){const cells=[];shape.forEach((r,i)=>[...r].forEach((k,c)=>{if(k!=='.')cells.push([k==='L'?-1:Math.random(),i+','+c])}));return new Set(cells.sort((a,b)=>a[0]-b[0]).slice(0,cap()).map(c=>c[1]))}
 function pack(q,reinforcement){
  const [shape,o]=Divide.spot(any(q.f||shapes)),n=shape[0].length,keep=trim(shape),id=++blockId,y=nextEntryY(lanesOf(o,n)),gap=Math.min(54,rowSpacing()),linked=[],mine=[];
  shape.forEach((r,i)=>{marchRow++;for(let c=0;c<n;c++){if(r[c]==='.'||!keep.has(i+','+c))continue;const type=any(r[c]==='L'&&Learn.leaders?q.L:r[c]==='s'&&Learn.helpers?q.s||q.t:q.t),e=laneEnemy(type,y+i*gap,o+c,reinforcement,marchRow);fit(e);e.block=id;mine.push(e);if(type==='linked')linked.push(e)}});
  for(let i=0;i+1<linked.length;i+=2){linked[i].linkMate=linked[i+1];linked[i+1].linkMate=linked[i]}
  // Los muertos no llegan por abajo: salen de la tierra dentro del tablero, si hay sitio.
  if(q.grave){const ys=mine.map(e=>FLOOR-46-Math.round((Math.max(...mine.map(m=>m.y))-e.y)));if(mine.every((e,i)=>!enemies.some(a=>!a.dead&&!mine.includes(a)&&Math.abs(a.x-e.x)<44&&Math.abs(a.y-ys[i])<46))){mine.forEach((e,i)=>{e.y=ys[i];e.grave=GRAVE+i*.09});return id}}
  rushBlock(id);return id}
 // Un grupo normal; las hordas son dos o tres grupos de la misma familia a la vez.
 function send(q,reinforcement,horde){Learn.meet(q);const n=horde?hordeCount>7?3:2:1;for(let i=0;i<n;i++)pack(q,reinforcement);return blockInterval(time,horde)*(horde?.85:.42)}
 const door=()=>any(local(time)).t[0];
 const march=e=>(e.type==='wolf'&&e.dash>0?2.2:e.type==='turtle'&&e.tuck>0?.2:1)*step(e)[0],lift=e=>calmMotion||e.grave>0?0:step(e)[1];
 function act(e,dt){
  if(e.tuck>0)e.tuck-=dt;
  if(e.type==='wolf'&&e.ability<=0){for(const a of enemies)if(a.type==='wolf'&&!a.dead&&a.block===e.block){a.dash=.6;a.ability=rnd(3.4,4.2)}}
  else if(e.type==='eye'&&e.ability<=0){const b=balls.find(b=>!b.captured&&b.vy>0&&Math.abs(b.x-e.x)<e.r+b.r&&e.y-b.y>20&&e.y-b.y<95);if(b){e.homeX=clamp(e.x+(b.x>e.x?-1:1)*48,Divide.lo(e),Divide.hi(e));e.ability=2.4;particle(e.x,e.y,'#d8cbff',4)}}
  else if(e.type==='snowman'&&e.ability<=0){e.ability=1;if((e.grown=(e.grown||0)+1)<=8){if(e.grown===3)Narrative.emit('enemy:act','snowman');e.hp+=e.max*.05;e.max*=1.05;e.r=Math.min(24,e.r+.45)}}}
 // Vaivén propio: devuelve el destino o null.
 function sway(e,t,dt){if(e.type==='bee')return e.homeX+Math.sin(t*3.1+e.phase)*24;if(e.type==='eye')return e.homeX;
  if(e.type==='penguin'){e.homeX+=(e.dashDir||1)*62*dt;if(e.homeX<Divide.lo(e)){if(e.y<(DANGER+FLOOR)/2)Narrative.emit('enemy:act','penguin');e.dashDir=1}if(e.homeX>Divide.hi(e))e.dashDir=-1;return e.homeX}
  if(gliders.has(e.type)&&e.block)return e.homeX+Math.sin(time*.9+e.block)*24;return null}
 // Tortuga: tras un golpe se mete en el caparazón un momento.
 function shield(e,b){if(e.mini)return Mini.guard(e,b);if(e.type!=='turtle')return 1;if(e.tuck>0)return .2;if(b&&time-(e.tucked??-9)>3.2){e.tucked=time;e.tuck=1.1;Narrative.emit('enemy:act','turtle')}return 1}
 // Momia: se levanta una vez.
 function rise(e){if(e.mini)return Mini.rise(e);if(e.type!=='mummy'||e.risen)return false;e.risen=true;Narrative.emit('enemy:act','mummy');e.hp=e.max*.35;e.frozen=Math.max(e.frozen,1.2);particle(e.x,e.y,'#fff3c4',12);addLabel(e.x,e.y-e.r,'','redo');return true}
 // Salamandra: al caer enciende la pieza más cercana.
 function die(e){if(e.type!=='lizard')return;const p=pegs.filter(p=>p.slot&&!p.broken&&!['normal','multiball','teleport'].includes(p.kind)&&Math.hypot(p.x-e.x,p.y-e.y)<130).sort((a,b)=>Math.hypot(a.x-e.x,a.y-e.y)-Math.hypot(b.x-e.x,b.y-e.y))[0];if(p){Narrative.emit('enemy:act','lizard');p.ember=2;arcs.push({x:e.x,y:e.y,x2:p.x,y2:p.y,t:.3})}}
 return {types,squads,shapes,GRAVE,fit,lift,landed,enter,choose,send,door,march,act,sway,shield,rise,die,reset(){last=''}};
})();
