/* Estilo Pocket: pantalla LCD de cuatro tonos. Solo dibuja; no lee ni cambia las reglas.
   Los colores del juego se traducen al vuelo al tono más cercano, así que no hay que releer la
   pantalla en cada fotograma y el móvil sigue dibujando con la tarjeta gráfica. */
window.Pocket=(()=>{
 const tones=['#102c20','#35603b','#8bac50','#c7d98b'],rgb=tones.map(h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16))),memo=new Map();
 let on=false,raw=0;
 const toneOf=(r,g,b)=>{const y=(r*54+g*183+b*19)/256;return y<59?0:y<115?1:y<177?2:3};
 function color(c){
  if(typeof c!=='string')return c;let v=memo.get(c);if(v)return v;let m,r,g,b,a=1;
  if(c[0]==='#'){const h=c.slice(1),s=h.length<5?[...h].map(x=>x+x).join(''):h;[r,g,b]=[0,2,4].map(i=>parseInt(s.slice(i,i+2),16));if(s.length===8)a=parseInt(s.slice(6),16)/255}
  else if(m=c.match(/rgba?\(([^)]+)\)/)){const p=m[1].split(',').map(Number);[r,g,b]=p;a=p[3]??1}else return c;
  const t=rgb[toneOf(r,g,b)];v=a>=1?tones[toneOf(r,g,b)]:`rgba(${t},${a})`;if(memo.size>4000)memo.clear();memo.set(c,v);return v}
 // Un contexto "traducido": rellenos, trazos y degradados salen siempre en los cuatro tonos.
 function skin(g){
  if(g===lowCtx)g=detailCtx;
  const p=CanvasRenderingContext2D.prototype;
  for(const k of ['fillStyle','strokeStyle']){const d=Object.getOwnPropertyDescriptor(p,k);Object.defineProperty(g,k,{configurable:true,get(){return d.get.call(this)},set(v){d.set.call(this,on&&!raw?color(v):v)}})}
  for(const k of ['createLinearGradient','createRadialGradient'])g[k]=function(...a){const q=p[k].apply(this,a);if(!on||raw)return q;const add=q.addColorStop.bind(q);q.addColorStop=(o,c)=>add(o,color(c));return q};
  return g}
 /* Ritmo de los dibujos animados: 24 fotogramas por ciclo, 6 de golpe y 10 de derrota. */
 const beat={bud:.95,mini:.75,splitter:1,fuser:.95,fused:1.05,regen:1,runner:.55,thief:.6,saboteur:.65,builder:.72,explosive:.7,ember:.62,cog:.7,linked:.72,pusher:.72,mummy:.6,tank:1.05,brute:1.1,breaker:1,shield:.9,shell:1.1,protector:1.05,deflector:1,crystalline:1.05,shard:.95,healer:.9,breeder:1.05,commander:.95,generator:.95,magnetic:.95,cryo:.95,artillery:.95,zigzag:.8,jumper:.72,skater:.7,eye:.9,bee:.7,ghost:1.3,parasite:1.2,chameleon:1.35,crab:.8,sweeper:.8,wolf:.6,lizard:.7,turtle:1.4,carrier:1.1,snowman:1,penguin:.7},bossBeat={frost:1.3,tar:1.2,breaker:.8,split:1.1,tree:1.8,lich:1.6,lava:1.3,yeti:1.2};
 function frame(e,t,calm){const c=window.cartoonArt?.cast;if(calm||!c)return 0;const boss=e.type==='boss'||e.twin;
  if(e.hit>.2&&!(t-e.popAt<(boss?.7:.5)&&t>=e.popAt))e.popAt=t;const q=Math.floor((t-e.popAt)*(e.frozen>0?40:28));if(q>=0&&q<c.hit)return c.loop+q;if(e.frozen>0)return 0;
  const T=boss?(bossBeat[e.bossKind]||1.2)*1.25*(e.bossWind>0?.6:1):(beat[e.type]||.9)*1.35;return Math.floor(((t/T+(e.phase||0)/6.283)%1+1)%1*c.loop)}
 // Los ciclos de los héroes: 24 de reposo y 26 de ataque (poses 3-6 carga, 7-11 golpe, 12-15 vuelta, con pasos intermedios).
 function heroFrame(o){const at=p=>24+Math.max(0,Math.min(25,Math.floor((p-3)*2)));
  if(o.cast)return at(o.cast.k<.2?3+o.cast.k*20:o.cast.hold?6+(Math.floor(o.t*14)%2)*.5:7+(o.cast.k-.2)*11);
  if(o.calm)return 0;const idle=Math.floor(o.t/1.5%1*24);if(!o.active)return idle;const gone=o.rate-o.fireTimer,A=Math.min(.24,o.rate*.36),B=Math.min(.42,o.rate*.6);
  if(o.fired&&gone<B)return at(7+gone/B*9);if(o.fireTimer<A)return at(3+(1-o.fireTimer/A)*4);return idle}
 // Todo se dibuja en un lienzo pequeño donde 1 píxel del dibujo = 1 píxel de la pantalla. Al terminar,
 // cada píxel pasa a su tono exacto: ni bordes difuminados ni medios píxeles.
 // Todo lienzo auxiliar que se copie aquí debe crearse con willReadFrequently: el tablero vive en memoria normal y
 // traer cada copia desde la gráfica del móvil frena el juego.
 // Las coordenadas de todo el tablero siguen siendo las del LCD original. El búfer de
 // presentación tiene 1.5x muestras por eje: los 54 puntos del nuevo enemigo no se reducen.
 const DETAIL=1.5,low=document.createElement('canvas'),detail=document.createElement('canvas'),
 detailCtx=detail.getContext('2d',{willReadFrequently:true}),P32=new Uint32Array(rgb.map(([r,g,b])=>(255<<24|b<<16|g<<8|r)>>>0));
 let sx=DETAIL,sy=DETAIL;
 const lowCtx=new Proxy(detailCtx,{
  get(g,k){if(k==='canvas')return low;
   if(k==='setTransform')return (...a)=>{if(a.length===1){const m=a[0];a=[m.a,m.b,m.c,m.d,m.e,m.f]}const [A=1,B=0,C=0,D=1,E=0,F=0]=a;g.setTransform(A*sx,B*sy,C*sx,D*sy,E*sx,F*sy)};
   if(k==='resetTransform')return ()=>g.setTransform(sx,0,0,sy,0,0);
   if(k==='getTransform')return ()=>{const m=g.getTransform();return new DOMMatrix([m.a/sx,m.b/sy,m.c/sx,m.d/sy,m.e/sx,m.f/sy])};
   const v=Reflect.get(g,k,g);return typeof v==='function'?v.bind(g):v},
  set(g,k,v){return Reflect.set(g,k,v,g)}
 });
 // Paso a cuatro tonos en la gráfica: la CPU ya no lee ni reescribe la pantalla en cada fotograma. Mismo cálculo que
 // el de `present`, que sigue ahí para los equipos sin WebGL o si la gráfica se pierde.
 let lens;function screen(){if(lens!==undefined)return lens;lens=null;try{
  const c=document.createElement('canvas'),g=c.getContext('webgl',{alpha:true,antialias:false,depth:false,stencil:false,failIfMajorPerformanceCaveat:true});
  if(!g||!g.getShaderPrecisionFormat(g.FRAGMENT_SHADER,g.HIGH_FLOAT)?.precision)return null;
  const prog=g.createProgram(),v3=t=>'vec4('+rgb[t].map(v=>(v/255).toFixed(6)).join()+',1.)';
  for(const [k,s] of [[g.VERTEX_SHADER,'attribute vec2 p;varying highp vec2 u;void main(){u=vec2(p.x+1.,1.-p.y)*.5;gl_Position=vec4(p,0.,1.);}'],
   [g.FRAGMENT_SHADER,'precision highp float;varying highp vec2 u;uniform sampler2D s;uniform float cut;void main(){if(u.y>cut){gl_FragColor=vec4(0.);return;}vec3 c=floor(texture2D(s,u).rgb*255.+.5);float y=c.r*54.+c.g*183.+c.b*19.;gl_FragColor=y<15103.5?'+v3(0)+':y<29439.5?'+v3(1)+':y<45311.5?'+v3(2)+':'+v3(3)+';}']]){const h=g.createShader(k);g.shaderSource(h,s);g.compileShader(h);g.attachShader(prog,h)}
  g.linkProgram(prog);if(!g.getProgramParameter(prog,g.LINK_STATUS))return null;g.useProgram(prog);
  g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);const a=g.getAttribLocation(prog,'p');g.enableVertexAttribArray(a);g.vertexAttribPointer(a,2,g.FLOAT,false,0,0);
  g.bindTexture(g.TEXTURE_2D,g.createTexture());for(const [k,q] of [[g.TEXTURE_MIN_FILTER,g.NEAREST],[g.TEXTURE_MAG_FILTER,g.NEAREST],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]])g.texParameteri(g.TEXTURE_2D,k,q);g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
  c.id='pocket-view';c.className='pocketPart';c.setAttribute('aria-hidden','true');lens={c,g,cut:g.getUniformLocation(prog,'cut')};
  c.addEventListener('webglcontextlost',()=>{lens=null;c.remove();detail.style.display=''});
 }catch{lens=null}return lens}
 function present(out,rows){const w=detail.width,h=Math.min(detail.height,Math.round(rows*sy));if(!w||!h)return;
  const L=detail.parentNode&&screen();if(L){const {c,g}=L;if(!c.parentNode)detail.after(c);if(c.width!==w||c.height!==detail.height){c.width=w;c.height=detail.height;g.viewport(0,0,w,c.height)}if(c.dataset.at!==detail.style.cssText){detail.style.display='';c.style.cssText=detail.style.cssText;detail.style.display='none';c.dataset.at=detail.style.cssText}
   g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,detail);g.uniform1f(L.cut,h/detail.height);g.drawArrays(g.TRIANGLES,0,3);out.clearRect(0,0,low.width,low.height);return}
  const img=detailCtx.getImageData(0,0,w,h),p=new Uint32Array(img.data.buffer),n=p.length;
  // Casi todos los píxeles repiten el color del anterior o ya son un tono exacto: solo se calcula el resto.
  let was=p[0]+1|0,to=0;for(let i=0;i<n;i++){const v=p[i];if(v!==was){was=v;const y=(v&255)*54+(v>>>8&255)*183+(v>>>16&255)*19;to=P32[y<15104?0:y<29440?1:y<45312?2:3]}if(v!==to)p[i]=to}
  detailCtx.putImageData(img,0,0);detailCtx.save();detailCtx.setTransform(1,0,0,1,0,0);detailCtx.clearRect(0,h,w,detail.height-h);detailCtx.restore();out.clearRect(0,0,low.width,low.height)}
 function sprite(ctx,art,id,n,x,feet,px){
  if(id==='h:oliver')return Oliver.draw(ctx,Oliver.byFrame(n),x,feet,px);if(id==='b:forgotten'||id==='e:boss-forgotten')return Forgotten.figure(ctx,x,feet,n,id[0]==='e'?1:.7);
  const high=art.enemies54?.index[id],I=art.cast.index,e=high||(px>.72&&I[id+'+'])||I[id];if(!e)return false;
  const d=high?art.enemies54.scale:1,f=e.f,i=(n*6<f.length?n:n%24)*6,w=f[i+2],h=f[i+3];
  ctx.imageSmoothingEnabled=false;ctx.drawImage(high?art.enemies54Sheet:art.castSheet,f[i],f[i+1],w,h,(Math.round(x*px*d)+f[i+4])/(px*d),(Math.round(feet*px*d)+f[i+5])/(px*d),w/(px*d),h/(px*d));return true}
 // Altura de los pies: justo bajo la zona de golpe.
 const feet=(art,id,y,r)=>y+r+2;
 // Figuras vivas de los menús: cada <canvas data-fig> enseña su ciclo.
 function figures(root,t,calm){const art=window.cartoonArt;if(!art?.cast)return;for(const c of root.querySelectorAll('canvas[data-fig]')){const n=calm||c.dataset.still?0:Math.floor((t/(+c.dataset.beat||1))%1*24);if(c.dataset.n===String(n))continue;c.dataset.n=n;const g=c.getContext('2d');const d=art.enemies54?.index[c.dataset.fig]?DETAIL:1;if(!c.dataset.d){c.dataset.d=d;if(d>1){c.width=Math.round(c.width*d);c.height=Math.round(c.height*d)}}g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,c.width/d,c.height/d);sprite(g,art,c.dataset.fig,n,c.width/(2*d),c.height/d-3,1);if(c.dataset.still){g.globalCompositeOperation='source-in';g.fillStyle=tones[c.dataset.tone||2];g.fillRect(0,0,c.width,c.height);g.globalCompositeOperation='source-over'}}}
 // Pinta un mapa de tonos ('0'-'3', '.' = hueco) centrado y alineado a la rejilla.
 const maps=new Map();
 function bitmap(ctx,key,rows,x,y,px){let c=maps.get(key);if(!c){rows=rows();c=document.createElement('canvas');c.width=rows[0].length;c.height=rows.length;const g=c.getContext('2d',{willReadFrequently:true});rows.forEach((r,Y)=>[...r].forEach((t,X)=>{if(t!=='.'){g.fillStyle=tones[t];g.fillRect(X,Y,1,1)}}));if(maps.size>1200)maps.clear();maps.set(key,c)}
  ctx.imageSmoothingEnabled=false;ctx.drawImage(c,Math.round(x*px-c.width/2)/px,Math.round(y*px-c.height/2)/px,c.width/px,c.height/px)}
 // Iconos de 9×9 para la cabecera y los distintivos; los grandes usan la lámina original (17×17).
 const tiny={heart:['.33...33.','3333.3333','333333333','333333333','.3333333.','..33333..','...333...','....3....'],empty:['.11...11.','1..1.1..1','1...1...1','1.......1','.1.....1.','..1...1..','...1.1...','....1....'],
  coin:['..33333..','.3000003.','300333003','303300303','303300303','300333003','.3000003.','..33333..'],gem:['..33333..','.3222223.','322333223','333333333','.3222223.','..32223..','...323...','....3....'],skull:['.3333333.','333333333','300333003','300333003','333303333','.3333333.','..30303..','..30303..'],flag:['33.......','3333.....','333333...','33333333.','333333...','3333.....','33.......','33.......','33.......'],
  heal:['000000000','000333000','000333000','033333330','033333330','033333330','000333000','000333000','000000000'],frost:['000000000','030030030','003030300','000333000','033333330','000333000','003030300','030030030','000000000'],electric:['000000000','000033300','000333000','003330000','033333300','000333000','003300000','003000000','000000000'],metal:['000000000','033333330','032222230','032222230','032222230','003222300','000323000','000030000','000000000'],explosive:['000003000','000030300','000300000','003333300','033333330','033333330','033333330','003333300','000000000'],gemMagnet:['000000000','033000330','033000330','022000220','022000220','022202220','002222200','000222000','000000000']};
 tiny.damage=['000000000','000000330','000003330','000033300','030333000','033330000','003300000','030330000','000000000'];
 function mini(ctx,art,id,x,y,px,size){const k=id.slice(2);if(k==='face-oliver'){const z=size*px>=32?36:18;ctx.imageSmoothingEnabled=false;ctx.drawImage(Oliver.face(z,z),Math.round(x*px-z/2)/px,Math.round(y*px-z/2)/px,z/px,z/px);return true}if(size*px<13&&tiny[k]){bitmap(ctx,'t:'+k,()=>tiny[k],x,y,px);return true}
  const e=art.frames.mini[size*px>=32?id+'+':id];if(!e)return false;ctx.imageSmoothingEnabled=false;const m=ctx.getTransform(),fx=m.b||m.c?0:m.e,fy=m.b||m.c?0:m.f;ctx.drawImage(art.mini,e.x,e.y,e.w,e.h,(Math.round(x*px-e.w/2+fx)-fx)/px,(Math.round(y*px-e.h/2+fy)-fy)/px,e.w/px,e.h/px);return true}
 // Letra de píxel: 8 o 16 puntos de alto con su propia letra, siempre a tamaño real y sin suavizado.
 const words=new Map(),scaleOf=size=>size<22?1:size===64?4:2;
 const plain=t=>String(t).replace(/−/g,'-').replace(/→/g,'>').replace(/≋/g,'~');
 function textWidth(t,size,px){return plain(t).length*8*scaleOf(size,px)/px}
 function text(ctx,t,x,y,size,col,align,px,edge){
  t=plain(t);const m=scaleOf(size),key=t+'|'+col+'|'+(edge||'')+m;let c=words.get(key);
  if(!c){c=document.createElement('canvas');const w=t.length*8*m+2,h=14*m;c.width=w;c.height=h;const g=c.getContext('2d',{willReadFrequently:true});g.font=8*m+'px "Toy Pixel '+8*m+'",monospace';g.textBaseline='alphabetic';g.fillText(t,1,11*m);const d=g.getImageData(0,0,w,h),a=new Uint8Array(w*h);for(let i=0;i<a.length;i++)a[i]=d.data[i*4+3]>110?1:0;
   const I=tones.indexOf(color(col)),E=edge?tones.indexOf(color(edge)):-1,F=rgb[I<0?3:I];for(let i=0;i<a.length;i++){let v=a[i]?F:null;if(!v&&E>=0){const X=i%w;for(const [u,q] of [[1,0],[-1,0],[0,w],[0,-w],[1,w],[1,-w],[-1,w],[-1,-w]])if(X+u>=0&&X+u<w&&a[i+u+q]){v=rgb[E];break}}d.data[i*4+3]=v?255:0;if(v){d.data[i*4]=v[0];d.data[i*4+1]=v[1];d.data[i*4+2]=v[2]}}
   g.putImageData(d,0,0);if(words.size>500)words.clear();words.set(key,c)}
  const W=c.width-2,L=align==='left'?0:align==='right'?W:W/2;ctx.imageSmoothingEnabled=false;ctx.drawImage(c,(Math.round(x*px-L)-1)/px,Math.round(y*px-7.5*m)/px,c.width/px,c.height/px)}
