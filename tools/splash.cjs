/* Presentación del juego: los tres héroes en la muralla, de noche. Capas en cuatro tonos y a tamaño real:
   fondo, un recorte por héroe (con su arma) y la muralla. Uso: node tools/splash.cjs → dist/pocket-splash.webp */
const sharp=require('sharp'),path=require('path'),{art,kit:{P,N,L,O}}=require('./faces.cjs');
const TONES=[[16,44,32],[53,96,59],[139,172,80],[199,217,139]],G=['#000000','#555555','#aaaaaa','#ffffff'],W=440;
const rnd=s=>()=>((s=s*16807%2147483647)/2147483647);
// Arma de cada héroe, detrás del cuerpo y sobresaliendo por un lado.
const arm={
 normal:P('M22 200L2 380H198L178 200z',1)+N('M62 200L52 380H66L74 200zM138 200L148 380H134L126 200z',0)+N('M92 214h16l6 166H86z',2)+P('M214 380L206 40L218 38L228 380z',1)+N('M216 370L210 50L213 50L221 370z',2)+P('M212 46Q184 34 190 4Q196 12 202 14Q196-8 212-30Q228-8 222 14Q228 12 234 4Q240 34 212 46z',1)+P('M212-22L226 6L212 34L198 6z',3)+N('M212-10L222 6L212 28z',2)+L('M212-48v-12M178-14l-10-8M246-14l10-8',3,5),
 rapid:[[30,-20],[10,-12],[-10,-2]].map(([x,y],i)=>`<g transform="translate(${x+4} ${y}) rotate(${-10-i*9})">${L('M0 0v130',0,10)+L('M0 0v130',2,4.5)+P('M0-34L12-8L5 12H-5L-12-8z',3,3.5)}</g>`).join('')+P('M14 100L52 86L64 150L30 160z',1),
 impact:'<g transform="translate(-26 -40) rotate(8 212 100)">'+P('M198 214L206 20H222L224 214z',1)+N('M206 200L212 30H216L214 200z',2)+P('M172-46H252Q262-20 252 16H172Q162-20 172-46z',2)+N('M178-40H246L248-26H176z',3)+N('M176 2H249L247 10H177z',1)+P('M196-52H228V22H196z',1)+N('M202-46h8v62h-8z',2)+O(212,-14,6,6,3,3)+'</g>'
};
const order=[['normal',194],['rapid',160],['impact',160]],box={x:-60,y:-104,s:368}; // caja común: cabeza, hombros y arma
async function tones(svg,w,h,q){const {data}=await sharp(Buffer.from(svg)).ensureAlpha().raw().toBuffer({resolveWithObject:true}),px=new Int8Array(w*h).fill(-1);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const t=[0,0,0,0];let on=0;for(let j=0;j<q;j++)for(let i=0;i<q;i++){const k=((y*q+j)*w*q+x*q+i)*4;if(data[k+3]<128)continue;on++;t[Math.round(data[k]/85)]++}if(on<q*q*.5)continue;t[0]*=1.2;px[y*w+x]=t.indexOf(Math.max(...t))}return px}
async function hero(id,size){ // size = píxeles de la cara (228 unidades)
 const n=Math.round(size*box.s/228),low=id==='normal'?376:212,m=Math.round(n*(low-box.y)/box.s),px=await tones(`<svg xmlns="http://www.w3.org/2000/svg" width="${n*5}" height="${m*5}" viewBox="${box.x} ${box.y} ${box.s} ${box.s*m/n}"><g stroke-linejoin="round" stroke-linecap="round">${arm[id]}${art[id]}</g></svg>`,n,m,5);
 const o=px.slice(),at=(x,y)=>x<0||y<0||x>=n||y>=m?-1:px[y*n+x];for(let y=0;y<m;y++)for(let x=0;x<n;x++)if(at(x,y)<0)for(let a=-2;a<3&&o[y*n+x]<0;a++)for(let b=-2;b<3;b++)if(a*a+b*b<6&&at(x+b,y+a)>=0){o[y*n+x]=3;break}
 // Por debajo de los hombros lo tapa la muralla.
 return {n,h:m,px:o}}
