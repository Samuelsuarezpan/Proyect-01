/* Logotipo de Muralla Arcana, dibujado punto a punto: ninguna pieza está ampliada, así que letras, ladrillos y
   orbe comparten el mismo píxel. Reglas: curvas con escalones que crecen de forma regular, diagonales de paso
   constante, contorno de un punto sin esquinas dobles, sombras a un lado y ningún punto suelto.
   Uso: node tools/logo.cjs → dist/pocket-logo.webp (juego), dist/icon.png (icono) y arte/logo/*.png (para compartir) */
const sharp=require('sharp'),fs=require('fs'),path=require('path'),root=path.join(__dirname,'..'),P=[[16,44,32],[53,96,59],[139,172,80],[199,217,139]];
const mk=(w,h)=>{const px=new Int8Array(w*h).fill(-1),g={w,h,px,at:(x,y)=>x<0||y<0||x>=w||y>=h?-1:px[y*w+x],set(x,y,t){if(x>=0&&y>=0&&x<w&&y<h)px[y*w+x]=t},box(x,y,a,b,t){for(let j=0;j<b;j++)for(let i=0;i<a;i++)g.set(x+i,y+j,t)}};return g};
// Cuánto se mete cada fila en una esquina redonda: escalones 1,1,2,3… que nunca retroceden.
const curve={0:[],2:[2,1],3:[3,1,1],4:[4,2,1,1],5:[5,3,2,1,1],6:[6,4,3,2,1,1],7:[7,5,3,2,2,1,1]};
const slab=(m,x,y,w,h,v,[a=0,b=0,c=0,d=0]=[])=>{for(let j=0;j<h;j++){const k=h-1-j,l=Math.max(curve[a][j]||0,curve[d][k]||0),r=Math.max(curve[b][j]||0,curve[c][k]||0);for(let i=l;i<w-r;i++)m(x+i,y+j,v)}};
// Alfabeto: h alto, s grueso del trazo vertical, t del horizontal, R esquina de fuera, r de dentro.
const glyph={
 M:(m,h,s,t)=>{const n=s,w=s*2+n*2;m.box(0,0,s,h);m.box(w-s,0,s,h);for(let i=0;i<n;i++){m.col(s+i,i,i+t+4);m.col(w-s-1-i,i,i+t+4)}return w},
 U:(m,h,s,t,R,r)=>{const w=s*3+3;slab(m.set,0,0,w,h,1,[0,0,R,R]);slab(m.set,s,0,w-2*s,h-t,0,[0,0,r,r]);return w},
 R:(m,h,s,t,R,r)=>{const w=s*3+3,b=Math.round(h*.6);slab(m.set,0,0,w,b,1,[0,R,R,0]);slab(m.set,s,t,w-2*s,b-2*t,0,[0,r,r,0]);m.box(0,0,s,h);for(let y=b-1;y<h;y++){const k=(y-b+1)>>1,e=(h-1-b+1)>>1;m.row(w-s-1-e+k,y,s+1)}return w},
 A:(m,h,s,t,R,r)=>{const w=s*3+4,c=Math.round(h*.52);slab(m.set,0,0,w,h,1,[R,R,0,0]);slab(m.set,s,t,w-2*s,c-t,0,[r,r,0,0]);slab(m.set,s,c+t-1,w-2*s,h,0);return w},
 L:(m,h,s,t)=>{const w=s*2+7;m.box(0,0,s,h);m.box(0,h-t,w,t);return w},
 C:(m,h,s,t,R,r)=>{const w=s*3+2,g=Math.round(h*.28);slab(m.set,0,0,w,h,1,[R,R,R,R]);slab(m.set,s,t,w-2*s,h-2*t,0,[r,r,r,r]);slab(m.set,w-s,g+2,s,h-2*g-4,0);return w},
 N:(m,h,s,t)=>{const n=Math.floor((h-t-2)/2),w=2*s+n;m.box(0,0,s,h);m.box(w-s,0,s,h);for(let i=0;i<n;i++)m.col(s+i,i*2,i*2+t+4);return w}};
