/* Animación de dibujos animados para el bestiario de arte/pocket-refresh y para los héroes, sin ruido.
   Cada dibujo se limpia UNA vez a su tamaño original y después solo se mueven piezas enteras, píxel a píxel:
   para aplastar o estirar se quitan o repiten siempre las mismas filas y columnas, las más lisas y fuera de la
   cara; cabeza, patas, alas y colas se desplazan en bloque. Nada se vuelve a calcular entre fotogramas, así que
   ojos, contornos y sombras no parpadean.
   Por criatura: 24 fotogramas de ciclo, 6 de golpe y 10 de derrota. Por héroe: 24 de reposo y 26 de ataque.
   Uso: node tools/cast-frames.cjs → dist/pocket-cast.webp y pocket-cast.json */
const sharp=require('sharp'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..'),dist=path.join(root,'dist'),src=path.join(root,'arte','pocket-refresh'),P=[[16,44,32],[53,96,59],[139,172,80],[199,217,139]];
const LOOP=24,HIT=6,DEATH=10,TAU=Math.PI*2,sin=Math.sin,cos=Math.cos,abs=Math.abs,max=Math.max,min=Math.min;
const tone=(r,g,b)=>{const y=(r*54+g*183+b*19)/256;return y<62?0:y<122?1:y<184?2:3},ss=(a,b,v)=>{v=max(0,min(1,(v-a)/(b-a)));return v*v*(3-2*v)};
// Curva de fotogramas clave, cíclica y suave.
const kf=(f,k)=>{f=((f%1)+1)%1;for(let i=1;i<k.length;i++)if(f<=k[i][0]){const [a,u]=k[i-1],[b,v]=k[i];return u+(v-u)*ss(a,b,f)}return k[k.length-1][1]};
const hopY=[[0,1],[.15,.80],[.30,1.17],[.48,1.02],[.64,1.13],[.76,.76],[.88,1.08],[1,1]],arc=f=>{f=((f%1)+1)%1;return f>.2&&f<.72?1-((f-.46)/.26)**2:0};
const fam={slime:'bud mini splitter fuser fused regen',walk:'runner thief saboteur builder explosive ember cog linked pusher mummy',heavy:'tank brute breaker shield shell protector deflector crystalline shard',cap:'healer breeder',robe:'commander generator magnetic cryo artillery',wing:'zigzag jumper skater',bee:'bee',ghost:'ghost parasite chameleon',spider:'crab sweeper',quad:'wolf lizard',turtle:'turtle',blink:'eye',chest:'carrier',stack:'snowman',waddle:'penguin',dragon:'boss-frost',king:'boss-tar',charge:'boss-breaker',tree:'boss-tree',lich:'boss-lich',golem:'boss-lava boss-yeti'};
const of=id=>id==='boss-split'?'queen':Object.keys(fam).find(k=>fam[k].split(' ').includes(id));
// Figura en alta resolución: silueta y relleno por separado, con el contorno exterior retirado.
const at=(s,x,y)=>x<0||y<0||x>=s.w||y>=s.h?-1:s.px[y*s.w+x];
const twice=s=>{const w=s.w*2,h=s.h*2,px=new Int8Array(w*h);for(let y=0;y<s.h;y++)for(let x=0;x<s.w;x++){const E=at(s,x,y),A=at(s,x,y-1),B=at(s,x+1,y),C=at(s,x-1,y),D=at(s,x,y+1),o=(y*w+x)*2;px[o]=C===A&&C!==D&&A!==B?A:E;px[o+1]=A===B&&A!==C&&B!==D?B:E;px[o+w]=D===C&&D!==B&&C!==A?C:E;px[o+w+1]=B===D&&B!==A&&D!==C?D:E}return {w,h,px}};
function prep(s){const q={...s,px:s.px.slice()},edge=[];for(let y=0;y<s.h;y++)for(let x=0;x<s.w;x++)if(at(s,x,y)===0&&(at(s,x-1,y)<0||at(s,x+1,y)<0||at(s,x,y-1)<0||at(s,x,y+1)<0||at(s,x-1,y-1)<0||at(s,x+1,y-1)<0||at(s,x-1,y+1)<0||at(s,x+1,y+1)<0))edge.push([x,y]);
 const isE=new Set(edge.map(([x,y])=>y*s.w+x)),near=(x,y)=>[[1,0],[-1,0],[0,1],[0,-1]].map(([a,b])=>[x+a,y+b]);
 // Segunda fila oscura pegada al contorno: si sigue su misma dirección y al otro lado ya hay color, era una línea doble.
 const twin=[],line=(x,y)=>[[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>isE.has((y+b)*s.w+x+a)&&at(s,x-a,y-b)>0&&at(s,x+b,y+a)===0&&at(s,x-b,y-a)===0);for(let y=0;y<s.h;y++)for(let x=0;x<s.w;x++)if(at(s,x,y)===0&&!isE.has(y*s.w+x)&&line(x,y))twin.push([x,y]);for(const [x,y] of twin){edge.push([x,y]);isE.add(y*s.w+x)}for(const [x,y] of edge){const c=[0,0,0,0];let n=0;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const t=at(s,x+b,y+a);if(t>=0&&!isE.has((y+a)*s.w+x+b)){c[t]+=a&&b?1:2;n++}}q.px[y*s.w+x]=n?c.indexOf(max(...c)):0}
 return {w:s.w,h:s.h,S:max(s.w,s.h),hi:twice(twice(q))}}
function draw(s,C,B,inv,o={}){ // C lado del lienzo, B línea de los pies
 const out=new Int8Array(C*C).fill(-1),S=s.S*(o.k||1),R=4,{hi}=s,K=hi.w/s.w,cx=s.w/2;
 for(let y=0;y<C;y++)for(let x=0;x<C;x++){const v=[0,0,0,0];let on=0;for(let j=0;j<R;j++)for(let i=0;i<R;i++){const [u,h]=inv((x+(i+.5)/R-C/2)/S,(B-y-(j+.5)/R)/S),X=Math.floor((u*s.S+cx)*K),Y=Math.floor((s.h-h*s.S)*K);const t=at(hi,X,Y);if(t>=0){on++;v[t]++}}if(on<R*R*.5)continue;v[0]*=1.3;out[y*C+x]=v.indexOf(max(...v))}
 // Motas sueltas fuera; contorno a un píxel.
 const g=(x,y)=>x<0||y<0||x>=C||y>=C?-1:out[y*C+x],e=[];
 // Silueta sin muescas ni salientes de un punto.
 {const o=out.slice(),q=i=>[o[i-1],o[i+1],o[i-C],o[i+C]];for(let i=C;i<o.length-C;i++){const n=q(i),k=n.filter(t=>t<0).length;if(o[i]<0&&k<=1)out[i]=max(...n);else if(o[i]>=0&&k===3&&[i-C-1,i-C+1,i+C-1,i+C+1].filter(j=>o[j]>=0).length>=2)out[i]=-1}}for(let y=0;y<C;y++)for(let x=0;x<C;x++)if(g(x,y)>=0){const n=(g(x-1,y)<0)+(g(x+1,y)<0)+(g(x,y-1)<0)+(g(x,y+1)<0);if(n===4)e.push([x,y,-1]);else if(n)e.push([x,y,0])}
 for(const [x,y,t] of e)out[y*C+x]=t;tidy(out,C);if(o.line)for(const [x,y,t] of e)if(t===0)for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]])if(g(x+a,y+b)>0)out[(y+b)*C+x+a]=0;if(o.flash)for(let i=0;i<out.length;i++)if(out[i]>0)out[i]=3;return out}