function sky(h){const r=rnd(91),g=[],p=(d,t)=>g.push(`<path d="${d}" fill="${G[t]}"/>`),o=(x,y,q,t)=>g.push(`<circle cx="${x}" cy="${y}" r="${q}" fill="${G[t]}"/>`),C=[220,h-300];
 p(`M0 0H${W}V${h}H0z`,0);for(let i=0;i<24;i++)if(i%2){const a=i*Math.PI/12-.06,b=a+Math.PI/12;p(`M${C}L${C[0]+Math.cos(a)*700} ${C[1]+Math.sin(a)*700}L${C[0]+Math.cos(b)*700} ${C[1]+Math.sin(b)*700}z`,1)}
 for(let i=0;i<70;i++){const a=r()<.2?2:1;p(`M${r()*W|0} ${r()*(h-260)|0}h${a}v${a}h-${a}z`,i%3?2:3)}
 o(...C,136,1);o(...C,128,2);o(C[0]-34,C[1]-70,13,1);o(C[0]+58,C[1]-62,18,1);o(C[0]+84,C[1]-20,8,1);o(C[0]-84,C[1]-28,10,1);
 // Castillo lejano a los lados
 for(const s of [0,1]){const X=x=>s?W-x:x,q=(d,t)=>p(d.map(([x,y],i)=>(i?'L':'M')+X(x)+' '+(h-y)).join('')+'z',t);
  q([[0,0],[0,190],[58,190],[58,0]],0);for(let i=0;i<4;i++)q([[i*16-2,188],[i*16-2,200],[i*16+8,200],[i*16+8,188]],0);q([[70,0],[70,226],[112,226],[112,0]],0);q([[64,224],[91,286],[118,224]],0);q([[90,280],[90,304],[92,304],[92,280]],0);q([[92,304],[112,297],[92,290]],2);
  for(const [x,y] of [[88,196],[20,160],[40,160]])q([[x,y],[x,y+12],[x+5,y+12],[x+5,y]],3);q([[84,226],[91,246],[98,226]],1)}
 return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${h}" shape-rendering="crispEdges">${g.join('')}</svg>`}
// Muralla vista un poco desde arriba, igual que en la partida.
function wall(h){const px=new Int8Array(W*h).fill(-1),r=(x,y,w,q,t)=>{for(let j=Math.max(0,y);j<Math.min(h,y+q);j++)for(let i=Math.max(0,x);i<Math.min(W,x+w);i++)px[j*W+i]=t};
 r(0,24,W,h,0);r(0,26,W,5,3);r(0,31,W,3,2);for(let y=36,k=0;y<h;y+=13,k++)for(let x=-28+(k%2?14:0);x<W;x+=28){r(x,y,27,12,1);r(x,y,27,1,2);if((x*7+k*13)%5===0)r(x+6,y+5,7,1,0)}
 for(let x=220-22-44*5;x<W;x+=44){r(x-1,-1,30,36,0);r(x,0,28,11,3);r(x,9,28,2,2);r(x,12,28,20,1);r(x,12,28,1,2);r(x+13,13,1,9,0);r(x,22,28,1,0);r(x+5,23,1,9,0)}return px}
(async()=>{
 const H=700,wh=104,parts=[];for(const [id,s] of order)parts.push([id,await hero(id,s)]);
 let y=H+wh,index={bg:{x:0,y:0,w:W,h:H},wall:{x:0,y:H,w:W,h:wh}};const cols=[];let X=0;for(const [id,p] of parts){index[id]={x:X,y,w:p.n,h:p.h};cols.push(p);X+=p.n}
 const TW=Math.max(W,X),TH=y+Math.max(...cols.map(p=>p.h)),buf=Buffer.alloc(TW*TH*4),put=(px,w,h,X,Y)=>{for(let j=0;j<h;j++)for(let i=0;i<w;i++){const t=px[j*w+i];if(t<0)continue;const k=((Y+j)*TW+X+i)*4;TONES[t].forEach((v,c)=>buf[k+c]=v);buf[k+3]=255}};
 put(await tones(sky(H),W,H,1),W,H,0,0);put(wall(wh),W,wh,0,H);for(const [id,p] of parts)put(p.px,p.n,p.h,index[id].x,index[id].y);
 const out=path.join(__dirname,'..','dist','pocket-splash.webp');await sharp(buf,{raw:{width:TW,height:TH,channels:4}}).webp({lossless:true,effort:6}).toFile(out);console.log(TW,TH,require('fs').statSync(out).size,JSON.stringify(index));
})().catch(e=>{console.error(e);process.exit(1)});
