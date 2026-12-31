/* Piezas del estilo Pocket: mecanismos de pinball hechos píxel a píxel en la rejilla de la pantalla.
   Sin caras y con cuerpo oscuro, para que nunca se confundan con los enemigos, y del tamaño con el que
   chocan las bolas. Solo dibuja: lee el estado del pivote y nunca lo cambia. Tonos: 0 oscuro … 3 claro,
   4 sombra en el suelo, 5 canto con luz, 6 canto en sombra, 7-9 hierba, cascotes, brasas o nieve del mundo. */
Pocket.pegs=(()=>{
 const sign={frost:['3..3..3','.3.3.3.','..333..','3333333','..333..','.3.3.3.','3..3..3'],explosive:['...3...','...33..','.3.333.','3333333','3332333','3322233','.33333.'],electric:['...333.','..333..','.333...','333333.','..333..','.333...','.33....'],venom:['...3...','..333..','..333..','.33333.','.32333.','.33333.','..333..']};
 // Lienzo de tonos con lo justo: punto, caja, elipse y sello.
 const p3=3;
 function grid(w,h=w){const a=new Int8Array(w*h).fill(-1),g={w,h,a,
  dot(x,y,t){x=Math.floor(x);y=Math.floor(y);if(x>=0&&y>=0&&x<w&&y<h)a[y*w+x]=t},get:(x,y)=>x<0||y<0||x>=w||y>=h?-1:a[y*w+x],
  box(x,y,W,H,t){for(let j=0;j<H;j++)for(let i=0;i<W;i++)g.dot(x+i,y+j,t)},
  paint(f){for(let y=0;y<h;y++)for(let x=0;x<w;x++){const t=f(x+.5,y+.5,a[y*w+x]);if(t!==undefined&&t!==null)a[y*w+x]=t}},
  oval(cx,cy,rx,ry,t){g.paint((x,y)=>((x-cx)/rx)**2+((y-cy)/ry)**2<=1?t:null)},
  stamp(rows,x,y,flip){rows.forEach((r,j)=>{for(let i=0;i<r.length;i++)if(r[i]!=='.')g.dot(x+(flip?r.length-1-i:i),y+j,+r[i])})},
  // Altura: la pieza se ve desde arriba, con su canto sur y una sombra en el suelo.
  lift(n){const b=a.slice();for(let y=h-1;y>=0;y--)for(let x=0;x<w;x++){if(b[y*w+x]>=0)continue;let d=0;for(let i=1;i<=n+2&&y-i>=0;i++){const q=(y-i)*w+x;if(b[q]>=0&&(b[q-1]>=0||b[q+1]>=0)){d=i;break}}if(d&&d<=n)a[y*w+x]=d===n?0:6}
   // Sombra hacia abajo a la derecha, como la de la muralla y los personajes.
   const m=a.slice();for(let y=3;y<h;y++)for(let x=2;x<w;x++)if(m[y*w+x]<0&&(m[(y-3)*w+x-2]>=0||m[(y-2)*w+x-1]>=0))a[y*w+x]=4},
  // Lo que asienta la pieza en su mundo: matas a los pies y, en la nieve, una capa encima.
  dress(i,v,cap){const c=w/2,R=c-7,q=tufts[i],foot=(x,s)=>{x=Math.round(x);let y=h-1;while(y>0&&!(g.get(x,y)>=0&&g.get(x,y)!==4))y--;if(y>0)s.forEach((r,j)=>{for(let k=0;k<r.length;k++)if(r[k]!=='.')g.dot(x+k-(r.length>>1),y+j-s.length+2,+r[k])})};
   foot(c-R*(.62+.1*v),q[v%q.length]);if(v!==1)foot(c+R*.7,q[(v+1)%q.length]);
   if(cap&&i===3)for(let x=Math.ceil(c-R*.6);x<c+R*.6;x++){let y=0;while(y<h&&g.get(x,y)<0)y++;const n=Math.abs(x-c)<R*.35?3:2;for(let k=0;k<n;k++)if(g.get(x,y+k)<4)g.dot(x,y+k,k===n-1?8:9)}},
  // Salida como filas de texto, reflejada si hace falta. La luz entra siempre por arriba a la izquierda.
  rows(flip,at){g.lift(p3);if(at&&at.world>=0)g.dress(at.world,at.v,at.cap);const o=[],s=flip?-1:1,rim=(x,y)=>g.get(x,y)===0&&(g.get(x-s,y)<0||g.get(x,y-1)<0||g.get(x-s,y-1)<0||g.get(x-2*s,y-1)<0||g.get(x-s,y-2)<0);for(let y=0;y<h;y++){let r='';for(let i=0;i<w;i++){const x=flip?w-1-i:i;let t=g.get(x,y);if((t===1||t===2)&&(rim(x-s,y)||rim(x,y-1)))t=5;r+=t<0?'.':t}o.push(r)}return o}};return g}
 const round=(g,c,cy,R,o)=>{const q=o.hit?1:0;g.oval(c,cy+q*.5,R+q*.6,R-q,0);g.paint((x,y,t)=>t===0&&((x-c)/(R-1.3))**2+((y-cy)/(R-1.3))**2<=1&&1?((x-c+R*.22)/R)**2+((y-cy+R*.24)/R)**2>.78?6:1:null)};
 const draw={
  // Runa en rombo: un taco de la piedra del mundo tallado a cuatro caras; encendida lleva dentro una gema de oro. Nunca redonda, como las bolas.
  normal(g,c,R,o){const m=Math.floor(c),q=Math.round(R*1.18)+(o.hit?1:0),d=(x,y)=>Math.abs(x-.5-m)+Math.abs(y-.5-m);g.paint((x,y)=>d(x,y)<=q?d(x,y)>q-1?0:y<=m+1&&x<=m+1?3:y>m&&x>m?1:2:null);
   if(o.lamp){g.stamp(['..0..','..0..','00000','..0..','..0..'],m-2,m-2);const k=Math.round(q*.78)+1;for(const [a,b] of [[-1,-1],[1,-1],[-1,1],[1,1]]){g.dot(m+a*k,m+b*k,2)}}else{g.box(m-1,m-1,3,3,0);g.dot(m,m,3);if(o.hit)g.box(m-1,m-1,3,3,3)}},
  // Tambor: estrella en el centro, luces que corren por el borde y salto al golpear.
  bumper(g,c,R,o){const k=o.hit?1:0;g.oval(c,c,R+k,R+k,0);g.oval(c,c,R+k-1.3,R+k-1.3,1);g.oval(c,c,R-4,R-4,0);g.oval(c,c,R-5,R-5,3);g.oval(c,c,R-6.4,R-6.4,k?2:1);
   for(let i=0;i<12;i++){const a=i*Math.PI/6,x=c+Math.cos(a)*(R-2.7),y=c+Math.sin(a)*(R-2.7);g.box(Math.round(x)-1,Math.round(y)-1,2,2,k||(i+o.f)%3===0?3:1)}
   const q=R-7.5;g.paint((x,y)=>{const a=Math.atan2(y-c,x-c)+Math.PI/2,d=Math.hypot(x-c,y-c),s=Math.abs(((a/(Math.PI*2)*5)%1+1)%1-.5)*2,e=q*(.45+.55*s**1.4);return d<e?d<e-1.5?3:0:null})},
  // Tambor de revólver: guarda hasta tres bolas y las suelta juntas.
  multiball(g,c,R,o){g.oval(c,c,R,R,0);g.oval(c,c,R-1.4,R-1.4,1);for(let i=0;i<6;i++){const a=i*Math.PI/3+Math.PI/6;g.oval(c+Math.cos(a)*(R+.5),c+Math.sin(a)*(R+.5),R*.13,R*.13,0)}
   for(let i=0;i<3;i++){const a=-Math.PI/2+i*Math.PI*2/3,x=c+Math.cos(a)*R*.5,y=c+Math.sin(a)*R*.5;g.oval(x,y,R*.34,R*.34,3);g.oval(x,y,R*.34-1.2,R*.34-1.2,0);if(i<o.n){g.oval(x,y,R*.24,R*.24,3);g.oval(x+.7,y+.7,R*.15,R*.15,2)}}g.oval(c,c,2.2,2.2,3)},
  // Lanzadera: flechas que suben sin parar.
  boost(g,c,R,o){round(g,c,c,R,o);g.paint((x,y)=>Math.hypot(x-c,y-c)<R-2&&((Math.floor(y)+Math.floor(Math.abs(x-c))*-1+o.f+60)%6)<(o.hit?4:2)?3:null)},
  // Cajón de madera: se raja con cada golpe.
  fragile(g,c,R,o){const a=Math.round(c-R*.9),w=Math.round(R*1.8);g.box(a,a,w,w,0);g.box(a+1,a+1,w-2,w-2,1);for(let i=2;i<w-2;i++){g.dot(a+i,a+i,0);g.dot(a+w-1-i,a+i,0)}g.box(a+1,a+1,w-2,1,2);g.box(a+1,a+w-3,w-2,1,0);
   if(o.n<=2)for(let i=0,x=a;x<a+w;x++,i++)g.dot(x,Math.floor(c)+[0,1,2,1][i%4]-1,3);if(o.n<=1)for(let i=0,y=a;y<a+w;y++,i++)g.dot(Math.floor(c)+[1,0,-1,0][i%4],y,3)},
  // Huevo de la Reina Araña.
  egg(g,c,R,o){g.oval(c,c,R*.88,R+.8,0);g.oval(c,c,R*.88-1.2,R-.5,2);g.oval(c-R*.25,c-R*.35,R*.28,R*.32,3);g.oval(c+R*.3,c+R*.35,R*.2,R*.2,1);if(o.n<=2)for(let i=0,x=Math.round(c-R*.8);x<c+R*.8;x++,i++){const y=Math.floor(c)+[0,1,2,1][i%4]-1;if(g.get(x,y)>0)g.dot(x,y,0)}if(o.n<=1)for(let i=0,y=Math.round(c-R*.8);y<c+R*.7;y++,i++){const x=Math.floor(c)+[1,0,-1,0][i%4];if(g.get(x,y)>0)g.dot(x,y,0)}},
  // Racimo de cristal: pierde una punta por golpe.
  crystal(g,c,R,o){const tip=(x0,y0,w,h)=>g.paint((x,y)=>{const d=Math.abs(x-x0)/w+Math.max(0,(y0-y)/h)+Math.max(0,(y-y0)/(h*.55));return d<1?Math.abs(x-x0)/(w-1.3)+Math.max(0,(y0-y)/(h-1.6))+Math.max(0,(y-y0)/(h*.55-1.2))<1?x<x0?2:1:0:null});
   if(o.n>=3)tip(c+R*.58,c+R*.42,R*.5,R*.95);if(o.n>=2)tip(c-R*.58,c+R*.42,R*.5,R*.95);tip(c,c+R*.35,R*.62,R*1.4);g.box(c-1,c-R*.3,1,Math.max(2,R*.5),3);if(o.f%8<3)g.stamp(['.3.','333','.3.'],Math.floor(c+R*.1),Math.floor(c-R*.35))},
  // Poción de fuerza: burbujea y da +13 % de daño.
  multiplier(g,c,R,o){const m=Math.floor(c),cy=c+R*.16;g.box(m-2,c-R-1,5,Math.round(R*.7),0);g.box(m-1,c-R-1,3,2,2);g.oval(c,cy,R*.95,R*.88,0);g.paint((x,y)=>((x-c)/(R*.95-1.2))**2+((y-cy)/(R*.88-1.2))**2<=1&&y>cy-R*.38+((Math.floor(x)+o.f)%4<2?0:1)?o.hit?3:2:null);
   g.stamp(['..0..','..0..','00000','..0..','..0..'],m-2,Math.round(cy)-1);const b=o.f%6;g.dot(m-4,cy+3-b,3);g.dot(m+4,cy+3-(b+3)%6,3)},
  // Muelle: se estira cuando lo golpean.
  elastic(g,c,R,o){const w=Math.round(R*.86),m=Math.floor(c),e=o.hit?3:0,y0=Math.round(c-R)-e,y1=Math.round(c+R)-2;g.box(m-w,y0,w*2+1,3,0);g.box(m-w+1,y0+1,w*2-1,1,3);g.box(m-w,y1,w*2+1,3,0);g.box(m-w+1,y1+1,w*2-1,1,1);
   const n=3,s=(y1-y0-3)/n;for(let i=0;i<n;i++){const y=y0+3+s*(i+.5);g.oval(c,y,R*.72,Math.max(1.5,s*.5),0);g.box(m-Math.round(R*.55),Math.round(y)-1,Math.round(R*1.1)+1,2,i===1?3:2)}},
  // Cuña divisora: una bola entra, dos salen.
  divider(g,c,R,o){round(g,c,c,R,o);const m=Math.floor(c);g.stamp(o.f%8<4||o.hit?['...00...','...00...','...00...','..0000..','.00..00.','00....00','000..000','00....00']:['...00...','...00...','..0000..','.00..00.','00....00','000..000','00....00','........'],m-4,m-4)},
  // Imán con chispas.
  magnet(g,c,R,o){g.paint((x,y)=>{const d=y<c?Math.abs(x-c):Math.hypot(x-c,y-c);return d<=R&&d>=R*.34&&y>c-R?y<c-R*.45?d<R-1.2&&d>R*.34+1?3:0:d<R-1.4&&d>R*.34+1.2&&x<c?1:6:null});if(o.f%4<2)g.stamp(['0.0','.0.'],Math.floor(c)-1,Math.floor(c-R))},
  // Orbe de adivino: enseña el elemento que presta a la bola.
  elemental(g,c,R,o){round(g,c,c-1,R,o);const w=Math.round(R*.7);g.box(Math.floor(c)-w,c+R-2,w*2+1,3,0);g.box(Math.floor(c)-w+1,c+R-1,w*2-1,1,2);const s=sign[o.el];g.stamp(s,Math.floor(c)-3,Math.floor(c)-5+(o.el==='explosive'||o.el==='electric'?o.f%2:0)+(R<6.6?1:0))},
  // Portal: remolino que no para.
  teleport(g,c,R,o){g.oval(c,c,R+.4,R+.4,0);g.paint((x,y)=>{const d=Math.hypot(x-c,y-c);if(d>R-1)return null;if(d<1.3)return 3;const s=Math.sin(Math.atan2(y-c,x-c)*2+d*.95-o.f*Math.PI/4);return s>.35?o.hit?3:2:s>-.1?1:0})},
  // Bomba de mecha: con un solo golpe de vida, parpadea.
  blastpeg(g,c,R,o){const m=Math.floor(c),q=R*.92,cy=c+1;round(g,c,cy,q,o);g.paint((x,y,t)=>Math.hypot(x-c,y-cy)<q-1.4?o.n<=1&&o.f%4<2?2:Math.hypot(x-c+q*.3,y-cy+q*.3)<q*.95?1:6:t);g.oval(c-q*.4,cy-q*.4,q*.28,q*.22,3);g.box(m-2,cy-q-2,5,3,0);g.box(m+1,cy-q-4,1,2,0);g.box(m+2,cy-q-5,2,1,0);g.stamp(o.f%2?['0.0','.1.','0.0']:['.0.','010','.0.'],m+4,Math.round(cy-q)-7)},
  // Bloque de hielo: estalla en frío y se apaga mientras se recarga.
  icepeg(g,c,R,o){const m=Math.floor(c),hex=(q,t)=>g.paint((x,y)=>Math.max(Math.abs(x-c)*.866+Math.abs(y-c)*.5,Math.abs(y-c))<=q?t:null);hex(R-.4,0);hex(R-1.7,o.shut?1:3);hex(R-3,o.shut?0:2);
   for(let i=0;i<3;i++){const a=i*Math.PI/3+Math.PI/6;for(let d=-R+4;d<=R-4;d+=.5)g.dot(c+Math.cos(a)*d,c+Math.sin(a)*d,o.shut?1:0);for(const s of [-1,1])for(const b of [-.6,.6])for(let d=0;d<R*.25;d+=.5)g.dot(c+Math.cos(a)*s*R*.42+Math.cos(a+b)*s*d,c+Math.sin(a)*s*R*.42+Math.sin(a+b)*s*d,o.shut?1:0)}},
  // Puño de armadura al final de una cadena: empuja la bola hacia el centro. Se dibuja mirando a la derecha.
  bankpeg(g,c,R,o){const s=R/10,e=o.hit?3:0,O=(x,y,a,b,t)=>g.oval(c+x*s+e,c+y*s,a*s,b*s,t),
    // Trapecio tumbado: de x0 (media altura h0) a x1 (media altura h1). Hace el guantelete.
    cuff=(x0,h0,x1,h1,t)=>g.paint((x,y)=>{const k=((x-c-e)/s-x0)/(x1-x0);return k>=0&&k<=1&&Math.abs((y-c)/s)<=h0+(h1-h0)*k?t:null});
   // Placa de la pared y cadena.
   g.box(Math.round(c-R)-2,Math.round(c-R*.5),2,Math.round(R),0);for(let i=0;i<Math.round(R*.3)+e;i++)g.box(Math.round(c-R)+i,Math.round(c)-1+(i%4<2?-1:1),1,2,0);
   // Guantelete: ancho en la boca y estrecho en la muñeca.
   cuff(-9,8.6,-1.5,4.2,0);cuff(-7.6,6.7,-2,3.4,2);cuff(-7.6,6.7,-6,5.8,3);cuff(-4.2,4.6,-3.2,4,0);
   // Mano redonda y cuatro nudillos que asoman.
   O(3,0,7,7.8,0);for(let i=0;i<4;i++)O(7.6,-5.4+i*3.6,3.9,2.5,0);O(2.6,-.6,5.4,6,1);O(1.6,-3.2,3,1.6,2);
   for(let i=0;i<4;i++){O(7.6,-5.4+i*3.6,2.7,1.35,2);O(8.1,-5.9+i*3.6,1.7,.8,3)}
   // Pulgar cruzado por delante.
   O(3.4,4,5,2.9,0);O(3.4,4,3.7,1.7,2);O(3.9,3.4,2.6,.8,3)},
  // Paleta de pinball: levanta y manda la bola hacia el centro.
  deflect(g,c,R,o){const a=o.hit?-.45:.35,x0=c-R*.75,y0=c-(o.hit?-2:2),L=R*1.75,C=Math.cos(a),S=Math.sin(a);const bar=(e,t)=>g.paint((x,y)=>{const u=Math.max(0,Math.min(L,(x-x0)*C+(y-y0)*S)),d=Math.hypot(x-x0-u*C,y-y0-u*S);return d<=R*.52*(1-u/L*.45)-e?t:null});bar(0,0);bar(1.3,o.hit?3:2);g.oval(x0,y0,R*.24,R*.24,0)},
 // Mortero: caldero de hierro con la boca hacia abajo; con una bola dentro, la mecha chispea.
  cannon(g,c,R,o){const m=Math.floor(c),q=R*.86,cy=c-R*.1;g.box(m-Math.round(R*.62),c+R*.3,Math.round(R*.62)*2+1,Math.round(R*.72),0);g.box(m-Math.round(R*.62)+1,c+R*.8,Math.round(R*.62)*2-1,2,3);g.oval(c,cy,q,q,0);g.oval(c,cy,q-1.4,q-1.4,1);g.oval(c-q*.3,cy-q*.35,q*.34,q*.24,2);g.box(m-Math.round(q),cy+1,Math.round(q)*2+1,3,0);g.box(m-Math.round(q)+1,cy+2,Math.round(q)*2-1,1,2);
   g.oval(c,cy,q*.34,q*.34,0);g.oval(c,cy,q*.34-1.2,q*.34-1.2,o.n||o.hit?3:1);if(o.n)g.stamp(o.f%2?['3.3','.3.','3.3']:['.3.','333','.3.'],m-1,Math.round(cy-q)-3)},
  // Palanca: apunta a un lado y, al usarla, cae al otro y se apaga mientras se recarga.
  lever(g,c,R,o){const m=Math.floor(c),w=Math.round(R*.95),y=Math.round(c+R*.35),s=o.shut||o.hit?1:-1;for(let i=0;i<=Math.round(R*1.05);i++)g.box(Math.round(m+s*i*.62)-1,y-i-1,4,3,0);for(let i=1;i<=Math.round(R*1.05);i++)g.box(Math.round(m+s*i*.62),y-i,2,1,o.shut?1:3);const kx=m+s*R*.68+.5,ky=y-R*1.1;g.oval(kx,ky,3.6,3.6,0);g.oval(kx,ky,2.3,2.3,o.shut?1:3);
   g.box(m-w,y,w*2+1,Math.round(R*.6),0);g.box(m-w+1,y+1,w*2-1,Math.round(R*.6)-2,1);g.box(m-w+1,y+1,w*2-1,1,o.shut?1:2);g.dot(m-w+3,y+3,3);g.dot(m+w-3,y+3,3)},
 };
 function wedge(o,px,pts){ // Rampa gruñona: la bola resbala siguiendo las flechas. Usa el triángulo real del choque.
  const P=pts.map(([x,y])=>[x*px*(o.flip?-1:1),y*px]),x0=Math.floor(Math.min(...P.map(p=>p[0])))-3,y0=Math.floor(Math.min(...P.map(p=>p[1])))-3,x1=Math.ceil(Math.max(...P.map(p=>p[0])))+3,y1=Math.ceil(Math.max(...P.map(p=>p[1])))+3,W=2*Math.max(-x0,x1),H=2*Math.max(-y0,y1)+6,g=grid(W,H);
  const E=P.map((a,i)=>{const b=P[(i+1)%3],c=P[(i+2)%3],l=Math.hypot(b[0]-a[0],b[1]-a[1]);let n=[(a[1]-b[1])/l,(b[0]-a[0])/l];const s=(c[0]-a[0])*n[0]+(c[1]-a[1])*n[1];if(s<0)n=[-n[0],-n[1]];return {a,b,n,l}}),long=E.reduce((a,b)=>b.l>a.l?b:a),dir=long.b[0]>long.a[0]?1:-1;
  g.paint((X,Y)=>{const x=X-W/2,y=Y-H/2,d=E.map(e=>(x-e.a[0])*e.n[0]+(y-e.a[1])*e.n[1]),q=Math.min(...d);if(q<-1.2)return null;if(q<.6)return 0;const h=(x-long.a[0])*long.n[0]+(y-long.a[1])*long.n[1];if(h<6){const u=((x-long.a[0])*(long.b[0]-long.a[0])+(y-long.a[1])*(long.b[1]-long.a[1]))/long.l*dir;return h<5&&((u-Math.abs(h-2.7)*-1-o.f*1.5)%6+6)%6<(o.hit?4:2.4)?3:0}return 1});
  return g}
 function blade(o,px,a){ // Espada giratoria: solo choca la hoja, y ahora solo se ve la hoja.
  const L=24.5*px,T=5.6*px,W=Math.ceil(L+6)*2+1,c=W/2,g=grid(W),C=Math.cos(a),S=Math.sin(a);
  g.paint((X,Y)=>{const x=X-c,y=Y-c,u=x*C+y*S,v=-x*S+y*C,w=T*Math.min(1,(L-Math.abs(u))/(T*1.5));return Math.abs(v)<=w?Math.abs(v)>w-1.2?0:Math.abs(v)<.8?0:v<0?o.hit?3:2:1:null});g.oval(c,c,6.2*px+1,6.2*px+1,0);g.oval(c,c,2.4,2.4,3);g.dot(c,c,2);return g}
 function target(o,px){ // Diana abatible: tres encendidas dan doble tiro.
  const w=Math.round(20*px),h=Math.round(7*px),W=w*2+7,H=h*2+13,g=grid(W,H),c=W/2,y=H/2,k=o.lit||o.hit;
  g.paint((X,Y)=>{const x=Math.max(0,Math.abs(X-c)-(w-h)),d=Math.hypot(x,Y-y);return d<=h+.4?d>h-.9?0:k?3:1:null});
  for(const s of [-1,1])for(const q of [.52,.74])g.box(Math.round(c+s*w*q)-1,Math.round(y-h*.5),2,Math.round(h),k?2:0);
  g.oval(c,y,h+1.6,h+1.6,0);g.oval(c,y,h+.3,h+.3,3);g.oval(c,y,h*.66,h*.66,o.lit?1:0);g.oval(c,y,h*.3,h*.3,3);return g}
 // Matas de cada mundo: hierba, cascotes, brasas y montones de nieve.
 const tufts=[[['..9..','9.8.9','87878'],['.9..','98.9','7887']],[['.98.','7887'],['98.','877']],[['.87.','7897'],['78','97']],[['..99..','.9999.','899998'],['.99.','8998']]];
 const loose=new Set(['bankpeg','spinner','target','deflect']),capped=new Set(['normal','bumper','cannon','fragile','multiball','magnet']),seat=new WeakMap();let seats=0;
 const slow=new Set(['normal','magnet','crystal']);
 function peg(ctx,p,px,v){ // v: tiempo, calma y triángulo del choque
  const t=v.calm?0:v.time,f=Math.floor(t*(slow.has(p.kind)?6:p.kind==='teleport'?12:8)+p.x*.05)%(p.kind==='boost'?6:p.kind==='multiplier'?12:p.kind==='normal'?2:8);const o={hit:p.pulse>.35?1:0,shut:p.disabled>0||(p.kind==='icepeg'||p.kind==='lever')&&p.cooldown>0,f,el:p.element,lit:p.lit?1:0,lamp:p.lamp?1:0,n:p.kind==='cannon'?+!!p.load:p.kind==='multiball'?p.storage.length:Number.isFinite(p.hits)?p.hits:0,flip:p.dir<0};
  if(p.kind==='bankpeg')o.flip=p.x>=210;const mirrored=o.flip&&['deflect','bankpeg','triangle'].includes(p.kind);
  const a=p.kind==='spinner'?Math.round(((p.angle%Math.PI)+Math.PI)%Math.PI*48/Math.PI)%48:0,key=['g',p.kind,p.r,o.hit,+o.shut,o.lamp,p.kind==='normal'?0:o.f,p.kind==='elemental'?o.el:'',o.lit,o.n,+mirrored,a,Math.round(px*100)].join();
  if(!seat.has(p))seat.set(p,seats++%3);const at={world:loose.has(p.kind)?-1:Pocket.place,v:seat.get(p),cap:capped.has(p.kind)};
  Pocket.bitmap(ctx,key+','+at.v,()=>{let g;if(p.kind==='triangle')g=wedge({...o,flip:mirrored},px,v.triangle());else if(p.kind==='spinner')g=blade(o,px,a*Math.PI/48);else if(p.kind==='target')g=target(o,px);
   else{const D=Math.max(11,Math.round(p.r*2*px)),R=D/2,w=D+14;g=grid(w);(draw[p.kind]||draw.normal)(g,w/2,R,o)}return g.rows(mirrored,at)},p.x,p.y,px,GameplayColor.pegIn(p,Pocket.place));if(p.disabled>0)GameplayColor.disabled(ctx,p.x,p.y,p.r)}
 return peg;
})();
