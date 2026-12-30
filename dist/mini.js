/* Minijefes: uno por mundo, a los MINI_AT segundos. Son un monstruo del mundo algo más grande, con corona, y cada uno
   se vence de una manera. No paran la partida ni tienen rótulo propio: suben como los demás y, si llegan a la
   muralla, quitan un corazón y se van. Al caer dejan dos premios en el campo; se coge uno poniéndose encima. */
const Mini=(()=>{
 const T=['#102c20','#35603b','#8bac50','#c7d98b'],R=23,CLIMB=36;
 const kinds=[{type:'wolf',name:'Lobo alfa',tip:'síguelo',hp:5.5},{type:'mummy',name:'Momia real',tip:'remátala en el suelo',hp:1.9},{type:'turtle',name:'Tortuga de roca',tip:'dale con rebotes',hp:1.05},{type:'shield',name:'Caballero de hielo',tip:'dale por los lados',hp:.42}];
 let seen=-1,peak=-1,foe=null,prize=null,result='';
 const reset=()=>{seen=peak=-1;foe=prize=null;result=''};
 const alive=()=>!!foe&&!foe.dead;
 function call(i=roomIndex()){const k=kinds[i],lanes=[1,4],lane=lanes[Math.floor(Math.random()*2)],e=laneEnemy(k.type,FLOOR+30,lane);Troops.fit(e);
  e.mini=i+1;e.r=R;e.hp=e.max*=k.hp*bossEase()/troopGrit();e.block=0;e.dir=e.x<210?1:-1;e.call=3.2;e.face=-Math.PI/2;e.falls=0;foe=e;result='';
  delete comboSeen[k.name];combo(k.name+': '+k.tip,'skull');comboFlash=2.6;sound(150,.04,.25);return e}
 function update(dt){
  if(Practice.on&&!Practice.mini)return;
  const n=stage(),into=roomTime()%ROOM_TIME,duel=enemies.some(e=>e.type==='boss'&&!e.dead);
  if(foe&&!enemies.includes(foe)){if(foe.won)drop(foe);else{result='gone';combo('¡Se escapó!','skull')}foe=null}
  if(alive())nextHorde=Math.max(nextHorde,time+5);
  if(prize)choose(dt,duel);
  if(Practice.on||Saga.ending||Lesson.on||duel||bossRoom===n)return;
  if(seen!==n&&into>=MINI_AT&&into<BOSS_AT-12&&!Loot.pending&&!Relics.pending&&hordeAlert<=0&&!Events.on){seen=n;call()}
  // Lo más intenso del mundo, justo antes del jefe.
  if(peak!==n&&into>=BOSS_AT-21&&!alive()&&!prize){peak=n;nextHorde=Math.min(nextHorde,time)}}
 // Todos suben despacio; de lado, cada uno a su manera.
 function move(e,dt){
  if(e.down>0){if((e.down-=dt)<=0){e.falls++;e.hp=e.max*.45;particle(e.x,e.y,'#fff3c4',10);addLabel(e.x,e.y-e.r,'','redo')}return}
  const slow=e.frozen>0?.75:1,lo=Math.max(LEFT+e.r,Divide.lo(e)),hi=Math.min(RIGHT-e.r,Divide.hi(e));let vx=0,vy=(FLOOR-DANGER)/CLIMB*slow;
  if(e.mini===1){e.call-=dt;if(e.call<=0){if(!e.howl){e.howl=.7;sound(420,.04,.4)}e.howl-=dt;vy=0;if(e.howl<=0){e.howl=0;e.call=6.5;pack(e)}}else vx=128}
  else if(e.mini===2)vx=16;else if(e.mini===3)vx=30;else vx=52;
  e.x+=e.dir*vx*slow*dt;if(e.x<lo){e.x=lo;e.dir=1}if(e.x>hi){e.x=hi;e.dir=-1}e.homeX=e.x;e.y-=vy*dt;
  if(e.mini===4){const want=Math.atan2(DANGER-14-e.y,gunX-e.x),d=want-e.face;e.face+=clamp(d,-.9*dt,.9*dt)}}
 function pack(e){for(const s of [-1,1]){const lane=COLUMN_X.reduce((a,x,i)=>Math.abs(x-e.x-s*60)<Math.abs(COLUMN_X[a]-e.x-s*60)?i:a,0),w=Troops.fit(laneEnemy('wolf',FLOOR+16,lane));w.ability=1}}
 // Cuánto entra de cada golpe. Las bolas de la tortuga tienen que venir de un pivote o de un borde.
 function guard(e,b){let ok=true;
  if(e.mini===3){if(!b)return .5;ok=(b.chainHits||0)>0||b.edge;b.edge=0}
  else if(e.mini===4){if(!b)return .5;const a=Math.atan2(b.y-e.y,b.x-e.x)-e.face;ok=Math.abs(Math.atan2(Math.sin(a),Math.cos(a)))>.8}
  if(ok)return 1;if(time-(e.clank??-9)>.35){e.clank=time;addLabel(e.x,e.y-e.r-8,'','metal');sound(190,.02,.07)}return .06}
 // La momia se desploma en vez de morir: hay que acabar con ella antes de que se levante. A la tercera no se levanta.
 function rise(e){if(e.mini===2&&!(e.down>0)&&e.falls<2){e.down=4;e.hp=e.max*.2;sound(90,.05,.2);return true}e.won=1;return false}

 // Dos premios: una mejora de lo que ya se lleva y, si falta vida, un corazón; si no, oro.
 function drop(e){result='won';const own=cannonUpgrades.filter(u=>cannonLevels[u.id]>0&&cannonLevels[u.id]<u.max),u=own[Math.floor(Math.random()*own.length)],gold=12+4*Math.min(5,stage()),y=clamp(e.y,DANGER+90,FLOOR-90);
  const coin={icon:'coin',name:'+'+gold+' oro',give(){Loot.gold(gold)}},heart={icon:'heal',name:'+1 corazón',give(){life=Math.min(MAX_LIFE,life+1)}};
  const card=u?{icon:u.id,name:nice(u.name),give(){if(cannonLevels[u.id]<u.max)grantCannon(u.id);else Loot.gold(gold)}}:ballLevel<=DAMAGE_MAX?{icon:'damage',name:'Daño',give(){grantBall()}}:heart;
  prize={t:9,near:0,on:null,y,list:[{x:103,...card},{x:317,...(card!==heart&&life<MAX_LIFE?heart:coin)}]};if(gunX>210)prize.list.reverse().forEach((q,i)=>q.x=i?317:103);combo('Ponte sobre un premio','gem');comboFlash=2.2}
 function choose(dt,duel){const p=prize;p.t-=dt;p.age=(p.age||0)+dt;const at=p.age>.6?p.list.find(q=>Math.abs(gunX-q.x)<32):null;p.near=at&&at===p.on?p.near+dt:0;p.on=at;
  if(p.near<.9&&p.t>0&&!duel)return;const q=at||p.list.reduce((a,b)=>Math.abs(a.x-gunX)<Math.abs(b.x-gunX)?a:b);prize=null;q.give();combo(q.name,q.icon);Chip.fx('buy');rings.push({x:q.x,y:p.y,r:40,t:.35,max:.35,c:'#ffe08a'})}

 // La figura, una vez y media más grande con los puntos del mismo tamaño: se redibuja rellenando los bordes, no se estira.
 const made=new Map();
 function big(art,id,i){const key=id+i;if(made.has(key))return made.get(key);const f=art.enemies54.index[id].f,w=f[i+2],h=f[i+3],c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(art.enemies54Sheet,f[i],f[i+1],w,h,0,0,w,h);
  const p=new Uint32Array(g.getImageData(0,0,w,h).data.buffer),at=(x,y)=>x<0||y<0||x>=w||y>=h?0:p[y*w+x],W3=w*3,o=new Uint32Array(W3*h*3);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const [A,B,C,D,E,F,G,H,I]=[at(x-1,y-1),at(x,y-1),at(x+1,y-1),at(x-1,y),at(x,y),at(x+1,y),at(x-1,y+1),at(x,y+1),at(x+1,y+1)],a=D===B&&B!==F&&D!==H,b=B===F&&B!==D&&F!==H,c2=D===H&&D!==B&&H!==F,d=H===F&&D!==H&&B!==F;
   const r=[a?D:E,a&&E!==C||b&&E!==A?B:E,b?F:E,a&&E!==G||c2&&E!==A?D:E,E,b&&E!==I||d&&E!==C?F:E,c2?D:E,c2&&E!==I||d&&E!==G?H:E,d?F:E];for(let k=0;k<9;k++)o[(y*3+(k/3|0))*W3+x*3+k%3]=r[k]}
  const nw=Math.floor(W3/2),nh=Math.floor(h*3/2),z=document.createElement('canvas');z.width=nw;z.height=nh;const q=z.getContext('2d'),m=q.createImageData(nw,nh),v=new Uint32Array(m.data.buffer);for(let y=0;y<nh;y++)for(let x=0;x<nw;x++)v[y*nw+x]=o[(y*2)*W3+x*2];q.putImageData(m,0,0);
  const out={c:z,dx:Math.round(f[i+4]*1.5),dy:Math.round(f[i+5]*1.5)};made.set(key,out);return out}
 function figure(e,x,feet,flip){const art=window.cartoonArt,id='e:'+e.type,f=art?.enemies54?.index[id]?.f;if(!f)return 0;const k=canvas.width/W,d=art.enemies54.scale,n=Pocket.frame(e,time,calmMotion),i=(n*6<f.length?n:n%24)*6,q=big(art,id,i),s=k*d;
  ctx.save();ctx.imageSmoothingEnabled=false;const X=Math.round(x*s)/s;if(flip){ctx.translate(X*2,0);ctx.scale(-1,1)}ctx.drawImage(q.c,X+q.dx/s,(Math.round(feet*s)+q.dy)/s,q.c.width/s,q.c.height/s);ctx.restore();return q.c.height/s}
 const CROWN=['.0..0..0.','030030030','033030330','033333330','032222230','000000000'];
 function paint(e){const k=canvas.width/W,[bx,by]=bumpOf(e),feet=e.y+e.r+2,low=e.down>0?.55:0;Pocket.shade(ctx,e.x,feet-1,e.r*.95,k);
  if(low){const shake=e.down<1.1&&!calmMotion?Math.sin(e.down*50)*1.5:0;ctx.save();ctx.beginPath();ctx.rect(e.x-60,feet-90,120,90);ctx.clip();figure(e,e.x+shake,feet+e.r*1.15,false);ctx.restore()}
  else{const h=figure(e,e.x+bx,feet+by,e.dir>0);if(h)Pocket.bitmap(ctx,'mini-crown',()=>CROWN,e.x+bx,feet+by-h-5,k)}
  if(e.mini===4&&!low)for(let j=-5;j<=5;j++){const a=e.face+j*.155,q=e.r+12;for(const [o,c,z] of [[0,0,5],[0,3,3]])box(c,e.x+Math.cos(a)*q,e.y+Math.sin(a)*q,z,k)}
  return true}
 function box(c,x,y,z,k){ctx.fillStyle=T[c];ctx.fillRect((Math.round(x*k)-(z>>1))/k,(Math.round(y*k)-(z>>1))/k,z/k,z/k)}
 function draw(){const p=prize,art=window.cartoonArt;if(!p||!Pocket.on||!art)return;const n=canvas.width/W,q0=Math.round;
  ctx.save();ctx.setTransform(1,0,0,1,0,0);const B=(c,x,y,w,h)=>{ctx.fillStyle=T[c];ctx.fillRect(q0(x),q0(y),q0(w),q0(h))};
  for(const q of p.list){const up=calmMotion?0:q0(Math.sin(time*4+q.x)*2),x=q0(q.x*n),y=q0(p.y*n)+up,s=22;if(p.t<2.5&&!calmMotion&&Math.floor(p.t*6)%2)continue;B(0,x-s,y-s,s*2,s*2);B(3,x-s+2,y-s+2,s*2-4,s*2-4);const k=q===p.on?Math.min(1,p.near/.9):0;if(k)B(2,x-s+2,y+s-2-(s*2-4)*k,s*2-4,(s*2-4)*k);Pocket.mini(ctx,art,'i:'+q.icon,x,y,1,32);
   for(let i=0;i<4;i++)B(i%2?0:3,x-1,q0((DANGER+14)*n)+i*7,3,4)}
  ctx.restore()}
 return {kinds,reset,update,call,move,guard,rise,paint,draw,figure,alive,get foe(){return foe},get prize(){return prize},get result(){return result},get seen(){return alive()||prize?-1:seen},set seen(v){seen=v},busy:()=>alive()||!!prize};
})();
