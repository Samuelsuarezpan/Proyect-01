/* Sorpresas: cada cierto rato, y sin avisar cuál, pasa algo en el campo. Nunca a la vez que un jefe, y sin repetir
   las dos últimas. Ninguna quita vidas: o dan algo si te mueves, o molestan si te quedas quieto.
   Los que cruzan el campo (`cast`) no son tropas: las bolas rebotan en ellos y no atacan la muralla. */
const Events=(()=>{
 const T=['#102c20','#35603b','#8bac50','#c7d98b'];
 const list={
  duende:{icon:'coin',say:'¡Un duende con oro!'},mercader:{icon:'dice',say:'Mercader: ponte delante'},lluvia:{icon:'coin',say:'¡Llueve oro!'},
  tormenta:{icon:'electric',say:'Tormenta: esquiva'},cofre:{icon:'lock',say:'¡Rompe el cofre!'},hada:{icon:'heal',say:'¡Dale al hada!'},
  estampida:{icon:'flag',say:'¡Estampida!'},fiebre:{icon:'coin',say:'¡Fiebre del oro!'}};
 const herd=['wolf','jumper','lizard','penguin'];
 let struck=false,wait=40,on=null,t=0,cast=[],bolts=[],past=[],deal=null,near=0,drip=0,count=0;
 const reset=()=>{wait=rnd(22,42);on=null;t=0;cast=[];bolts=[];past=[];count=0};
 const boss=()=>enemies.some(e=>e.type==='boss'&&!e.dead)||Bosses.intro>0;
 const coin=(x,y,o)=>gems.push({x:clamp(x,LEFT+10,RIGHT-10),y:clamp(y,DANGER+15,FLOOR-14),age:0,phase:rnd(0,6.28),gone:false,value:1,...o});
 const say=(s,icon)=>{delete comboSeen[s];combo(s,icon);comboFlash=2.4};
 function done(id,s,icon){count++;Narrative.emit(struck?'event:fail':'event:done',id);addPower(20);if(s)say(s,icon);Goals.add('sorpresa');Goals.add(id);end()}
 function end(){on=null;cast=cast.filter(a=>a.leave);bolts=[];deal=null;wait=rnd(14,30)}
 // Un sitio del campo que no pise ningún muro.
 function spot(){for(let i=0;i<40;i++){const x=rnd(50,370),y=DANGER+rnd(.3,.7)*(FLOOR-DANGER);if(Divide.list.every(q=>{const ax=q.x2-q.x,ay=q.y2-q.y,k=clamp(((x-q.x)*ax+(y-q.y)*ay)/(ax*ax+ay*ay||1),0,1);return Math.hypot(x-q.x-ax*k,y-q.y-ay*k)>q.r+30}))return [x,y]}return [gunX<210?300:120,DANGER+200]}
 const goods=()=>[life<MAX_LIFE&&{icon:'heal',cost:25,give(){life=Math.min(MAX_LIFE,life+1)}},{icon:'spread',cost:12,give(){doubleShots=Math.min(20,doubleShots+12)}},{icon:'staff',cost:15,give(){addPower(70)}},{icon:'gem',cost:20,give(){xp+=need*.6}}].filter(g=>g&&g.cost<=crystals);
 const ready=id=>id!=='mercader'||goods().length>0;
 function begin(id){
  if(!id){const pool=Object.keys(list).filter(k=>!past.includes(k)&&ready(k));id=pool[Math.floor(Math.random()*pool.length)]}
  on=id;t=0;struck=false;past=[id,...past].slice(0,2);Narrative.emit('event:start',id);say(list[id].say,list[id].icon);sound(880,.03,.1);const d=Math.random()<.5?1:-1,x0=d>0?-20:440,mid=DANGER+(FLOOR-DANGER)*.5;
  if(id==='duende')cast.push({k:'duende',x:x0,y:mid,r:19,d,hp:4,turn:1.6,hit:0});
  else if(id==='mercader'){const g=goods();deal=g[Math.floor(Math.random()*g.length)];near=0;const x=gunX<210?rnd(290,360):rnd(60,130);cast.push({k:'mercader',x:x>210?440:-20,to:x,y:DANGER+58,r:0,hit:0})}
  else if(id==='lluvia')drip=0;
  else if(id==='tormenta')drip=.6;
  else if(id==='cofre'){const [x,y]=spot();cast.push({k:'cofre',x,y,r:22,hp:5,hit:0,drop:.45})}
  else if(id==='hada')cast.push({k:'hada',x:x0,y:mid,r:15,d,hp:1,hit:0});
  else if(id==='estampida')for(let i=0;i<10;i++)cast.push({k:'fiera',x:x0-d*i*46,y:mid+[-46,14,-16,48][i%4],r:16,d,hp:1,hit:0})}
 function update(dt){
  for(const g of gems)if(g.fall&&!g.fly&&!g.gone){g.y+=g.fall*dt;if(g.y>FLOOR-8)g.gone=true}
  for(const a of cast){a.hit=Math.max(0,a.hit-dt);if(a.leave){a.x+=a.leave*150*dt}}
  cast=cast.filter(a=>!a.gone&&!(a.leave&&(a.x<-40||a.x>460)));
  if(!on){if(Practice.on||Saga.ending||Learn.points<1)return;wait-=dt;const into=roomTime()%ROOM_TIME;if(wait<=0&&!boss()&&!(bossRoom!==stage()&&(into>BOSS_AT-28||into>MINI_AT-9&&into<MINI_AT+2))&&!Mini.busy()&&into<ROOM_TIME-8&&into>5&&hordeAlert<=0&&comboFlash<=0&&!Relics.pending&&!Loot.pending)begin();return}
  if(boss()){for(const a of cast)a.leave=a.x<210?-1:1;return end()}
  t+=dt;const a=cast.find(q=>!q.leave);
  if(on==='duende'&&a){a.x+=a.d*105*dt;a.y=DANGER+(FLOOR-DANGER)*(.52+.2*Math.sin(t*1.3));a.turn-=dt;if(a.x>385&&a.d>0||a.x<35&&a.d<0||a.turn<=0&&a.x>70&&a.x<350){a.d*=-1;a.turn=rnd(.9,2.1)}if(t>17){Narrative.emit('event:fail',on);a.leave=a.d;say('¡Se escapó!','coin');end()}}
  else if(on==='mercader'&&a){if(Math.abs(a.x-a.to)>2)a.x+=Math.sign(a.to-a.x)*Math.min(95*dt,Math.abs(a.to-a.x));else{near=Math.abs(gunX-a.x)<30&&crystals>=deal.cost?near+dt:0;
    if(near>1.1){crystals-=deal.cost;deal.give();Chip.fx('buy');particle(a.x,a.y,'#ffe08a',14);addLabel(gunX,DANGER+30,'',deal.icon);a.leave=a.x<210?-1:1;done('mercader','¡Trato hecho!',deal.icon);return}}if(t>14){Narrative.emit('event:fail',on);a.leave=a.x<210?-1:1;end()}}
  else if(on==='lluvia'){drip-=dt;if(drip<=0&&t<8){drip=.27;const x=210+Math.sin(t*.95)*150+rnd(-16,16);coin(x,DANGER+18,{fall:250,value:2})}if(t>10)done('lluvia')}
  else if(on==='tormenta'){drip-=dt;if(drip<=0&&t<9.5){drip=1.35;const x=clamp(gunX+rnd(-10,10),40,380),far=clamp(x+(x<210?1:-1)*rnd(110,190),40,380);bolts.push({x,t:-1.05},{x:far,t:-1.05})}
   for(const b of bolts){const o=b.t;b.t+=dt;if(o<0&&b.t>=0){shake=Math.max(shake,.25);sound(66,.13,.35);sound(1500,.04,.12);for(const e of [...enemies])if(!e.dead&&e.type!=='boss'&&e.y-e.r<FLOOR&&Math.abs(e.x-b.x)<30)hurt(e,e.max*.7,null,null,true);if(Math.abs(gunX-b.x)<26){cannonSlow=1.5;flash=.12;b.got=struck=true}}}bolts=bolts.filter(b=>b.t<.34);if(t>11.6)done('tormenta')}
  else if(on==='cofre'&&a){if(a.drop>0&&(a.drop-=dt)<=0){shake=Math.max(shake,.2);sound(80,.1,.25)}if(t>20){Narrative.emit('event:fail',on);a.gone=true;particle(a.x,a.y,'#ffe08a',10);end()}}
  else if(on==='hada'&&a){const k=Math.min(1,t/1.2);a.x+=(210+Math.sin(t*.9+(a.d>0?3:0))*150-a.x)*Math.min(1,dt*2.4*k+dt);a.y=DANGER+(FLOOR-DANGER)*(.45+.16*Math.sin(t*2.1));if(t>11){Narrative.emit('event:fail',on);a.leave=a.d;end()}}
  else if(on==='estampida'){for(const q of cast)if(!q.leave){q.x+=q.d*140*dt;if(q.d>0?q.x>450:q.x<-30)q.gone=true}if(!cast.some(q=>!q.leave&&!q.gone))done('estampida')}
  else if(on==='fiebre'){if(t>12)done('fiebre')}
  else end()}
 // Rebote y premio.
 function ball(b){for(const a of cast){if(!a.r||a.gone||a.leave||a.drop>0||a.x<5||a.x>415)continue;const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1,r=a.r+b.r;if(d>=r)continue;
   const nx=dx/d,ny=dy/d,v=b.vx*nx+b.vy*ny;b.x=a.x+nx*r;b.y=a.y+ny*r;if(v<0){b.vx-=1.8*v*nx;b.vy-=1.8*v*ny}if(a.hit>.12)continue;a.hit=.22;a.hp--;sound(520,.03,.08);
   if(a.k==='duende'){coin(a.x-14,a.y,{value:2});coin(a.x+14,a.y+8,{value:2});if(a.hp<=0){for(let i=0;i<8;i++)coin(a.x+Math.cos(i*.8)*44,a.y+Math.sin(i*.8)*34,{value:2});boom(a);done('duende','¡Duende atrapado!','coin')}}
   else if(a.k==='cofre'){if(a.hp<=0){for(let i=0;i<7;i++)coin(a.x+(i-3)*24,a.y+Math.abs(i-3)*9,{value:2});for(let i=0;i<4;i++)Loot.xpGem(a.x+(i-1.5)*34,a.y+36,2);gems.push({x:clamp(a.x,30,390),y:a.y-22,age:0,phase:0,gone:false,rare:Loot.rareKind()});boom(a);Chip.fx('buy');done('cofre','¡Cofre abierto!','coin')}}
   else if(a.k==='hada'){boom(a);if(life<MAX_LIFE){life++;Chip.fx('life2');done('hada','¡Un corazón!','heal')}else{addPower(60);done('hada','¡Tu poder se carga!','staff')}}
   else{coin(a.x,a.y,{value:2});boom(a)}
   if(!on)return}}
 function boom(a){a.gone=true;particle(a.x,a.y,'#ffe08a',12);rings.push({x:a.x,y:a.y,r:44,t:.3,max:.3,c:'#ffe08a'})}
 function kill(e){if(on==='fiebre'&&e.type!=='boss'){coin(e.x-9,e.y,{value:1});coin(e.x+9,e.y+6,{value:1})}}

 // Dibujos propios: se pinta el relleno por tonos y el contorno sale solo.
 const made={};
 function make(id,w,h,f){if(made[id])return made[id];const g=Array.from({length:h},()=>Array(w).fill('.')),put=(x,y,c)=>{x=Math.round(x);y=Math.round(y);if(x>=1&&y>=1&&x<w-1&&y<h-1)g[y][x]=c};
  const oval=(cx,cy,a,b,c)=>{for(let y=-b;y<=b;y++)for(let x=-a;x<=a;x++)if((x/(a+.35))**2+(y/(b+.35))**2<=1)put(cx+x,cy+y,c)},box=(x,y,a,b,c)=>{for(let j=0;j<b;j++)for(let i=0;i<a;i++)put(x+i,y+j,c)};f({put,oval,box});
  const o=g.map(r=>[...r]);for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(g[y][x]==='.'&&[[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>g[y+b]?.[x+a]>='0'))o[y][x]='0';return made[id]=o.map(r=>r.join(''))}
 // Mercader encapuchado con su fardo y un farol.
 const seller=n=>make('mercader'+n,42,42,({put,oval,box})=>{
  oval(29,19,9,11,1);oval(27,15,5,5,2);box(21,18,16,2,0);box(28,8,2,23,0);box(24,4,11,5,2);box(24,4,11,1,3);
  oval(17,29,9,9,2);box(8,30,19,8,2);box(8,33,2,5,3);oval(13,26,3,5,3);box(21,30,5,8,1);
  oval(16,15,8,8,2);oval(14,11,4,3,3);oval(14,17,5,5,0);box(11,16,2,3,3);box(15,16,2,3,3);box(8,23,17,2,1);
  box(n?10:12,38,5,2,1);box(n?20:18,38,5,2,1);box(3,14,1,20,1);box(1,18,5,7,3);box(2,20,3,4,2)});
 const fairy=n=>make('hada'+n,37,31,({put,oval,box})=>{const y=n?9:12,b=n?7:4;
  oval(9,y,7,b,3);oval(27,y,7,b,3);oval(10,y,4,Math.max(1,b-3),2);oval(26,y,4,Math.max(1,b-3),2);oval(12,20,4,3,2);oval(24,20,4,3,2);
  oval(18,20,4,5,2);box(16,17,2,7,3);oval(18,10,5,5,3);box(14,5,9,2,2);box(16,10,1,2,0);box(20,10,1,2,0);box(17,25,1,3,2);box(19,25,1,3,2)});
 const trunk=n=>make('cofre'+n,42,34,({box})=>{box(3,5,36,9,2);box(5,3,32,3,2);box(5,3,32,1,3);box(3,6,36,1,3);box(2,14,38,1,0);box(3,15,36,16,2);box(3,15,36,1,3);box(3,21,36,1,1);box(3,27,36,2,1);for(const x of [7,30]){box(x,3,5,28,3);box(x+3,3,2,28,1);box(x+2,18,1,2,0)}box(17,11,8,10,0);box(18,12,6,8,3);box(20,14,2,2,0);box(20,16,1,3,0);if(n>0){box(13,4,1,3,0);box(14,6,1,4,0);box(12,9,2,1,0)}if(n>1){box(25,16,1,4,0);box(26,19,2,3,0);box(28,22,1,3,0);box(14,23,1,4,0)}});
 function draw(){
  const n=canvas.width/W,art=window.cartoonArt;if(!Pocket.on||!art)return;const f=calmMotion?0:Math.floor(time*6)%2,R=Math.round,map=(id,rows,x,y)=>Pocket.bitmap(ctx,'ev:'+id,()=>rows,x,y,n),raw=g=>{ctx.save();ctx.setTransform(1,0,0,1,0,0);g();ctx.restore()},box=(c,x,y,w,h)=>{ctx.fillStyle=T[c];ctx.fillRect(R(x),R(y),R(w),R(h))};
  if(on==='fiebre')for(const e of enemies)if(!e.dead&&e.y+e.r<FLOOR&&!(e.grave>0))Pocket.bitmap(ctx,'t:coin',()=>Pocket.tiny.coin,e.x,e.y-e.r-13+(calmMotion?0:R(Math.sin(time*5+e.phase)*2)),n);
  for(const b of bolts)raw(()=>{const x=R(b.x*n),y0=R((DANGER+15)*n),y1=R(FLOOR*n),w=R(24*n);
   if(b.t<0){const k=1+b.t/1.05;for(const s of [-1,1])for(let y=y0;y<y1;y+=8)box(0,x+s*w-1,y,2,5);const h=(y1-y0)*k;box(1,x-w+2,y0,2,h);box(1,x+w-3,y0,2,h)}
   else{const step=9,q=Math.round(w*(1-Math.max(0,b.t-.16)/.18));box(0,x-q,y0,q*2,y1-y0);let px=x;for(const [g,c] of [[3,3]]){px=x;for(let y=y0-14,i=0;y<y1;y+=step,i++){const q=x+[0,7,-3,5,-8,2,9,-5][(i+R(b.t*20))%8];box(c,Math.min(px,q)-g,y,Math.abs(q-px)+g*2,g+2);box(c,q-g,y,g*2,step+1);px=q}}for(let i=0;i<5;i++)box(i%2?0:3,x+(i-2)*9*(1+b.t*4),y1-8-Math.abs(i%2)*6,4,4)}});
  for(const a of cast){const x=a.x+(a.hit>0&&!calmMotion?Math.sin(a.hit*60)*3:0);if(a.k!=='cofre')Pocket.shade(ctx,x,a.y+(a.k==='hada'?34:22),a.k==='mercader'?17:12,n);
   if(a.k==='duende'||a.k==='fiera'){const id='e:'+(a.k==='duende'?'thief':herd[roomIndex()]),d=a.leave||a.d,hop=calmMotion?0:Math.abs(Math.sin(time*9+a.y))*8;ctx.save();if(d<0){ctx.translate(R(x*n)*2/n,0);ctx.scale(-1,1)}Pocket.sprite(ctx,art,id,Math.floor(time*22)%24,x,a.y+20-hop,n);ctx.restore();if(a.k==='duende')Pocket.bitmap(ctx,'t:coin',()=>Pocket.tiny.coin,x,a.y-26-hop,n)}
   else if(a.k==='hada'){map('hada'+f,fairy(f),x,a.y);if(!calmMotion)for(let i=0;i<4;i++){const k=(time*1.2+i*.25)%1;raw(()=>box(i%2?0:3,(x+Math.sin(i*2.4)*18)*n,(a.y+10+k*34)*n,2,2))}}
   else if(a.k==='cofre'){const fall=a.drop>0?-260*(a.drop/.45)**2:0;Pocket.shade(ctx,x,a.y+22,24,n);map('cofre'+(a.hp>4?0:a.hp>2?1:2),trunk(a.hp>4?0:a.hp>2?1:2),x,a.y+fall)}
   else{const go=a.leave||Math.abs(a.x-a.to)>2,k=go?f:0,w=seller(k);map('mercader'+k,w,x,a.y-(go&&f?2:0));
    if(!a.leave&&!go&&deal){const X=R(x*n),y=R((a.y-34)*n)+(calmMotion?0:R(Math.sin(time*3))),ok=crystals>=deal.cost;raw(()=>{box(0,X-30,R((a.y+38)*n),60,18);box(3,X-29,R((a.y+38)*n)+1,58,16);const q=Math.min(1,near/1.1);if(q>0)box(2,X-29,R((a.y+38)*n)+1,58*q,16);Pocket.bitmap(ctx,'t:coin',()=>Pocket.tiny.coin,X+19,R((a.y+38)*n)+9,1);Pocket.text(ctx,deal.cost,X+12,R((a.y+38)*n)+9,8,T[ok?0:1],'right',1);Pocket.mini(ctx,art,'i:'+deal.icon,X-19,R((a.y+38)*n)+9,1,18)});}}}}
 return {list,reset,begin,update,ball,kill,draw,end,get on(){return on},get cast(){return cast},get bolts(){return bolts},get deal(){return deal},get count(){return count},get wait(){return wait},set wait(v){wait=v}};
})();
