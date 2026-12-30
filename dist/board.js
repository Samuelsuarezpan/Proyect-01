/* Tablero fijo de pinball entre la muralla y las tropas. El reparto lo hace layout.js: cambia en cada
   partida y con cada campo, y dura hasta el siguiente. Algunas formaciones se mueven despacio y siempre igual,
   así que se puede apuntar a ellas.
   Las runas (n) se encienden al tocarlas; con todas encendidas, pleno. */
const Board=(()=>{
 const code={n:'normal',b:'bumper',t:'triangle',c:'crystal',d:'target',m:'multiplier',s:'spinner',u:'multiball',i:'icepeg',x:'blastpeg',k:'bankpeg',f:'deflect',p:'teleport',g:'magnet',v:'divider',e:'elastic',l:'elemental',r:'fragile',a:'boost',o:'cannon',h:'lever'};
 let slots=[],plan=-1,name='',from=0;
 // Dónde está ahora cada pieza: algunas dan vueltas o van y vienen (layout.js).
 const y=s=>DANGER+48+Layout.at(s,time-from)[1];
 function load(i,delay=0){free();for(const p of pegs)if(p.slot){p.broken=true;particle(p.x,p.y,'#ffe9b0',4)}plan=i;const l=Daily.same('piezas',()=>Daily.level(()=>Divide.layout()));name=l.name;from=time;slots=l.pieces.map(q=>({...q,baseX:q.x,kind:code[q.k],peg:null,lit:false,wait:delay+q.y*.6+Math.abs(q.x-210)*.001}));targetProgress=0}
 function reset(){plan=-1;slots=[]}
 function update(dt){
  const i=Divide.key;if(i!==plan)load(i,plan===-1?0:.4);
  const duel=enemies.some(e=>e.type==='boss'&&!e.dead);
  for(const s of slots){
   const [X,Z]=Layout.at({...s,x:s.baseX},time-from),Y=DANGER+48+Z;s.now=X;
   // Con un jefe, las piezas especiales del centro se esconden: queda un pasillo recto hasta él.
   if(duel&&!Divide.arena&&s.k!=='n'&&Math.abs(X-210)<36){if(s.peg){if(s.peg.load)fire(s.peg);pinReleaseQueue.push(...(s.peg.storage||[]).splice(0));s.peg.broken=true;s.peg=null;particle(X,Y,'#ffe9b0',4)}s.wait=1;continue}
   if(s.peg&&!s.peg.broken){s.peg.x=s.peg.baseX=X;s.peg.y=Y;s.peg.lamp=s.lit;if(s.peg.load&&time>=s.peg.fireAt)fire(s.peg);continue}
   if(s.peg){s.peg=null;s.wait=8}
   s.wait-=dt;if(s.wait>0)continue;
   // Una pieza rota vuelve cuando su sitio queda libre.
   if(enemies.some(e=>!e.dead&&Math.hypot(e.x-X,e.y-Y)<e.r+20))continue;
   s.peg=addMovingPeg(X,Y,0,s.kind);s.peg.slot=s;if(s.peg.r<14)s.peg.r=s.kind==='normal'?9:s.kind==='deflect'?14:s.kind==='cannon'?16:13;s.peg.pulse=1;if(s.kind==='elemental')s.peg.element=['frost','explosive','electric','venom'][(roomIndex()+(X>210?1:0))%4]}}
 // Mortero: se traga la bola y la dispara con más fuerza al enemigo más cercano. Palanca: baja los muros un rato.
 function fire(p){const b=p.load;p.load=null;p.cooldown=1.6;p.pulse=1;let e=null,d=1e9;for(const a of enemies)if(!a.dead&&!(a.grave>0)&&a.y-a.r<FLOOR){const q=Math.hypot(a.x-p.x,a.y-p.y);if(q<d){d=q;e=a}}
  const dx=e?e.x-p.x:rnd(-60,60),dy=e?e.y-p.y:200,l=Math.hypot(dx,dy)||1,ux=dx/l,uy=dy/l;b.x=clamp(p.x+ux*(p.r+b.r+3),LEFT+b.r,RIGHT-b.r);b.y=p.y+uy*(p.r+b.r+3);b.vx=clamp(ux*460,-340,340);b.vy=uy*460-(uy<.5?60:0);b.trail=[];b.power*=1.25;pinReleaseQueue.push(b);particle(p.x,p.y,'#ffe7a0',8);sound(120,.05,.18)}
 function free(){for(const s of slots)if(s.peg?.load)fire(s.peg)}
 function touch(b,p){
  if(p.kind==='cannon'&&p.cooldown<=0&&!p.load&&!b.child&&p.y>DANGER+30&&p.y<FLOOR-22){b.captured=true;p.load=b;p.fireAt=time+.45;Narrative.emit('peg','cannon')}
  if(p.kind==='lever'&&p.cooldown<=0){p.cooldown=14;Divide.open(6);combo('¡MUROS ABAJO!','wall');sound(150,.05,.4);Narrative.emit('peg','lever')}}
 function hit(p){const s=p.slot;if(!s||s.kind!=='normal'||s.lit)return;s.lit=p.lamp=true;Narrative.emit('rune:lit');const studs=slots.filter(q=>q.kind==='normal'),on=studs.filter(q=>q.lit).length;sound(660+on*70,.03,.09);Relics.rune(p);
  if(on<studs.length)return;
  for(const q of studs){q.lit=false;if(q.peg&&!q.peg.broken){q.peg.lamp=false;rings.push({x:q.peg.x,y:q.peg.y,r:34,t:.5,max:.5,c:'#ffe08a'});if(studs.indexOf(q)%2===0&&balls.length<34)pinReleaseQueue.push(newBall(q.peg.x,q.peg.y+q.peg.r+9,rnd(-90,90),60,damage*.8))}}
  addPower(10);jackpots++;Narrative.emit('rune:all');Progress.pleno();Worlds.pleno();comboSeen['¡PLENO!']=-99;combo('¡PLENO!','multi');sound(1050,.06,.35);collectionPulse=.25}
 // Talismán: el poder enciende todas las que quedan y remata el pleno.
 function lightAll(){for(const s of slots)if(s.kind==='normal'&&!s.lit&&s.peg&&!s.peg.broken){hit(s.peg);if(!s.lit)return}}
 let jackpots=0;
 return {update,reset,hit,touch,lightAll,y,code,get form(){return name},get slots(){return slots},get jackpots(){return jackpots}};
})();
