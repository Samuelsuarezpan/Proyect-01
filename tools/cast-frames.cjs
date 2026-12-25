/* Animación de dibujos animados para el bestiario de arte/pocket-refresh y para los héroes.
   Parte de cada dibujo a su tamaño original (1 punto del dibujo = 1 píxel de la pantalla), lo deforma en alta
   resolución (aplastar y estirar, anticipación, arrastre) y vuelve a la rejilla con el contorno trazado de nuevo
   a un píxel, así ninguna línea se rompe ni cambia de grosor.
   Por criatura: 24 fotogramas de ciclo, 6 de golpe y 10 de derrota. Por héroe: 24 de reposo y 26 de ataque.
   Uso: node tools/cast-frames.cjs → dist/pocket-cast.webp y pocket-cast.json */
const sharp=require('sharp'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..'),dist=path.join(root,'dist'),src=path.join(root,'arte','pocket-refresh'),P=[[16,44,32],[53,96,59],[139,172,80],[199,217,139]];
const LOOP=24,HIT=6,DEATH=10,TAU=Math.PI*2,sin=Math.sin,cos=Math.cos,abs=Math.abs,max=Math.max,min=Math.min;
const tone=(r,g,b)=>{const y=(r*54+g*183+b*19)/256;return y<62?0:y<122?1:y<184?2:3},ss=(a,b,v)=>{v=max(0,min(1,(v-a)/(b-a)));return v*v*(3-2*v)};
// Curva de fotogramas clave, cíclica y suave.
const kf=(f,k)=>{f=((f%1)+1)%1;for(let i=1;i<k.length;i++)if(f<=k[i][0]){const [a,u]=k[i-1],[b,v]=k[i];return u+(v-u)*ss(a,b,f)}return k[k.length-1][1]};
const hopY=[[0,1],[.15,.80],[.30,1.17],[.48,1.02],[.64,1.13],[.76,.76],[.88,1.08],[1,1]],arc=f=>{f=((f%1)+1)%1;return f>.2&&f<.72?1-((f-.46)/.26)**2:0};
const squash=(x,h,sy,lift=0)=>[x*Math.pow(sy,.75),(h-lift)/sy];
/* Cada familia: de punto en pantalla (x desde el centro, h altura desde los pies; en tamaños de la figura) a punto del dibujo. */
const legs=(x,h,p,top,lift,swing)=>{const m=1-ss(top*.55,top,h),r=ss(-.05,.05,x),q=p+Math.PI*0,a=(1-r)*max(0,sin(q))+r*max(0,sin(q+Math.PI)),c=(1-r)*cos(q)+r*cos(q+Math.PI);return [x-swing*c*m,h-lift*a*m]};
const M={
 slime:(x,h,f,a=1)=>{const sy=1+(kf(f-.05*h,hopY)-1)*a;[x,h]=squash(x,h,sy,.15*a*arc(f));return [x-.07*a*sin(TAU*f-1.6*h)*h*h,h]},
 walk:(x,h,f,a=1)=>{const p=TAU*f,c=cos(2*p-1.3*h);[x,h]=squash(x,h,1-.075*a*c,.03*a*(1-cos(2*p)));const arm=ss(.24,.36,abs(x))*ss(.16,.26,h)*(1-ss(.55,.7,h));h-=.055*a*arm*sin(p+(x<0?Math.PI:0));x-=.06*a*sin(p-.7*h)*h;return legs(x,h,p,.30,.11*a,.06*a)},
 heavy:(x,h,f,a=1)=>{const p=TAU*f,c=cos(2*p-1.1*h);[x,h]=squash(x,h,1-.06*a*c,.018*a*(1-cos(2*p)));const arm=ss(.26,.4,abs(x))*ss(.12,.24,h)*(1-ss(.6,.75,h));h-=.05*a*arm*sin(p+(x<0?Math.PI:0));x-=.075*a*sin(p-.5*h)*h;return legs(x,h,p,.24,.085*a,.04*a)},
 robe:(x,h,f,a=1)=>{const p=TAU*f;[x,h]=squash(x,h,1-.06*a*cos(2*p-1.5*h),.035*a*(1-cos(2*p)));const st=ss(.24,.34,x)*ss(.25,.4,h);h-=.055*a*st*sin(p-1);x-=.085*a*sin(p-1.5*h)*Math.pow(max(0,h),1.4);x-=.035*a*sin(2*p+x*9)*(1-ss(.1,.3,h));return [x,h]},
 cap:(x,h,f,a=1)=>{const sy=1+(kf(f,hopY)-1)*.75*a;[x,h]=squash(x,h,sy,.10*a*arc(f));const c=ss(.38,.5,h),d=kf(f-.09,hopY)-1;return [x*(1+.34*d*c),h-.05*c*sin(TAU*f-1.2)*a-.07*a*c*x*sin(TAU*f)]},
 wing:(x,h,f,a=1)=>{const p=TAU*f*2,w=ss(.10,.46,abs(x)),d=sin(p-w*1.0)+.22*sin(2*p-w);h-=.055*a*cos(p-.4);h-=.17*a*w*d;x*=1+.10*a*w*cos(p-w);return squash(x-.03*a*sin(TAU*f)*h,h,1+.04*a*sin(p)*(1-w))},
 bee:(x,h,f,a=1)=>{const p=TAU*f,w=ss(.2,.42,abs(x))*ss(.4,.55,h);h-=.05*sin(2*p);x-=.05*sin(p);h-=.13*w*sin(p*6);const g=.10*sin(p);[x,h]=[x+g*(h-.5),h-g*x];return squash(x,h,1+.05*cos(2*p))},
 ghost:(x,h,f,a=1)=>{const p=TAU*f,l=1-ss(.1,.75,h);h-=.055*a*sin(p);x-=.13*a*sin(p+(1-h)*3.2)*l+.03*a*sin(p-2*h);const m=ss(.25,.4,abs(x))*ss(.35,.5,h);h-=.05*a*m*cos(p+(x<0?1:0));return squash(x,h,1+.055*a*cos(p))},
 spider:(x,h,f,a=1)=>{const p=TAU*f*2,w=ss(.14,.34,abs(x))*(1-ss(.55,.85,h));h-=.075*a*w*sin(p+x*15+(x<0?Math.PI:0));x-=.03*a*w*cos(p+x*15);const b=1-w;return squash(x,h-.03*a*b*(1-cos(p)),1-.05*a*b*cos(p-1.2*h))},
 quad:(x,h,f,a=1)=>{const p=TAU*f,g=.14*a*sin(p);h-=.075*a*max(0,sin(p+.6));h+=g*x;x*=1-.075*a*cos(p);const m=1-ss(.12,.28,h),r=ss(-.06,.06,x);x-=.075*a*m*((1-r)*sin(p)+r*sin(p+2.4));const t=ss(.2,.42,x)*ss(.35,.5,h);h-=.06*a*t*sin(p-1.4);return squash(x,h,1+.045*a*sin(p))},
 chest:(x,h,f)=>{const o=kf(f,[[0,0],[.12,-.15],[.30,1],[.42,.82],[.54,0],[.62,.12],[.70,0],[1,0]]),sy=kf(f,[[0,1],[.12,.88],[.30,1.06],[.54,.86],[.66,1.06],[.8,1],[1,1]]);[x,h]=squash(x,h,sy,.07*max(0,sin(TAU*(f-.08)))*(f<.58?1:0));return [x+.05*o*ss(.4,.7,h),h-.15*max(-.2,o)*ss(.34,.56,h)*(.55+x)]},
 stack:(x,h,f)=>{const p=TAU*f;[x,h]=squash(x,h,1+(kf(f-.12*h,hopY)-1)*.7,.09*arc(f));return [x-.075*sin(p-3.2*h)*ss(.15,.8,h),h]},
 waddle:(x,h,f)=>{const p=TAU*f,g=.15*sin(p);h-=.03*(1-cos(2*p));[x,h]=[x-g*h,h+g*x*.55];[x,h]=squash(x,h,1-.05*cos(2*p-h));return legs(x,h,p,.2,.05,.03)},
 dragon:(x,h,f)=>{const p=TAU*f,w=ss(.16,.46,abs(x+.03))*ss(.32,.5,h);h-=.085*w*sin(p-.9*w);x*=1+.06*w*cos(p-w);x-=.022*sin(p-1.6*h)*ss(.35,.9,h);const t=ss(.2,.4,x)*(1-ss(.35,.5,h));h-=.045*t*sin(p-1.5);return squash(x,h,1+.035*sin(p-.8*h)*ss(0,.25,h))},
 king:(x,h,f)=>{const p=TAU*f,c=ss(.58,.68,h);h-=.045*c*max(0,sin(p-1.9));x-=.03*c*sin(p-1.6);return squash(x-.035*sin(p-1.8*h)*h,h,1+.095*sin(p-1.5*h)*(1-.5*c))},
 tree:(x,h,f)=>{const p=TAU*f,c=ss(.45,.7,h);x-=.045*sin(p-1.2*h)*h*h;x*=1-.03*c*sin(2*p);h-=.018*c*sin(2*p+x*7);const r=1-ss(.08,.2,h);h-=.03*r*max(0,sin(p+x*9));return squash(x,h,1+.028*sin(2*p-h))},
 lich:(x,h,f)=>{const p=TAU*f,l=1-ss(.05,.5,h);h-=.028*sin(p);x-=.05*sin(p+(1-h)*3+x*3)*l;const m=ss(.24,.36,abs(x))*ss(.35,.5,h);h-=.045*m*sin(p+(x<0?2:-.8));x-=.025*sin(p-1.5*h)*h;return squash(x,h,1+.025*cos(p))},
 charge:(x,h,f)=>M.walk(x,h,f,.62),golem:(x,h,f)=>M.heavy(x,h,f,.62)};
const fam={slime:'bud mini splitter fuser fused regen',walk:'runner thief saboteur builder explosive ember cog linked pusher mummy',heavy:'tank brute breaker shield shell protector deflector crystalline shard',cap:'healer breeder',robe:'commander generator magnetic cryo artillery',wing:'zigzag jumper skater eye',bee:'bee',ghost:'ghost parasite chameleon',spider:'crab sweeper',quad:'wolf lizard turtle',chest:'carrier',stack:'snowman',waddle:'penguin',dragon:'boss-frost',king:'boss-tar',charge:'boss-breaker',tree:'boss-tree',lich:'boss-lich',golem:'boss-lava boss-yeti'};
const of=id=>id==='boss-split'?'spider':Object.keys(fam).find(k=>fam[k].split(' ').includes(id));
const soft={'boss-split':.62,turtle:.55,eye:.6};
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
// Nube de derrota: estallido en estrella y bolas de humo que se abren y se encogen.
function puff(C,cx,cy,R,k){const px=new Int8Array(C*C).fill(-1),sh=[];if(k<.18){const n=9;for(let y=0;y<C;y++)for(let x=0;x<C;x++){const dx=x+.5-cx,dy=y+.5-cy,a=Math.atan2(dy,dx),r=Math.hypot(dx,dy),z=R*(.62+.36*(1-abs(((a/TAU*n)%1+1)%1-.5)*2));if(r<z)px[y*C+x]=r<z*.62?3:2}}
 else{const q=(k-.18)/.82;for(let i=0;i<8;i++){const a=i*TAU/8+.35+(i%2)*.2,d=R*(.40+.55*Math.pow(q,.6))*(i%2?1:.8);sh.push([cx+cos(a)*d,cy+sin(a)*d*.85-q*R*.2,R*(i%2?.36:.29)*Math.pow(1-q,.75)])}if(q<.35)sh.push([cx,cy,R*.5*(1-q*2)]);
  for(let y=0;y<C;y++)for(let x=0;x<C;x++)for(const [X,Y,r] of sh){const d=Math.hypot(x+.5-X,y+.5-Y);if(r>.8&&d<r)px[y*C+x]=max(px[y*C+x],Math.hypot(x+.5-X+r*.25,y+.5-Y+r*.3)<r*.82?3:2)}}
 const o=px.slice();for(let y=0;y<C;y++)for(let x=0;x<C;x++)if(o[y*C+x]>=0&&[[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>{const X=x+a,Y=y+b;return X<0||Y<0||X>=C||Y>=C||o[Y*C+X]<0}))px[y*C+x]=0;return px}
const halo=(p,C)=>{const o=p.slice();for(let y=0;y<C;y++)for(let x=0;x<C;x++)if(p[y*C+x]<0&&((x&&p[y*C+x-1]>=0)||(x<C-1&&p[y*C+x+1]>=0)||(y&&p[y*C+x-C]>=0)||(y<C-1&&p[y*C+x+C]>=0)))o[y*C+x]=3;return o};
module.exports={prep,draw,M,of,soft,halo,squash};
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
  const id=key.slice(2),boss=id.startsWith('boss'),s=prep({w,h,px}),C=boss?164:88,B=C-(boss?16:10),m=M[of(id)],k=soft[id]||1;index[key]={n:0,w,h};
  for(let n=0;n<LOOP;n++)push(key,draw(s,C,B,(x,y)=>m(x,y,n/LOOP,k)),C,B);
  [.70,.86,1.14,1.06,.96,1.01].forEach((v,n)=>push(key,draw(s,C,B,(x,y)=>squash(x-(1-v)*.12*y,y,1+(v-1)*(boss?.4:1)),{flash:n<(boss?1:2)}),C,B));
  if(boss){const t='b:'+id.slice(5);index[t]={n:0,w:Math.round(w*.6),h:Math.round(h*.6)};for(let n=0;n<LOOP;n++)push(t,draw(s,88,78,(x,y)=>m(x,y,n/LOOP,k),{k:.6}),88,78)}
  const R=max(w,h)*.56;for(let n=0;n<DEATH;n++)push(key,n<3?draw(s,C,B,(x,y)=>squash(x,y,[.72,1.22,1.34][n],[0,.03,.08][n]),{flash:n!==1}):puff(C,C/2,B-h/2-2,R,(n-3)/(DEATH-3)),C,B)}
 // Héroes: los dibujos de cada pose, con reposo que respira y pasos intermedios entre poses de ataque.
 const motion=await raw(path.join(dist,'pocket-motion.webp')),drawn=JSON.parse(fs.readFileSync(path.join(dist,'pocket-motion.json')));
 for(const id of ['h:normal','h:rapid','h:impact']){if(!jobs.has(id))continue;const m=drawn[id],pose=[];for(let n=0;n<16;n++){const px=new Int8Array(4096).fill(-1);let low=0;for(let y=0;y<64;y++)for(let x=0;x<64;x++){const i=((m.y+y)*motion.w+m.x+n*64+x)*4;if(motion.data[i+3]>128){px[y*64+x]=tone(motion.data[i],motion.data[i+1],motion.data[i+2])}}
   // Motas claras sueltas fuera (salvo la chispa del ataque).
   const seen=new Set();for(let i=0;i<4096;i++){if(px[i]<0||seen.has(i))continue;const q=[i];seen.add(i);for(let f=0;f<q.length;f++)for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]]){const x=q[f]%64+a,y=(q[f]>>6)+b,k=y*64+x;if(x>=0&&y>=0&&x<64&&y<64&&px[k]>=0&&!seen.has(k)){seen.add(k);q.push(k)}}if(q.length<6||(n<7&&q.length<60))for(const k of q)px[k]=-1}
   for(let i=0;i<4096;i++)if(px[i]>=0&&i%64>16&&i%64<46)low=max(low,(i>>6)+1);const s=prep({w:64,h:64,px});pose.push({...s,low,box:bx(px)})}
  const base=pose[0].low,feet=(64-base)/64;
  for(const [tag,k] of [['',1],['+',1.35]]){const key=id+tag,C=k>1?116:88,B=C-14;index[key]={n:0,w:Math.round(54*k),h:Math.round(54*k)};const go=(p,inv)=>push(key,draw(p,C,B,(x,h)=>{const [u,v]=inv(x,h);return [u,v+feet]},{k}),C,B);
   for(let n=0;n<LOOP;n++){const p=TAU*n/LOOP;go(pose[0],(x,h)=>{const c=(1-ss(-.05,.12,x+.12))*(1-ss(.3,.45,h));x-=.018*sin(p-2.2*h)*h*1.4+.03*c*sin(p-1.2+h*4);return squash(x,h,1+.032*sin(p-.9*h)*ss(0,.2,h))})}
   for(let n=3;n<16;n++){const a=pose[n],b=pose[n===15?0:n+1];go(a,(x,h)=>[x,h]);const A=a.box,D=b.box,sy=1+((D.h/A.h)-1)*.5,sx=1+((D.w/A.w)-1)*.35,dx=((D.x-A.x)/64)*.4;go(a,(x,h)=>[(x-dx)/sx,h/max(.8,min(1.25,sy))])}}}
 function bx(px){let a=64,b=0,c=64,d=0;for(let i=0;i<4096;i++)if(px[i]>=0){const x=i%64,y=i>>6;a=min(a,x);b=max(b,x);c=min(c,y);d=max(d,y)}return {w:b-a+1,h:d-c+1,x:(a+b)/2}}
 if(!isMainThread){parentPort.postMessage({index,all});return}
 // Empaquetado por estantes; los fotogramas iguales se guardan una vez.
 const W=2048,seen=new Map(),order=[...all].sort((a,b)=>b.h-a.h||b.w-a.w);let X=0,Y=0,H=0;for(const f of order){const key=f.w+'x'+f.h+':'+Buffer.from(f.q.buffer).toString('latin1');const o=seen.get(key);if(o){f.x=o.x;f.y=o.y;continue}if(X+f.w>W){X=0;Y+=H+1;H=0}f.x=X;f.y=Y;X+=f.w+1;H=max(H,f.h);seen.set(key,f)}
 const TH=Y+H,buf=Buffer.alloc(W*TH*4);for(const f of seen.values())for(let y=0;y<f.h;y++)for(let x=0;x<f.w;x++){const t=f.q[y*f.w+x];if(t<0)continue;const o=((f.y+y)*W+f.x+x)*4;P[t].forEach((v,c)=>buf[o+c]=v);buf[o+3]=255}
 for(const f of all)(index[f.id].f??=[]).push(f.x,f.y,f.w,f.h,f.ox,f.oy);const cut=Object.keys(index).filter(k=>index[k].cut);for(const v of Object.values(index)){delete v.n;delete v.cut}
 await sharp(buf,{raw:{width:W,height:TH,channels:4}}).webp({lossless:true,effort:4}).toFile(path.join(dist,'pocket-cast.webp'));fs.writeFileSync(path.join(dist,'pocket-cast.json'),JSON.stringify({loop:LOOP,hit:HIT,death:DEATH,index}));
 console.log(all.length,'fotogramas,',seen.size,'distintos,',W+'x'+TH,fs.statSync(path.join(dist,'pocket-cast.webp')).size,'bytes, tocan borde:',cut.join(' ')||'ninguno',Date.now()-t0,'ms');
})().catch(e=>{console.error(e);process.exit(1)});