/* Cámara de aventura portátil: la sala se ve desde arriba y algo inclinada. El suelo son baldosas, los muros
    enseñan la parte de arriba y su cara sur, y al cambiar de mundo la cámara pasa de una sala a la siguiente. */
 let big=null; // El suelo ya ampliado a la densidad de la pantalla: así se desplaza entero, sin deformar sus píxeles.
 function floorSheet(art){if(big?.src===art.floors)return big;const c=document.createElement('canvas'),i=art.floors;c.width=i.width*DETAIL;c.height=i.height*DETAIL;const g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingEnabled=false;g.drawImage(i,0,0,c.width,c.height);return big={src:i,c}}
 // La misma lámina un tono más oscura: la segunda vuelta es de noche (second.js).
 function nightSheet(b){if(b.n)return b.n;const n=document.createElement('canvas');n.width=b.c.width;n.height=b.c.height;const g=n.getContext('2d',{willReadFrequently:true});g.drawImage(b.c,0,0);const m=g.getImageData(0,0,n.width,n.height),p=new Uint32Array(m.data.buffer);for(let i=0;i<p.length;i++){const v=p[i];if(v>>>24<128)continue;const y=(v&255)*54+(v>>>8&255)*183+(v>>>16&255)*19;p[i]=P32[Second.NIGHT[y<15104?0:y<29440?1:y<45312?2:3]]}g.putImageData(m,0,0);return b.n=n}
 // o.scroll: lo andado; o.k: paso de sala de 0 a 1; o.n: salas pasadas; o.slide: lo que se anda durante el paso.
 function ground(ctx,o,art){
  const F=art.frames.floors,D=DETAIL,cell=F.cell*D,tall=F.height*D,wall=F.wall*D,wallH=F.wallH*D,day=floorSheet(art),px=o.px*sy,w=detail.width,y0=Math.round(o.y*px),h=Math.round(o.h*px),E=Math.round(o.edge*o.px*sx),mod=(a,b)=>(a%b+b)%b,u=n=>Math.round(n*D);
  // Durante el paso, la escalera y las dos salas avanzan lo mismo; empieza y acaba al ritmo de la marcha.
  const run=h-o.slide*px,ease=o.k*o.k*(3-2*o.k),from=Math.round((o.scroll-o.slide*o.k)*px+(o.n-1)*run),off=o.k<1?Math.round(o.scroll*px+(o.n-1+ease)*run):Math.round(o.scroll*px+o.n*run);
  ctx.save();ctx.setTransform(1/sx,0,0,1/sy,0,0);ctx.imageSmoothingEnabled=false;
  const room=(i,a,b,night)=>{if(b<=a)return;const sheet=night?nightSheet(day):day.c;ctx.save();ctx.beginPath();ctx.rect(0,a,w,b-a);ctx.clip();const X=(w-cell)>>1;
   for(let y=y0-mod(off,tall);y<y0+h;y+=tall)ctx.drawImage(sheet,i*cell,0,cell,tall,X,y,cell,tall);
   for(let y=y0-mod(off,wallH);y<y0+h;y+=wallH){ctx.drawImage(sheet,i*cell,tall,wall,wallH,E-wall,y,wall,wallH);ctx.drawImage(sheet,i*cell+wall,tall,wall,wallH,w-E,y,wall,wallH)}
   ctx.fillStyle=tones[night?1:2];ctx.fillRect(E,a,u(2),b-a);ctx.restore()};
  const cut=o.k<1?Math.max(y0,Math.min(y0+h,y0+h-(off-from))):y0;if(o.k<1)room(o.prev,y0,cut,Second.on(o.n-1));room(o.i,cut,y0+h,Second.on(o.n));
  // Escalera entre salas.
  if(o.k<1)for(let i=0;i<4;i++){ctx.fillStyle=tones[0];ctx.fillRect(0,cut+u(i*4-8),w,u(4));ctx.fillStyle=tones[i<2?2:1];ctx.fillRect(E,cut+u(i*4-8)+u(1),w-E*2,u(3))}
  ctx.restore();return true}
 const px=(ctx,x,y,w,h,t)=>{ctx.fillStyle=tones[t];ctx.fillRect(x,y,w,h)};
 /* El castillo, en tres planos y a píxel real: la fachada del torreón al fondo, el adarve de losas donde pisa
    el héroe y, por delante de sus pies, las almenas con la cara de la muralla. F: fila donde pisa. */
 const WALK=17;let keep=null;
 function castle(ctx,w,a,F,t,calm,s=0){
  if(!keep||keep.w!==w||keep.a!==a||keep.F!==F||keep.s!==s){keep=document.createElement('canvas');Object.assign(keep,{width:w,height:F+12-a,w,a,F,s});facade(keep.getContext('2d',{willReadFrequently:true}),w,F-WALK-a,F+12-a,s)}
  ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(keep,0,a);
  // Antorchas: dos llamas que alternan sin prisa.
  const y=a+Math.round((F-WALK-a)*.5),c=w>>1;for(const d of [-1,1]){const x=c+d*22,n=calm?0:Math.floor(t*5+(d>0?.5:0))%2;px(ctx,x-1,y+3,2,5,0);px(ctx,x-2,y,4,3,2);px(ctx,x-1,y-2,2,4,3);px(ctx,x-n,y-4,1,2,3)}
  ctx.restore()}
 // s: cuánto ha crecido (progress.js): 1 estandartes, 2 torres interiores, 3 ventanas, 4 escudos en la muralla,
 // 5 blasón sobre el portón, 6 piedra labrada, 7 coronas.
 function facade(g,w,h,H,s){
  const c=w>>1,B=(x,y,a,b,t)=>px(g,Math.round(x),Math.round(y),a,b,t),rnd=seedy;
  B(0,0,w,H,0);
  // Lienzo de piedra con sillares sueltos: textura justa para que el héroe destaque.
  B(0,6,w,h-6,1);
  for(let y=9,r=0;y<h-3;y+=6,r++)for(let x=c%14-14+(r%2?7:0);x<w;x+=14){const v=rnd(x*3+r*57);if(v>(s>5?.3:.72)){B(x,y,11,1,2);B(x,y+4,12,1,0);B(x+11,y,1,5,0)}else if(v<.12)B(x+2,y+3,8,1,0)}
  const crown=(x0,x1,y,m)=>{B(x0,y+4,x1-x0,3,2);B(x0,y+4,x1-x0,1,3);B(x0,y+7,x1-x0,1,0);for(let x=x0;x<x1;x+=m){const q=Math.min(m-3,x1-x);B(x,y,q,5,2);B(x,y,q,1,3);B(x+q-1,y+1,1,4,1)}};
  crown(c%9-9,w+9,2,9);
  const slit=(x,y)=>{B(x-3,y-1,6,10,0);B(x-2,y-2,4,1,0);B(x-2,y,4,8,3);B(x-2,y-1,4,1,3);B(x-1,y-1,1,9,0);B(x-2,y+4,4,1,0);B(x-4,y+9,8,1,2)};
  // Torres: cuerpo claro con sombra a un lado, corona y aspillera.
  const tower=(x,r)=>{B(x-r-1,3,r*2+2,h-3,0);B(x-r,3,r*2,h-3,2);B(x+r-4,3,4,h-3,1);B(x-r,3,1,h-3,3);for(let y=12,k=0;y<h-2;y+=6,k++)B(x-r+3+k%2*6,y,6,1,1);
   B(x-r-3,0,r*2+6,9,0);crown(x-r-2,x+r+2,0,6);B(x-1,13,3,8,0);B(x,14,1,6,3)};
  const banner=(x,y,n)=>{B(x-5,y-1,11,n+2,0);B(x-4,y,9,n,3);B(x-4,y,9,1,1);B(x-1,y+3,3,5,0);B(x-2,y+4,5,3,0);B(x,y+4,1,3,3);for(let i=0;i<4;i++){B(x-i,y+n-4+i+1,i*2+1,1,1)}};
  // Portón de arco con rastrillo.
  const gh=Math.min(h-9,26);for(let i=0;i<gh;i++){const q=i<6?[7,9,11,12,13,13][i]:14;B(c-q-2,h-gh+i-2,q*2+4,1,3)}for(let i=0;i<gh;i++){const q=i<6?[6,8,10,11,12,12][i]:13;B(c-q-1,h-gh+i-1,q*2+2,1,0)}
  for(let x=-9;x<=9;x+=6)B(c+x-1,h-gh+3,2,gh-3,1);for(let y=h-gh+6;y<h;y+=6)B(c-11,y,22,1,1);
  const end=c-14,mid=Math.round(c*.56),win=Math.round((mid+end)/2);
  const lit=(x,y)=>{B(x-3,y-3,7,10,0);B(x-2,y-2,5,8,3);B(x,y-2,1,8,1);B(x-2,y+1,5,1,1)},crest=(x,y)=>{B(x-6,y,13,9,0);B(x-5,y+9,11,2,0);B(x-3,y+11,7,1,0);B(x-5,y+1,11,7,3);B(x-4,y+8,9,1,3);B(x-2,y+9,5,1,3);B(x-1,y+1,3,9,0);B(x-5,y+4,11,2,0)},top=(x,y)=>{B(x-6,y-1,13,8,0);B(x-5,y+3,11,3,3);for(const q of [-5,-1,3])B(x+q,y,3,3,3);B(x-1,y+4,2,1,0)};
  for(const d of [-1,1]){if(s>0)banner(c+d*(22+mid-12>>1),12,Math.min(17,h-14));else B(c+d*(22+mid-12>>1)-4,h-10,8,1,0);slit(c+d*win,Math.max(11,Math.round(h*.42)));if(s>1)tower(c+d*mid,9);tower(c+d*end,13);if(s>2){lit(c+d*(mid+13),Math.round(h*.5));lit(c+d*(end-18),Math.round(h*.5))}if(s>6){top(c+d*end,1);top(c+d*mid,1)}}
  if(s>4)crest(c,Math.max(1,h-gh-7));
  // Adarve: sombra del torreón y losas grandes.
  B(0,h,w,H-h,3);B(0,h,w,1,0);B(0,h+1,w,2,1);B(0,h+3,w,1,2);
  for(let y=h+9,r=0;y<H;y+=6,r++){B(0,y,w,1,2);for(let x=c%22-22+(r%2?11:0);x<w;x+=22)B(x,y-5,1,5,2)}}
 // Almenas de delante y cara de la muralla: tapan la punta de los pies. En peligro parpadea.
 function rampart(ctx,w,F,b,alarm,s=0){ctx.save();ctx.setTransform(1,0,0,1,0,0);const c=w>>1,y=F-2,X=(c-7)%20;
  px(ctx,0,y+6,w,b-y-6,0);px(ctx,0,y+7,w,2,3);px(ctx,0,y+9,w,1,2);
  for(let x=X-20;x<w;x+=20){px(ctx,x,y-1,14,10,0);px(ctx,x+1,y,12,3,3);px(ctx,x+1,y+3,12,6,2);px(ctx,x+12,y+3,1,6,1);px(ctx,x+1,y+3,12,1,1)}
  const h=5;for(let q=y+11,r=0;q<b-1;q+=h,r++)for(let x=c%16-16+(r%2?8:0);x<w;x+=16){const n=Math.min(h-1,b-q);px(ctx,x+1,q,15,n,alarm?2:1);px(ctx,x+1,q,15,1,alarm?3:2)}
  if(s>3)for(let x=X-13,i=0;x<w;x+=20,i++){if(i%2)continue;px(ctx,x-4,y+7,9,8,0);px(ctx,x-3,y+15,7,1,0);px(ctx,x-3,y+8,7,6,3);px(ctx,x-2,y+14,5,1,3);px(ctx,x,y+8,1,7,1);px(ctx,x-3,y+10,7,1,1)}
  px(ctx,0,b,w,1,0);px(ctx,0,b+1,w,4,2);ctx.restore()}
 // Sombra ovalada en el suelo: da altura a todo lo que está de pie o vuela.
 const fly=new Set(['bee','eye','zigzag','jumper','skater','ghost','parasite','chameleon']);
 function shade(ctx,x,y,r,k){const a=Math.max(2,Math.round(r*k)),b=Math.max(1,Math.round(a*.36));bitmap(ctx,'s:'+a,()=>Array.from({length:b*2+1},(_,j)=>Array.from({length:a*2+1},(_,i)=>((i-a)/(a+.3))**2+((j-b)/(b+.3))**2<=1?'2':'.').join('')),x,y,k)}
 // Logotipo (tools/logo.cjs), siempre a tamaño real de píxel.
 const logo=()=>'<img class="logo" alt="Pocket Siege" src="./pocket-logo.webp">';
 function gem(ctx,x,y,r){const f=(p,c)=>{ctx.beginPath();for(const [a,b] of p)ctx.lineTo(x+a*r,y+b*r);ctx.closePath();ctx.fillStyle=c;ctx.fill()};f([[-1.15,-.25],[-.6,-1.1],[.6,-1.1],[1.15,-.25],[0,1.3]],tones[0]);f([[-.75,-.25],[-.4,-.75],[.4,-.75],[.75,-.25]],tones[3]);f([[-.75,-.1],[.75,-.1],[0,.85]],tones[2])}
 // Bolas: disco con brillo y contorno claro, para que se sigan sobre cualquier fondo.
 function ball(ctx,b,k){
  for(let i=0;i<b.trail.length;i+=2){const q=b.trail[i],s=Math.max(1,Math.round(b.r*k*.6*(i+1)/b.trail.length))/k;ctx.fillStyle=tones[i*2<b.trail.length?2:1];ctx.fillRect(Math.round((q[0]-s/2)*k)/k,Math.round((q[1]-s/2)*k)/k,s,s)}
  const D=Math.max(7,Math.round(b.r*2*k)+1),dark=b.explosive||b.venom||b.metal?1:0,hot=b.chainHits>=2?1:0;
  bitmap(ctx,'b:'+D+dark+hot,()=>{const n=D+(hot?6:2),R=n/2,o=[];for(let y=0;y<n;y++){let r='';for(let x=0;x<n;x++){const d=Math.hypot(x+.5-R,y+.5-R);r+=d>R?'.':hot&&d>R-1.1?0:d>D/2?3:d>D/2-1.2?0:Math.hypot(x+.5-R+D*.16,y+.5-R+D*.16)<D*.17?3:dark?1:2}o.push(r)}return o},b.x,b.y,k)}
 /* La máquina: un cuerpo de plástico a resolución completa. La pantalla (el lienzo del juego) va encajada
    en el marco; deslizador, botón y pilotos se dibujan en su propia capa y solo cuando algo cambia. */
 const M={};
 function layout(game,canvas,W){
  if(!M.body)for(const k of ['body','controls','glass']){const e=M[k]=document.createElement(k==='glass'?'div':'canvas');e.id='pocket-'+k;e.className='pocketPart';e.setAttribute('aria-hidden','true');game.append(e)}
  const G=game.clientWidth,T=game.clientHeight,d=devicePixelRatio||1,side=Math.max(13,G*.042),top=Math.round(Math.max(26,Math.min(64,Math.max(42,G*.137)))),room=G-side*2;let n=1,best=1e9;
  for(let k=1;k<7;k++){const w=Math.floor(room*d/k),e=Math.abs(Math.log(w/305));if(w>=240&&w<=430&&e<best){best=e;n=k}}
  // Cada píxel del LCD ocupa un número entero de píxeles reales, así todos miden exactamente lo mismo.
  const lw=Math.floor(room*d/n),css=lw*n/d;
  const lh=Math.floor((T-top-6)*lw/css);M.g={G,T,d,side:(G-css)/2,top,css,u:css/W,lcd:css/lw};
  canvas.width=low.width=lw;canvas.height=low.height=lh;detail.width=Math.round(lw*DETAIL);detail.height=Math.round(lh*DETAIL);sx=detail.width/lw;sy=detail.height/lh;detailCtx.imageSmoothingEnabled=false;detail.id='pocket-detail';detail.className='pocketPart';detail.setAttribute('aria-hidden','true');if(!detail.parentNode)game.append(detail);Object.assign(detail.style,{zIndex:'1',imageRendering:'pixelated',left:M.g.side+'px',top:top+'px',width:css+'px',height:lh*css/lw+'px'});game.style.setProperty('--lp',css/lw+'px');
  game.classList.toggle('short',lh<650);Object.assign(canvas.style,{left:M.g.side+'px',top:top+'px',width:css+'px',height:lh*css/lw+'px'});return M.g}
 const seedy=n=>{const v=Math.sin(n*91.7)*43758.5;return v-Math.floor(v)};
 function machine(game,overlay,floor,H,W,button){
  const {G,T,d,side,top,css,u,lcd}=M.g,q=Math.min(d,3),end=top+(floor+38)*u,ctl=end+15*u;Object.assign(M.g,{end,ctl,q,floor});
  // Alto de cada retrato en «Elige héroe», en píxeles enteros: lo que deja libre el panel tras el título, los márgenes y «Volver».
  const rows=Math.max(64,Math.min(112,Math.floor(((end-top)/lcd-112)/3)));game.style.setProperty('--faceRows',rows);game.style.setProperty('--faceCut',Math.round((112-rows)*.7));
  Object.assign(overlay.style,{left:side+'px',top:top+'px',width:css+'px',height:end-top+'px'});Object.assign(M.glass.style,{left:side+'px',top:top+'px',width:css+'px',height:end-top+'px'});
  const c=M.body,g=c.getContext('2d'),art=PS88.ready();c.style.visibility=M.controls.style.visibility=PS88.waiting()?'hidden':'';c.width=Math.round(G*q);c.height=Math.round(T*q);c.style.width=G+'px';c.style.height=T+'px';g.scale(q,q);
  if(art){PS88.body(g,M.g);const b=PS88.button(M.g),t=PS88.track(M.g);Object.assign(M.g,b,t,{h:T-ctl,art});M.last='';return}M.g.art=false;
  const box=(x,y,w,h,r,f,s,l=1)=>{g.beginPath();g.roundRect(x,y,w,h,r);if(f){g.fillStyle=f;g.fill()}if(s){g.strokeStyle=s;g.lineWidth=l;g.stroke()}},grad=(x0,y0,x1,y1,...a)=>{const v=g.createLinearGradient(x0,y0,x1,y1);a.forEach(([o,k])=>v.addColorStop(o,k));return v};
  // Cuerpo: plástico crema con luz desde arriba a la izquierda, canto redondeado y grano fino.
  box(0,0,G,T,[16,16,30,30],grad(0,0,G*.35,T,[0,'#f1ead6'],[.45,'#ddd4bc'],[1,'#bdb297']));
  g.save();g.beginPath();g.roundRect(0,0,G,T,[16,16,30,30]);g.clip();
  for(let i=0;i<G*T/55;i++){g.fillStyle=seedy(i)>.5?'#ffffff16':'#5b4f3514';g.fillRect(seedy(i+.3)*G,seedy(i+.7)*T,1,1)}
  g.lineWidth=5;g.strokeStyle='#ffffff7a';g.beginPath();g.roundRect(1,1,G+8,T+12,[16,16,30,30]);g.stroke();g.strokeStyle='#6d62484f';g.beginPath();g.roundRect(-9,-12,G+8,T+11,[16,16,30,30]);g.stroke();
  // Franja de arriba: canto acanalado. Es el hueco donde habla Oliver mientras se juega (narrative.js, `above`).
  for(let i=0;i<4;i++){const y=(top-13)*(.26+i*.17);g.fillStyle='#6d624858';g.fillRect(side,y,G-side*2,1);g.fillStyle='#ffffff90';g.fillRect(side,y+1,G-side*2,1)}g.restore();
  // Marco oscuro hundido alrededor de la pantalla.
  const bx=side*.42,by=top-13,bw=G-bx*2,bh=end+9*u-by,R=[9,9,26,9];box(bx-1,by-1,bw+2,bh+2,R.map(r=>r+1),'#7e7359');box(bx-1,by+1,bw+2,bh+1.5,R.map(r=>r+1),'#fffbec');box(bx,by,bw,bh,R,grad(0,by,0,by+bh,[0,'#4c5160'],[.06,'#5d6272'],[1,'#50556a']),'#33374a',1.2);
  const ty=(by+top)/2+.5;g.fillStyle='#a63a62';g.fillRect(side,ty-2.4,css*.24,1.6);g.fillRect(side+css*.76,ty-2.4,css*.24,1.6);g.fillStyle='#3f5fa6';g.fillRect(side,ty+.9,css*.24,1.6);g.fillRect(side+css*.76,ty+.9,css*.24,1.6);
  g.font='700 '+Math.max(6.5,G*.019)+'px system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#c9cddb';g.fillText('S O N I D O   E S T É R E O',G/2,ty);
  box(side-2,top-2,css+4,end-top+4,3,'#15171f');
  // Mandos: ranura del deslizador, cuna del botón, altavoz, tornillos y marca grabada.
  const b=button,X=side+b.x*u,Y=top+b.y*u,r=b.r*u,x0=side+4*u,x1=X-r-24*u,h=T-ctl,cy=ctl+h*.38;Object.assign(M.g,{X,Y,r,x0,x1,cy,h});
  const engraved=(t,x,y,f,k)=>{g.font=f;g.fillStyle='#ffffffb0';g.fillText(t,x,y+1);g.fillStyle=k;g.fillText(t,x,y)};
  box(x0-3,cy-8,x1-x0+6,16,8,'#a2977b');box(x0-3,cy-6.5,x1-x0+6,16,8,'#fff8e4');box(x0-2,cy-7,x1-x0+4,14,7,grad(0,cy-7,0,cy+7,[0,'#0d1614'],[1,'#2c3b36']));
  for(let i=0;i<=10;i++){const x=x0+30*u+(x1-x0-60*u)*i/10,l=i%5?4:7;g.fillStyle='#8a7f63';g.fillRect(x-.6,cy+kh()/2+4,1.2,l);g.fillStyle='#ffffff90';g.fillRect(x+.6,cy+kh()/2+4,.8,l)}
  g.textAlign='left';const ly=T-Math.max(13,h*.13);engraved('POCKET SIEGE',x0+1,ly,'italic 900 '+Math.min(17,G*.041)+'px "Arial Black",Arial,system-ui,sans-serif','#35407c');
  // Marca del fabricante, pequeña, entre el logo y el altavoz.
  {const m=typeof StoryTexts==='object'&&StoryTexts.console,w=g.measureText('POCKET SIEGE').width,s=Math.max(5.5,Math.min(9,G*.0165)),x=x0+w+12*u+4;if(m){g.font='700 '+s+'px system-ui,sans-serif';if(x+g.measureText(m.maker).width<x1-50*u){engraved(m.maker,x,ly-s*.6,g.font,'#6f6550');engraved(m.model,x,ly+s*.6,g.font,'#6f6550')}}}
  g.save();g.beginPath();g.arc(X,Y,r+15*u,0,7);g.fillStyle='#fff8e6';g.fill();g.beginPath();g.arc(X,Y-1.2,r+15*u,0,7);g.fillStyle=grad(0,Y-r,0,Y+r,[0,'#b3a88c'],[1,'#d6ccb2']);g.fill();g.beginPath();g.arc(X,Y,r+3*u,0,7);g.fillStyle='#4a4234';g.fill();g.restore();
  g.save();for(let i=0;i<5;i++){const x=x1-42*u+i*9*u-4,y=T-h*.16;g.translate(x,y);g.rotate(-.5);box(-2.2,-h*.085,4.4,h*.17,2.2,'#fff8e6');box(-2.2,-h*.085-1,4.4,h*.17,2.2,'#4b4434');g.rotate(.5);g.translate(-x,-y)}g.restore();
  M.last='';}
 function kh(){return Math.min(46,M.g.h*.42)}
 function knob(g,down){const w=46,h=kh(),y=down?1:0;g.save();const G=(a,b,...s)=>{const v=g.createLinearGradient(0,a,0,b);s.forEach(([o,c])=>v.addColorStop(o,c));return v},box=(x,y,w,h,r,f)=>{g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=f;g.fill()};
  g.shadowColor='#0008';g.shadowBlur=down?4:9;g.shadowOffsetY=down?2:5;box(-w/2,-h/2+y,w,h,7,'#1b3f38');g.shadowColor='transparent';box(-w/2,-h/2+y,w,h-2.5,7,G(-h/2,h/2,[0,'#7db5a3'],[.12,'#4d8b7b'],[.5,'#37766a'],[1,'#235048']));
  for(let i=-3;i<4;i++){box(i*5.2-1.5,-h*.32+y,3,h*.62,1.5,'#173a33');box(i*5.2+.9,-h*.32+y,1,h*.62,.5,'#8fc4b3')}box(-1.2,-h/2+y,2.4,h-3,1,'#f4ecd2');g.restore()}
 // Sitio del botón en unidades del tablero, según la carcasa ilustrada.
 function spot(W,floor){const L=M.g;if(!L||!PS88.ready())return null;const b=PS88.button({...L,end:L.top+(floor+38)*L.u});return {x:(b.X-L.side)/L.u,y:(b.Y-L.top)/L.u,r:b.r/L.u}}
 // Capa móvil. o: x del héroe, arrastre, carga del poder 0-1, listo, icono y aviso de peligro.
 function controls(o){
  const L=M.g;if(!L?.x1)return;const c=M.controls,q=L.q,t0=L.end+4,lit=L.art?0:Math.floor(o.charge*12+.001),blink=!L.art&&o.ready&&!o.calm&&Math.floor(performance.now()/180)%2,pad=L.art?0:30*L.u,X=Math.round((L.x0+pad+(L.x1-L.x0-pad*2)*(Math.max(27,Math.min(393,o.x))-27)/366)*q)/q,key=[X,o.down,lit,o.ready,blink,o.hero,o.press,o.low].join();
  if(key===M.last)return;M.last=key;const w=Math.round(L.G*q),h=Math.round((L.T-t0)*q);if(c.width!==w||c.height!==h){c.width=w;c.height=h;c.style.top=t0+'px';c.style.width=L.G+'px';c.style.height=L.T-t0+'px'}
  const g=c.getContext('2d');g.setTransform(q,0,0,q,0,-t0*q);g.clearRect(0,0,L.G,L.T);if(L.art)return PS88.controls(g,L,o,X);
  g.save();g.translate(X,L.cy);knob(g,o.down);g.restore();
  // Doce pilotos alrededor del botón: se encienden con la carga.
  for(let i=0;i<12;i++){const a=-Math.PI/2+i*Math.PI/6,x=L.X+Math.cos(a)*(L.r+9*L.u),y=L.Y+Math.sin(a)*(L.r+9*L.u),on=i<lit;if(on){g.beginPath();g.arc(x,y,5,0,7);g.fillStyle=blink?'#ffe08a88':'#ff6a4a55';g.fill()}g.beginPath();g.arc(x,y,2.5,0,7);g.fillStyle=on?blink?'#fff2b8':'#ff5a3c':'#5e4a3c';g.fill()}
  const y=L.Y+(o.press?2:0),r=L.r;g.save();if(!o.press){g.shadowColor='#0009';g.shadowBlur=7;g.shadowOffsetY=4}g.beginPath();g.arc(L.X,y,r,0,7);g.fillStyle='#5c1230';g.fill();g.restore();
  const v=g.createRadialGradient(L.X-r*.35,y-r*.5,r*.1,L.X,y,r*1.05);v.addColorStop(0,o.ready?'#e8608e':'#b84a72');v.addColorStop(.5,o.ready?'#b92c60':'#8c2a50');v.addColorStop(1,'#6b1638');g.beginPath();g.arc(L.X,y-1.5,r-1.5,0,7);g.fillStyle=v;g.fill();g.beginPath();g.arc(L.X,y-1.5,r-2.5,3.6,5.4);g.strokeStyle='#ffffff66';g.lineWidth=1.6;g.stroke();
  const art=window.cartoonArt,e=art?.frames?.mini['i:'+o.icon+'+'];if(e){const m=L.lcd;g.imageSmoothingEnabled=false;g.globalAlpha=o.ready?1:.6;g.drawImage(tinted(art,'i:'+o.icon,e),L.X-e.w*m/2,y-1.5-e.h*m/2,e.w*m,e.h*m);g.globalAlpha=1}
 }
 // Símbolo grabado en el botón: solo las partes claras del icono, en crema.
 const engraves={};function tinted(art,id,e){if(engraves[id])return engraves[id];const c=document.createElement('canvas');c.width=e.w;c.height=e.h;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(art.mini,e.x,e.y,e.w,e.h,0,0,e.w,e.h);const d=g.getImageData(0,0,e.w,e.h);for(let i=0;i<d.data.length;i+=4){const l=d.data[i+1],k=i>>2,x=k%e.w,y=k/e.w|0,rim=x<3||y<3||x>e.w-4||y>e.h-4;d.data[i+3]=!rim&&l>150?255:0;d.data[i]=255;d.data[i+1]=236;d.data[i+2]=214}g.putImageData(d,0,0);return engraves[id]=c}
 return {low,lowCtx,present,bitmap,tiny,gem,ball,skin,mini,text,textWidth,layout,machine,spot,controls,frame,heroFrame,sprite,ground,castle,rampart,shade,fly,logo,feet,figures,tones,get on(){return on},set on(v){on=v},free(f){raw++;try{return f()}finally{raw--}}};
})();