function letters(text,h,s,t,R,r,gap){const on=new Set();let x=0;for(const c of text){const set=(a,b,v)=>{const k=(x+a)+','+b;if(b<0||b>=h)return;v?on.add(k):on.delete(k)},m={set,box:(a,b,w,q)=>{for(let j=0;j<q;j++)for(let i=0;i<w;i++)set(a+i,b+j,1)},col:(a,y0,y1)=>{for(let y=y0;y<y1;y++)set(a,y,1)},row:(a,y,w)=>{for(let i=0;i<w;i++)set(a+i,y,1)}};x+=glyph[c](m,h,s,t,R,r)+gap}return {on,w:x-gap,h}}
// Letra con volumen: cara clara arriba y media abajo, filo de luz arriba, canto hacia abajo y contorno de un punto.
function carve(g,L,x,y,D,split,side){const has=(a,b)=>L.on.has(a+','+b),solid=(a,b)=>{for(let d=0;d<=D;d++)if(has(a,b-d))return true;return false},closed=(a,b)=>{const ray=(i,j)=>{for(let n=1;n<14;n++)if(has(a+i*n,b+j*n))return true;return false};return ray(1,0)&&ray(-1,0)&&ray(0,1)&&ray(0,-1)};
 for(let b=-1;b<=L.h+D;b++)for(let a=-1;a<=L.w;a++){if(has(a,b))g.set(x+a,y+b,b<split?3:!has(a,b-1)&&[1,2,3,4].some(n=>[0,1,2,3,4].every(k=>has(a-n+k+0,b)&&!has(a-n+k,b-1)))?3:2);else if(solid(a,b))g.set(x+a,y+b,side);else if(solid(a-1,b)||solid(a+1,b)||solid(a,b-1)||solid(a,b+1)||closed(a,b))g.set(x+a,y+b,0)}}
// Círculo exacto por diámetro, con la sombra a un lado (abajo a la derecha).
function ball(g,x,y,d,o={}){const c=d/2,inR=(i,j,r)=>Math.hypot(i+.5-c,j+.5-c)<r;for(let j=0;j<d;j++)for(let i=0;i<d;i++){if(!inR(i,j,c+.02))continue;const edge=!inR(i-1,j,c+.02)||!inR(i+1,j,c+.02)||!inR(i,j-1,c+.02)||!inR(i,j+1,c+.02);let t=edge?0:2;if(!edge&&d>12&&Math.hypot(i+.5-c+d*.09,j+.5-c+d*.09)>c-d*.055)t=1;if(!edge&&d<=12&&Math.hypot(i+.5-c+d*.14,j+.5-c+d*.14)<d*.27)t=3;g.set(x+i,y+j,t)}}
// Destello de cuatro puntas simétrico: medio ancho de cada fila, de la punta al centro.
function spark(g,cx,cy,half,t=3){const n=half.length;for(let j=-n+1;j<n;j++){const w=half[n-1-Math.abs(j)];g.box(cx-w,cy+j-(j>0?0:0),w*2+1,1,t)}}
const rays=(g,cx,cy)=>{ // rayos: dos rectos y cuatro en diagonal de paso constante
 const pts=[];const add=(x,y)=>pts.push([x,y]);for(const s of [-1,1]){for(let i=0;i<9;i++)for(let k=-1;k<=1;k++)if(i<7||k===0)add(cx+s*(20+i),cy+k);for(let i=0;i<7;i++)for(let k=0;k<3;k++)if(i<6||k===1)add(cx+s*(15+i)+(s<0?-k:k),cy-14-i);for(let i=0;i<7;i++)0}
 for(let i=0;i<8;i++)for(let k=-1;k<=1;k++)if(i<6||k===0)add(cx+k,cy-20-i);const on=new Set(pts.map(p=>p.join()));for(const [x,y] of pts)for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]])if(!on.has((x+a)+','+(y+b)))g.set(x+a,y+b,0);for(const [x,y] of pts)g.set(x,y,3)};