// Limpieza de punto a punto: sin puntos sueltos dentro ni esquinas dobles pegadas al contorno.
function tidy(o,C){const edge=(i)=>o[i-1]<0||o[i+1]<0||o[i-C]<0||o[i+C]<0;
 for(let y=1;y<C-1;y++)for(let x=1;x<C-1;x++){const i=y*C+x,t=o[i];if(t<0||edge(i))continue;const N=[i-1,i+1,i-C,i+C],D=[i-C-1,i-C+1,i+C-1,i+C+1];
  if(!N.concat(D).some(k=>o[k]===t)){const c=[0,0,0,0];for(const k of N)c[o[k]]++;o[i]=c.indexOf(max(...c));continue}
  // Punto oscuro en el rincón de dos del contorno: engorda la línea sin aportar forma.
  if(t===0){const d=N.filter(k=>o[k]===0);if(d.length===2&&d.every(edge)&&abs(d[0]-d[1])!==2&&abs(d[0]-d[1])!==2*C){const c=[0,0,0,0];for(const k of N)if(o[k]>0)c[o[k]]++;o[i]=c.indexOf(max(...c))}}}}
/* Dibujo maestro: la figura limpia, recortada, con sus filas y columnas ordenadas de más lisa a menos. */
function master(s,o={}){const C=Math.ceil(max(s.w,s.h)*(o.k||1))+8,p=draw(s,C,C-4,(x,h)=>[x,h],o);let a=C,b=0,c=C,d=0;for(let i=0;i<p.length;i++)if(p[i]>=0){const x=i%C,y=i/C|0;a=min(a,x);b=max(b,x);c=min(c,y);d=max(d,y)}
 const w=b-a+1,h=d-c+1,px=new Int8Array(w*h);for(let y=0;y<h;y++)for(let x=0;x<w;x++)px[y*w+x]=p[(y+c)*C+x+a];const m={w,h,px,cx:C/2-a,base:C-4-c,S:max(w,h)},T=(x,y)=>at(m,x,y);
 // La cara (mitad alta, centro) se protege: ahí no se quitan ni se repiten filas.
 const face=o.face||[.36,.86],pick=(n,cost,gap)=>{const all=[...Array(n).keys()].map(k=>[cost(k),k]).sort((x,y)=>x[0]-y[0]||x[1]-y[1]),out=[];for(let g=gap;g>=1;g--)for(const [,k] of all)if(!out.includes(k)&&out.every(z=>abs(z-k)>=g))out.push(k);return out};
 m.rows=pick(h-3,y=>{y=min(h-3,max(2,y));let n=0;for(let x=0;x<w;x++)n+=T(x,y)!==T(x,y+1)||T(x,y)!==T(x,y-1);const u=1-y/h;return n+(u>face[0]&&u<face[1]?w:0)+(y<3||y>h-4?w*2:0)},3);
 const half=k=>pick(w,x=>{if(k?x<m.cx+2:x>m.cx-2)return 1e6;let n=0;for(let y=0;y<h;y++)n+=T(x,y)!==T(x+1,y);const v=abs(x-m.cx)/w;return n+(v<.2?h*(1-v*3):0)+(x<2||x>w-3?h*2:0)},3),L=half(0),R=half(1);m.cols=L.flatMap((v,i)=>[v,R[i]]).slice(0,w>>1);return m}
