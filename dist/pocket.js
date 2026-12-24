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
  const p=CanvasRenderingContext2D.prototype;
  for(const k of ['fillStyle','strokeStyle']){const d=Object.getOwnPropertyDescriptor(p,k);Object.defineProperty(g,k,{configurable:true,get(){return d.get.call(this)},set(v){d.set.call(this,on&&!raw?color(v):v)}})}
  for(const k of ['createLinearGradient','createRadialGradient'])g[k]=function(...a){const q=p[k].apply(this,a);if(!on||raw)return q;const add=q.addColorStop.bind(q);q.addColorStop=(o,c)=>add(o,color(c));return q};
  return g}
 // Reducción limpia de un dibujo a un tamaño exacto en píxeles, con bordes duros y cuatro tonos.
 const cache=new Map();
 function small(im,sx,sy,sw,sh,w,h,key){
  const id=key+'@'+w;let c=cache.get(id);if(c)return c;c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d',{willReadFrequently:true}),K=4,b=document.createElement('canvas');b.width=w*K;b.height=h*K;const q=b.getContext('2d',{willReadFrequently:true});q.imageSmoothingEnabled=false;q.drawImage(im,sx,sy,sw,sh,0,0,w*K,h*K);
  const s=q.getImageData(0,0,w*K,h*K).data,o=g.createImageData(w,h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){let r=0,gg=0,bb=0,a=0;for(let j=0;j<K;j++)for(let i=0;i<K;i++){const k=((y*K+j)*w*K+x*K+i)*4;if(s[k+3]>127){r+=s[k];gg+=s[k+1];bb+=s[k+2];a++}}if(a<K*K/2)continue;const t=rgb[toneOf(r/a,gg/a,bb/a)],k=(y*w+x)*4;o.data[k]=t[0];o.data[k+1]=t[1];o.data[k+2]=t[2];o.data[k+3]=255}
  g.putImageData(o,0,0);if(cache.size>500)cache.clear();cache.set(id,c);return c}
 // Ancho interno: divide la pantalla real en píxeles enteros para que todos salgan del mismo tamaño.
 function width(css){const real=css*(devicePixelRatio||1);let best=0;for(let n=1;n<7;n++){const w=Math.round(real/n);if(w>=430&&w<=640&&(!best||Math.abs(w-510)<Math.abs(best-510)))best=w}return best||504}
 const slow=new Set(['tank','brute','breaker','shell','shield','protector','deflector','crystalline','shard','carrier']);
 function frame(e,t,calm){if(calm||e.frozen>0)return 0;const hz=e.type==='boss'?(e.bossWind>0?20:9):slow.has(e.type)?9:14;return ((Math.floor(t*hz+(e.phase||0)*2.5)%16)+16)%16}
 // Los ciclos de los héroes: 0-2 reposo, 3-6 carga, 7-11 golpe, 12-15 vuelta.
 function heroFrame(o){
  if(o.cast)return o.cast.k<.2?3+Math.floor(o.cast.k*20):o.cast.hold?6:Math.min(15,7+Math.floor((o.cast.k-.2)*11));
  if(o.calm||!o.active)return 0;const gone=o.rate-o.fireTimer,A=Math.min(.2,o.rate*.32),B=Math.min(.42,o.rate*.6);
  if(o.fired&&gone<B)return 7+Math.min(8,Math.floor(gone/B*9));if(o.fireTimer<A)return 3+Math.min(3,Math.floor((1-o.fireTimer/A)*4));return Math.floor(o.t*5)%3}
 // Dibuja un fotograma ajustado a la rejilla de píxeles: nunca se deforma ni se difumina.
 function sprite(ctx,art,id,n,x,y,px,mul=1,flip=false){
  const row=art.frames.index[id];if(row===undefined)return false;const C=art.frames.cell,s=C*mul/px,X=Math.round((x-s/2)*px)/px,Y=Math.round((y-s/2)*px)/px;
  ctx.imageSmoothingEnabled=false;if(flip){ctx.save();ctx.translate(X+s,Y);ctx.scale(-1,1);ctx.drawImage(art.sheet,n*C,row*C,C,C,0,0,s,s);ctx.restore()}else ctx.drawImage(art.sheet,n*C,row*C,C,C,X,Y,s,s);return true}
 function ground(ctx,o,art){
  const f=art.frames.floors,px=o.px,z=2/px,w=f.cell*z;ctx.save();ctx.beginPath();ctx.rect(o.x,o.y,o.w,o.h);ctx.clip();ctx.imageSmoothingEnabled=false;
  const one=(i,a)=>{const h=f.heights[i]*z,x=Math.round((o.x+(o.w-w)/2)*px)/px;ctx.globalAlpha=a;for(let y=o.y-(o.scroll%h);y<o.y+o.h;y+=h)ctx.drawImage(art.floors,i*f.cell,0,f.cell,f.heights[i],x,Math.round(y*px)/px,w,h)};
  if(o.k<1)one(o.prev,1);
  // Cambio de mundo a franjas, como en las consolas antiguas.
  if(o.k<1){ctx.beginPath();for(let y=0;y<o.h;y+=24)ctx.rect(o.x,o.y+y,o.w,24*o.k);ctx.clip()}one(o.i,1);ctx.restore();return true}
 function gem(ctx,x,y,r){const f=(p,c)=>{ctx.beginPath();for(const [a,b] of p)ctx.lineTo(x+a*r,y+b*r);ctx.closePath();ctx.fillStyle=c;ctx.fill()};f([[-1.15,-.25],[-.6,-1.1],[.6,-1.1],[1.15,-.25],[0,1.3]],tones[0]);f([[-.75,-.25],[-.4,-.75],[.4,-.75],[.75,-.25]],tones[3]);f([[-.75,-.1],[.75,-.1],[0,.85]],tones[2])}
 // Bolas oscuras con brillo, para que se sigan bien sobre el suelo claro. Dentro, una marca por tipo.
 function ball(ctx,b,k){
  for(let i=0;i<b.trail.length;i+=2){const q=b.trail[i],s=Math.max(1,Math.round(b.r*k*.7*(i+1)/b.trail.length))/k;ctx.fillStyle=i*2<b.trail.length?tones[2]:tones[1];ctx.fillRect(Math.round((q[0]-s/2)*k)/k,Math.round((q[1]-s/2)*k)/k,s,s)}
  const c=(x,y,r,f)=>{ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fillStyle=f;ctx.fill()};c(b.x,b.y,b.r+3,tones[3]);c(b.x,b.y,b.r+1.8,tones[0]);c(b.x,b.y,b.r-.4,b.explosive||b.venom||b.metal?tones[1]:b.frost||b.electric?tones[3]:tones[2]);c(b.x-b.r*.35,b.y-b.r*.35,Math.max(1,b.r*.32),tones[3]);
  if(b.chainHits>=2){ctx.beginPath();ctx.arc(b.x,b.y,b.r+4.5,0,7);ctx.strokeStyle=tones[0];ctx.lineWidth=1.2;ctx.stroke()}}
 // Carcasa de plástico crema con deslizador verde; el poder y las mejoras se ven en su propia pantallita.
 function pad(ctx,o,d){
  const {top,H}=o,h=H-top-6,cy=top+h*.66,pb=o.power,x1=pb.x-pb.r-12,mid=(16+x1)/2,X=48+(Math.max(27,Math.min(393,o.x))-27)/366*(x1-32-48),kh=Math.min(42,h-44);
  raw++;const s=ctx.createLinearGradient(0,top,0,H);s.addColorStop(0,'#eae2c8');s.addColorStop(.85,'#d7cdb3');s.addColorStop(1,'#b3a98c');d.rr(5,top,410,h,12,s,'#66776a',2);d.rr(20,cy-6,x1-20,12,5,'#234941','#132f2b',2);for(const c of o.columns)d.circle(48+(c-27)/366*(x1-80),cy,2.2,'#90a69a');
  d.rr(X-29,cy-kh/2+4,58,kh,9,'#35493d');const g=ctx.createLinearGradient(0,cy-kh/2,0,cy+kh/2);g.addColorStop(0,o.dragging?'#6c9d8b':'#538b7d');g.addColorStop(.5,'#2d6d61');g.addColorStop(1,'#20564d');d.rr(X-29,cy-kh/2,58,kh,9,g,'#173c34',2);for(let i=-2;i<3;i++){d.rr(X+i*8-2,cy-kh*.25,4,kh*.5,1.5,'#1c4c43');d.rr(X+i*8-1,cy-kh*.25,1,kh*.5,0,'#83a997')}
  if(o.hint)d.txt('Desliza',mid,top+16,14,'#234941');d.circle(pb.x,pb.y,pb.r+4,'#a79d82');raw--;
  if(!o.hint)d.icons(mid,x1);return true}
 return {gem,ball,pad,skin,small,width,frame,heroFrame,sprite,ground,tones,get on(){return on},set on(v){on=v;cache.clear()},free(f){raw++;try{return f()}finally{raw--}}};
})();
