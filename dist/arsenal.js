/* Armería: seis poderes que trabajan solos. Ballesta (bolt), Abrojos (trap), Rastrillo (gate), Furia (rage),
   Brújula (seek) y Campana (bell), con sus combos y evoluciones. Los identificadores son los de su icono. */
const Arsenal=(()=>{
 const lv=id=>cannonLevels[id]||0,pair=(a,b)=>lv(a)>0&&lv(b)>0,evo=id=>Loot.evolved.has(id);
 const onField=e=>!e.dead&&!(e.grave>0)&&e.y-e.r<FLOOR,plain=e=>e.type!=='boss'&&!e.mini&&!e.half&&!e.twin&&!e.owner;
 let arrows=[],traps=[],reload=0,laid=0,streak=0,calm=0,hits=0,quiet=0,bars=0,charges=0,drop=9;
 function reset(){arrows=[];traps=[];reload=1.5;laid=streak=calm=hits=quiet=bars=charges=0;drop=9}
 // Golpe que no viene de una bola.
 const wound=(e,n)=>hurt(e,damage*n,null,null,true);
 function area(x,y,r,n,own){rings.push({x,y,r,t:.3,max:.3,c:'#ffba87'});for(const e of [...enemies])if(e!==own&&onField(e)&&Math.hypot(e.x-x,e.y-y)<r+e.r*.4)wound(e,n)}

 // Ballesta: dispara sola al enemigo más cercano a la muralla.
 const rest=()=>(3.5-.5*lv('bolt'))*(pair('bolt','speed')?.75:1);
 function shootBolts(){const all=enemies.filter(e=>onField(e)&&e.y+e.r>DANGER),near=pair('bolt','target')?e=>e.y-(e.mark>0?2000:0):e=>e.y;if(!all.length)return false;
  all.sort((a,b)=>near(a)-near(b));for(const e of all.slice(0,evo('volley')?3:1))arrows.push({x:gunX,y:TOP+8,to:e,a:Math.PI/2,t:0});sound(620,.012,.06);return true}
 function strike(a){const e=a.to;if(pair('bolt','target'))e.mark=Math.max(e.mark||0,3+lv('target'));if(pair('bolt','venom'))poisonEnemy(e,{venom:lv('venom'),power:damage},.8);particle(e.x,e.y,'#fff0a0',3);wound(e,.7+.4*lv('bolt'))}

 // Abrojos: la bola que se pierde por abajo deja una trampa donde cae.
 function fallen(b){if(!lv('trap')||b.child||laid>0)return;laid=.7;if(traps.length>=3+2*lv('trap'))traps.shift();traps.push({x:clamp(b.x,LEFT+12,RIGHT-12),y:FLOOR-17,t:0,uses:evo('minefield')?3:1,rest:0})}
 function spring(q,e){q.uses--;q.rest=.5;const n=.5+.3*lv('trap');if(pair('trap','frost')&&plain(e))e.frozen=Math.max(e.frozen,1.4);if(pair('trap','venom'))poisonEnemy(e,{venom:lv('venom'),power:damage},.8);
  if(pair('trap','explosive'))area(q.x,q.y,58,n*.6,e);particle(q.x,q.y,'#fff0a0',4);wound(e,n)}

 // Furia: cada baja seguida sube el daño de las bolas; se apaga si pasan 3 s sin bajas.
 const top=()=>pair('rage','impact')?14:10,full=()=>streak>=top(),heat=()=>lv('rage')?(1+.01*lv('rage')*streak)*(evo('berserk')&&full()?1.35:1):1;
 function kill(){if(!lv('rage'))return;calm=pair('rage','frost')?4.5:3;if(full())return;streak++;if(full())combo('¡FURIA!','rage')}
 const mult=b=>heat()*(1+.05*(b?.last?lv('seek'):0));

 // Brújula: la bola se desvía un poco hacia el enemigo que tiene cerca por debajo.
 function steer(b,dt){if(!lv('seek')||b.child&&!pair('seek','split')||b.y<DANGER)return;
  if(!((b.look=(b.look||0)-dt)>0)){b.look=.12;b.aim=null;const R=(evo('hunter')?230:150);let best=1e9;for(const e of enemies){if(!onField(e)||e.phased||b.through===e)continue;const dx=Math.abs(e.x-b.x),dy=e.y-b.y;if(dx>R||dy<-70||dy>R*1.8||e===b.last)continue;const d=(dx+Math.abs(dy)*.5)*(pair('seek','target')&&e.mark>0?.3:1);if(d<best){best=d;b.aim=e}}}
  const e=b.aim;if(!e||e.dead)return;const pull=230*lv('seek')*(pair('seek','rebound')&&b.chainHits>1?1.6:1);b.vx=clamp(b.vx+clamp((e.x-b.x)/30,-1,1)*pull*dt,-340,340)}

 // Campana: tras muchos golpes de bola suena y aturde a toda la tropa.
 const need=()=>75-15*lv('bell'),stunFor=()=>(.7+.25*lv('bell'))*(evo('toll')?1.8:1);
 function toll(){quiet=7;hits=0;rings.push({x:gunX,y:TOP,r:300,t:.6,max:.6,c:'#ffe08a'},{x:gunX,y:TOP,r:460,t:.8,max:.8,c:'#ffe08a'});sound(392,.07,.7);sound(784,.03,.5);combo('¡CAMPANA!','bell');const s=stunFor();let n=0;
  for(const e of [...enemies])if(onField(e)){if(plain(e)){e.stun=Math.max(e.stun>0?e.stun:0,s);e.frozen=Math.max(e.frozen,s)}if(pair('bell','echo'))wound(e,.4);if(pair('bell','electric')&&n<4&&!e.dead){n++;arcs.push({x:e.x,y:DANGER,x2:e.x,y2:e.y,t:.24});wound(e,.5)}}}
 function impact(e,b){b.last=e;b.look=0;if(lv('bell')&&++hits>=need()&&quiet<=0)toll()}

 // Rastrillo: cae cuando alguien va a tocar la muralla y lo echa atrás; luego se recarga.
 const wait=()=>70-15*lv('gate'),most=()=>evo('bastion')?2:1;
 function gate(e){if(!lv('gate')||charges<1||breachGrace>0)return false;charges--;drop=0;breachGrace=Math.max(breachGrace,.8);shake=Math.max(shake,.16);sound(80,.09,.3);combo('¡RASTRILLO!','gate');addLabel(e.x,DANGER+26,'','gate');
  for(const a of [...enemies])if(onField(a)&&plain(a)&&a.y-a.r<DANGER+120){a.y=Math.max(a.y,DANGER+a.r+1);if(pair('gate','frost'))a.frozen=Math.max(a.frozen,2);wound(a,pair('gate','heavy')?2.4:1.2);/* después del golpe, que limita el empuje */a.ky=Math.max(a.ky||0,760)}
  if(e.y-e.r<DANGER)e.y=DANGER+e.r+1;if(pair('gate','bell')&&quiet<=0)toll();return true}

 function update(dt){laid-=dt;quiet-=dt;drop+=dt;
  if(streak&&(calm-=dt)<=0)streak=0;
  if(lv('gate')&&charges<most()&&(bars-=dt)<=0){charges++;bars=wait()}
  if(lv('bolt')&&(reload-=dt)<=0)reload=shootBolts()?rest():.3;
  for(const a of arrows){a.t+=dt;if(a.to.dead){a.to=enemies.filter(onField).sort((p,q)=>Math.hypot(p.x-a.x,p.y-a.y)-Math.hypot(q.x-a.x,q.y-a.y))[0];if(!a.to){a.t=99;continue}}
   const dx=a.to.x-a.x,dy=a.to.y-a.y,d=Math.hypot(dx,dy)||1,v=520*dt;a.a=Math.atan2(dy,dx);if(d<a.to.r*.6+v){strike(a);a.t=99;continue}a.x+=dx/d*v;a.y+=dy/d*v}
  if(arrows.length)arrows=arrows.filter(a=>a.t<4);
  for(const q of traps){q.t+=dt;q.rest-=dt;if(q.rest>0)continue;const e=enemies.find(e=>onField(e)&&Math.abs(e.x-q.x)<e.r+9&&Math.abs(e.y-q.y)<e.r+7);if(e)spring(q,e)}
  if(traps.length)traps=traps.filter(q=>q.uses>0)}

 // Virote en 16 direcciones, abrojo y púas del rastrillo.
 const dart=s=>{const n=17,g=Array.from({length:n},()=>Array(n).fill('.')),a=s*Math.PI/8,c=Math.cos(a),d=Math.sin(a),put=(x,y,t)=>{x=Math.round(8+x);y=Math.round(8+y);if(g[y]?.[x])g[y][x]=t};
  for(let i=-7;i<=6;i+=.5)for(const [u,v] of [[1,0],[-1,0],[0,1],[0,-1]])put(c*i+u,d*i+v,'0');for(let i=-7;i<=6;i+=.5)put(c*i,d*i,i<-4?'3':'1');for(let i=0;i<=4;i+=.5)for(let w=-1;w<=1;w+=.25)put(c*(7-i)-d*w*i*.75,d*(7-i)+c*w*i*.75,Math.abs(w)===1||!i?'0':'3');return g.map(r=>r.join(''))};
 const thorn=['......0......','.....030.....','.....030.....','....03320....','....03320....','..003332200..','.03330.02220.','0330.030.0220','00..03320..00','....00000....'];
 const teeth=w=>Array.from({length:8},(_,y)=>Array.from({length:w},(_,x)=>{const m=x%13,t=Math.abs(m-6);return y<2?(y?'2':'3'):y<5?(t<2?'3':t===2?'0':'.'):t<=6-y?'3':t<=7-y?'0':'.'}).join(''));
 function draw(){const k=canvas.width/W;
  for(const q of traps)Pocket.bitmap(ctx,'thorn',()=>thorn,q.x,q.y-(calmMotion||q.t>.16?0:(.16-q.t)*60),k);
  if(lv('gate')&&(charges>0||drop<.5)){const w=Math.round((RIGHT-LEFT)*k),y=drop<.5&&!calmMotion?Math.sin(drop/.5*Math.PI)*26:0;Pocket.bitmap(ctx,'teeth:'+w,()=>teeth(w),W/2,DANGER+5+y,k)}
  for(const a of arrows){const s=(Math.round(a.a/(Math.PI/8))+16)%16;Pocket.bitmap(ctx,'dart:'+s,()=>dart(s),a.x,a.y,k)}}
 return {reset,update,draw,mult,impact,fallen,kill,steer,gate,toll,get arrows(){return arrows},get traps(){return traps},get streak(){return streak},get charges(){return charges}};
})();