const STAR=[0,0,0,0,1,1,2,3,4,7,11];
function logo(){const W=236,H=136,g=mk(W,H),c=118,wall=44;
 // Muralla: once almenas iguales y lienzo oscuro con unos pocos ladrillos agrupados.
 for(let i=0;i<11;i++){const x=1+i*22;g.box(x,wall-4,14,13,0);g.box(x+1,wall-3,12,3,3);g.box(x+1,wall,12,8,1);g.box(x+1,wall,1,8,2)}
 g.box(1,wall+7,234,54,0);g.box(2,wall+8,232,2,2);g.box(2,wall+10,232,1,1);
 const L=letters('MURALLA',32,8,7,6,2,4),x0=Math.round((W-L.w)/2);
 const brick=(x,y,w)=>{g.box(x,y,w,5,1)};for(const [x,y,w] of [[2,13,7],[2,19,4],[227,13,7],[230,19,4],[2,41,7],[227,41,7],[2,54,7],[10,54,12],[227,54,7],[214,54,12],[2,34,5],[229,34,5]])brick(x,wall+y,w);
 carve(g,L,x0,wall+14,4,17,1);
 // Cinta: cuerpo recto y colas con corte a 45 grados.
 const y=98,A=letters('ARCANA',21,6,4,5,2,3),w=A.w+26,rx=Math.round((W-w)/2);
 for(const s of [0,1])for(let j=0;j<20;j++){const cut=j<10?j:19-j;for(let i=cut;i<21;i++){const X=s?rx+w-6+20-i:rx-15+i,e=j===0||j===19||i===cut||(i===cut+1&&0);g.set(X,y+9+j,e?0:1)}}
 g.box(rx,y,w,31,0);g.box(rx+1,y+1,w-2,29,1);g.box(rx+1,y+1,w-2,1,2);g.box(rx+1,y+29,w-2,1,2);carve(g,A,Math.round((W-A.w)/2),y+4,2,99,0);
 // Orbe del mago y sus rebotes: círculos que crecen a paso regular sobre dos arcos.
 const hop=[[16,33,5],[26,22,6],[37,16,7],[48,21,7],[57,31,8],[67,19,9],[80,12,10]];for(const [X,Y,d] of hop)ball(g,X,Y,d);
 rays(g,c,28);ball(g,c-17,11,35);spark(g,c,28,STAR);g.box(c-11,19,3,1,3);g.box(c-11,20,1,2,3);return g}
function halo(g){const o=mk(g.w+2,g.h+2);for(let y=-1;y<=g.h;y++)for(let x=-1;x<=g.w;x++){let t=g.at(x,y);if(t<0&&(g.at(x-1,y)>=0||g.at(x+1,y)>=0||g.at(x,y-1)>=0||g.at(x,y+1)>=0))t=3;if(t>=0)o.set(x+1,y+1,t)}return o}
// Icono 64×64: el orbe sobre la muralla.
function icon(){const g=mk(64,64);g.box(0,0,64,64,1);for(const x of [2,24,46]){g.box(x-1,41,18,14,0);g.box(x,42,16,3,3);g.box(x,45,16,9,1);g.box(x,45,1,9,2)}g.box(0,53,64,11,0);g.box(0,54,64,2,2);for(const [x,w] of [[0,9],[10,20],[31,20],[52,12]])g.box(x,57,w,6,1);g.box(0,0,64,41,0);for(const x of [1,23,45])g.box(x,41,18,1,0);rays(g,32,27);ball(g,15,10,35);spark(g,32,27,STAR);g.box(21,18,3,1,3);g.box(21,19,1,2,3);return g}
const png=(g,k,bg)=>{const b=Buffer.alloc(g.w*g.h*4);g.px.forEach((t,i)=>{if(t>=0||bg!==undefined){P[t>=0?t:bg].forEach((v,c)=>b[i*4+c]=v);b[i*4+3]=255}});return sharp(b,{raw:{width:g.w,height:g.h,channels:4}}).resize(g.w*k,g.h*k,{kernel:'nearest'})};
(async()=>{const l=halo(logo()),i=icon(),A=path.join(root,'arte','logo');fs.mkdirSync(A,{recursive:true});await png(l,1).webp({lossless:true}).toFile(path.join(root,'dist','pocket-logo.webp'));await png(i,3).png().toFile(path.join(root,'dist','icon.png'));await png(l,8).png().toFile(path.join(A,'logo-transparente.png'));await png(l,8,1).png().toFile(path.join(A,'logo-fondo.png'));await png(i,16).png().toFile(path.join(A,'icono-1024.png'));console.log('logo',l.w,l.h)})().catch(e=>{console.error(e);process.exit(1)});
