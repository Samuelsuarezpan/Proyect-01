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
 const slow=new Set(['tank','brute','breaker','shell','shield','protector','deflector','crystalline','shard','carrier']);
 function frame(e,t,calm){if(calm||e.frozen>0)return 0;const hz=e.type==='boss'?(e.bossWind>0?20:9):slow.has(e.type)?9:14;return ((Math.floor(t*hz+(e.phase||0)*2.5)%16)+16)%16}
 // Los ciclos de los héroes: 0-2 reposo, 3-6 carga, 7-11 golpe, 12-15 vuelta.
 function heroFrame(o){
  if(o.cast)return o.cast.k<.2?3+Math.floor(o.cast.k*20):o.cast.hold?6:Math.min(15,7+Math.floor((o.cast.k-.2)*11));
  if(o.calm||!o.active)return 0;const gone=o.rate-o.fireTimer,A=Math.min(.2,o.rate*.32),B=Math.min(.42,o.rate*.6);
  if(o.fired&&gone<B)return 7+Math.min(8,Math.floor(gone/B*9));if(o.fireTimer<A)return 3+Math.min(3,Math.floor((1-o.fireTimer/A)*4));return Math.floor(o.t*5)%3}
 // Dibuja un fotograma apoyado en los pies y ajustado a la rejilla: nunca se deforma ni se difumina.
 function sprite(ctx,art,id,n,x,feet,px){
  const e=art.frames.index[id];if(!e)return false;const m=e.m*(px>1.5?px/1.3:1),s=e.c*m/px,X=Math.round(x*px-e.c*m/2)/px,Y=Math.round(feet*px-e.b*m)/px;
  ctx.imageSmoothingEnabled=false;ctx.drawImage(art.sheet,n*e.c,e.y,e.c,e.c,X,Y,s,s);return true}
 // Iconos y pivotes a su tamaño original (o al doble, si caben).
 function mini(ctx,art,id,x,y,px,size,flip){
  const e=art.frames.mini[id];if(!e)return false;const v=size*px/20,m=Math.max(1,px>1.5?Math.round(v*2)/2:Math.round(v)),w=e.w*m/px,h=e.h*m/px,X=Math.round(x*px-e.w*m/2)/px,Y=Math.round(y*px-e.h*m/2)/px;
  ctx.imageSmoothingEnabled=false;if(flip){ctx.save();ctx.translate(X+w,Y);ctx.scale(-1,1);ctx.drawImage(art.mini,e.x,e.y,e.w,e.h,0,0,w,h);ctx.restore()}else ctx.drawImage(art.mini,e.x,e.y,e.w,e.h,X,Y,w,h);return true}
 // Letra de píxel: se dibuja a 8 px exactos, sin suavizado, y se amplía ×1, ×2 o ×3.
 const words=new Map(),scaleOf=(size,px)=>{const v=size*px;return v<13.5?1:v<27?2:3};
 const plain=t=>String(t).replace(/−/g,'-').replace(/→/g,'>').replace(/≋/g,'~');
 function textWidth(t,size,px){return plain(t).length*8*scaleOf(size,px)/px}
 function text(ctx,t,x,y,size,col,align,px,edge){
  t=plain(t);const key=t+'|'+col+'|'+(edge||'');let c=words.get(key);
  if(!c){c=document.createElement('canvas');const w=t.length*8+2,h=14;c.width=w;c.height=h;const g=c.getContext('2d',{willReadFrequently:true});g.font='8px "Press Start 2P",monospace';g.textBaseline='alphabetic';g.fillText(t,1,11);const d=g.getImageData(0,0,w,h),a=new Uint8Array(w*h);for(let i=0;i<a.length;i++)a[i]=d.data[i*4+3]>110?1:0;
   const I=tones.indexOf(color(col)),E=edge?tones.indexOf(color(edge)):-1,F=rgb[I<0?3:I];for(let i=0;i<a.length;i++){let v=a[i]?F:null;if(!v&&E>=0){const X=i%w;for(const [u,q] of [[1,0],[-1,0],[0,w],[0,-w],[1,w],[1,-w],[-1,w],[-1,-w]])if(X+u>=0&&X+u<w&&a[i+u+q]){v=rgb[E];break}}d.data[i*4+3]=v?255:0;if(v){d.data[i*4]=v[0];d.data[i*4+1]=v[1];d.data[i*4+2]=v[2]}}
   g.putImageData(d,0,0);if(words.size>500)words.clear();words.set(key,c)}
  const m=scaleOf(size,px),W=(c.width-2)*m,L=align==='left'?0:align==='right'?W:W/2;ctx.imageSmoothingEnabled=false;ctx.drawImage(c,(Math.round(x*px-L)-m)/px,Math.round(y*px-7.5*m)/px,c.width*m/px,c.height*m/px)}
 function ground(ctx,o,art){
  const f=art.frames.floors,px=o.px,z=2*(px>1.5?px/1.3:1)/px,w=f.cell*z;ctx.save();ctx.beginPath();ctx.rect(o.x,o.y,o.w,o.h);ctx.clip();ctx.imageSmoothingEnabled=false;
  const one=(i,a)=>{const h=f.heights[i]*z,x=Math.round((o.x+(o.w-w)/2)*px)/px;ctx.globalAlpha=a;for(let y=o.y-(o.scroll%h);y<o.y+o.h;y+=h)ctx.drawImage(art.floors,i*f.cell,0,f.cell,f.heights[i],x,Math.round(y*px)/px,w,h)};
  if(o.k<1)one(o.prev,1);
  // Cambio de mundo a franjas, como en las consolas antiguas.
  if(o.k<1){ctx.beginPath();for(let y=0;y<o.h;y+=24)ctx.rect(o.x,o.y+y,o.w,24*o.k);ctx.clip()}one(o.i,1);ctx.restore();return true}
 function gem(ctx,x,y,r){const f=(p,c)=>{ctx.beginPath();for(const [a,b] of p)ctx.lineTo(x+a*r,y+b*r);ctx.closePath();ctx.fillStyle=c;ctx.fill()};f([[-1.15,-.25],[-.6,-1.1],[.6,-1.1],[1.15,-.25],[0,1.3]],tones[0]);f([[-.75,-.25],[-.4,-.75],[.4,-.75],[.75,-.25]],tones[3]);f([[-.75,-.1],[.75,-.1],[0,.85]],tones[2])}
 // Bolas oscuras con brillo, para que se sigan bien sobre el suelo claro. Dentro, una marca por tipo.
 function ball(ctx,b,k){
  for(let i=0;i<b.trail.length;i+=2){const q=b.trail[i],s=Math.max(1,Math.round(b.r*k*.7*(i+1)/b.trail.length))/k;ctx.fillStyle=i*2<b.trail.length?tones[2]:tones[1];ctx.fillRect(Math.round((q[0]-s/2)*k)/k,Math.round((q[1]-s/2)*k)/k,s,s)}
  const c=(x,y,r,f)=>{ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fillStyle=f;ctx.fill()};c(b.x,b.y,b.r+3,tones[3]);c(b.x,b.y,b.r+1.8,tones[0]);c(b.x,b.y,b.r-.4,b.explosive||b.venom||b.metal?tones[1]:tones[2]);c(b.x-b.r*.35,b.y-b.r*.35,Math.max(1,b.r*.32),tones[3]);
  if(b.chainHits>=2){ctx.beginPath();ctx.arc(b.x,b.y,b.r+4.5,0,7);ctx.strokeStyle=tones[0];ctx.lineWidth=1.2;ctx.stroke()}}
 /* La máquina: un cuerpo de plástico a resolución completa. La pantalla (el lienzo del juego) va encajada
    en el marco; deslizador, botón y pilotos se dibujan en su propia capa y solo cuando algo cambia. */
 const M={};
 function layout(game,canvas,W){
  if(!M.body)for(const k of ['body','controls','glass']){const e=M[k]=document.createElement(k==='glass'?'div':'canvas');e.id='pocket-'+k;e.className='pocketPart';e.setAttribute('aria-hidden','true');game.append(e)}
  const G=game.clientWidth,T=game.clientHeight,d=devicePixelRatio||1,side=Math.max(13,G*.042),top=Math.max(26,T*.036),room=G-side*2;let n=1,best=1e9;
  for(let k=1;k<7;k++){const w=Math.floor(room*d/k),e=Math.abs(w-545);if(w>=420&&e<best){best=e;n=k}}
  // Cada píxel del LCD ocupa un número entero de píxeles reales; en pantallas pequeñas de baja densidad se dobla.
  let lw=Math.floor(room*d/n),css=lw*n/d;if(best===1e9){lw=Math.floor(room*2);css=room}
  const lh=Math.floor((T-top-6)*lw/css);M.g={G,T,d,side:(G-css)/2,top,css,u:css/W,lcd:css/lw};
  canvas.width=lw;canvas.height=lh;Object.assign(canvas.style,{left:M.g.side+'px',top:top+'px',width:css+'px',height:lh*css/lw+'px'});return M.g}
 const seedy=n=>{const v=Math.sin(n*91.7)*43758.5;return v-Math.floor(v)};
 function machine(game,overlay,floor,H,W,button){
  const {G,T,d,side,top,css,u,lcd}=M.g,q=Math.min(d,3),end=top+(floor+38)*u,ctl=end+15*u;Object.assign(M.g,{end,ctl,q,floor});
  Object.assign(overlay.style,{left:side+'px',top:top+'px',width:css+'px',height:end-top+'px'});Object.assign(M.glass.style,{left:side+'px',top:top+'px',width:css+'px',height:end-top+'px'});M.glass.style.setProperty('--px',lcd*Math.ceil(2/(lcd*d))+'px');
  const c=M.body,g=c.getContext('2d');c.width=Math.round(G*q);c.height=Math.round(T*q);c.style.width=G+'px';c.style.height=T+'px';g.scale(q,q);
  const box=(x,y,w,h,r,f,s,l=1)=>{g.beginPath();g.roundRect(x,y,w,h,r);if(f){g.fillStyle=f;g.fill()}if(s){g.strokeStyle=s;g.lineWidth=l;g.stroke()}},grad=(x0,y0,x1,y1,...a)=>{const v=g.createLinearGradient(x0,y0,x1,y1);a.forEach(([o,k])=>v.addColorStop(o,k));return v};
  // Cuerpo: plástico crema con luz desde arriba a la izquierda, canto redondeado y grano fino.
  box(0,0,G,T,[16,16,30,30],grad(0,0,G*.35,T,[0,'#f1ead6'],[.45,'#ddd4bc'],[1,'#bdb297']));
  g.save();g.beginPath();g.roundRect(0,0,G,T,[16,16,30,30]);g.clip();
  for(let i=0;i<G*T/55;i++){g.fillStyle=seedy(i)>.5?'#ffffff16':'#5b4f3514';g.fillRect(seedy(i+.3)*G,seedy(i+.7)*T,1,1)}
  g.lineWidth=5;g.strokeStyle='#ffffff7a';g.beginPath();g.roundRect(1,1,G+8,T+12,[16,16,30,30]);g.stroke();g.strokeStyle='#6d62484f';g.beginPath();g.roundRect(-9,-12,G+8,T+11,[16,16,30,30]);g.stroke();
  g.fillStyle='#6d624866';g.fillRect(0,top*.36,G,1);g.fillStyle='#ffffff90';g.fillRect(0,top*.36+1,G,1);g.restore();
  // Marco oscuro hundido alrededor de la pantalla.
  const bx=side*.42,by=top*.5,bw=G-bx*2,bh=end+9*u-by,R=[9,9,26,9];box(bx-1,by-1,bw+2,bh+2,R.map(r=>r+1),'#7e7359');box(bx-1,by+1,bw+2,bh+1.5,R.map(r=>r+1),'#fffbec');box(bx,by,bw,bh,R,grad(0,by,0,by+bh,[0,'#4c5160'],[.06,'#5d6272'],[1,'#50556a']),'#33374a',1.2);
  const ty=(by+top)/2+.5;g.fillStyle='#a63a62';g.fillRect(side,ty-2.4,css*.24,1.6);g.fillRect(side+css*.76,ty-2.4,css*.24,1.6);g.fillStyle='#3f5fa6';g.fillRect(side,ty+.9,css*.24,1.6);g.fillRect(side+css*.76,ty+.9,css*.24,1.6);
  g.font='700 '+Math.max(6.5,G*.019)+'px system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#c9cddb';g.fillText('S O N I D O   E S T É R E O',G/2,ty);
  box(side-2,top-2,css+4,end-top+4,3,'#15171f');
  // Mandos: ranura del deslizador, cuna del botón, altavoz, tornillos y marca grabada.
  const b=button,X=side+b.x*u,Y=top+b.y*u,r=b.r*u,x0=side+4*u,x1=X-r-24*u,h=T-ctl,cy=ctl+h*.38;Object.assign(M.g,{X,Y,r,x0,x1,cy,h});
  const engraved=(t,x,y,f,k)=>{g.font=f;g.fillStyle='#ffffffb0';g.fillText(t,x,y+1);g.fillStyle=k;g.fillText(t,x,y)};
  box(x0-3,cy-8,x1-x0+6,16,8,'#a2977b');box(x0-3,cy-6.5,x1-x0+6,16,8,'#fff8e4');box(x0-2,cy-7,x1-x0+4,14,7,grad(0,cy-7,0,cy+7,[0,'#0d1614'],[1,'#2c3b36']));
  for(let i=0;i<=10;i++){const x=x0+30*u+(x1-x0-60*u)*i/10,l=i%5?4:7;g.fillStyle='#8a7f63';g.fillRect(x-.6,cy+kh()/2+4,1.2,l);g.fillStyle='#ffffff90';g.fillRect(x+.6,cy+kh()/2+4,.8,l)}
  g.textAlign='left';const ly=T-Math.max(13,h*.13);engraved('TOY ATTACK',x0+1,ly,'italic 900 '+Math.min(17,G*.041)+'px "Arial Black",Arial,system-ui,sans-serif','#35407c');
  g.save();g.beginPath();g.arc(X,Y,r+15*u,0,7);g.fillStyle='#fff8e6';g.fill();g.beginPath();g.arc(X,Y-1.2,r+15*u,0,7);g.fillStyle=grad(0,Y-r,0,Y+r,[0,'#b3a88c'],[1,'#d6ccb2']);g.fill();g.beginPath();g.arc(X,Y,r+3*u,0,7);g.fillStyle='#4a4234';g.fill();g.restore();
  g.save();for(let i=0;i<5;i++){const x=x1-42*u+i*9*u-4,y=T-h*.16;g.translate(x,y);g.rotate(-.5);box(-2.2,-h*.085,4.4,h*.17,2.2,'#fff8e6');box(-2.2,-h*.085-1,4.4,h*.17,2.2,'#4b4434');g.rotate(.5);g.translate(-x,-y)}g.restore();
  M.last='';}
 function kh(){return Math.min(46,M.g.h*.42)}
 function knob(g,down){const w=46,h=kh(),y=down?1:0;g.save();const G=(a,b,...s)=>{const v=g.createLinearGradient(0,a,0,b);s.forEach(([o,c])=>v.addColorStop(o,c));return v},box=(x,y,w,h,r,f)=>{g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=f;g.fill()};
  g.shadowColor='#0008';g.shadowBlur=down?4:9;g.shadowOffsetY=down?2:5;box(-w/2,-h/2+y,w,h,7,'#1b3f38');g.shadowColor='transparent';box(-w/2,-h/2+y,w,h-2.5,7,G(-h/2,h/2,[0,'#7db5a3'],[.12,'#4d8b7b'],[.5,'#37766a'],[1,'#235048']));
  for(let i=-3;i<4;i++){box(i*5.2-1.5,-h*.32+y,3,h*.62,1.5,'#173a33');box(i*5.2+.9,-h*.32+y,1,h*.62,.5,'#8fc4b3')}box(-1.2,-h/2+y,2.4,h-3,1,'#f4ecd2');g.restore()}
 // Capa móvil. o: x del héroe, arrastre, carga del poder 0-1, listo, icono y aviso de peligro.
 function controls(o){
  const L=M.g;if(!L?.x1)return;const c=M.controls,q=L.q,t0=L.end+4,lit=Math.floor(o.charge*12+.001),blink=o.ready&&!o.calm&&Math.floor(performance.now()/180)%2,X=Math.round((L.x0+30*L.u+(L.x1-L.x0-60*L.u)*(Math.max(27,Math.min(393,o.x))-27)/366)*q)/q,key=[X,o.down,lit,o.ready,blink,o.hero,o.press,o.low].join();
  if(key===M.last)return;M.last=key;const w=Math.round(L.G*q),h=Math.round((L.T-t0)*q);if(c.width!==w||c.height!==h){c.width=w;c.height=h;c.style.top=t0+'px';c.style.width=L.G+'px';c.style.height=L.T-t0+'px'}
  const g=c.getContext('2d');g.setTransform(q,0,0,q,0,-t0*q);g.clearRect(0,0,L.G,L.T);
  g.save();g.translate(X,L.cy);knob(g,o.down);g.restore();
  // Doce pilotos alrededor del botón: se encienden con la carga.
  for(let i=0;i<12;i++){const a=-Math.PI/2+i*Math.PI/6,x=L.X+Math.cos(a)*(L.r+9*L.u),y=L.Y+Math.sin(a)*(L.r+9*L.u),on=i<lit;if(on){g.beginPath();g.arc(x,y,5,0,7);g.fillStyle=blink?'#ffe08a88':'#ff6a4a55';g.fill()}g.beginPath();g.arc(x,y,2.5,0,7);g.fillStyle=on?blink?'#fff2b8':'#ff5a3c':'#5e4a3c';g.fill()}
  const y=L.Y+(o.press?2:0),r=L.r;g.save();if(!o.press){g.shadowColor='#0009';g.shadowBlur=7;g.shadowOffsetY=4}g.beginPath();g.arc(L.X,y,r,0,7);g.fillStyle='#5c1230';g.fill();g.restore();
  const v=g.createRadialGradient(L.X-r*.35,y-r*.5,r*.1,L.X,y,r*1.05);v.addColorStop(0,o.ready?'#e8608e':'#b84a72');v.addColorStop(.5,o.ready?'#b92c60':'#8c2a50');v.addColorStop(1,'#6b1638');g.beginPath();g.arc(L.X,y-1.5,r-1.5,0,7);g.fillStyle=v;g.fill();g.beginPath();g.arc(L.X,y-1.5,r-2.5,3.6,5.4);g.strokeStyle='#ffffff66';g.lineWidth=1.6;g.stroke();
  const art=window.cartoonArt,e=art?.frames?.mini['i:'+o.icon];if(e){const m=Math.max(1,Math.round(r*1.12*L.d/e.w))/L.d;g.imageSmoothingEnabled=false;g.globalAlpha=o.ready?1:.6;g.drawImage(tinted(art,'i:'+o.icon,e),L.X-e.w*m/2,y-1.5-e.h*m/2,e.w*m,e.h*m);g.globalAlpha=1}
 }
 // Símbolo grabado en el botón: solo las partes claras del icono, en crema.
 const engraves={};function tinted(art,id,e){if(engraves[id])return engraves[id];const c=document.createElement('canvas');c.width=e.w;c.height=e.h;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(art.mini,e.x,e.y,e.w,e.h,0,0,e.w,e.h);const d=g.getImageData(0,0,e.w,e.h);for(let i=0;i<d.data.length;i+=4){const l=d.data[i+1],k=i>>2,x=k%e.w,y=k/e.w|0,rim=x<2||y<2||x>e.w-3||y>e.h-3;d.data[i+3]=!rim&&l>200?255:0;d.data[i]=255;d.data[i+1]=236;d.data[i+2]=214}g.putImageData(d,0,0);return engraves[id]=c}
 return {gem,ball,skin,mini,text,textWidth,layout,machine,controls,frame,heroFrame,sprite,ground,tones,get on(){return on},set on(v){on=v},free(f){raw++;try{return f()}finally{raw--}}};
})();
