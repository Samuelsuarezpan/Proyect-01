/* Tropas: llegan en grupos de una misma familia, con jefe de grupo y huecos entre grupos. Cada mundo tiene
   las suyas. También las habilidades de los ocho enemigos de V0.55. */
const Troops=(()=>{
 // r, vida, velocidad base (como la tabla de spawn).
 const types={wolf:[13,4.2,30],bee:[10,2.4,34],mummy:[14,4.1,18],eye:[13,4.2,22],lizard:[14,4.8,22],turtle:[16,5.8,14],snowman:[14,4.4,18],penguin:[12,3.9,28]};
 // t: tropa, L: cabecilla, s: apoyo, at: segundo desde el que sale, w: mundo propio.
 const squads=[
  {name:'SLIMES',t:['bud','mini'],L:['splitter'],s:['healer'],at:0,w:0},{name:'GOBLINS',t:['runner'],L:['saboteur','builder'],s:['thief'],at:0,w:0},
  {name:'LOBOS',t:['wolf'],L:['wolf'],at:8,w:0},{name:'ABEJAS',t:['bee'],L:['bee'],s:['regen'],at:14,w:0},{name:'SETAS',t:['healer','bud'],L:['breeder'],s:['regen'],at:28,w:0},
  {name:'ARAÑAS',t:['crab','sweeper'],L:['crab'],at:18,w:1},{name:'MURCIÉLAGOS',t:['zigzag','jumper'],L:['skater'],at:10,w:1},{name:'HUESOS',t:['cog','linked'],L:['pusher'],at:14,w:1},{name:'MOMIAS',t:['mummy'],L:['mummy'],at:30,w:1},{name:'OJOS',t:['eye'],L:['eye'],s:['zigzag'],at:36,w:1},{name:'FANTASMAS',t:['ghost','chameleon'],L:['ghost'],s:['parasite'],at:45,w:1},
  {name:'DIABLILLOS',t:['ember','explosive'],L:['ember'],at:32,w:2},{name:'SALAMANDRAS',t:['lizard'],L:['lizard'],at:40,w:2},{name:'TORTUGAS',t:['turtle'],L:['turtle'],at:45,w:2},{name:'ORCOS',t:['tank','breaker'],L:['brute'],s:['commander'],at:36,w:2},{name:'GÓLEMS',t:['crystalline'],L:['carrier'],s:['fuser'],at:60,w:2},
  {name:'PINGÜINOS',t:['penguin'],L:['penguin'],at:40,w:3},{name:'MUÑECOS',t:['snowman'],L:['snowman'],at:45,w:3},{name:'CABALLEROS',t:['shield','shell'],L:['deflector'],s:['protector'],at:50,w:3},{name:'MAGOS',t:['cryo','magnetic'],L:['artillery'],s:['generator'],at:45,w:3}];
 const shapes=[['.L.','ttt','tst'],['ttt','tLt','.s.'],['t.t','tLt','tst'],['tt','Lt','st','tt'],['.tt.','tLst','.tt.'],['t..','tL.','tst'],['..t','.Lt','tst']];
 const any=a=>a[Math.floor(Math.random()*a.length)];let last='';
 function choose(at=time){const w=roomIndex(at),ok=squads.filter(q=>at>=q.at&&q.name!==last),own=ok.filter(q=>q.w===w),q=any(own.length&&Math.random()<.78?own:ok);last=q.name;return q}
 const lanesOf=(o,n)=>Array.from({length:n},(_,i)=>o+i);
 // Hueco más libre donde quepa un grupo de n carriles.
 function side(n){let best=[],y=1e9;for(let o=0;o+n<=6;o++){const q=nextEntryY(lanesOf(o,n));if(q<y-4){y=q;best=[o]}else if(q<y+4)best.push(o)}return any(best)}
 function pack(q,reinforcement){
  const shape=any(shapes),n=shape[0].length,o=side(n),id=++blockId,y=nextEntryY(lanesOf(o,n)),gap=Math.min(54,rowSpacing()),linked=[];
  shape.forEach((r,i)=>{marchRow++;for(let c=0;c<n;c++){if(r[c]==='.')continue;const type=any(r[c]==='L'?q.L:r[c]==='s'?q.s||q.t:q.t),e=laneEnemy(type,y+i*gap,o+c,reinforcement,marchRow);e.block=id;if(type==='linked')linked.push(e)}});
  for(let i=0;i+1<linked.length;i+=2){linked[i].linkMate=linked[i+1];linked[i+1].linkMate=linked[i]}
  rushBlock(id);return id}
 // Un grupo normal; las hordas son dos o tres grupos de la misma familia a la vez.
 function send(q,reinforcement,horde){const n=horde?hordeCount>7?3:2:1;for(let i=0;i<n;i++)pack(q,reinforcement);return blockInterval(time,horde)*(horde?.85:.42)}
 const door=()=>any(squads.filter(q=>time>=q.at&&q.w===roomIndex()).concat(squads.slice(0,2))).t[0];
 const march=e=>e.type==='wolf'&&e.dash>0?2.2:e.type==='turtle'&&e.tuck>0?.2:1;
 function act(e,dt){
  if(e.tuck>0)e.tuck-=dt;
  if(e.type==='wolf'&&e.ability<=0){for(const a of enemies)if(a.type==='wolf'&&!a.dead&&a.block===e.block){a.dash=.6;a.ability=rnd(3.4,4.2)}}
  else if(e.type==='eye'&&e.ability<=0){const b=balls.find(b=>!b.captured&&b.vy>0&&Math.abs(b.x-e.x)<e.r+b.r&&e.y-b.y>20&&e.y-b.y<95);if(b){e.homeX=clamp(e.x+(b.x>e.x?-1:1)*48,LEFT+e.r,RIGHT-e.r);e.ability=2.4;particle(e.x,e.y,'#d8cbff',4)}}
  else if(e.type==='snowman'&&e.ability<=0){e.ability=1;if((e.grown=(e.grown||0)+1)<=8){e.hp+=e.max*.05;e.max*=1.05;e.r=Math.min(24,e.r+.45)}}}
 // Vaivén propio: devuelve el destino o null.
 function sway(e,t,dt){if(e.type==='bee')return e.homeX+Math.sin(t*3.1+e.phase)*24;if(e.type==='eye')return e.homeX;
  if(e.type==='penguin'){e.homeX+=(e.dashDir||1)*62*dt;if(e.homeX<LEFT+e.r)e.dashDir=1;if(e.homeX>RIGHT-e.r)e.dashDir=-1;return e.homeX}return null}
 // Tortuga: tras un golpe se mete en el caparazón un momento.
 function shield(e,b){if(e.type!=='turtle')return 1;if(e.tuck>0)return .2;if(b&&time-(e.tucked??-9)>3.2){e.tucked=time;e.tuck=1.1}return 1}
 // Momia: se levanta una vez.
 function rise(e){if(e.type!=='mummy'||e.risen)return false;e.risen=true;e.hp=e.max*.35;e.frozen=Math.max(e.frozen,1.2);particle(e.x,e.y,'#fff3c4',12);addLabel(e.x,e.y-e.r,'','redo');return true}
 // Salamandra: al caer enciende la pieza más cercana.
 function die(e){if(e.type!=='lizard')return;const p=pegs.filter(p=>p.slot&&!p.broken&&!['normal','multiball','teleport'].includes(p.kind)&&Math.hypot(p.x-e.x,p.y-e.y)<130).sort((a,b)=>Math.hypot(a.x-e.x,a.y-e.y)-Math.hypot(b.x-e.x,b.y-e.y))[0];if(p){p.ember=2;arcs.push({x:e.x,y:e.y,x2:p.x,y2:p.y,t:.3})}}
 return {types,squads,shapes,choose,send,door,march,act,sway,shield,rise,die,reset(){last=''}};
})();
