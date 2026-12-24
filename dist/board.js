/* Tablero fijo de pinball entre la muralla y las tropas. Las piezas no caminan: están siempre en el mismo
   sitio, así se aprenden y se puede apuntar a ellas. Cada diseño dura un mundo. Las columnas impares caen
   entre carriles, de modo que siempre hay pasillos rectos para disparar directo a las tropas.
   Las runas (n) se encienden al tocarlas; con todas encendidas, pleno. */
const Board=(()=>{
 const code={n:'normal',b:'bumper',t:'triangle',c:'crystal',d:'target',m:'multiplier',s:'spinner',u:'multiball',i:'icepeg',x:'blastpeg',k:'bankpeg',f:'deflect',p:'teleport',g:'magnet',v:'divider',e:'elastic',l:'elemental',r:'fragile',a:'boost'};
 const plans=[
  // Centro de pinball: tambor grande en medio y tres dianas alrededor.
  ['...n...n...','.d...b...d.','...n...n...','.n...d...n.','...m...m...','.c...n...c.'],
  // Portales: el de abajo devuelve la bola arriba.
  ['.n...p...n.','...s...s...','.d...n...d.','...n...n...','.k...d...k.','...x.p.i...'],
  // Embudo: las rampas llevan al tambor de tres bolas.
  ['.t...n...t.','...n...n...','.e...u...e.','.n.d...d.n.','.g...d...g.','...m...m...'],
  // Doble rebote: dos bumpers arriba y divisores debajo.
  ['...b...b...','.n...d...n.','...v...v...','.d...s...d.','.n.n...n.n.','.x...l...x.'],
  // Galería de tiro: las tres dianas a la vista.
  ['.d...d...d.','...n.n.n...','.f...b...f.','...n...n...','.l...c...l.','.n.v...v.n.'],
  // Molino: aspas arriba, guantes que devuelven al centro.
  ['...s...s...','.n...a...n.','.d.n...n.d.','.n...u...n.','...k.d.k...','.r...m...r.'],
 ];
 const X=c=>48+32.4*c,rows=6;let slots=[],plan=-1;
 const y=s=>DANGER+48+(FLOOR-DANGER)*.54*s.row/(rows-1);
 function load(i,delay=0){for(const p of pegs)if(p.slot){p.broken=true;particle(p.x,p.y,'#ffe9b0',4)}plan=i;slots=[];plans[i%plans.length].forEach((r,row)=>[...r].forEach((c,col)=>{if(c!=='.')slots.push({row,x:X(col),kind:code[c],peg:null,lit:false,wait:delay+row*.12+Math.abs(col-5)*.03})}));targetProgress=0}
 function reset(){plan=-1;slots=[]}
 function update(dt){
  const i=Math.floor(time/ROOM_TIME)%plans.length;if(i!==plan)load(i,plan<0?0:.4);
  for(const s of slots){
   if(s.peg&&!s.peg.broken){s.peg.y=y(s);s.peg.lamp=s.lit;continue}
   if(s.peg){s.peg=null;s.wait=8}
   s.wait-=dt;if(s.wait>0)continue;
   // Una pieza rota vuelve cuando su sitio queda libre.
   const Y=y(s);if(enemies.some(e=>!e.dead&&Math.hypot(e.x-s.x,e.y-Y)<e.r+20))continue;
   s.peg=addMovingPeg(s.x,Y,0,s.kind);s.peg.slot=s;if(s.peg.r<14)s.peg.r=s.kind==='normal'?9:s.kind==='deflect'?14:13;s.peg.pulse=1;if(s.kind==='elemental')s.peg.element=['frost','explosive','electric','venom'][(plan+(s.x>210?1:0))%4]}}
 function hit(p){const s=p.slot;if(!s||s.kind!=='normal'||s.lit)return;s.lit=p.lamp=true;const studs=slots.filter(q=>q.kind==='normal'),on=studs.filter(q=>q.lit).length;sound(660+on*70,.03,.09);Relics.rune(p);
  if(on<studs.length)return;
  for(const q of studs){q.lit=false;if(q.peg&&!q.peg.broken){q.peg.lamp=false;rings.push({x:q.x,y:y(q),r:34,t:.5,max:.5,c:'#ffe08a'});if(studs.indexOf(q)%2===0&&balls.length<34)pinReleaseQueue.push(newBall(q.x,y(q)+q.peg.r+9,rnd(-90,90),60,damage*.8))}}
  addPower(10);jackpots++;Progress.pleno();Worlds.pleno();comboSeen['¡PLENO!']=-99;combo('¡PLENO!','multi');sound(1050,.06,.35);collectionPulse=.25}
 // Talismán: el poder enciende todas las que quedan y remata el pleno.
 function lightAll(){for(const s of slots)if(s.kind==='normal'&&!s.lit&&s.peg&&!s.peg.broken){hit(s.peg);if(!s.lit)return}}
 let jackpots=0;
 return {update,reset,hit,lightAll,y,plans,code,get slots(){return slots},get jackpots(){return jackpots}};
})();
