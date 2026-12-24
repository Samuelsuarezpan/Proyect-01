/* Pivotes del estilo Pocket: criaturas y objetos con vida, hechos píxel a píxel en la rejilla de la
   pantalla. Cuerpo oscuro para que no se confundan con los enemigos, y del tamaño con el que chocan
   las bolas. Solo dibuja: lee el estado del pivote y nunca lo cambia. Tonos: 0 oscuro … 3 claro. */
Pocket.pegs=(()=>{
 const sign={frost:['3..3..3','.3.3.3.','..333..','3333333','..333..','.3.3.3.','3..3..3'],explosive:['...3...','...33..','.3.333.','3333333','3332333','3322233','.33333.'],electric:['...333.','..333..','.333...','333333.','..333..','.333...','.33....'],venom:['...3...','..333..','..333..','.33333.','.32333.','.33333.','..333..']};
 // Lienzo de tonos con lo justo: punto, caja, elipse y sello.
 function grid(w,h=w){const a=new Int8Array(w*h).fill(-1),g={w,h,a,
  dot(x,y,t){x=Math.floor(x);y=Math.floor(y);if(x>=0&&y>=0&&x<w&&y<h)a[y*w+x]=t},get:(x,y)=>x<0||y<0||x>=w||y>=h?-1:a[y*w+x],
  box(x,y,W,H,t){for(let j=0;j<H;j++)for(let i=0;i<W;i++)g.dot(x+i,y+j,t)},
  paint(f){for(let y=0;y<h;y++)for(let x=0;x<w;x++){const t=f(x+.5,y+.5,a[y*w+x]);if(t!==undefined&&t!==null)a[y*w+x]=t}},
  oval(cx,cy,rx,ry,t){g.paint((x,y)=>((x-cx)/rx)**2+((y-cy)/ry)**2<=1?t:null)},
  stamp(rows,x,y,flip){rows.forEach((r,j)=>{for(let i=0;i<r.length;i++)if(r[i]!=='.')g.dot(x+(flip?r.length-1-i:i),y+j,+r[i])})},
  // Halo claro de un píxel y salida como filas de texto, reflejada si hace falta.
  rows(flip){const o=[];for(let y=0;y<h;y++){let r='';for(let i=0;i<w;i++){const x=flip?w-1-i:i;let t=g.get(x,y);if(t<0&&(g.get(x-1,y)>=0||g.get(x+1,y)>=0||g.get(x,y-1)>=0||g.get(x,y+1)>=0))t=3;r+=t<0?'.':t}o.push(r)}return o}};return g}
 // Un ojo de 3×3 o 5×5: mira (dx,dy), parpadea o aprieta con el golpe.
 function eye(g,x,y,big,o,right){
  if(o.hit){g.stamp(big?['33...','.33..','..33.','.33..','33...']:['3..','.33','3..'],x,y,right);return}
  if(o.shut){g.box(x,y+(big?2:1),big?5:3,big?2:1,2);return}
  g.stamp(big?['.333.','33333','33333','33333','.333.']:['333','333','333'],x,y);if(big)g.box(x+1.5+o.dx*1.01,y+1.5+o.dy*1.01,2,2,0);else g.dot(x+1+o.dx,y+1+o.dy,0)}
 const round=(g,c,cy,R,o)=>{const q=o.hit?1:0;g.oval(c,cy+q*.5,R+q*.6,R-q,0);g.paint((x,y,t)=>t===0&&((x-c)/(R-1.3))**2+((y-cy)/(R-1.3))**2<=1&&((x-c-R*.28)/R)**2+((y-cy-R*.3)/R)**2>.92?1:null)};
 const eyes=(g,c,y,o,big)=>{const a=Math.floor(c)-(big?6:3);eye(g,a,y,big,o,false);eye(g,a+(big?7:4),y,big,o,true)};
 const draw={
  // Piedra curiosa: sigue la bola con la mirada y lleva algo de su mundo en la cabeza.
  normal(g,c,R,o){round(g,c,c,R,o);const top=Math.round(c-R)+(o.hit?1:0),m=Math.floor(c);
   if(o.world===0)g.stamp(['11.11','.101.','..0..'],m-2,top-3);else if(o.world===1)g.stamp(['0.....0','00...00','.0...0.'],m-3,top-1);else if(o.world===2)g.stamp(o.f%2?['..1..','.121.','.020.']:['.1...','.211.','.020.'],m-2,top-3);
   else g.paint((x,y,t)=>t>=0&&y<c-R*.42+(Math.floor(x)%3?0:1.2)&&Math.hypot(x-c,y-c)<R-.9?3:null);
   eyes(g,c,Math.floor(c)-(o.world===3?0:1),o)},
  // Tamborilón: cara grande, luces que corren por el borde y grito al rebotar.
  bumper(g,c,R,o){round(g,c,c,R,{hit:0});g.paint((x,y)=>{const d=Math.hypot(x-c,y-c);return d<R-4&&d>R-5.3?1:null});
   for(let i=0;i<12;i++){const a=i*Math.PI/6,x=c+Math.cos(a)*(R-2.6),y=c+Math.sin(a)*(R-2.6);g.box(Math.round(x)-1,Math.round(y)-1,2,2,o.hit||(i+o.f)%3===0?3:1)}
   eyes(g,c,Math.round(c-R*.42),o,true);const y=Math.round(c+R*.16),m=Math.floor(c);if(o.hit){g.oval(c,y+3,R*.36,R*.27,3);g.oval(c,y+3,R*.36-1.3,R*.27-1.3,0);g.box(m-2,y+4,4,2,2)}else g.stamp(['3.........3','33333333333','.303030303.','..3333333..'],m-5,y)},
  // Glotón: se traga hasta tres bolas y se le ven en la boca.
  multiball(g,c,R,o){round(g,c,c,R,{hit:0});eyes(g,c,Math.round(c-R*.68),o,true);const s=Math.round(R*.46),W=s*2+9,x=Math.round(c-W/2),y=Math.round(c-R*.12),H=Math.round(R*.56);
   g.box(x+1,y-1,W-2,H+2,3);g.box(x-1,y+1,W+2,H-2,3);g.box(x,y,W,H,0);for(let i=0;i<W-1;i+=4){g.box(x+i,y,2,2,3);g.box(x+i+1,y+H-2,2,2,3)}
   for(let i=0;i<3;i++){const X=Math.round(c)+(i-1)*s,Y=y+H/2;if(i<o.n){g.oval(X,Y,3.2,3.2,3);g.oval(X+.6,Y+.6,2,2,2)}else g.box(X-1,Y-1,2,2,1)}},
  // Lanzadera: flechas que suben sin parar.
  boost(g,c,R,o){round(g,c,c,R,o);g.paint((x,y)=>Math.hypot(x-c,y-c)<R-2&&((Math.floor(y)+Math.floor(Math.abs(x-c))*-1+o.f+60)%6)<(o.hit?4:2)?3:null)},
  // Huevo: se agrieta con cada golpe y al final asoma alguien.
  fragile(g,c,R,o){g.oval(c,c,R*.88,R+.8,0);g.oval(c,c,R*.88-1.2,R-.5,1);g.stamp(['22.','222','.2.'],Math.floor(c-R*.5),Math.floor(c-R*.5));g.box(c+R*.2,c+R*.3,2,2,2);
   if(o.n<=2)for(let i=0,x=Math.round(c-R*.8);x<c+R*.8;x++,i++){const y=Math.floor(c)+[0,1,2,1][i%4]-1;if(g.get(x,y)>=0)g.dot(x,y,3)}
   if(o.n<=1){const y=Math.floor(c)-2;g.paint((x,Y,t)=>t>=0&&Y>y&&Y<y+5?0:null);eyes(g,c,y+1,o)}},
  // Racimo de cristal: pierde una punta por golpe.
  crystal(g,c,R,o){const tip=(x0,y0,w,h)=>g.paint((x,y)=>{const d=Math.abs(x-x0)/w+Math.max(0,(y0-y)/h)+Math.max(0,(y-y0)/(h*.55));return d<1?Math.abs(x-x0)/(w-1.3)+Math.max(0,(y0-y)/(h-1.6))+Math.max(0,(y-y0)/(h*.55-1.2))<1?x<x0?2:1:0:null});
   if(o.n>=3)tip(c+R*.58,c+R*.42,R*.5,R*.95);if(o.n>=2)tip(c-R*.58,c+R*.42,R*.5,R*.95);tip(c,c+R*.35,R*.62,R*1.4);g.box(c-1,c-R*.3,1,Math.max(2,R*.5),3);if(o.f%8<3)g.stamp(['.3.','333','.3.'],Math.floor(c+R*.1),Math.floor(c-R*.35))},
  // Poción de fuerza: burbujea y da +13 % de daño.
  multiplier(g,c,R,o){const m=Math.floor(c),cy=c+R*.16;g.box(m-2,c-R-1,5,Math.round(R*.7),0);g.box(m-1,c-R-1,3,2,2);g.oval(c,cy,R*.95,R*.88,0);g.paint((x,y)=>((x-c)/(R*.95-1.2))**2+((y-cy)/(R*.88-1.2))**2<=1&&y>cy-R*.38+((Math.floor(x)+o.f)%4<2?0:1)?o.hit?3:1:null);
   g.stamp(['..3..','..3..','33333','..3..','..3..'],m-2,Math.round(cy)-1);const b=o.f%6;g.dot(m-4,cy+3-b,3);g.dot(m+4,cy+3-(b+3)%6,3)},
  // Muelle: se estira cuando lo golpean.
  elastic(g,c,R,o){const w=Math.round(R*.86),m=Math.floor(c),e=o.hit?3:0,y0=Math.round(c-R)-e,y1=Math.round(c+R)-2;g.box(m-w,y0,w*2+1,3,0);g.box(m-w+1,y0+1,w*2-1,1,3);g.box(m-w,y1,w*2+1,3,0);g.box(m-w+1,y1+1,w*2-1,1,1);
   const n=3,s=(y1-y0-3)/n;for(let i=0;i<n;i++){const y=y0+3+s*(i+.5);g.oval(c,y,R*.72,Math.max(1.5,s*.5),0);g.box(m-Math.round(R*.4),y,Math.round(R*.8),1,i===1?3:2)}},
  // Gemelos: parten la bola en dos.
  divider(g,c,R,o){const r=R*.74,d=R*.62;g.oval(c+d,c+1,r,r,0);g.oval(c-d,c-1,r+1,r+1,3);g.oval(c-d,c-1,r,r,0);const a=Math.round(c-d-1.5),b=Math.round(c+d-1);eye(g,a,Math.round(c)-3,false,o,false);eye(g,b,Math.round(c)-1,false,o,true);g.box(a,c+1.5,3,1,2);g.box(b,c+3.5,3,1,2)},
  // Imán con chispas.
  magnet(g,c,R,o){g.paint((x,y)=>{const d=y<c?Math.abs(x-c):Math.hypot(x-c,y-c);return d<=R&&d>=R*.34&&y>c-R?y<c-R*.45?d<R-1.2&&d>R*.34+1?3:0:d<R-1.4&&d>R*.34+1.2&&x<c?1:0:null});if(o.f%4<2)g.stamp(['0.0','.0.'],Math.floor(c)-1,Math.floor(c-R))},
  // Orbe de adivino: enseña el elemento que presta a la bola.
  elemental(g,c,R,o){round(g,c,c-1,R,o);const w=Math.round(R*.7);g.box(Math.floor(c)-w,c+R-2,w*2+1,3,0);g.box(Math.floor(c)-w+1,c+R-1,w*2-1,1,2);const s=sign[o.el];g.stamp(s,Math.floor(c)-3,Math.floor(c)-5+(o.el==='explosive'||o.el==='electric'?o.f%2:0)+(R<6.6?1:0))},
  // Portal: remolino que no para.
  teleport(g,c,R,o){g.oval(c,c,R+.4,R+.4,0);g.paint((x,y)=>{const d=Math.hypot(x-c,y-c);if(d>R-1)return null;if(d<1.3)return 3;const s=Math.sin(Math.atan2(y-c,x-c)*2+d*.95-o.f*Math.PI/4);return s>.35?o.hit?3:2:s>-.1?1:0})},
  // Bomba nerviosa: la mecha chispea; con un golpe menos, parpadea.
  blastpeg(g,c,R,o){const m=Math.floor(c),q=R*.92,cy=c+1;round(g,c,cy,q,o);if(o.n<=1&&o.f%4<2)g.paint((x,y,t)=>t===0&&Math.hypot(x-c,y-cy)<q-1.2?1:t);g.box(m-2,cy-q-2,5,3,0);g.box(m+1,cy-q-4,1,2,0);g.box(m+2,cy-q-5,2,1,0);g.stamp(o.f%2?['0.0','.1.','0.0']:['.0.','010','.0.'],m+4,Math.round(cy-q)-7);
   eyes(g,c,Math.floor(cy)-3,o);g.stamp(o.hit?['.333.','30003','.333.']:['3.3.3','.3.3.'],m-2,Math.floor(cy)+2)},
  // Muñeco de nieve: congela alrededor y luego echa una siesta.
  icepeg(g,c,R,o){const m=Math.floor(c),cy=c+R*.16,r=R*.86;g.oval(c,cy,r,r,0);g.oval(c,cy,r-1.4,r-1.4,2);g.oval(c-1,cy-1,r-3,r-3,3);const w=Math.round(R*.78),t=Math.round(cy-r)+2;g.box(m-w,t,w*2+1,2,0);g.box(m-w+3,t-Math.round(R*.5),w*2-5,Math.round(R*.5),0);g.box(m-w+3,t-2,w*2-5,1,2);
   const y=Math.round(cy)-1;if(o.shut){g.box(m-4,y+1,3,1,0);g.box(m+2,y+1,3,1,0)}else{g.box(m-3,y,2,2,0);g.box(m+2,y,2,2,0)}g.stamp(['11..','1111','11..'],m,y+2,o.dx<0);g.box(m-2,y+6,1,1,0);g.box(m,y+7,1,1,0);g.box(m+2,y+6,1,1,0)},
  // Guante de boxeo con muelle: empuja la bola hacia el centro.
  bankpeg(g,c,R,o){const e=o.hit?3:0,x=c+R*.12+e;for(let i=0;i<Math.round(R*.9)+e;i++)g.box(c-R+i,c-2+(i%4<2?0:2),2,2,0);g.box(c-R-1,c-R*.6,2,Math.round(R*1.2),0);g.oval(x+1,c,R*.78,R*.72,0);g.oval(x+1,c,R*.78-1.3,R*.72-1.3,1);g.oval(x+2,c-R*.18,R*.42,R*.2,3);g.oval(x-1,c+R*.3,R*.42,R*.3,0);g.oval(x-1,c+R*.3,R*.42-1.2,R*.3-1.2,2);g.box(x-R*.72,c-R*.5,3,Math.round(R),0);g.box(x-R*.72+1,c-R*.5+1,1,Math.round(R)-2,3)},
  // Soplón: hincha los mofletes y manda la bola de lado.
  deflect(g,c,R,o){round(g,c,c,R,o);const m=Math.floor(c);eye(g,m-2,Math.floor(c)-4,false,{...o,dx:1},false);eye(g,m+2,Math.floor(c)-4,false,{...o,dx:1},true);g.oval(c+R*.55,c+R*.4,2.5,2.2,3);g.oval(c+R*.6,c+R*.4,1.2,1,0);const s=o.f%4;for(const [y,l] of [[-1,3],[2,4],[5,3]])g.box(c+R+1+(s+y+8)%3,c+y,l-1,1,o.hit?0:1)},
 };
 function wedge(o,px,pts){ // Rampa gruñona: la bola resbala siguiendo las flechas. Usa el triángulo real del choque.
  const P=pts.map(([x,y])=>[x*px*(o.flip?-1:1),y*px]),x0=Math.floor(Math.min(...P.map(p=>p[0])))-3,y0=Math.floor(Math.min(...P.map(p=>p[1])))-3,x1=Math.ceil(Math.max(...P.map(p=>p[0])))+3,y1=Math.ceil(Math.max(...P.map(p=>p[1])))+3,W=2*Math.max(-x0,x1),H=2*Math.max(-y0,y1),g=grid(W,H);
  const E=P.map((a,i)=>{const b=P[(i+1)%3],c=P[(i+2)%3],l=Math.hypot(b[0]-a[0],b[1]-a[1]);let n=[(a[1]-b[1])/l,(b[0]-a[0])/l];const s=(c[0]-a[0])*n[0]+(c[1]-a[1])*n[1];if(s<0)n=[-n[0],-n[1]];return {a,b,n,l}}),long=E.reduce((a,b)=>b.l>a.l?b:a),dir=long.b[0]>long.a[0]?1:-1;
  g.paint((X,Y)=>{const x=X-W/2,y=Y-H/2,d=E.map(e=>(x-e.a[0])*e.n[0]+(y-e.a[1])*e.n[1]),q=Math.min(...d);if(q<-1.2)return null;if(q<.6)return 0;const h=(x-long.a[0])*long.n[0]+(y-long.a[1])*long.n[1];if(h<6){const u=((x-long.a[0])*(long.b[0]-long.a[0])+(y-long.a[1])*(long.b[1]-long.a[1]))/long.l*dir;return h<5&&((u-Math.abs(h-2.7)*-1-o.f*1.5)%6+6)%6<(o.hit?4:2.4)?3:0}return 1});
  const cx=P.reduce((a,p)=>a+p[0],0)/3,cy=P.reduce((a,p)=>a+p[1],0)/3,k=E.filter(e=>e!==long),sx=Math.round(W/2+cx-Math.sign(long.n[0]?-long.n[0]:1)*3-3),sy=Math.round(H/2+cy+3);eye(g,sx,sy,false,o,false);eye(g,sx+4,sy,false,o,true);return g}
 function blade(o,px,a){ // Espada giratoria: solo choca la hoja, y ahora solo se ve la hoja.
  const L=24.5*px,T=5.6*px,W=Math.ceil(L+3)*2+1,c=W/2,g=grid(W),C=Math.cos(a),S=Math.sin(a);
  g.paint((X,Y)=>{const x=X-c,y=Y-c,u=x*C+y*S,v=-x*S+y*C,w=T*Math.min(1,(L-Math.abs(u))/(T*1.5));return Math.abs(v)<=w?Math.abs(v)>w-1.2?0:Math.abs(v)<.8?0:v<0?o.hit?3:2:1:null});g.oval(c,c,6.2*px+1,6.2*px+1,0);eye(g,Math.floor(c)-1,Math.floor(c)-1,false,o,false);return g}
 function totem(o,px){ // Tótem dormido: despierta al darle; con tres despiertos, doble tiro.
  const w=Math.round(20*px),h=Math.round(7*px),W=w*2+7,H=h*2+17,g=grid(W,H),c=W/2,m=Math.floor(c),y=Math.floor(H/2)-h;
  for(let i=-2;i<3;i++){const t=o.lit?4:2;g.box(m+i*4-1,y-t-(i?Math.abs(i)===1?1:0:2),3,t+3,0);g.box(m+i*4,y-t-(i?Math.abs(i)===1?1:0:2)+1,1,t,o.lit?2:1)}
  g.paint((X,Y)=>{const x=Math.max(0,Math.abs(X-c)-(w-h)),d=Math.hypot(x,Y-(y+h+.5));return d<=h+.4?d>h-.9?0:1:null});const p={...o,shut:!o.lit&&!o.hit};
  for(const s of [-1,1]){const x=m+s*Math.round(w*.52)-2;if(p.shut)g.stamp(['.....','3...3','.333.'],x,y+h-2);else eye(g,x,y+h-2,true,p,s>0)}g.stamp(o.lit?['33333','30303','33333']:['.....','22222','.....'],m-2,y+h-1);return g}
 const slow=new Set(['normal','magnet','crystal']);
 function peg(ctx,p,px,v){ // v: tiempo, calma, mundo, bolas y triángulo del choque
  const t=v.calm?0:v.time,f=Math.floor(t*(slow.has(p.kind)?6:p.kind==='teleport'?12:8)+p.x*.05)%(p.kind==='boost'?6:p.kind==='multiplier'?12:p.kind==='normal'?2:8);let near=null,best=150;
  for(const b of v.balls){const d=Math.hypot(b.x-p.x,b.y-p.y);if(d<best){best=d;near=b}}
  const s=n=>n>.38?1:n<-.38?-1:0,o={hit:p.pulse>.35?1:0,shut:p.disabled>0||p.kind==='icepeg'&&p.cooldown>0||!v.calm&&(t+p.x*.37+p.y*0)%4.3<.13,dx:near?s((near.x-p.x)/best):0,dy:near?s((near.y-p.y)/best):0,f,world:v.world,el:p.element,lit:p.lit?1:0,n:p.kind==='multiball'?p.storage.length:Number.isFinite(p.hits)?p.hits:0,flip:p.dir<0};
  if(p.kind==='bankpeg')o.flip=p.x>=210;const mirrored=o.flip&&['deflect','bankpeg','triangle'].includes(p.kind);if(mirrored)o.dx=-o.dx;
  const a=p.kind==='spinner'?Math.round(((p.angle%Math.PI)+Math.PI)%Math.PI*48/Math.PI)%48:0,key=['g',p.kind,p.r,o.hit,+o.shut,o.dx,o.dy,o.f,p.kind==='normal'?o.world:'',p.kind==='elemental'?o.el:'',o.lit,o.n,+mirrored,a,Math.round(px*100)].join();
  Pocket.bitmap(ctx,key,()=>{let g;if(p.kind==='triangle')g=wedge({...o,flip:mirrored},px,v.triangle());else if(p.kind==='spinner')g=blade(o,px,a*Math.PI/48);else if(p.kind==='target')g=totem(o,px);
   else{const D=Math.max(11,Math.round(p.r*2*px)),R=D/2,w=D+14;g=grid(w);(draw[p.kind]||draw.normal)(g,w/2,R,o)}return g.rows(mirrored)},p.x,p.y,px)}
 return peg;
})();