/* Una pose: q filas quitadas (o añadidas si es negativo), wide columnas añadidas (o quitadas), lift altura y
   shift(u,x)→px a los lados / rise(u,x)→px hacia arriba, con u altura 0-1 y x −.5…,.5 en el dibujo maestro. */
function pose(m,C,B,{q=0,wide=0,lift=0,shift,rise,flash}={}){
 const list=(n,k,order)=>{const cut=new Set(k>0?order.slice(0,k):[]),dup=new Set(k<0?order.slice(0,-k):[]),o=[];for(let i=0;i<n;i++){if(cut.has(i))continue;o.push(i);if(dup.has(i))o.push(i)}return o};
 const ro=list(m.h,Math.round(q),m.rows),co=list(m.w,-Math.round(wide),m.cols),out=new Int8Array(C*C).fill(-1),x0=C/2-m.cx-(co.indexOf(Math.floor(m.cx))-Math.floor(m.cx)),y0=B-m.base+(m.h-ro.length)-Math.round(lift);
 for(let y=0;y<C;y++)for(let x=0;x<C;x++){let j=y-y0,i=x-Math.round(x0);const r0=ro[min(ro.length-1,max(0,j))],u=1-r0/m.h;if(shift)i-=Math.round(shift(u,(co[min(co.length-1,max(0,i))]-m.cx)/m.w));const c=co[i];if(c===undefined)continue;if(rise)j+=Math.round(rise(u,(c-m.cx)/m.w));const r=ro[j];if(r===undefined)continue;out[y*C+x]=m.px[r*m.w+c]}
 // El contorno se cierra allí donde dos piezas se separan.
 const g=(x,y)=>x<0||y<0||x>=C||y>=C?-1:out[y*C+x],e=[];for(let y=0;y<C;y++)for(let x=0;x<C;x++)if(g(x,y)>0&&(g(x-1,y)<0||g(x+1,y)<0||g(x,y-1)<0||g(x,y+1)<0))e.push(y*C+x);for(const i of e)out[i]=0;
 if(flash)for(let i=0;i<out.length;i++)if(out[i]>0)out[i]=3;return out}
