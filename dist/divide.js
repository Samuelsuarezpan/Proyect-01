/* Campos: al caer cada jefe sale otra forma de tablero, que dura hasta el siguiente. Los obstáculos paran las bolas
   (no a las tropas, que solo respetan los muros enteros) para que haya que buscar sitio. Con un jefe se recogen
   bajo tierra y sale el campo propio de ese jefe (arenas.js). `forced` fija una forma: solo lo usan las pruebas.
   Un obstáculo es una cápsula: de (x,y) a (x2,y2) con radio r; la y va de 0 (muralla) a 1 (suelo). */
const Divide=(()=>{
 const WIDE=[48,113,178,242,307,372],TWO=[46,103,160,260,317,374],THREE=[45,102,182,238,318,375];
 const wall=(x,r,a=.04,b=1.2)=>({x,y:a,x2:x,y2:b,r}),flip=(l,m)=>m<0?l.map(q=>({...q,x:420-q.x,x2:420-q.x2})):l;
 // Un brazo: centro, media longitud y ángulo a saltos de 1/40 de vuelta, para dibujarlo pocas veces.
 const step=a=>Math.round(a/Math.PI*20)*Math.PI/20,arm=(x,y,l,a,r=10)=>{const w=Math.cos(a)*l,h=Math.sin(a)*l/(FLOOR-DANGER);return {x:x-w,x2:x+w,y:y-h,y2:y+h,r}};
 // walls(t,v): v es el sorteo de este campo. m: espejo; k: variante (0, 1 o 2); a y b: ajuste fino de 0 a 1.
 const HALVES=[[12,193],[227,408]],LANES=[[12,135],[153,267],[285,408]];
 const shapes={
  claro:{name:'Claro',cols:WIDE,hard:1.3,walls:()=>[]},
  islas:{name:'Islas',cols:WIDE,hard:1.2,walls:(t,v)=>flip([[[105,.2,30,0],[290,.33,30,0],[135,.5,30,0]],[[125,.18,26,.75],[295,.18,26,2.39],[210,.47,34,0]],[[90,.3,24,1.57],[210,.18,30,0],[330,.3,24,1.57],[210,.52,30,0]]][v.k].map(q=>arm(q[0],q[1]+.03*v.a,q[2],q[3],11)),v.m)},
  muro:{name:'Muro',cols:TWO,zones:HALVES,hard:1,walls:(t,v)=>[wall(210,v.k===1?13:17,v.k===2?.15:.04)]},
  rampas:{name:'Rampas',cols:WIDE,hard:.8,walls:(t,v)=>flip(v.k===2?[{x:20,y:.16,x2:130,y2:.25,r:10},{x:400,y:.32,x2:290,y2:.41,r:10},{x:20,y:.48,x2:130,y2:.57,r:10}]:v.k?[{x:20,y:.18+.05*v.a,x2:165,y2:.36+.05*v.a,r:10},{x:400,y:.46,x2:285,y2:.53,r:10}]:[{x:20,y:.21,x2:160,y2:.33,r:10},{x:400,y:.43,x2:260,y2:.55,r:10}],v.m)},
  zigzag:{name:'Zigzag',cols:WIDE,hard:.9,walls:(t,v)=>flip([[70,.17],[200+40*v.b,.33],[70,.49]].map(([x,y],i)=>arm(i===1?x+50:x+20,y,46,i%2?-.32:.32)).concat(v.k?[arm(340,.52,38,-.32)]:[]),v.m)},
  embudo:{name:'Embudo',cols:WIDE,hard:.9,walls:(t,v)=>v.k===1?[{x:210,y:.2,x2:125,y2:.36,r:10},{x:210,y:.2,x2:295,y2:.36,r:10}]:[{x:55,y:.16+.06*v.a,x2:155,y2:.36+.06*v.a,r:10},{x:365,y:.16+.06*v.a,x2:265,y2:.36+.06*v.a,r:10}]},
  placas:{name:'Placas',cols:WIDE,hard:1.1,walls:(t,v)=>(v.k===2?[{f:.24,s:1,w:.5},{f:.44,s:-1,w:.62},{f:.64,s:1,w:.42}]:v.k?[{f:.3,s:1,w:.6},{f:.5,s:1,w:-.6}]:[{f:.34,s:1,w:.55},{f:.66,s:-1,w:.42}]).map(q=>{const x=210+q.s*v.m*112*Math.sin(t*q.w),l=v.k===2?50:66;return {x:x-l,x2:x+l,y:q.f,y2:q.f,r:11}})},
  puerta:{name:'Compuerta',cols:WIDE,hard:.8,walls:(t,v)=>{const g=210+v.m*105*Math.sin(t*(.4+.15*v.a)),y=.36+.12*v.b;return [{x:g-352,x2:g-52,y,y2:y,r:10},{x:g+52,x2:g+352,y,y2:y,r:10}]}},
  setos:{name:'Setos',cols:THREE,hard:1.15,walls:(t,v)=>flip(v.k===1?[wall(144,10,.08,.36),wall(276,10,.26,.6)]:v.k?[wall(144,10,.08,.28),wall(144,10,.44,.62),wall(276,10,.22,.48)]:[wall(144,10,.1,.5),wall(276,10,.1,.5)],v.m)},
  arco:{name:'Arco',cols:WIDE,hard:1.05,walls:(t,v)=>{const H=FLOOR-DANGER,R=112,o=v.k===1?.62:.34,p=[0,1,2,3].map(i=>{const a=o+(Math.PI/2-o)*i/3;return [Math.sin(a)*R,-Math.cos(a)*R/H]}),y=.42+.05*v.a,l=[];for(let i=0;i<3;i++)for(const s of [-1,1])l.push({x:210+s*p[i][0],y:y+p[i][1],x2:210+s*p[i+1][0],y2:y+p[i+1][1],r:9});return l}},
  ruinas:{name:'Ruinas',cols:TWO,zones:[[12,195],[225,408]],hard:1,walls:(t,v)=>[[[.05,.2],[.38,.54],[.74,1.2]],[[.05,.32],[.52,1.2]],[[.16,.3],[.46,.6],[.76,1.2]]][v.k].map(q=>wall(210,15,q[0],q[1]))},
  pasillos:{name:'Pasillos',cols:THREE,zones:LANES,hard:.85,walls:(t,v)=>flip(v.k?[wall(144,9),wall(276,9,.18)]:[wall(144,9),wall(276,9)],v.m)},
  // Dos brazos que giran al revés uno del otro, o uno grande en el centro.
  aspas:{name:'Aspas',cols:WIDE,hard:1.05,walls:(t,v)=>v.k===1?[arm(210,.36,82,step(v.m*(t*.4+.6)))]:[{x:128,y:v.k?.24:.36,s:1},{x:292,y:v.k?.46:.36,s:-1}].map(q=>arm(q.x,q.y,52,step(q.s*v.m*(t*.5+.6))))},
  pendulo:{name:'Péndulo',cols:WIDE,hard:1.1,walls:(t,v)=>(v.k===1?[[115,1],[305,1]]:[[210,1]]).flatMap(([x,s])=>{const a=step(Math.PI/2+s*.95*Math.sin(t*.9)),l=v.k===1?130:165,X=x+Math.cos(a)*l,Z=.05+Math.sin(a)*l/(FLOOR-DANGER);return [{x,y:.05,x2:X,y2:Z,r:5,skin:'chain'},{x:X,y:Z,x2:X,y2:Z,r:19,skin:'iron'}]})}
 };
 // Se empieza en un campo abierto, distinto cada vez. Tras cada jefe sale el campo recién aprendido (learn.js) o uno conocido al azar, sin
 // repetir hasta haberlos visto todos. `beaten` cuenta los jefes vencidos.
 const skins=['hedge','brick','rock','ice'];
 let up=1,last=0,now='claro',next='claro',seen=[],forced=null,list=[],beaten=0,fight=false,hold=0,ajar=0,serial=0,fresh=false,arena=null,call=null;
 const roll=()=>Daily.same('muros',()=>({m:Math.random()<.5?-1:1,k:Math.floor(Math.random()*3),a:Math.random(),b:Math.random()}));let v=roll();
 const chief=()=>enemies.some(e=>e.type==='boss'&&!e.dead),stage=()=>window.stage();
 const want=()=>forced||next,Y=f=>DANGER+f*(FLOOR-DANGER),solid=()=>up>.9;
 const field=()=>arena||shapes[now],place=()=>{list=field().walls(time,v).map(q=>({x:q.x,y:Y(q.y),x2:q.x2,y2:Y(q.y2),r:q.r,skin:q.skin,web:q.web}))};
 function set(id){arena=null;now=id;v=roll();serial++;fresh=false;shapes[id].cols.forEach((x,i)=>COLUMN_X[i]=x)}
 function choose(){const f=Learn.fresh?.field;let left=Learn.fields.filter(q=>!seen.includes(q));if(!left.length){seen=[next];left=Learn.fields.filter(q=>q!==next)}next=f||Daily.same('campo',()=>left[Math.floor(Math.random()*left.length)])||next;seen.push(next);fresh=true}
 function reset(){arena=call=null;next=Daily.same('primero',()=>Layout.first(Learn.fields.filter(q=>!shapes[q].zones)));seen=[next];beaten=hold=ajar=0;fight=false;set(want());up=1;last=Math.random()<.5?0:1;place()}
 function update(dt){const c=chief();if(fight&&!c){beaten++;hold=1.7;call=null;choose()}if(c&&!fight)call=Arenas[enemies.find(e=>e.type==='boss'&&!e.dead).bossKind]||null;fight=c;
  // Entra un jefe: se hunde el campo y sale el suyo.
  if(call){up-=2*dt;if(up<=0||!list.length){up=0;arena=call;call=null;v=roll();serial++}return place()}
  // El campo nuevo espera a que pasen el cofre y la reliquia, y entonces sale del suelo.
  const w=want();if(hold>0&&(hold-=dt)<=0){combo(shapes[now].name.toUpperCase(),'split');sound(95,.05,.5);shake=Math.max(shake,.2)}
  ajar=Math.max(0,ajar-dt);
  if(w!==now||fresh){up-=2*dt;if(up<=0||!list.length){up=0;set(w);for(const e of enemies)if(e.block)e.homeX=clamp(e.homeX,lo(e),hi(e))}}
  else up=clamp(up+(c&&!arena||hold>0||ajar>0?-1.7:1.1)*dt,0,1);place()}
 // Rebote contra las cápsulas. Nunca deja una bola quieta encima.
 function ball(b){if(!solid()||b.thru)return;for(const q of list){if(q.web){web(q,b);continue}const ax=q.x2-q.x,ay=q.y2-q.y,t=clamp(((b.x-q.x)*ax+(b.y-q.y)*ay)/(ax*ax+ay*ay||1),0,1),r=q.r+b.r;let dx=b.x-q.x-ax*t,dy=b.y-q.y-ay*t,d=Math.hypot(dx,dy);if(d>=r)continue;
   if(d<.01){dx=Math.random()-.5;dy=-.3;d=Math.hypot(dx,dy)}const nx=dx/d,ny=dy/d,v=b.vx*nx+b.vy*ny;b.x=q.x+ax*t+nx*r;b.y=q.y+ay*t+ny*r;
   if(v<0){const k=v*(1+.8*Worlds.wall);b.vx-=k*nx;b.vy-=k*ny;const o=b.vx*nx+b.vy*ny;if(o<70){b.vx+=(70-o)*nx;b.vy+=(70-o)*ny}if(ny<-.6&&Math.abs(b.vx)<60)b.vx=60*(b.vx<0?-1:1)}}}
 // Tela de araña: no para la bola, la frena.
 function web(q,b){const ax=q.x2-q.x,ay=q.y2-q.y,t=clamp(((b.x-q.x)*ax+(b.y-q.y)*ay)/(ax*ax+ay*ay||1),0,1);if(Math.hypot(b.x-q.x-ax*t,b.y-q.y-ay*t)>q.r+b.r)return;const s=Math.hypot(b.vx,b.vy);if(s>150){b.vx*=.86;b.vy*=.86;if(!b.child&&!(b.stuckAt>time-.5)){b.stuckAt=time;sound(240,.012,.05)}}}
 const zone=x=>{const z=field().zones;if(!z)return -1;let k=0;z.forEach((q,i)=>{if(Math.abs(x-(q[0]+q[1])/2)<Math.abs(x-(z[k][0]+z[k][1])/2))k=i});return k};
 const edge=(e,i)=>{const z=field().zones,free=e.type==='boss'||!z||up<=0;return free?(i?RIGHT:LEFT):z[zone(e.homeX)][i]};
 function lo(e){return edge(e,0)+e.r-(edge(e,0)>LEFT?3:0)}
 function hi(e){return edge(e,1)-e.r+(edge(e,1)<RIGHT?3:0)}
 // Formación más ancha que su lado: se encoge.
 const squeeze=(shape,m)=>{const n=shape[0].length;if(n<=m)return shape;return shape.map(r=>{const o=Array(m).fill('.');[...r].forEach((k,c)=>{if(k==='.')return;const i=Math.floor(c*m/n);if(o[i]==='.'||k==='L')o[i]=k});return o.join('')})};
 // Sitio del siguiente grupo: siempre en otro lado que el anterior.
 function spot(shape){const z=field().zones?.length||0;if(z===3){last=(last+1+Math.floor(Math.random()*2))%3;return [squeeze(shape,2),last*2]}
  last=last?0:1;if(!z&&shape[0].length>3)return [shape,Math.floor(Math.random()*(7-shape[0].length))];const s=squeeze(shape,3);return [s,last*3+Math.floor(Math.random()*(4-s[0].length))]}
 // Lado sin defender: -1 izquierda, 1 derecha, 0 nada.
 function other(){if(!solid()||!field().zones)return 0;let e=null;for(const a of enemies)if(!a.dead&&a.type!=='boss'&&a.y<FLOOR-20&&(!e||a.y<e.y))e=a;return e?Math.sign(zone(e.x)-zone(gunX)):0}
 // Dibujo: cada cápsula se pinta una vez, píxel a píxel, con el material de su mundo.
 const cache=new Map(),R16=Color16.ramps,PAL=Object.fromEntries(Object.entries({hedge:['#211d36','#2f6150','#4b8850','#7dbb46'],brick:R16.magic,rock:R16.red,ice:R16.ice,web:R16.stone,bark:R16.wood,slime:['#211d36','#2f6150','#4b8850','#c4e66a'],chain:R16.gold,iron:R16.stone}).map(([k,p])=>[k,Color16.rgb(p)])),noise=(a,b)=>{const s=Math.sin(a*127.1+b*311.7)*43758.5;return s-Math.floor(s)};
 const skin={
  // Péndulo: cadena de eslabones y bola de hierro con remaches.
  chain:(u,v,d,r)=>((u%8)+8)%8<5?(Math.abs(v)<r*.4?0:2):Math.abs(v)<r*.4?3:0,
  iron:(u,v,d,r,x,y)=>{const k=Math.hypot(x+r*.32,y+r*.36);return k<r*.2?3:k<r*.42?2:Math.abs(Math.hypot(x,y)-r*.72)<.8&&Math.floor((Math.atan2(y,x)+9)*3)%2?0:1},
  // Hilo de telaraña, raíz y goma de slime: solo en los campos de los jefes.
  web:(u,v)=>v===0?0:((u%9)+9)%9===4?1:-1,
  bark:(u,v,d,r)=>v<-r*.45?2:((u+v*3)%11+11)%11<2?0:v>r*.5?0:1,
  slime:(u,v,d,r)=>{const a=((u%13)+13)%13-6,k=Math.hypot(a,v+r*.2);return v<-r*.5&&Math.abs(a)<4?3:k<2?0:v>r*.45?1:2},
  brick:(u,v,d,r)=>d>r-4?(((u%10)+10)%10<6?3:0):((u%7)+7)%7===0||v===(Math.floor(u/7)%2?-3:2)?0:1,
  // Seto: matas redondas en fila, con la luz arriba a la izquierda.
  hedge:(u,v,d,r)=>{const p=r*1.5|0,a=((u%p)+p)%p-p/2+.5,k=Math.hypot(a,v);return k<r*.3&&a<1&&v<1?3:k<r*.72?2:k<r?1:0},
  rock:(u,v,d,r,x,y)=>{const c=Math.abs(v-Math.round(Math.abs(((u%16)+16)%16-8)/2-2));return c<1?3:c<2?0:d>r-3&&(y<0||x<0)?2:noise(x>>1,y>>1)<.16?0:1},
  ice:(u,v,d,r,x,y)=>d>r-2?(y<0||x<0?3:1):(((x+y)%16)+16)%16<4?3:1};
 function sprite(w,h,r,kind){const id=[w,h,r,kind].join();let c=cache.get(id);if(c)return c;const W=Math.abs(w)+r*2+1,H=Math.abs(h)+r*2+1;c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d',{willReadFrequently:true}),im=g.createImageData(W,H),L=Math.hypot(w,h)||1,ox=r+(w<0?-w:0),oy=r+(h<0?-h:0);
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){const X=i-ox,Z=j-oy,u=(X*w+Z*h)/L,k=Math.max(0,Math.min(L,u)),dx=X-w*k/L,dy=Z-h*k/L,d=Math.hypot(dx,dy);if(d>r+.3)continue;const v=Math.round((X*h-Z*w)/L),t=d>r-.9&&kind!=='web'?0:skin[kind](Math.round(u),v,d,r,kind==='ice'||kind==='hedge'||kind==='rock'?(d>r-3?dx:X):X,d>r-3?dy:Z),o=(j*W+i)*4;if(t>=0)im.data.set([...PAL[kind][t],255],o)}
  g.putImageData(im,0,0);cache.set(id,c);return c}
 // La misma silueta en el tono de sombra del suelo.
 function shadow(c,tone){if(c.shade)return c.shade;const o=c.shade=document.createElement('canvas');o.width=c.width;o.height=c.height;const g=o.getContext('2d',{willReadFrequently:true});g.drawImage(c,0,0);g.globalCompositeOperation='source-in';g.fillStyle=tone;g.fillRect(0,0,o.width,o.height);return o}
 function draw(){if(up<=0||!list.length||!Pocket.on)return;const n=canvas.width/W,bottom=Math.ceil(FLOOR*n),kind=skins[stage()%4],R=Math.round;ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.beginPath();ctx.rect(Math.floor(LEFT*n),0,Math.ceil((RIGHT-LEFT)*n),bottom);ctx.clip();
  for(const q of list){const r=R(q.r*n),c=sprite(R((q.x2-q.x)*n),R((q.y2-q.y)*n),r,q.skin||kind),x=R(Math.min(q.x,q.x2)*n)-r,y=R(Math.min(q.y,q.y2)*n)-r,H=Math.min(c.height,bottom-y),h=R(H*up);if(h<1)continue;
   if(up===1&&q.skin!=='web'&&q.skin!=='chain')ctx.drawImage(shadow(c,Color16.shades[stage()%4]),0,0,c.width,h,x+3,y+H-h+5,c.width,h);
   ctx.drawImage(c,0,0,c.width,h,x,y+H-h,c.width,h)}
  // Flecha en la punta de los muros que hay que cruzar.
  const s=other();if(s&&(calmMotion||Math.floor(time*4)%3))for(const q of list){if(q.y>Y(.1)||Math.sign(q.x-gunX)!==s)continue;const cx=R(q.x*n),y=R(q.y*n);ctx.fillStyle='#102c20';ctx.fillRect(cx-5,y-6,11,13);ctx.fillStyle='#c7d98b';for(let i=0;i<5;i++)ctx.fillRect(s>0?cx-2+i:cx+2-i,y-4+i,1,9-i*2)}
  ctx.restore()}
 return {shapes,reset,update,ball,lo,hi,spot,draw,other,get beaten(){return beaten},set forced(v){forced=v},get forced(){return forced},get now(){return now},get list(){return list},get hard(){return shapes[now].hard},get key(){return serial},layout(){const from=Daily.on?0:time;/* en el reto del día no puede depender de cuándo cayó el jefe */return arena?Layout.arena(arena,t=>arena.walls(from+t,v)):Layout.make(shapes[now],t=>shapes[now].walls(from+t,v))},get arena(){return arena},open(s){ajar=s},get variant(){return v},set variant(q){v={...v,...q};serial++;place()},get up(){return up}};
})();
