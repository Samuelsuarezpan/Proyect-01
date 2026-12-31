/* Reglas propias de cada mundo, en el orden de `rooms`. Todas dan algo que aprovechar:
   Bosque: rachas de viento que curvan el tiro (la mira enseña la curva). Cripta: a oscuras; las runas
   encendidas alumbran y lo alumbrado recibe más daño. Volcán: dos piezas al rojo encienden las bolas y
   acaban estallando. Cumbre: nada frena, ni las bolas al rebotar ni las tropas empujadas. */
const Worlds=(()=>{
 const NOTE=3.4,LIT=1.35,HALO=66,GUST=175;
 const rules=[{icon:'wind',text:'El viento curva el tiro'},{icon:'target',text:'Enciende runas: luz y daño'},{icon:'explosive',text:'Las brasas dan fuego'},{icon:'frost',text:'Todo resbala'}];
 let wind=0,note=0,flare=0,emberTimer=0,mask=null;
 const is=n=>Learn.rules&&roomIndex()===n&&!Second.on();
 function reset(){wind=flare=emberTimer=0;note=NOTE}
 function enter(){note=NOTE;emberTimer=2;flare=0;for(const p of pegs)p.ember=0;Second.enter()}
 function gust(t=time){const c=roomTime(t)%ROOM_TIME-4;if(c<0||c>ROOM_TIME-5)return 0;const k=c%9;return k>6?0:Math.min(1,k/.8,(6-k)/.8)*(Math.floor(c/9)%2?-1:1)}
 function update(dt){
  Second.update(dt);note=Math.max(0,note-dt);flare=Math.max(0,flare-dt);wind=is(0)?gust()*GUST:0;
  if(!is(2))return;emberTimer-=dt;if(emberTimer>0)return;emberTimer=10;
  for(const p of pegs)p.ember=0;const free=pegs.filter(p=>p.slot&&!p.broken&&!['normal','multiball','teleport'].includes(p.kind));
  for(const left of [true,false]){const side=free.filter(p=>p.x<210===left),p=side[Math.floor(Math.random()*side.length)];if(p){p.ember=3;particle(p.x,p.y,'#ffb23e',8)}}sound(180,.03,.25)}
 const lamps=()=>is(1)?pegs.filter(p=>p.lamp&&!p.broken):[];
 function light(e){return is(1)&&(flare>0||pegs.some(p=>p.lamp&&!p.broken&&Math.hypot(p.x-e.x,p.y-e.y)<HALO+e.r*.5))?LIT:1}
 function touch(b,p){Second.touch(b,p);if(!(p.ember>0))return;b.tempElement='explosive';b.tempHits=3;if(!b.fired){b.fired=true;b.power*=1.25}addLabel(p.x,p.y-20,'','explosive');
  if(--p.ember<=0){pinArea(p,b,'#ffb07b',84,1.2);particle(p.x,p.y,'#ff8a3c',22);sound(90,.07,.3);breakPeg(p)}}
 // Curva de la mira con viento: puntos hasta el primer choque.
 function sight(stop){const o=[];let x=gunX,y=TOP+10,vx=0,vy=95,r=ballRadius();for(let i=0;i<120&&y<stop;i++){vx+=wind/60;vy=Math.min(475,vy+620/60);x=clamp(x+vx/60,LEFT+r,RIGHT-r);y+=vy/60;if(y<DANGER+14)continue;o.push([x,y]);if([...enemies,...pegs].some(q=>!q.dead&&!q.broken&&Math.hypot(q.x-x,q.y-y)<q.r+r))break}return o}
 // Bajo las piezas: hojas y rayas que van con el viento.
 function under(){Second.under();if(!wind)return;const s=Math.sign(wind),a=Math.abs(wind)/GUST;ctx.save();ctx.globalAlpha=Pocket.on?1:a*.75;for(let i=0,m=Bosses.duel()?6:9;i<m;i++){const w=30+i%3*16,v=calmMotion?0:time*(230+i%4*45)*s,x=((i*131+v)%470+470)%470-35,y=DANGER+34+(i*67%(FLOOR-DANGER-50));if(a<.35&&i%2)continue;
   ctx.fillStyle=Pocket.on?'#a9d9a0':'#e9ffd0';ctx.fillRect(x-(s>0?w:0),y,w,2.6);ctx.save();ctx.translate(x+s*8,y+Math.sin(time*5+i)*5);ctx.rotate(time*4*s+i);ctx.fillStyle=Pocket.on?i%3?'#7dbb46':'#f8b840':'#b9e86a';ctx.fillRect(-5,-3,10,6);ctx.restore()}ctx.restore()}
 // Llamas detrás de la pieza: cinco lenguas que asoman por arriba y a los lados.
 function flame(x,y,r,k){const f=calmMotion?0:Math.floor(time*8),P=Pocket.on;for(const [c,g] of P?[['#fff3bb',5.5],['#973d4c',3],['#eb6657',0]]:[['#c23a12',2],['#ff8a2a',0],['#ffe27a',-3]]){ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(x-r-g,y+r*.5);
   for(let i=0;i<5;i++){const q=(i-2)/2,X=x+q*r*1.05,h=r*(1.95-Math.abs(q)*.75)*k*(.86+((f*3+i*5)%7)*.05)+g*1.5,l=(f+i)%2?2:-2;ctx.lineTo(X+l+q*3,y-h);ctx.lineTo(X+r*.27+g*.3,y-r*.75)}
   ctx.lineTo(x+r+g,y+r*.5);ctx.arc(x,y+r*.1,Math.max(2,r+g),.4,2.74);ctx.fill()}}
 function embers(){for(const p of pegs)if(p.ember>0&&!p.broken)flame(p.x,p.y,p.kind==='target'?15:p.r+3,.85+p.ember*.08)}
 // Oscuridad: velo con agujeros de luz. Las siluetas se siguen viendo y su dibujo asoma tenue.
 function dark(){
  if(!is(1))return;const age=roomTime()%ROOM_TIME,a=Math.min(1,age/1.5,(ROOM_TIME-age)/1.2)*(flare>0?Math.max(0,1-flare*2):1);if(a<=.02)return;
  const P=Pocket.on,k=P?canvas.width/W:1,w=Math.round(W*k),h=Math.round((FLOOR+2)*k);if(!mask)mask=document.createElement('canvas');if(mask.width!==w||mask.height!==h){mask.width=w;mask.height=h}
  const g=mask.getContext('2d',{willReadFrequently:true});g.setTransform(k,0,0,k,0,0);g.globalCompositeOperation='source-over';g.clearRect(0,0,W,FLOOR+2);g.fillStyle=P?'#102c20':'#0a0620';g.globalAlpha=P?.51:.7*a;g.fillRect(9,DANGER+13,402,FLOOR-DANGER);g.globalAlpha=1;g.globalCompositeOperation='destination-out';
  const hole=(x,y,r)=>{if(P){for(const [q,o] of [[r+11,.55],[r,1]]){g.globalAlpha=o;g.beginPath();g.arc(x,y,q,0,7);g.fill()}}else{const q=g.createRadialGradient(x,y,r*.45,x,y,r+14);q.addColorStop(0,'#000');q.addColorStop(1,'#0000');g.fillStyle=q;g.beginPath();g.arc(x,y,r+14,0,7);g.fill()}};
  const beat=calmMotion?0:Math.sin(time*7)*2;hole(gunX,DANGER+4,P?62+(1-a)*(1-a)*640:62); // En Pocket la luz se cierra sobre el héroe: un velo a medias deja el suelo liso.
  if(P){g.globalAlpha=.6;for(const p of pegs)if(p.fixed&&!p.broken&&p.y>DANGER){g.beginPath();g.arc(p.x,p.y+1,p.r+4,0,7);g.fill()}} // Las piezas asoman en lo oscuro.
  for(const p of lamps())hole(p.x,p.y,HALO+beat);for(const b of balls)if(!b.captured)hole(b.x,b.y,34);for(const e of enemies)if(e.type==='boss'&&!e.dead||e.twin)hole(e.x,e.y,e.r+34);
  ctx.save();ctx.imageSmoothingEnabled=!P;ctx.drawImage(mask,0,0,W,h/k);ctx.restore();
  if(a>.5)for(const e of enemies){if(e.dead||e.type==='boss'||e.twin||e.y-e.r>FLOOR||light(e)>1||balls.some(b=>Math.hypot(b.x-e.x,b.y-e.y)<40))continue;if(e.paint){e.paint(e);continue}const art=pocketArt();if(art&&!e.egg){const id=enemyKey(e);ctx.save();ctx.globalAlpha=.55*(e.type==='ghost'&&e.phaseOut>0?.45:1);figureOf(art,id,e,Pocket.feet(art,id,e.y,e.r,k),k);ctx.restore();continue}if(!calmMotion&&Math.sin(time*1.7+e.phase*9)>.97)continue;for(const s of [-1,1]){circle(e.x+s*e.r*.3,e.y-e.r*.12,3.4,P?'#102c20':'#0a0620');circle(e.x+s*e.r*.3,e.y-e.r*.12,2.3,P?'#c7d98b':'#ffe27a')}}}
 // Rótulo al entrar: nombre del mundo y su regla. No detiene la partida.
 function sign(){if(note<=0)return false;const P=Pocket.on,r=Second.here||(Learn.rules?rules[roomIndex()]:{icon:'flag',text:'Mundo '+(stage()+1)}),s=calmMotion?1:Math.min(1,(NOTE-note)*5,note*4),y=DANGER+15,h=42*s,dk=P?'#102c20':'#2a1440',lo=P?'#c7d98b':'#fff3c4';ctx.save();ctx.beginPath();ctx.rect(9,y,402,h);ctx.clip();ctx.fillStyle=dk;ctx.fillRect(9,y,402,42);ctx.fillStyle=lo;ctx.fillRect(9,y+38,402,2);
  drawIcon(r.icon,36,y+19,30);txt(nice((Second.here||rooms[roomIndex()]).name),62,y+12,P?12:17,P?lo:'#ffd84f','left',900);txt(r.text,62,y+28,P?12:14,lo,'left',800);ctx.restore();return true}
 return {reset,enter,update,light,touch,sight,under,embers,dark,sign,rules,pleno(){if(is(1))flare=7},get wind(){return wind},get ice(){return is(3)},get wall(){return is(3)?1:.82},get shove(){return is(3)?1.55:1},get note(){return note}};
})();