/* Movimiento por familia, en píxeles para una figura de 48 (k lo escala). Pocas piezas y recorridos redondos. */
// Medida general del movimiento: 1 sería el doble de exagerado.
const CALM=.55,calm=o=>({q:(o.q||0)*CALM,wide:(o.wide||0)*CALM,lift:(o.lift||0)*CALM,shift:o.shift&&((u,x)=>o.shift(u,x)*CALM),rise:o.rise&&((u,x)=>o.rise(u,x)*CALM)});
const step=(u,a,b)=>u>b?1:u>a?.5:0,wv=(f,n=1,d=0)=>sin(TAU*(f*n-d)),hop=f=>{const y=kf(f,hopY);return y-1};
const legs=(f,n,top)=>(u,x)=>u<top?n*max(0,wv(f,1,x<0?0:.5)):0,both=(...z)=>(u,x)=>z.reduce((t,v)=>t+v(u,x),0);
const M={
 slime:(f,k)=>({q:-hop(f)*22*k,wide:-hop(f)*16*k,lift:6*k*arc(f),shift:u=>u>.72?-2.4*k*wv(f,1,.12):0}),
 walk:(f,k)=>({q:(1.4+1.4*wv(f,2,.25))*k,lift:0,shift:u=>1.4*k*wv(f,1,.1)*step(u,.24,.4),rise:legs(f,3.4*k,.24)}),
 heavy:(f,k)=>({q:(1.4+1.4*wv(f,2,.25))*k,wide:(.6+.8*wv(f,2,.25))*k,shift:u=>2.4*k*wv(f,1,.08)*step(u,.2,.4),rise:legs(f,2.4*k,.2)}),
 robe:(f,k)=>({q:(1.2+1.4*wv(f,2,.2))*k,lift:1.4*k*max(0,wv(f,2)),shift:u=>u>.66?2.4*k*wv(f,1,.16):u>.3?1.4*k*wv(f,1,.06):0}),
 cap:(f,k)=>({q:-hop(f)*16*k,lift:4*k*arc(f),shift:u=>u>.46?1.4*k*wv(f,1,.1):0}),
 wing:(f,k)=>({lift:2.4*k*wv(f,2,.6)+2,shift:u=>1.4*k*wv(f),rise:(u,x)=>abs(x)>.34?5.4*k*wv(f,2,.1):abs(x)>.2?2.6*k*wv(f,2):0}),
 bee:(f,k)=>({lift:2.4*k*wv(f)+2,shift:u=>2.4*k*wv(f,1,.25),rise:(u,x)=>abs(x)>.24&&u>.4?2.4*wv(f,3):0}),
 ghost:(f,k)=>({lift:2.6*k*wv(f)+2,q:-1.4*k*wv(f,1,.1),shift:u=>u<.16?3.4*k*wv(f,1,.3):u<.3?2.4*k*wv(f,1,.2):u<.42?1.4*k*wv(f,1,.1):0}),
 spider:(f,k)=>({q:(1+1.4*wv(f,2))*k,rise:(u,x)=>abs(x)>.2&&u<.55?2.4*k*max(0,wv(f,2,(x<0?0:.5)+(abs(x)>.36?.25:0))):0}),
 quad:(f,k)=>({q:(1+1.2*wv(f,1,.3))*k,wide:1.6*k*wv(f,1,.3),lift:3.4*k*max(0,wv(f)),shift:u=>u<.16?-1.4*k*wv(f):0,rise:(u,x)=>x<-.02?1.6*k*wv(f,1,.05):x>.26&&u>.35?1.6*k*wv(f,1,.45):0}),
 chest:(f,k)=>{const o=max(0,kf(f,[[0,0],[.14,0],[.32,1],[.44,.9],[.58,0],[1,0]]));return {q:(kf(f,[[0,0],[.12,3],[.30,0],[.56,3],[.7,0],[1,0]]))*k,lift:3.4*k*o,rise:u=>0}},
 stack:(f,k)=>({q:-hop(f)*12*k,lift:4*k*arc(f),shift:u=>u>.62?2.4*k*wv(f,1,.2):u>.34?1.4*k*wv(f,1,.08):0}),
 waddle:(f,k)=>({q:.7+.7*wv(f,2,.25),shift:u=>2.4*k*wv(f)*step(u,.2,.5),rise:legs(f,2.4*k,.2)}),
 turtle:(f,k)=>({q:.8+1*wv(f,2,.25),shift:u=>u<.3?0:1.4*wv(f),rise:legs(f,2.4*k,.2)}),
 blink:(f,k)=>({lift:3*k*arc(f),q:-hop(f)*12*k,wide:-hop(f)*8*k}),
 dragon:(f,k)=>({q:1.5+1.5*wv(f,1,.1),shift:u=>u>.45?1.4*wv(f,1,.15):0,rise:(u,x)=>u>.38&&abs(x+.03)>.38?5.4*wv(f,1,.12):u>.38&&abs(x+.03)>.27?2.6*wv(f,1,.05):u<.38&&x>.36?2.4*wv(f,1,.3):0}),
 king:(f,k)=>({q:4*wv(f),wide:4*wv(f),shift:u=>u>.6?1.4*wv(f,1,.2):0,rise:u=>u>.62?-2*min(0,wv(f,1,.1)):0}),
 tree:(f,k)=>({q:1+1.2*wv(f,2),shift:u=>u>.62?2.4*wv(f,1,.1):u>.4?1.4*wv(f):0}),
 lich:(f,k)=>({lift:2.6*wv(f)+2,shift:u=>u<.1?2.4*wv(f,1,.3):u<.24?1.4*wv(f,1,.15):0,rise:(u,x)=>x<-.3&&u>.4?2.4*wv(f,1,.2):0}),
 charge:(f,k)=>({q:2+2*wv(f,2,.25),shift:u=>2.4*wv(f,1,.1)*step(u,.24,.42),rise:legs(f,5.4,.2)}),
 golem:(f,k)=>({q:2+2*wv(f,2,.25),shift:u=>2.4*wv(f,1,.1)*step(u,.2,.4),rise:both(legs(f,4.4,.16),(u,x)=>abs(x)>.36&&u>.16?2.4*wv(f,1,x<0?.1:.6):0)}),
 queen:(f,k)=>({q:1.6+1.6*wv(f,2),rise:(u,x)=>abs(x)>.22&&u<.6?3.4*max(0,wv(f,2,(x<0?0:.5)+(abs(x)>.38?.25:0))):0})};
