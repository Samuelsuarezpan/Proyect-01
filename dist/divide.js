/* Campos: al caer cada jefe sale otra forma de tablero, que dura hasta el siguiente. Los obstáculos paran las bolas
   (no a las tropas, que solo respetan los muros enteros) para que haya que buscar sitio. Con un jefe se recogen
   bajo tierra y el campo queda libre. En el menú, «Campos» deja jugar con uno fijo para compararlos.
   Un obstáculo es una cápsula: de (x,y) a (x2,y2) con radio r; la y va de 0 (muralla) a 1 (suelo). */
const Divide=(()=>{
 const WIDE=[48,113,178,242,307,372],TWO=[46,103,160,260,317,374],THREE=[45,102,182,238,318,375];
 const wall=(x,r,a=.04,b=1.2)=>({x,y:a,x2:x,y2:b,r});
 const SPLIT=[
  ['n.n|.b.','.d.|n.n','n.n|.d.','.m.|n.n','n.n|.m.','.c.|.c.'],
  ['.p.|n.n','n.n|.s.','.s.|n.n','n.n|.d.','.d.|.k.','.x.|.p.'],
  ['.b.|n.n','n.n|.b.','.v.|n.n','n.n|.v.','.d.|.s.','.x.|.l.']];
 const shapes={
  claro:{name:'Claro',text:'Campo abierto',cols:WIDE,hard:1.3,walls:()=>[],plans:[
   ['...n...n...','.d...b...d.','...n...n...','.n...d...n.','...m...m...','.c...n...c.'],
   ['.d...d...d.','...n.n.n...','.f...b...f.','...n...n...','.l...c...l.','.n.v...v.n.']]},
  muro:{name:'Muro',text:'Dos lados',cols:TWO,zones:[[12,193],[227,408]],hard:1,walls:()=>[wall(210,17)],plans:SPLIT},
  rampas:{name:'Rampas',text:'La bola rueda',cols:WIDE,hard:.8,walls:()=>[{x:20,y:.21,x2:160,y2:.33,r:10},{x:400,y:.43,x2:260,y2:.55,r:10}],plans:[
   ['..n..b..n..','.......n.n.','.......d...','.n.d.......','...n.n.....','.c..m......'],
   ['...u...n...','.......s...','.......n.n.','.d..n......','..n..n.....','.n..x......']]},
  placas:{name:'Placas',text:'El hueco se mueve',cols:WIDE,hard:1.1,walls:t=>[{f:.34,s:1,w:.55},{f:.66,s:-1,w:.42}].map(q=>{const x=210+q.s*112*Math.sin(t*q.w);return {x:x-66,x2:x+66,y:q.f,y2:q.f,r:11}}),plans:[
   ['...n...n...','.d...b...d.','','','.n.n...n.n.',''],
   ['..n..u..n..','...n...n...','','','.d...f...d.','']]},
  setos:{name:'Setos',text:'Tres calles cortas',cols:THREE,hard:1.15,walls:()=>[wall(144,10,.1,.5),wall(276,10,.1,.5)],plans:[
   ['n|b|n','d|n|d','n|m|n','s|n|s','n|d|n','c|n|c'],['n|d|n','b|n|b','n|v|n','d|n|d','n|k|n','x|n|l']]},
  ruinas:{name:'Ruinas',text:'Muro con ventanas',cols:TWO,zones:[[12,195],[225,408]],hard:1,walls:()=>[wall(210,15,.05,.2),wall(210,15,.38,.54),wall(210,15,.74,1.2)],plans:SPLIT},
  pasillos:{name:'Pasillos',text:'Tres lados',cols:THREE,zones:[[12,135],[153,267],[285,408]],hard:.85,walls:()=>[wall(144,9),wall(276,9)],plans:[
   ['n|d|n','b|n|m','n|s|n','d|n|d','m|b|k','n|c|n'],['p|n|t','n|b|n','s|n|d','n|d|n','d|n|m','c|p|x']]},
  // Dos brazos que giran al revés uno del otro; el ángulo va a saltos de 1/40 de vuelta.
  aspas:{name:'Aspas',text:'Giran y desvían',cols:WIDE,hard:1.05,walls:t=>[{x:128,y:.36,s:1},{x:292,y:.36,s:-1}].map(q=>{const a=q.s*Math.round((t*.5+.6)/Math.PI*20)*Math.PI/20,w=Math.cos(a)*52,h=Math.sin(a)*52/(FLOOR-DANGER);return {x:q.x-w,x2:q.x+w,y:q.y-h,y2:q.y+h,r:10}}),plans:[
   ['...n.b.n...','.....n.....','.....d.....','.....n.....','.....n.....','.n.d...d.n.'],
   ['..n..u..n..','.....d.....','.....n.....','.....s.....','.....n.....','.n.m...m.n.']]},
 };
 // Se empieza en el claro y los demás salen barajados, distintos en cada partida. `beaten` cuenta los jefes vencidos.
 const order=['claro','muro','rampas','placas','setos','ruinas','pasillos','aspas'],skins=['hedge','brick','rock','ice'];
 let up=1,last=0,now='claro',forced=null,list=[],beaten=0,fight=false,hold=0;
 const chief=()=>enemies.some(e=>e.type==='boss'&&!e.dead),stage=()=>Math.floor(time/ROOM_TIME);
 const want=()=>forced||order[beaten%order.length],Y=f=>DANGER+f*(FLOOR-DANGER),solid=()=>up>.9;
 const place=()=>{list=shapes[now].walls(time).map(q=>({x:q.x,y:Y(q.y),x2:q.x2,y2:Y(q.y2),r:q.r}))};
 function set(id){now=id;shapes[id].cols.forEach((x,i)=>COLUMN_X[i]=x)}
 function shuffle(){for(let i=order.length-1;i>1;i--){const j=1+Math.floor(Math.random()*i);[order[i],order[j]]=[order[j],order[i]]}}
 function reset(){shuffle();beaten=hold=0;fight=false;set(want());up=1;last=Math.random()<.5?0:1;place()}
 function update(dt){const c=chief();if(fight&&!c){beaten++;hold=1.7}fight=c;
  // El campo nuevo espera a que pasen el cofre y la reliquia, y entonces sale del suelo.
  const w=want();if(hold>0&&(hold-=dt)<=0){combo(shapes[now].name.toUpperCase(),'split');sound(95,.05,.5);shake=Math.max(shake,.2)}
  if(w!==now){up-=2*dt;if(up<=0||!list.length){up=0;set(w);for(const e of enemies)if(e.block)e.homeX=clamp(e.homeX,lo(e),hi(e))}}
  else up=clamp(up+(c||hold>0?-1.7:1.1)*dt,0,1);place()}
 // Rebote contra las cápsulas. Nunca deja una bola quieta encima.
 function ball(b){if(!solid())return;for(const q of list){const ax=q.x2-q.x,ay=q.y2-q.y,t=clamp(((b.x-q.x)*ax+(b.y-q.y)*ay)/(ax*ax+ay*ay||1),0,1),r=q.r+b.r;let dx=b.x-q.x-ax*t,dy=b.y-q.y-ay*t,d=Math.hypot(dx,dy);if(d>=r)continue;
   if(d<.01){dx=Math.random()-.5;dy=-.3;d=Math.hypot(dx,dy)}const nx=dx/d,ny=dy/d,v=b.vx*nx+b.vy*ny;b.x=q.x+ax*t+nx*r;b.y=q.y+ay*t+ny*r;
   if(v<0){const k=v*(1+.8*Worlds.wall);b.vx-=k*nx;b.vy-=k*ny;const o=b.vx*nx+b.vy*ny;if(o<70){b.vx+=(70-o)*nx;b.vy+=(70-o)*ny}if(ny<-.6&&Math.abs(b.vx)<60)b.vx=60*(b.vx<0?-1:1)}}}
 const zone=x=>{const z=shapes[now].zones;if(!z)return -1;let k=0;z.forEach((q,i)=>{if(Math.abs(x-(q[0]+q[1])/2)<Math.abs(x-(z[k][0]+z[k][1])/2))k=i});return k};
 const edge=(e,i)=>{const z=shapes[now].zones,free=e.type==='boss'||!z||up<=0;return free?(i?RIGHT:LEFT):z[zone(e.homeX)][i]};
 function lo(e){return edge(e,0)+e.r-(edge(e,0)>LEFT?3:0)}
 function hi(e){return edge(e,1)-e.r+(edge(e,1)<RIGHT?3:0)}
 // Formación más ancha que su lado: se encoge.
 const squeeze=(shape,m)=>{const n=shape[0].length;if(n<=m)return shape;return shape.map(r=>{const o=Array(m).fill('.');[...r].forEach((k,c)=>{if(k==='.')return;const i=Math.floor(c*m/n);if(o[i]==='.'||k==='L')o[i]=k});return o.join('')})};
 // Sitio del siguiente grupo: siempre en otro lado que el anterior.
 function spot(shape){const z=shapes[now].zones?.length||0;if(z===3){last=(last+1+Math.floor(Math.random()*2))%3;return [squeeze(shape,2),last*2]}
  last=last?0:1;if(!z&&shape[0].length>3)return [shape,Math.floor(Math.random()*(7-shape[0].length))];const s=squeeze(shape,3);return [s,last*3+Math.floor(Math.random()*(4-s[0].length))]}
 // Lado sin defender: -1 izquierda, 1 derecha, 0 nada.
 function other(){if(!solid()||!shapes[now].zones)return 0;let e=null;for(const a of enemies)if(!a.dead&&a.type!=='boss'&&a.y<FLOOR-20&&(!e||a.y<e.y))e=a;return e?Math.sign(zone(e.x)-zone(gunX)):0}
 // Dibujo: cada cápsula se pinta una vez, píxel a píxel, con el material de su mundo.
 const cache=new Map(),RGB=['#102c20','#35603b','#8bac50','#c7d98b'].map(c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16))),noise=(a,b)=>{const s=Math.sin(a*127.1+b*311.7)*43758.5;return s-Math.floor(s)};
 const skin={
  brick:(u,v,d,r)=>d>r-4?(((u%10)+10)%10<6?3:0):((u%7)+7)%7===0||v===(Math.floor(u/7)%2?-3:2)?0:1,
  // Seto: matas redondas en fila, con la luz arriba a la izquierda.
  hedge:(u,v,d,r)=>{const p=r*1.5|0,a=((u%p)+p)%p-p/2+.5,k=Math.hypot(a,v);return k<r*.3&&a<1&&v<1?3:k<r*.72?2:k<r?1:0},
  rock:(u,v,d,r,x,y)=>{const c=Math.abs(v-Math.round(Math.abs(((u%16)+16)%16-8)/2-2));return c<1?3:c<2?0:d>r-3&&(y<0||x<0)?2:noise(x>>1,y>>1)<.16?0:1},
  ice:(u,v,d,r,x,y)=>d>r-2?(y<0||x<0?3:1):(((x+y)%16)+16)%16<4?3:1};
 function sprite(w,h,r,kind){const id=[w,h,r,kind].join();let c=cache.get(id);if(c)return c;const W=Math.abs(w)+r*2+1,H=Math.abs(h)+r*2+1;c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d'),im=g.createImageData(W,H),L=Math.hypot(w,h)||1,ox=r+(w<0?-w:0),oy=r+(h<0?-h:0);
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){const X=i-ox,Z=j-oy,u=(X*w+Z*h)/L,k=Math.max(0,Math.min(L,u)),dx=X-w*k/L,dy=Z-h*k/L,d=Math.hypot(dx,dy);if(d>r+.3)continue;const v=Math.round((X*h-Z*w)/L),t=d>r-.9?0:skin[kind](Math.round(u),v,d,r,kind==='ice'||kind==='hedge'||kind==='rock'?(d>r-3?dx:X):X,d>r-3?dy:Z),o=(j*W+i)*4;im.data.set([...RGB[t],255],o)}
  g.putImageData(im,0,0);cache.set(id,c);return c}
 function draw(){if(up<=0||!list.length||!Pocket.on)return;const n=canvas.width/W,bottom=Math.ceil(FLOOR*n),kind=skins[stage()%4],R=Math.round;ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.beginPath();ctx.rect(0,0,canvas.width,bottom);ctx.clip();
  for(const q of list){const r=R(q.r*n),c=sprite(R((q.x2-q.x)*n),R((q.y2-q.y)*n),r,kind),x=R(Math.min(q.x,q.x2)*n)-r,y=R(Math.min(q.y,q.y2)*n)-r,H=Math.min(c.height,bottom-y),h=R(H*up);if(h<1)continue;
   if(stage()%4!==1&&up===1){ctx.fillStyle='#8bac50';if(q.x===q.x2)ctx.fillRect(x+c.width,y+r,3,c.height-r*2+2);else ctx.fillRect(Math.min(x+r,x+r),y+c.height,0,0)}
   ctx.drawImage(c,0,0,c.width,h,x,y+H-h,c.width,h)}
  // Flecha en la punta de los muros que hay que cruzar.
  const s=other();if(s&&(calmMotion||Math.floor(time*4)%3))for(const q of list){if(q.y>Y(.1)||Math.sign(q.x-gunX)!==s)continue;const cx=R(q.x*n),y=R(q.y*n);ctx.fillStyle='#102c20';ctx.fillRect(cx-5,y-6,11,13);ctx.fillStyle='#c7d98b';for(let i=0;i<5;i++)ctx.fillRect(s>0?cx-2+i:cx+2-i,y-4+i,1,9-i*2)}
  ctx.restore()}
 // Menú de campos, con un plano de cada uno.
 function plan(cv,id){const g=cv.getContext('2d'),W=cv.width,H=cv.height,k=W/420;g.fillStyle='#c7d98b';g.fillRect(0,0,W,H);g.fillStyle='#8bac50';for(const [j,r] of shapes[id].plans[0].entries())for(const x of Board.columns(r))g.fillRect(Math.round(x*k),Math.round(H*(.1+j*.11)),2,2);
  g.fillStyle='#102c20';for(const q of shapes[id].walls(1.6)){const n=60;for(let i=0;i<=n;i++){const X=(q.x+(q.x2-q.x)*i/n)*k,Z=(q.y+(q.y2-q.y)*i/n)*H,r=Math.max(1,Math.round(q.r*k));g.fillRect(Math.round(X)-r,Math.round(Z)-r,r*2,r*2)}}}
 function menu(back){panel.innerHTML='<h2>Campos</h2><p>Toca uno para jugar solo en él</p><div class="fields"><button class="ware field all'+(forced?'':' on')+'" data-field="">'+tile('scroll')+'<span><b>Todos · cambia con cada jefe</b></span></button>'+Object.entries(shapes).map(([id,s])=>'<button class="ware field'+(forced===id?' on':'')+'" data-field="'+id+'"><canvas width="42" height="42"></canvas><span><b>'+s.name+'</b></span></button>').join('')+'</div><button class="secondary" id="back">Volver</button>';
  panel.querySelectorAll('[data-field]').forEach(b=>{const id=b.dataset.field;if(id)plan(b.querySelector('canvas'),id);b.onclick=()=>{forced=id||null;start()}});panel.querySelector('#back').onclick=back}
 return {shapes,order,reset,update,ball,lo,hi,spot,draw,other,menu,get beaten(){return beaten},set forced(v){forced=v},get forced(){return forced},get now(){return now},get list(){return list},get hard(){return shapes[now].hard},get key(){return now+':'+beaten},get plan(){const p=shapes[now].plans;return p[Math.floor(beaten/(forced?1:8))%p.length]},get up(){return up}};
})();