// Nube de derrota: estallido en estrella y bolas de humo que se abren y se encogen.
function puff(C,cx,cy,R,k){const px=new Int8Array(C*C).fill(-1),sh=[];if(k<.18){const n=9;for(let y=0;y<C;y++)for(let x=0;x<C;x++){const dx=x+.5-cx,dy=y+.5-cy,a=Math.atan2(dy,dx),r=Math.hypot(dx,dy),z=R*(.62+.36*(1-abs(((a/TAU*n)%1+1)%1-.5)*2));if(r<z)px[y*C+x]=r<z*.62?3:2}}
 else{const q=(k-.18)/.82;for(let i=0;i<8;i++){const a=i*TAU/8+.35+(i%2)*.2,d=R*(.40+.55*Math.pow(q,.6))*(i%2?1:.8);sh.push([cx+cos(a)*d,cy+sin(a)*d*.85-q*R*.2,R*(i%2?.36:.29)*Math.pow(1-q,.75)])}if(q<.35)sh.push([cx,cy,R*.5*(1-q*2)]);
  for(let y=0;y<C;y++)for(let x=0;x<C;x++)for(const [X,Y,r] of sh){const d=Math.hypot(x+.5-X,y+.5-Y);if(r>.8&&d<r)px[y*C+x]=max(px[y*C+x],Math.hypot(x+.5-X+r*.25,y+.5-Y+r*.3)<r*.82?3:2)}}
 const o=px.slice();for(let y=0;y<C;y++)for(let x=0;x<C;x++)if(o[y*C+x]>=0&&[[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>{const X=x+a,Y=y+b;return X<0||Y<0||X>=C||Y>=C||o[Y*C+X]<0}))px[y*C+x]=0;return px}
const halo=(p,C)=>{const o=p.slice();for(let y=0;y<C;y++)for(let x=0;x<C;x++)if(p[y*C+x]<0&&((x&&p[y*C+x-1]>=0)||(x<C-1&&p[y*C+x+1]>=0)||(y&&p[y*C+x-C]>=0)||(y<C-1&&p[y*C+x+C]>=0)))o[y*C+x]=3;return o};
module.exports={prep,draw,M,of,halo,master,pose,calm};
const {Worker,isMainThread,parentPort,workerData}=require('worker_threads'),mine=workerData;
if(require.main===module||!isMainThread)(async()=>{
 const t0=Date.now(),raw=async f=>{const {data,info}=await sharp(f).ensureAlpha().raw().toBuffer({resolveWithObject:true});return {data,w:info.width,h:info.height}};
 const spec=JSON.parse(fs.readFileSync(path.join(src,'index.json'))).entries,sheets={},all=[],index={};
 const push=(id,p,C,B)=>{p=halo(p,C);let x0=C,x1=-1,y0=C,y1=-1;for(let i=0;i<p.length;i++)if(p[i]>=0){const x=i%C,y=i/C|0;x0=min(x0,x);x1=max(x1,x);y0=min(y0,y);y1=max(y1,y)}if(x1<0){x0=y0=x1=y1=0}const w=x1-x0+1,h=y1-y0+1,q=new Int8Array(w*h);for(let y=0;y<h;y++)for(let x=0;x<w;x++)q[y*w+x]=p[(y+y0)*C+x+x0];if((x0===0||x1===C-1||y0===0||y1===C-1)&&w>1)index[id].cut=1;all.push({id,n:index[id].n++,w,h,q,ox:x0-C/2,oy:y0-B})};
 // Reparto entre 4 hilos: cada uno dibuja una de cada cuatro figuras.
 const names=[...Object.keys(spec),'h:normal','h:rapid','h:impact'],jobs=new Set(names.filter((_,i)=>mine===i%4));
 if(isMainThread){const parts=await Promise.all([0,1,2,3].map(n=>new Promise((ok,no)=>{const w=new Worker(__filename,{workerData:n});w.once('message',ok);w.once('error',no)})));for(const k of names)for(const p of parts)for(const [id,v] of Object.entries(p.index))if(id.replace('+','').replace('b:','e:boss-')===k){index[id]=v;all.push(...p.all.filter(f=>f.id===id))}}
 for(const [key,e] of Object.entries(spec)){if(!jobs.has(key))continue;const a=sheets[e.atlas]??=await raw(path.join(src,e.atlas)),c=e.content,w=c.width/2,h=c.height/2,px=new Int8Array(w*h).fill(-1);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=((e.y+c.y+y*2)*a.w+e.x+c.x+x*2)*4;if(a.data[i+3]>127)px[y*w+x]=tone(a.data[i],a.data[i+1],a.data[i+2])}
  // La cara del mago de hielo era un enredo de líneas finas: ojos de 2×3 y boca clara.
  if(key==='e:cryo'){const b=(x,y,W,H,t)=>{for(let j=0;j<H;j++)for(let i=0;i<W;i++)px[(y+j)*w+x+i]=t};b(17,23,9,7,3);b(18,24,2,3,0);b(23,24,2,3,0);b(20,28,3,1,0)}
  const id=key.slice(2),boss=id.startsWith('boss'),s=prep({w,h,px}),mv=M[of(id)];
  // Medidas en pantalla: 34 puntos para la tropa; los jefes, dos tallas ('+' para pantallas con más puntos).
  const big=/tree|lich|lava|yeti/.test(id);for(const [tag,size] of boss?[['',big?1.04:.8],['+',big?1.3:1]]:[['',id==='mini'?.85:/^(bud|splitter|fuser|fused|regen|shell|healer|breeder|bee|parasite)$/.test(id)?.65:34/48]]){const C=boss?200:72,B=C-(boss?18:8),A=master(s,{k:size}),k=boss?A.S/100:A.S/48,name=key+tag;index[name]={n:0,w:A.w,h:A.h};
  for(let n=0;n<LOOP;n++)push(name,pose(A,C,B,calm(mv(n/LOOP,k))),C,B);
  // Golpe: se aplasta, rebota y vuelve; un solo destello.
  [.10,.06,-.05,-.03,0,0].forEach((v,n)=>push(name,pose(A,C,B,{q:v*A.h*(boss?.45:1),wide:v*A.w*(boss?.3:.7),flash:n===0}),C,B));
  const R=A.S*.56;for(let n=0;n<DEATH;n++)push(name,n<3?pose(A,C,B,{q:[.12,-.06,-.1][n]*A.h,wide:[.08,-.04,-.06][n]*A.w,lift:[0,2,4][n],flash:n===1}):puff(C,C/2,B-A.h/2-2,R,(n-3)/(DEATH-3)),C,B)}
  if(boss){const t='b:'+id.slice(5),b=master(s,{k:.6});index[t]={n:0,w:Math.round(w*.6),h:Math.round(h*.6)};for(let n=0;n<LOOP;n++)push(t,pose(b,88,78,calm(mv(n/LOOP,.6))),88,78)}}
 // Héroes: los dibujos de cada pose, con reposo que respira y pasos intermedios entre poses de ataque.
 const motion=await raw(path.join(dist,'pocket-motion.webp')),drawn=JSON.parse(fs.readFileSync(path.join(dist,'pocket-motion.json')));
 for(const id of ['h:normal','h:rapid','h:impact']){if(!jobs.has(id))continue;const m=drawn[id],poses=[];for(let n=0;n<16;n++){const px=new Int8Array(4096).fill(-1);let low=0;for(let y=0;y<64;y++)for(let x=0;x<64;x++){const i=((m.y+y)*motion.w+m.x+n*64+x)*4;if(motion.data[i+3]>128){px[y*64+x]=tone(motion.data[i],motion.data[i+1],motion.data[i+2])}}
   // Motas claras sueltas fuera (salvo la chispa del ataque).
   const seen=new Set();for(let i=0;i<4096;i++){if(px[i]<0||seen.has(i))continue;const q=[i];seen.add(i);for(let f=0;f<q.length;f++)for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]]){const x=q[f]%64+a,y=(q[f]>>6)+b,k=y*64+x;if(x>=0&&y>=0&&x<64&&y<64&&px[k]>=0&&!seen.has(k)){seen.add(k);q.push(k)}}if(q.length<6||(n<7&&q.length<60))for(const k of q)px[k]=-1}
   for(let i=0;i<4096;i++)if(px[i]>=0&&i%64>16&&i%64<46)low=max(low,(i>>6)+1);const s=prep({w:64,h:64,px});poses.push({...s,low,box:bx(px)})}
  const base=poses[0].low,feet=(64-base)/64;
  for(const [tag,k] of [['',1],['+',1.35]]){const key=id+tag,C=k>1?116:88,B=C-14;index[key]={n:0,w:Math.round(54*k),h:Math.round(54*k)};const ms=poses.map(p=>master(p,{k,face:[.3,.72]}));
   // Todas las poses comparten centro y suelo del lienzo de 64.
   const go=(n,o)=>push(key,pose(ms[n],C,B+Math.round(feet*64*k),o),C,B);
   for(let n=0;n<LOOP;n++){const f=n/LOOP;go(0,{q:.6*k+.6*k*wv(f),shift:u=>u>.62?.7*k*wv(f,1,.18):0})}
   for(let n=3;n<16;n++){const a=poses[n],b=poses[n===15?0:n+1];go(n,{});const dy=a.box.h-b.box.h,dx=b.box.x-a.box.x;go(n,{q:max(-3,min(3,dy*k*.4)),shift:u=>u>.25?max(-2,min(2,dx*k*.4)):0})}}}
 function bx(px){let a=64,b=0,c=64,d=0;for(let i=0;i<4096;i++)if(px[i]>=0){const x=i%64,y=i>>6;a=min(a,x);b=max(b,x);c=min(c,y);d=max(d,y)}return {w:b-a+1,h:d-c+1,x:(a+b)/2}}
 if(!isMainThread){parentPort.postMessage({index,all});return}
 // Empaquetado por estantes; los fotogramas iguales se guardan una vez.
 const W=2048,seen=new Map(),order=[...all].sort((a,b)=>b.h-a.h||b.w-a.w);let X=0,Y=0,H=0;for(const f of order){const key=f.w+'x'+f.h+':'+Buffer.from(f.q.buffer).toString('latin1');const o=seen.get(key);if(o){f.x=o.x;f.y=o.y;continue}if(X+f.w>W){X=0;Y+=H+1;H=0}f.x=X;f.y=Y;X+=f.w+1;H=max(H,f.h);seen.set(key,f)}
 const TH=Y+H,buf=Buffer.alloc(W*TH*4);for(const f of seen.values())for(let y=0;y<f.h;y++)for(let x=0;x<f.w;x++){const t=f.q[y*f.w+x];if(t<0)continue;const o=((f.y+y)*W+f.x+x)*4;P[t].forEach((v,c)=>buf[o+c]=v);buf[o+3]=255}
 for(const f of all)(index[f.id].f??=[]).push(f.x,f.y,f.w,f.h,f.ox,f.oy);const cut=Object.keys(index).filter(k=>index[k].cut);for(const v of Object.values(index)){delete v.n;delete v.cut}
 await sharp(buf,{raw:{width:W,height:TH,channels:4}}).webp({lossless:true,effort:4}).toFile(path.join(dist,'pocket-cast.webp'));fs.writeFileSync(path.join(dist,'pocket-cast.json'),JSON.stringify({loop:LOOP,hit:HIT,death:DEATH,index}));
 console.log(all.length,'fotogramas,',seen.size,'distintos,',W+'x'+TH,fs.statSync(path.join(dist,'pocket-cast.webp')).size,'bytes, tocan borde:',cut.join(' ')||'ninguno',Date.now()-t0,'ms');
})().catch(e=>{console.error(e);process.exit(1)});
