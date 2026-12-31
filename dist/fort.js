/* Fortaleza: el sistema visual de todos los menús. Marcos de piedra con esquinas cortadas, títulos entre almenas,
   navegación inferior y los mismos cuatro tonos de la pantalla. Cada menú (progress.js, book.js, goals.js…) aporta su
   contenido con `Fort.open`; aquí están las piezas comunes, los dibujos y las pantallas de Archivo, Ajustes y borrado.
   Medidas: en los estilos `8p` es 8 píxeles de la consola. Todo mide múltiplos enteros. */
const Fort=(()=>{
 const T=['#211d36','#54546f','#a6a6b9','#fff2cf'],rgb=T.map(h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16))),ORDER={home:0,heroes:1,shop:2,archive:3};
 let now='',raf=0,seen=0,sure=0;

 // --- Iconos --- Los de la lámina del juego, sin su recuadro y, sobre botones claros, en negativo.
 const urls=new Map();
 function icon(id,{small=false,dark=false,cls='',alt=''}={}){
  const key=id+small+dark;let u=urls.get(key);
  if(!u){const art=window.cartoonArt,e=art?.frames?.mini['i:'+id+(small?'':'+')],n=small?18:36,m=small?0:3,c=document.createElement('canvas');c.width=c.height=n;const g=c.getContext('2d',{willReadFrequently:true});
   if(id==='face-oliver')g.drawImage(Oliver.face(n,n),0,0);else if(e&&art.mini)g.drawImage(art.sourceMini||art.mini,e.x,e.y,n,n,0,0,n,n);else return '<i class="fi" data-i="'+id+'"></i>';
   const d=g.getImageData(0,0,n,n),a=d.data,tone=i=>a[i*4+1]<70?0:a[i*4+1]<134?1:a[i*4+1]<195?2:3,out=new Uint8Array(n*n),q=[],face=id.startsWith('face-');
   const add=(x,y)=>{const i=y*n+x;if(x<m||y<m||x>=n-m||y>=n-m||out[i]||tone(i)>1)return;out[i]=1;q.push(i)};
   for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(x<m||y<m||x>=n-m||y>=n-m)out[y*n+x]=1;
   if(!face){for(let k=m;k<n-m;k++){add(k,m);add(k,n-m-1);add(m,k);add(n-m-1,k)}while(q.length){const i=q.pop(),x=i%n,y=i/n|0;add(x+1,y);add(x-1,y);add(x,y+1);add(x,y-1)}}
   if(!face||dark)for(let i=0;i<n*n;i++){const t=tone(i),v=(dark?rgb:Color16.rgb(Color16.pal(id)))[dark?[2,3,1,0][t]:t];a[i*4]=v[0];a[i*4+1]=v[1];a[i*4+2]=v[2];a[i*4+3]=out[i]&&!face?0:255}
   g.putImageData(d,0,0);urls.set(key,u=c.toDataURL())}
  return '<i class="fi '+(small?'sm ':'')+cls+'"'+(alt?' role="img" aria-label="'+alt+'"':'')+' style="background-image:url('+u+')"></i>'}
 // Dibujos de 9 puntos: moneda, candado, visto, flechas… `t` es el tono.
 const bits={check:['.......33','......333','.....333.','33..333..','333333...','.3333....','..33.....'],lock:['..33333..','.33...33.','.33...33.','333333333','333333333','3333.3333','3333.3333','333333333'],left:['....333','...333.','..333..','.333...','333....','.333...','..333..','...333.','....333'],right:['333....','.333...','..333..','...333.','....333','...333.','..333..','.333...','333....'],down:['333...333','.333.333.','..33333..','...333...']};
 function bit(id,t=3,cls=''){const key='.'+id+t;let u=urls.get(key),r=bits[id]||Pocket.tiny[id];if(!u){const c=document.createElement('canvas');c.width=r[0].length;c.height=r.length;const g=c.getContext('2d');r.forEach((s,y)=>[...s].forEach((v,x)=>{if(v==='.'||v==='0')return;g.fillStyle=T[v==='3'?t:Math.max(0,t-1)];g.fillRect(x,y,1,1)}));urls.set(key,u=c.toDataURL())}
  return '<i class="fb '+cls+'" style="--w:'+r[0].length+';--h:'+r.length+';background-image:url('+u+')"></i>'}

 // --- Piezas ---
 const esc=t=>String(t).replace(/"/g,'&quot;');
 const pips=(n,max)=>'<span class="fPips">'+Array.from({length:max},(_,k)=>'<i class="'+(k<n?'on':'')+'"></i>').join('')+'</span>';
 const bar=k=>'<span class="fMeter"><i style="width:'+Math.round(clamp(k,0,1)*100)+'%"></i></span>';
 const art=(kind,h,arg='',cls='')=>'<div class="fArt '+cls+'" style="--h:'+h+'"><canvas data-fort="'+kind+'" data-arg="'+arg+'" aria-hidden="true"></canvas></div>';
 const row=(o)=>'<button class="fRow '+(o.cls||'')+'" id="'+o.id+'">'+(o.icon?icon(o.icon):'')+'<b>'+o.text+'</b>'+(o.note?'<small>'+o.note+'</small>':'')+bit('right',2)+'</button>';
 const face=(id,rows,o={})=>{const x=starters.find(s=>s.id===id),newArt=Character16.portrait(id,rows,o.off||o.dark);if(newArt)return '<i class="fFace" style="--fh:'+rows+';--fc:0;background:url('+newArt+') 0 0/100% 100% no-repeat"></i>';return '<i class="fFace" style="--fh:'+rows+';--fc:'+Math.round((112-rows)*(id==='normal'?.72:id==='impact'?.55:.4))+';'+(id==='oliver'?'background:url('+kid(rows,o.dark)+') 0 0/100% 100% no-repeat':'--i:'+x.face+';--o:'+(o.off?1:0))+'"></i>'};
 // Oliver sobre los mismos rayos que los demás retratos.
 const kids={};function kid(h,dark){const k=h+!!dark;if(kids[k])return kids[k];const c=document.createElement('canvas');c.width=112;c.height=h;const g=c.getContext('2d');for(let y=0;y<h;y++)for(let x=0;x<112;x++){g.fillStyle=T[((Math.atan2(y-h*.55,x-56)/6.2832*9+9)%1)<.5?1:0];g.fillRect(x,y,1,1)}g.drawImage(Oliver.cut('retrato',dark?0:undefined),0,h<74?-Math.round((74-h)*.7):h-74);const u=c.toDataURL();if(Oliver.loaded())kids[k]=u;return u}
 // Cabecera: oro y Ajustes en las pantallas principales; Volver en las demás.
 const top=o=>o.back?'<header class="fBar"><button class="fBtn fBack" id="back">'+bit('left')+'Volver</button>'+(o.extra||(o.gold?purse():''))+'</header>':o.bare?'':'<header class="fBar">'+purse()+'<button class="fBtn" id="settings">'+icon(Chip.icon(),{small:true})+'Ajustes</button></header>';
 const purse=()=>'<span class="fGold" role="img" aria-label="'+Progress.bank+' monedas de oro">'+icon('coin',{small:true})+'<b>'+Progress.bank+'</b></span>';
 const tabs=[['home','Inicio','home'],['heroes','Héroes','damage'],['shop','Taller','metal'],['archive','Archivo','scroll']];
 const nav=on=>'<nav class="fNav" aria-label="Menús">'+tabs.map(([id,name,ic])=>'<button data-nav="'+id+'"'+(id==='shop'?' id="shopBtn"'+(id!==on&&Progress.teach()?' class="cue"':''):'')+(id===on?' aria-current="page"':'')+'>'+icon(ic,{small:true,dark:id===on})+'<span>'+name+'</span>'+(id==='shop'&&id!==on&&Progress.affordable()?'<u aria-label="Puedes mejorar algo">!</u>':'')+'</button>').join('')+'</nav>';
 const go={home:()=>showBoards(),heroes:()=>showArsenal(),shop:()=>Progress.shop(showBoards),archive:()=>archive()};

 /* Abre una pantalla. o: {title, tab (una de las cuatro principales), back, bare (sin cabecera), html, foot, gold, extra}.
    Si ya estaba abierta la misma, conserva el desplazamiento y no repite la entrada. */
 function open(id,o){
  const old=panel.querySelector('.fBody'),same=now===id&&!!old&&!o.fresh,scroll=same?old.scrollTop:0,focus=same&&document.activeElement?.closest?.('.fort')&&keyOf(document.activeElement);
  const was=now,deep=o.tab?ORDER[o.tab]:4,prev=was in ORDER?ORDER[was]:4,side=same||!old?'':deep>prev||was==='archive'&&!o.tab?'fromR':'fromL';
  Moments.reset();overlay.classList.remove('hidden','menuPanel','home');overlay.classList.add('fortOn');now=id;
  panel.innerHTML='<div class="fort f-'+id+'">'+top(o)+(o.title?'<div class="fHead">'+art('almenas',o.tall?46:40)+'<h2>'+o.title+'</h2></div>':'')+'<div class="fWrap '+side+'"><div class="fBody">'+o.html+(o.foot===false?'':'<div class="fFoot">'+art('ruinas',34)+'</div>')+'</div>'+'<div class="fMore">'+bit('down')+'</div>'+'</div>'+(o.tab?nav(o.tab):'')+'</div>';
  const body=panel.querySelector('.fBody');fit();body.scrollTop=scroll;body.onscroll=more;more();
  const q=(s,f)=>{const e=panel.querySelector(s);if(e)e.onclick=f};q('#back',()=>{tick_();o.back()});q('#settings',()=>{tick_();settings(o.tab?go[o.tab]:showBoards)});
  panel.querySelectorAll('[data-nav]').forEach(b=>b.onclick=()=>{if(b.getAttribute('aria-current')){body.scrollTo({top:0,behavior:calmMotion?'auto':'smooth'});return}tick_();go[b.dataset.nav]()});
  if(focus)panel.querySelector(focus)?.focus({preventScroll:true});
  if(!raf)raf=requestAnimationFrame(loop);return body}
 /* Momento de partida (nivel, cofre, reliquia, final): mismo marco, sin navegación. `top` es su escena y `foot`, los botones,
    siempre a la vista bajo el pulgar. No llama a Moments.reset: el respiro entre dos momentos sigue contando. */
 function stage(id,o){overlay.classList.remove('menuPanel','home');
  panel.innerHTML='<div class="fort fPlay f-'+id+'">'+(o.title?'<div class="fHead">'+art('almenas',40)+'<h2>'+o.title+'</h2></div>':'')+(o.top||'')+'<div class="fWrap"><div class="fBody">'+o.html+'</div><div class="fMore">'+bit('down')+'</div></div>'+(o.foot?'<footer class="fActs">'+o.foot+'</footer>':'')+'</div>';
  resume(id)}
 // Vuelve a poner en marcha lo que haya en el panel (al enseñarlo o al volver del Taller).
 function resume(id){now=id;overlay.classList.add('fortOn');const b=panel.querySelector('.fBody');fit();b.onscroll=more;more();if(!raf)raf=requestAnimationFrame(loop)}
 // Si no cabe, sobran los combos: sus iconos ya salen al lado.
 function trim(){const b=panel.querySelector('.fBody');for(const y of [...panel.querySelectorAll('.loadout .syn')].reverse()){if(b.scrollHeight<=b.clientHeight+1)break;y.remove()}more()}
 // Puntos de ancho de la pantalla.
 const width=()=>Math.max(1,Math.floor(panel.clientWidth/(parseFloat(getComputedStyle(game).getPropertyValue('--lp'))||1)+.05));
 const keyOf=e=>e.id?'#'+e.id:Object.entries(e.dataset).slice(0,1).map(([k,v])=>'[data-'+k+'="'+v+'"]')[0];
 const tick_=()=>{beginAudio();sound(740,.03,.04)};
 function more(){const b=panel.querySelector('.fBody');if(b)b.parentNode.classList.toggle('more',b.scrollTop+b.clientHeight<b.scrollHeight-6)}
 // Al salir a una pantalla que no es de este sistema (partida, cofre, final) se quita el fondo.
 // Se llama también a mano antes de medir otra pantalla: el observador llega un instante tarde.
 function leave(){if(!panel.querySelector('.fort')){overlay.classList.remove('fortOn');now=''}}
 new MutationObserver(leave).observe(panel,{childList:true});
 new ResizeObserver(()=>{if(now){fit();more()}}).observe(panel);

 // Los dibujos ocupan justo su hueco, a un punto por píxel. --tap: 44 px de dedo en píxeles de la consola.
 function fit(){const lp=parseFloat(getComputedStyle(game).getPropertyValue('--lp'))||1;panel.style.setProperty('--tap',clamp(Math.ceil(44/lp),30,46));panel.querySelector('.fort')?.classList.toggle('roomy',panel.clientWidth/lp>=304);
  for(const c of panel.querySelectorAll('canvas[data-fort]')){const p=c.parentNode,w=Math.max(1,Math.floor(p.clientWidth/lp+.05)),h=Math.max(1,Math.floor(p.clientHeight/lp+.05));if(c.width!==w||c.height!==h){c.width=w;c.height=h;c.style.width=w*lp+'px';c.style.height=h*lp+'px'}c.dataset.on=''}seen=0}
 function loop(ts){raf=0;if(!now||overlay.classList.contains('hidden')||!panel.querySelector('.fort'))return;raf=requestAnimationFrame(loop);const n=Math.floor(ts/83);if(n===seen)return;seen=n;
  for(const c of panel.querySelectorAll('canvas[data-fort]')){const k=c.dataset.fort,live=!still.has(k)&&!calmMotion;if(c.dataset.on==='1'&&!live)continue;const ok=draw[k](c.getContext('2d'),c.width,c.height,calmMotion?0:n/12,c.dataset.arg);c.dataset.on=ok===false?'':'1'}}

 // --- Dibujos ---
 const B=(g,t,x,y,w,h)=>{g.fillStyle=T[t]||t;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))},rnd=n=>{const v=Math.sin(n*91.7+3)*43758.5;return v-Math.floor(v)};
 // Sillar: canto claro arriba, sombra abajo y a la derecha.
 const stone=(g,x,y,w,h,t)=>{B(g,0,x,y,w,h);B(g,t,x+1,y+1,w-2,h-2);B(g,Math.min(3,t+1),x+1,y+1,w-2,1);B(g,Math.max(0,t-1),x+w-2,y+2,1,h-3);if(h>6)B(g,Math.max(0,t-1),x+2,y+h-2,w-4,1)};
 const wall=(g,x,y,w,h,k=0)=>{for(let r=0,q=y;q<y+h;q+=8,r++)for(let u=x-(r%2?8:0);u<x+w;u+=16){const a=Math.max(x,u),b=Math.min(x+w,u+16),z=Math.min(8,y+h-q);if(b-a>3&&z>2)stone(g,a,q,b-a,z,rnd(u*3+q*7+k)>.62?2:1)}};
 // Fila de almenas con su cornisa.
 const merlons=(g,x,y,w)=>{const n=Math.max(1,Math.round(w/14)),s=w/n;for(let i=0;i<n;i++){const a=Math.round(x+i*s),b=Math.round(x+(i+1)*s)-5;stone(g,a+2,y,b-a+1,8,2);B(g,3,a+3,y+1,b-a-1,2)}B(g,0,x,y+6,w,6);B(g,2,x,y+7,w,4);B(g,3,x,y+7,w,1)};
 const flag=(g,x,y,t,d=1)=>{B(g,2,x,y,1,24);B(g,3,x-1,y-1,3,2);for(let i=0;i<15;i++){const s=Math.round(Math.sin(t*3-i*.5)*1.4*(i/15)),h=i>11?8-(i-11)*2:10;B(g,i%6<3?'#ea6c57':'#c04b4c',x+d*(i+1),y+2+s,1,h);if(i>4&&i<9)B(g,'#ffe08e',x+d*(i+1),y+5+s,1,3)}};
 const cloud=(g,x,y,t)=>{B(g,t,x,y+4,34,3);B(g,t,x+5,y+2,22,3);B(g,t,x+10,y,11,3)};
 const sky=(g,w,h,t)=>{for(let i=0;i<22;i++)if(calmMotion||Math.sin(t*1.1+i*2.3)>-.6)B(g,i%4?1:2,rnd(i)*w,rnd(i+50)*h*.8,1+(i%6<1),1+(i%6<1))};
 const tower=(g,x,y,w,h,t)=>{B(g,0,x-1,y,w+2,h);B(g,2,x,y,w,h);for(let q=y+16,r=0;q<y+h;q+=8,r++)for(let u=x+(r%2?3:9);u<x+w-9;u+=14)if(rnd(u+q*5)>.35)B(g,1,u,q,8,1);B(g,3,x,y,2,h);B(g,1,x+w-6,y,6,h);merlons(g,x-4,y-4,w+8);
  B(g,1,x+2,y+8,w-4,2);const c=x+(w>>1);B(g,0,c-4,y+20,8,15);B(g,0,c-3,y+18,6,2);const lit=calmMotion||Math.sin(t*2+x)>-.85;B(g,lit?'#f8b840':'#b4582f',c-2,y+21,4,12);B(g,0,c-2,y+26,4,1)};
 const gate=(g,c,b,r,h)=>{for(let i=0;i<h;i++){const k=i<r?Math.sqrt(r*r-(r-i)**2):r,q=Math.round(k);B(g,3,c-q-4,b-h+i-3,q*2+8,1);B(g,0,c-q-1,b-h+i,q*2+2,1)}for(let x=-r+4;x<r;x+=7)for(let i=4;i<h;i++){const k=i<r?Math.sqrt(r*r-(r-i)**2):r;if(Math.abs(x)<k-1)B(g,2,c+x,b-h+i,2,1)}for(let y=b-h+9;y<b;y+=8){const i=y-b+h,k=Math.round(i<r?Math.sqrt(r*r-(r-i)**2):r)-2;B(g,1,c-k,y,k*2,2)}};
 const torch=(g,x,y,t)=>{const n=calmMotion?0:Math.floor(t*5+x)%2;B(g,0,x-3,y+3,6,9);B(g,2,x-2,y+4,4,2);B(g,2,x-1,y+6,2,5);B(g,0,x-4,y-7,8,11);B(g,'#e8842f',x-2,y-3,4,6);B(g,'#f8b840',x-1,y-5,2,6);B(g,'#fff2cf',x-1,y-1,2,3);B(g,'#fbdf55',x-n,y-6,1,2)};
 const logo=new Image();logo.src='./pocket-logo.webp';
 const ivy=(g,x,y,n,k)=>{for(let i=0;i<n;i++){const a=x+Math.round((rnd(i+k)-.5)*9),b=y+i*3;B(g,0,a-1,b-1,6,5);B(g,i%3?'#2f6150':'#4b8850',a,b,4,3);B(g,i%3?'#4b8850':'#7dbb46',a,b,2,1)}};
 const still=new Set(['almenas','ruinas','tumba']);
 const draw={
  // Título: una almena de lado a lado que sube en las esquinas.
  almenas(g,w,h){B(g,0,0,0,w,h);const y=h-12;for(const s of [0,1])for(let i=2;i>=0;i--){const top=[4,12,20][i],u=s?w-(i+1)*17:i*17;for(let q=top,r=0;q<y;q+=8,r++){const z=Math.min(8,y-q+2);if(r%2){stone(g,u,q,9,z,1);stone(g,u+9,q,8,z,i?1:2)}else stone(g,u,q,17,z,r?1:2)}B(g,3,u+1,top+1,15,1)}merlons(g,0,y,w)},
  ruinas(g,w,h){g.clearRect(0,0,w,h);for(let i=0;i*16<w;i++){const e=Math.min(i,Math.ceil(w/16)-1-i),q=e<1?30:e<2?22:e<3?14:rnd(i+w)>.55?16:9;wall(g,i*16,h-q+5,16,q-5,i);stone(g,i*16+1,h-q,13,7,2);B(g,3,i*16+2,h-q+1,11,1)}},
  // Inicio: el castillo del jugador con el logotipo delante.
  portada(g,w,h,t){B(g,0,0,0,w,h);sky(g,w,h,t);const c=w>>1,L=190,lh=110,spare=Math.max(0,h-lh),ly=Math.min(34,Math.round(spare*.2)),wy=ly+lh-14+(spare>90?8:0),tw=clamp(Math.round((w-L)/2)-5,26,44),deep=h-wy;
   if(spare>90){const x=w-34;for(let y=-9;y<=9;y++){const k=Math.round(Math.sqrt(81-y*y));B(g,3,x-k,ly+4+y,k*2,1)}for(let y=-8;y<=8;y++){const k=Math.round(Math.sqrt(64-y*y));B(g,0,x-5-k,ly+1+y,k*2,1)}}
   const m=x=>((x%(w+60))+w+60)%(w+60)-40;cloud(g,m(t*2.2+20),ly+6,1);cloud(g,m(t*1.4+w*.72),ly+22,1);
   wall(g,0,wy+10,w,deep-10);merlons(g,0,wy,w);
   for(const s of [0,1]){const x=s?w-tw-5:5,y=ly+58;flag(g,x+(tw>>1),y-29,t+s,s?-1:1);tower(g,x,y,tw,h-y,t+s*2);if(h-y>150){const z=x+(tw>>1);B(g,0,z-4,y+82,8,15);B(g,0,z-3,y+80,6,2);B(g,'#f8b840',z-2,y+83,4,12);B(g,0,z-2,y+88,4,1)}}
   // El portón crece con el sitio que haya.
   if(deep>40){const gh=Math.min(92,deep-18),r=Math.min(32,gh-8);gate(g,c,h,r,gh);const hang=clamp(deep-50,14,46);if(deep>52)for(const s of [-1,1]){const x=c+s*Math.max(52,r+24),y=wy+17;B(g,0,x-10,y-3,20,3);B(g,2,x-10,y-3,20,1);B(g,0,x-9,y,18,hang+10);B(g,'#c04b4c',x-8,y,16,hang);B(g,'#ea6c57',x-8,y,2,hang);for(let i=0;i<8;i++)B(g,'#c04b4c',x-8+i,y+hang+i,16-i*2,1);B(g,'#ffe08e',x-1,y+5,3,hang-5);B(g,'#ffe08e',x-5,y+10,11,3);if(hang>30){B(g,'#f8b840',x-8,y+2,16,1);B(g,'#f8b840',x-6,y+hang-4,12,1)}}
    for(const s of [-1,1])torch(g,c+s*(r+9),h-Math.min(gh-8,46),t)}
   if(!logo.complete||!logo.naturalWidth)return false;g.imageSmoothingEnabled=false;
   // Borde oscuro de dos puntos para despegar el logotipo de la piedra.
   g.drawImage(halo(),c-L/2-3,ly-3);g.drawImage(Color16.crop(logo,0,0,logo.naturalWidth,logo.naturalHeight,Color16.ramps.gold),c-L/2,ly)},
  // Reliquia: una cripta con dos columnas y la luz que cae desde arriba.
  santuario(g,w,h,t){B(g,0,0,0,w,h);const c=w>>1;for(let y=0;y<h-9;y++){const k=46+Math.round(y*.75);B(g,1,c-k,y,k*2,1)}for(let i=0;i<9;i++){const y=calmMotion?i*9:(i*17+t*5)%(h-12);B(g,2,c+(rnd(i)-.5)*(80+y),y,1,1)}
   wall(g,0,0,w,8);B(g,0,0,8,w,2);for(const s of [0,1]){const x=s?w-29:1;stone(g,x,8,28,7,1);stone(g,s?x+9:x,15,19,6,1);torch(g,s?w-24:23,h-23,t)}
   wall(g,0,h-9,w,9);B(g,3,0,h-10,w,1)},
  // Taller: el mismo castillo de la partida, que crece con lo comprado.
  castillo(g,w,h,t){B(g,0,0,0,w,h);Pocket.castle(g,w,0,h+9,t,calmMotion,Progress.castle);merlons(g,0,h-12,w)},
  // Lápida de una partida. La mejor usa la lápida pintada de su héroe.
  tumba(g,w,h,t,i){return Graves.stone(g,w,h,+i)},
 };
 let halo_;function halo(){if(halo_)return halo_;const c=document.createElement('canvas');c.width=196;c.height=116;const g=c.getContext('2d');for(let y=0;y<=6;y++)for(let x=0;x<=6;x++)if(Math.abs(x-3)+Math.abs(y-3)<5)g.drawImage(logo,x,y);g.globalCompositeOperation='source-in';g.fillStyle=T[0];g.fillRect(0,0,196,116);return halo_=c}

 // --- Archivo ---
 function archive(){state='menu';const done=Progress.won+'/'+Progress.total,ready=Saga.album().length;
  const card=(id,ic,name,note)=>'<button class="fCard" id="'+id+'">'+icon(ic)+'<b>'+name+'</b><small>'+note+'</small></button>';
  open('archive',{title:'ARCHIVO',tab:'archive',html:'<div class="fGrid two big">'+card('goalBtn','flag','Misiones','3 activas')+card('bookBtn','skull','Bestiario',Book.seen+'/'+Book.total)+card('unlockMenu','trophy','Trofeos',done)+card('graveBtn','ghost','Tumbas',Graves.list.length+' de 6')+'</div>'+row({id:'diaryBtn',icon:'clock',text:'Partidas',note:'dónde caes'})+(ready?row({id:'albumBtn',icon:'amulet',text:'Recuerdos',note:ready+'/5'}):'')});
  const q=(id,f)=>{const e=panel.querySelector('#'+id);if(e)e.onclick=()=>{tick_();f()}};q('goalBtn',()=>Goals.show(archive));q('bookBtn',()=>Book.show(0));q('unlockMenu',()=>Progress.hall(archive));q('graveBtn',()=>Graves.show(archive));q('diaryBtn',()=>Diary.show(archive));q('albumBtn',()=>Scene.album(archive))}

 // --- Ajustes ---
 const pick=(id,ic,name,value)=>'<div class="fPick" id="'+id+'">'+icon(ic)+'<b>'+name+'</b><span><button data-step="-1" aria-label="'+name+': anterior">'+bit('left')+'</button><output aria-live="polite">'+value+'</output><button data-step="1" aria-label="'+name+': siguiente">'+bit('right')+'</button></span></div>';
 const options=all=>pick('soundBtn',Chip.icon(),'Sonido',Chip.label())+(all&&Feel.can?pick('buzzBtn','smash','Vibrar',Feel.on?'Sí':'No'):'')+pick('gainBtn','swipe','Control',gains[gainIndex].name);
 // Sonido y sensibilidad, con flechas. Valen para Ajustes y para la pausa.
 function bindOptions(again){const on=(id,f)=>panel.querySelectorAll('#'+id+' button').forEach(b=>b.onclick=()=>{f(+b.dataset.step);again()});
  on('soundBtn',d=>{Chip.setMode((Chip.mode+d+3)%3);muted=Chip.mode===2});on('buzzBtn',()=>{Feel.toggle();tick_()});on('gainBtn',d=>{gainIndex=(gainIndex+d+gains.length)%gains.length;try{localStorage.setItem('toy-attack-gain',gainIndex)}catch{}tick_()})}
 function settings(back){state='menu';const again=()=>settings(back);
  open('settings',{title:'AJUSTES',back,html:options(1)+'<button class="fRow" id="storyBtn" aria-pressed="'+Narrative.on+'">'+icon('scroll')+'<b>Diálogos</b><em>'+(Narrative.on?'Sí':'No')+'</em></button>'+'<div class="fGrid two"><button class="fBtn wide" id="guideBtn">'+icon('flag',{small:true})+'Cómo jugar</button><button class="fBtn wide" id="saveBtn">'+icon('metal',{small:true})+'Copia</button></div><hr>'+row({id:'resetBtn',icon:'skull',text:'Borrar progreso',cls:'danger'})+'<p class="fTip">Pocket Siege · '+VERSION+'</p>'});
  bindOptions(again);const q=(s,f)=>panel.querySelector(s).onclick=f;q('#storyBtn',()=>{Narrative.toggle();tick_();again()});q('#guideBtn',()=>{tick_();Coach.guide(again)});q('#saveBtn',()=>{tick_();Backup.show(again)});q('#resetBtn',()=>{tick_();ask({title:'¿Borrar todo?',text:'Pierdes el oro, el Taller, los trofeos, los héroes, las misiones, el bestiario, las tumbas, la historia y el récord. No se puede deshacer.',no:'No, volver',yes:'Sí, borrar todo'},()=>{resetGame();showBoards()})})}
 // Pregunta por encima de la pantalla actual. La opción segura es la grande.
 function ask(o,yes){const f=panel.querySelector('.fort'),last=document.activeElement,d=document.createElement('div');d.className='fAsk';d.innerHTML='<div role="alertdialog" aria-modal="true" aria-label="'+esc(o.title)+'">'+icon('skull')+'<h3>'+o.title+'</h3><p>'+o.text+'</p><button class="fGo" id="keep">'+o.no+'</button><button class="fBtn wide" id="wipe">'+o.yes+'</button></div>';f.append(d);for(const e of f.children)if(e!==d)e.inert=true;
  const shut=()=>{d.remove();for(const e of f.children)e.inert=false;last?.focus?.({preventScroll:true})};d.querySelector('#keep').onclick=()=>{tick_();shut()};d.querySelector('#wipe').onclick=yes;d.onkeydown=e=>{if(e.key==='Escape')shut()};d.querySelector('#keep').focus({preventScroll:true})}

 // --- Estilos ---
 const css=`
#overlay.fortOn{background:#211d36!important}
.fortOn .panel.panel{padding:0;background:#211d36;color:#fff2cf;display:block;overflow:hidden}
.fort{position:relative;height:100%;display:flex;flex-direction:column;text-align:left;font-size:8p;line-height:11p;--line:#a6a6b9}
@ .fort i,@ .fort em{font-style:normal}
@ .fi{display:block;flex:none;width:36p;height:36p;background-size:100% 100%;image-rendering:pixelated}@ .fi.sm{width:18p;height:18p}
@ .fb{display:block;flex:none;width:calc(var(--lp)*var(--w));height:calc(var(--lp)*var(--h));background-size:100% 100%;image-rendering:pixelated}
@ .fort button{margin:0;min-height:0;width:auto;color:#fff2cf;font-size:8p;line-height:11p;text-align:left;-webkit-tap-highlight-color:transparent;touch-action:manipulation}
@ .fort button.dWorld{display:flex;align-items:center;gap:6p;min-height:48p;padding:4p 8p}@ .fort .dWorld>span{flex:1;display:block;min-width:0}@ .fort .dWorld>span b,@ .fort .dWorld>span small{display:block;grid-area:auto}@ .fort .dWorld .fi{position:static;flex:none;margin:0}@ .fort button.dWorld.on{--line:#fff2cf;--fill:#54546f;min-height:60p}@ .fort .dWorld.on small{color:#fff2cf}
@ .fort .dIn{font-size:max(16px,8p);line-height:1.3;height:64p}@ .dIn::placeholder{color:#a6a6b9}@ .fort #fresh{display:block;text-align:center;padding:5p}@ .fort #fresh span,@ .fort #fresh small{display:block}@ .fort .fClue{display:grid}@ .fort .fClue small{color:#fff2cf}
@ .dTop{text-align:center;padding:4p}@ .dTop small{display:block}@ .dTop b{display:block;font-size:32p;line-height:34p}
@ .dRow{display:flex;align-items:center;justify-content:space-between;gap:6p;margin:3p 4p}@ .dRow small{min-width:26p;color:#fff2cf}@ .dRow .fMeter{flex:1}@ .dText{width:100%;height:90p;box-sizing:border-box;background:#54546f;color:#fff2cf;border:0;font:400 8p/11p "Toy Pixel 8",monospace;user-select:text;-webkit-user-select:text}
@ .fort b{font-family:"Toy Pixel 16";font-size:16p;line-height:18p}@ .fort small{font-size:8p;line-height:11p;color:#a6a6b9}
/* Marco de piedra: línea de 2 píxeles con las esquinas cortadas. */
@ .fRow,@ .fCard,@ .fCell,@ .fPick,@ .fBtn,@ .fNote,@ .fort .fBox{border:0;margin:2p;color:#fff2cf;background:linear-gradient(var(--line),var(--line)) 0 0/2p 2p no-repeat,linear-gradient(var(--line),var(--line)) 100% 0/2p 2p no-repeat,linear-gradient(var(--line),var(--line)) 0 100%/2p 2p no-repeat,linear-gradient(var(--line),var(--line)) 100% 100%/2p 2p no-repeat,var(--fill,#211d36);box-shadow:0 -2p 0 var(--line),0 2p 0 var(--line),-2p 0 0 var(--line),2p 0 0 var(--line);transition:transform .09s ease-out}
@ .fort button.fRow,@ .fort button.fCard,@ .fort button.fCell,@ .fort button.fBtn{margin:2p}
@ .fort button.fBox:active,@ .fort button.fRow:active,@ .fort button.fCard:active,@ .fort button.fCell:not(:disabled):active,@ .fort button.fBtn:active{--fill:#54546f;--line:#fff2cf;transform:translateY(2p);box-shadow:0 -2p 0 var(--line),0 2p 0 var(--line),-2p 0 0 var(--line),2p 0 0 var(--line)}
@ .fort button.fRow:disabled,@ .fort button.fBtn:disabled{background:linear-gradient(var(--line),var(--line)) 0 0/2p 2p no-repeat,linear-gradient(var(--line),var(--line)) 100% 0/2p 2p no-repeat,linear-gradient(var(--line),var(--line)) 0 100%/2p 2p no-repeat,linear-gradient(var(--line),var(--line)) 100% 100%/2p 2p no-repeat,var(--fill,#211d36);box-shadow:0 -2p 0 var(--line),0 2p 0 var(--line),-2p 0 0 var(--line),2p 0 0 var(--line)}@ .fort [hidden]{display:none!important}
@ .fort button:focus-visible{outline:2p solid #fff2cf;outline-offset:3p}
/* Acción principal: la única pieza clara y grande de cada pantalla. */
@ .fort button.fGo{position:relative;text-align:center;display:flex;align-items:center;justify-content:center;gap:8p;width:auto;margin:5p;min-height:calc(var(--lp)*(var(--tap,40) + 6));padding:2p 8p 5p;border:0;color:#211d36;background:linear-gradient(#e5b55d,#e5b55d) 0 0/100% calc(100% - 4p) no-repeat,#976044;box-shadow:0 -2p 0 #211d36,0 2p 0 #211d36,-2p 0 0 #211d36,2p 0 0 #211d36,0 -4p 0 #fff2cf,0 4p 0 #fff2cf,-4p 0 0 #fff2cf,4p 0 0 #fff2cf,-2p -2p 0 #fff2cf,2p -2p 0 #fff2cf,-2p 2p 0 #fff2cf,2p 2p 0 #fff2cf;font-family:"Toy Pixel 16";font-size:16p;line-height:20p;transition:transform .09s ease-out}
@ .fort button.fGo:active{transform:translateY(2p);background:#a6a6b9}
@ .fort button.fGo.huge{font-family:"Toy Pixel 32";font-size:32p;line-height:36p}@ .fGo>.fb:last-child{position:absolute;right:10p;animation:fNudge 1.1s steps(2) infinite}
@keyframes fNudge{50%{transform:translateX(3p)}}
@ .fBtn{display:flex;align-items:center;justify-content:center;gap:5p;padding:0 8p;height:calc(var(--lp)*(var(--tap,40) - 8))}@ .fort .fBtn.wide{height:calc(var(--lp)*(var(--tap,40) - 4));width:auto}
/* La zona que se toca llega a los 44 px aunque el botón se dibuje más bajo. */
@ .fBar .fBtn{position:relative}@ .fBar .fBtn::after{content:"";position:absolute;inset:-6p -6p -6p -6p}
.fBar{flex:none;display:flex;align-items:center;justify-content:space-between;padding:3p 6p 0;min-height:calc(var(--lp)*(var(--tap,40) - 1));position:relative;z-index:2}
@ .fGold{display:flex;align-items:center;gap:5p;padding-left:2p}@ .fGold b{line-height:18p}
.fHead{position:relative;flex:none}@ .fHead h2{position:absolute;inset:0 0 auto;margin:0;height:28p;display:flex;align-items:center;justify-content:center;color:#fff2cf;font-family:"Toy Pixel 16";font-size:16p;line-height:20p;text-align:center}
.fArt{flex:none;position:relative;height:calc(var(--lp)*var(--h));overflow:hidden}.fArt.grow{flex:1 1 auto;min-height:calc(var(--lp)*var(--h));height:0}.fArt canvas{position:absolute;left:0;top:0;image-rendering:pixelated;touch-action:pan-y}
.fWrap{position:relative;overflow:hidden;flex:1;min-height:0;display:flex}
.fBody{flex:1;min-width:0;display:flex;flex-direction:column;gap:4p;padding:6p 6p 0;overflow:hidden auto;overscroll-behavior:contain;touch-action:pan-y;scrollbar-width:none}.fBody::-webkit-scrollbar{display:none}.fBody>*{flex:none}
.fFoot{flex:1 0 0!important;min-height:4p;margin:0 -6p;overflow:hidden;display:flex;flex-direction:column;justify-content:flex-end;max-height:none}.fFoot .fArt{flex:none}
.fMore{position:absolute;inset:auto 0 0;height:12p;display:flex;align-items:center;justify-content:center;background:#211d36;box-shadow:0 -1p 0 #54546f;visibility:hidden;pointer-events:none}.fMore .fb{animation:fDrop 1.2s steps(2) infinite}.fWrap.more .fMore{visibility:visible}@keyframes fDrop{50%{transform:translateY(-2p)}}
/* Navegación inferior. */
.fNav{flex:none;display:grid;grid-template-columns:repeat(4,1fr);gap:2p;padding:2p;background:linear-gradient(#a6a6b9,#a6a6b9) 0 0/100% 1p no-repeat,#211d36;height:calc(var(--lp)*(var(--tap,40) + 8))}
@ .fort .fNav button{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1p;padding:0;border:0;background:#54546f;box-shadow:inset 0 -2p 0 #211d36,inset 0 1p 0 #a6a6b9;width:auto;text-align:center}
@ .fort .fNav button:active{background:#a6a6b9;color:#211d36}@ .fort .fNav button[aria-current]{background:#fff2cf;color:#211d36;box-shadow:inset 0 -3p 0 #a6a6b9}
@ .fort .fNav .fi{transition:transform .12s ease-out}@ .fort .fNav button:active .fi{transform:translateY(-2p)}@ .fort .fNav button[aria-current] .fi{animation:fHop .32s ease-out}@keyframes fHop{40%{transform:translateY(-5p)}75%{transform:translateY(1p)}}
/* Móvil tumbado: la consola queda estrecha y los cuatro nombres no caben; se quedan los iconos. */@media (orientation:landscape) and (max-height:480px){@ .fort .fNav span{display:none}@ .fort .fNav button{min-width:0}@ .fort div.fPick{grid-template-columns:32p 1fr}@ .fort .fPick>b{display:none}@ .fort .fPick>span{justify-self:center;width:98p}}@ .fort .fNav u{position:absolute;right:4p;top:3p}@ .fort .fNav u,@ .fort .fBang{width:11p;height:11p;background:#fff2cf;color:#211d36;text-decoration:none;text-align:center;line-height:11p;animation:fNew 1.4s steps(1) infinite}@keyframes fNew{70%{transform:translateY(-1p)}}
/* Entrada de cada pantalla: el contenido llega desde el lado hacia el que se va. */
.fWrap.fromR .fBody{animation:fR .2s cubic-bezier(.2,.8,.3,1)}.fWrap.fromL .fBody{animation:fL .2s cubic-bezier(.2,.8,.3,1)}@keyframes fR{from{transform:translateX(56p)}}@keyframes fL{from{transform:translateX(-56p)}}
/* Filas, tarjetas y casillas. */
@ .fRow,@ .fPick{display:grid;grid-template-columns:36p 1fr auto auto;align-items:center;gap:6p;padding:2p 8p 2p 4p;min-height:calc(var(--lp)*var(--tap,40));width:auto}@ .fPick{padding-right:2p;grid-template-columns:36p 1fr auto}
@ .fRow em{font-size:8p;background:#fff2cf;color:#211d36;padding:4p 7p}@ .fRow[aria-pressed=false] em{background:#54546f;color:#fff2cf}
@ .fort .fPick{grid-template-columns:32p 1fr 98p;gap:3p;padding:2p 0 2p 2p}@ .fPick .fi{margin-left:-2p}
/* Media zona para cada flecha, valor incluido: se acierta sin mirar. */
@ .fPick span{position:relative;display:flex;align-items:center;justify-content:center;align-self:stretch}@ .fPick output{position:relative;z-index:1;pointer-events:none;width:58p;text-align:center;background:#fff2cf;color:#211d36;padding:6p 0;font-size:8p}@ .fort .fPick button{position:absolute;top:0;bottom:0;left:0;width:50%;display:flex;align-items:center;padding:0 5p;border:0;background:none;box-shadow:none}@ .fort .fPick button:last-child{left:50%;justify-content:flex-end}@ .fort .fPick button:active .fb{transform:translateX(-2p)}@ .fort .fPick button:last-child:active .fb{transform:translateX(2p)}
.fGrid.three{grid-template-columns:repeat(3,minmax(0,1fr))}@ .fort b.slim{font-family:"Toy Pixel 8";font-size:8p}@ .fort .fi.mid{margin:20p auto 6p}@ .fort button:disabled{opacity:1}@ .fort .fBtn:disabled{--line:#54546f;color:#54546f}@ .fort .fBtn:disabled .fb{opacity:.3}@ .fort hr{width:100%;border:0;height:6p;margin:0}@ .fort .danger{--line:#54546f}
.fGrid{display:grid;gap:4p}.fGrid.two{grid-template-columns:repeat(2,minmax(0,1fr))}
@ .fort button.fCard{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3p;width:auto;min-height:88p;padding:5p 0;text-align:center}@ .fort .fCard b{font-family:"Toy Pixel 8";font-size:8p;line-height:12p}@ .fort.roomy .fCard b{font-family:"Toy Pixel 16";font-size:16p;line-height:18p}
@ .f-archive .fGrid.big{flex:0 1 250p;grid-auto-rows:1fr}
@ .fort p.fTip{color:#a6a6b9;margin:4p 0;text-align:center;font-size:8p;line-height:11p}
@ .fPips{display:flex;gap:3p}@ .fPips i{width:7p;height:5p;box-shadow:inset 0 0 0 1p #a6a6b9}@ .fPips i.on{background:#fff2cf;box-shadow:none}
@ .fMeter{display:block;height:8p;box-shadow:inset 0 0 0 1p #a6a6b9;padding:2p}@ .fMeter i{display:block;height:100%;background:#fff2cf}
@ .fFace{display:block;flex:none;width:112p;height:calc(var(--lp)*var(--fh));background-image:var(--color-icons,url(./pocket-icons.webp));background-repeat:no-repeat;background-size:432p 548p;background-position:calc(var(--lp)*-112*var(--i)) calc(var(--lp)*(-324 - 112*var(--o) - var(--fc,0)));image-rendering:pixelated}
/* Inicio */
.f-home .fBody{padding-top:0}.f-home .fArt{margin:0 -6p}
@ .fort button.fHero{display:grid;grid-template-columns:112p 1fr auto;padding:0 8p 0 0;gap:8p;min-height:0;overflow:hidden}@ .fort button.fHero{height:auto}@ .fHero span small,@ .fHero span b{display:block}
@ .fort .fStat.fCell{flex-direction:row;align-items:center;justify-content:center;gap:7p;min-height:33p;padding:1p 2p;text-align:left;--line:#54546f}@ .fStat small,@ .fStat b{display:block}
/* Héroes */
@ .fort button.heroCard{display:grid;grid-template-columns:112p 1fr;gap:8p;padding:0;align-items:center;overflow:hidden;min-height:0;width:auto;background-color:#211d36;color:#fff2cf;position:relative}@ .fort .heroCard small{color:#a6a6b9}@ .fort .heroCard .pow{gap:4p;margin-top:3p;display:flex;align-items:center}@ .fort .heroCard .pow small{color:#fff2cf}@ .fort .heroCard strong{font-family:"Toy Pixel 16";font-size:16p;line-height:18p;color:#fff2cf}@ .fort .heroCard strong::before{content:none}
@ .fort .heroCard.on{--line:#fff2cf;--fill:#54546f;box-shadow:0 -2p 0 #fff2cf,0 2p 0 #fff2cf,-2p 0 0 #fff2cf,2p 0 0 #fff2cf,inset 0 0 0 1p #fff2cf}@ .fort .heroCard.on small{color:#fff2cf}@ .fort .heroCard:disabled{--line:#54546f;opacity:1}@ .fort .heroCard .fMark{position:absolute;right:6p;bottom:6p;width:15p;height:15p;display:flex;align-items:center;justify-content:center;box-shadow:inset 0 0 0 2p #a6a6b9}@ .fort .heroCard.on .fMark{background:#fff2cf;box-shadow:none}@ .fort .heroCard.picked{animation:fPick .28s ease-out}@ .fort .heroCard.picked .fFace{animation:fFlash .28s steps(1)}@keyframes fPick{35%{transform:scale(1.03)}70%{transform:scale(.99)}}@keyframes fFlash{0%{filter:invert(1)}40%{filter:none}}
@ .heroCard .fMeter{margin:4p 28p 0 0}
/* Taller */
/* Primera compra: lo que hay que tocar late. */
@ .fort button.cue{--line:#fff2cf;animation:fCue 1s steps(1) infinite}@ .fort .fBtn.cue{--fill:#fff2cf;color:#211d36}@ .fort .cue .fb{animation:fNudge 1s steps(2) infinite}@ .fort .fNav button.cue{box-shadow:inset 0 0 0 2p #fff2cf}@ .fort .fNav button.cue{animation:fCueNav 1s steps(1) infinite}@keyframes fCue{50%{--line:#a6a6b9}}@keyframes fCueNav{50%{box-shadow:inset 0 0 0 2p #a6a6b9}}@ .fort .ware.cue{--fill:#54546f}@ .fort .fTeach.pick~.ware:not(.cue):not(:disabled){--line:#54546f}@ .fort .fTeach.pick~.ware:not(.cue):not(:disabled) em{background:none;color:#fff2cf;box-shadow:inset 0 0 0 1p #a6a6b9}
@ .fort .fTeach{margin-bottom:6p}
.f-shop .fArt{margin:-6p -6p 0}.f-shop .fHead .fArt{margin:0}
@ .fort button.ware{display:grid;grid-template-columns:36p minmax(0,1fr) auto;gap:0 6p;align-items:center;padding:3p 4p!important;min-height:44p;opacity:1}@ .fort button.ware span{display:block}@ .fort .ware small{padding:0!important;color:#fff2cf;display:block}@ .fort .ware .fPips{display:flex;margin-top:2p}
@ .fort .ware em{position:static;display:flex;align-items:center;justify-content:center;gap:4p;min-width:56p;height:30p;background:#fff2cf;color:#211d36;font-size:8p}@ .fort .ware:disabled{--line:#54546f;background-color:#211d36;color:#fff2cf}@ .fort .ware:disabled em{background:none;color:#a6a6b9;box-shadow:inset 0 0 0 1p #54546f}@ .fort .ware[data-full]{--fill:#54546f;--line:#54546f}@ .fort .ware[data-full] em{box-shadow:none;color:#fff2cf}@ .fort .ware.bought{animation:fPick .28s ease-out}@ .fort .ware.bought .fPips i.on:last-of-type{animation:fFlash .3s steps(2) 2}
/* Misiones */
@ .fort .goal{display:grid;grid-template-columns:36p minmax(0,1fr) auto;gap:6p;align-items:center;padding:8p 6p 8p 4p}@ .goal span,@ .goal small,@ .goal b{display:block}@ .fort .goal b{font-family:"Toy Pixel 8";font-size:8p;line-height:11p;color:#fff2cf}@ .goal .fMeter{margin:5p 0 3p}@ .goal em{display:flex;flex-direction:column;align-items:center;gap:3p;padding:6p;min-width:36p;box-shadow:inset 0 0 0 1p #a6a6b9}@ .goal.ok{--line:#fff2cf;--fill:#54546f}
/* Bestiario y trofeos */
@ .fort .turn{display:grid;grid-template-columns:44p 1fr 44p;gap:4p;margin:0}@ .fort .turn b{background:#fff2cf;color:#211d36;text-align:center;align-self:stretch;display:flex;align-items:center;justify-content:center}@ .fort .turn button.fBtn{padding:0;width:auto;height:calc(var(--lp)*(var(--tap,40) - 3));min-height:0}
@ .fort .fCell{position:relative;overflow:hidden;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;padding:0 0 3p;width:auto;color:#fff2cf;text-align:center;font-size:8p;line-height:10p;--line:#a6a6b9}@ .fort .fCell.off{--fill:#54546f;--line:#54546f;color:#211d36}@ .fort .fCell.pick{--line:#fff2cf;--fill:#54546f}@ .fCell .fig{margin:0 calc(var(--lp)*var(--m))}@ .fCell .fig+*{position:relative}@ .fort .fCell em{display:flex;align-items:center;gap:3p}@ .fCell .fTag{position:absolute;right:5p;top:5p}@ .fort .fCell.pick .fig{animation:fHop .3s ease-out}
@ .fNote{--line:#54546f;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:6p;align-items:center;padding:5p 7p;min-height:46p}@ .fort .fNote .fBtn{height:calc(var(--lp)*(var(--tap,40) - 2))}@ .fNote b,@ .fNote small{display:block}@ .fNote b{font-family:"Toy Pixel 8";font-size:8p;line-height:11p}
@ .fort h3{margin:4p 2p 0;font-size:8p;line-height:11p;color:#a6a6b9}
@ .foes .fCell .fig{margin-top:calc(var(--lp)*-7)}
.f-book .fPinned{position:sticky;bottom:0;background:#211d36;padding:2p 0 4p;z-index:1}
@ .feat{display:grid;grid-template-columns:36p minmax(0,1fr) auto;gap:6p;align-items:center;padding:3p 8p 3p 4p;min-height:44p;text-align:left}@ .fort .fCell.feat{display:grid;text-align:left}@ .fort .feat b{font-family:"Toy Pixel 8";font-size:8p;line-height:11p;display:block}@ .fort .feat.off{--fill:#211d36;color:#fff2cf}@ .feat em{display:flex;align-items:center;gap:3p}
@ .fort .fNote.dDay{grid-template-columns:36p minmax(0,1fr);min-height:42p;padding:2p 7p 2p 4p;text-align:left}@ .fort .fNote.dMe{grid-template-columns:auto minmax(0,1fr);padding:2p}@ .fort .dDay small{color:#a6a6b9;text-align:left}
@ .fort .fNote.fEnd,@ .fort .fPrize.fNote.fEnd{grid-template-columns:46p minmax(0,1fr);min-height:44p;padding:0 6p 0 3p;text-align:left}@ .fort .fNote.fEnd small{text-align:left}@ .fort .fWho{position:relative;flex:none;display:block;width:46p;height:42p;overflow:hidden}@ .fort .fWho .fig{position:absolute;margin:0;left:50%;bottom:0;transform:translateX(-50%)}@ .fort .fWho.boss .fig{bottom:auto;top:-12p}@ .fort .fNote.fAim{grid-template-columns:18p minmax(0,1fr) 54p;min-height:22p;padding:1p 6p 1p 4p;text-align:left}@ .fAim .fb{display:inline-block;vertical-align:-1p;margin:0 2p}@ .fort .fAim .fMeter{width:auto;margin:0}
/* Tumbas, pausa y guía */
.f-graves .fArt.first{margin:-6p -6p 0;display:block}.fArt.slab{width:100%}
.f-pause .fBody{padding-top:3p;padding-bottom:3p}@ .fort .loadout{margin:0;gap:5p}@ .fort .loadout b{font-family:"Toy Pixel 8";font-size:8p;line-height:9p}@ .fort .loadout .syn{padding:3p;background:#54546f;color:#fff2cf;box-shadow:none}@ .fort .loadout .relic.slot{border-color:#a6a6b9}
@ .f-guide .scene{border-color:#a6a6b9}@ .f-guide .lesson{color:#fff2cf;text-align:center;margin:8p 6p;line-height:13p}@ .f-guide .bit{color:#fff2cf}@ .f-guide .bit b{font-family:"Toy Pixel 8";font-size:8p;line-height:12p}@ .f-guide .bit canvas{background:#fff2cf}@ .f-guide .dots i{background:#54546f}@ .f-guide .dots i.on{background:#fff2cf}@ .f-guide .bits{gap:4p}
/* Momentos de partida: escena arriba, contenido en medio y botones fijos abajo. */
.fActs{flex:none;padding:2p 4p 5p;display:flex;flex-direction:column;gap:3p;background:linear-gradient(#54546f,#54546f) 0 0/100% 1p no-repeat,#211d36}.fPlay .fBody{justify-content:safe center;padding-bottom:6p}
@ .fPlay .stage{margin:0 auto}@ .fPlay .fActs .fGo>.fb{animation:fNudge 1.1s steps(2) infinite}
@keyframes fRise{from{transform:translateY(-14p);opacity:0}45%{opacity:1}}
.f-nivel .fBody{gap:5p}@ .lvl{position:relative;flex:none}@ .fort .lvl h2{position:absolute;inset:16p 0 auto;margin:0;display:flex;align-items:baseline;justify-content:center;gap:8p;color:#fff2cf;font-family:"Toy Pixel 32";font-size:32p;line-height:34p;white-space:nowrap;animation:lvlPop .4s steps(6) backwards}@ .lvl em{font-family:"Toy Pixel 16";font-size:16p}
@ .fort .lvl small{position:absolute;inset:auto 0 17p;display:flex;align-items:center;justify-content:center;gap:3p;color:#fff2cf;height:18p}
@ .fort button.fUp{display:grid;grid-template-columns:36p minmax(0,1fr);gap:8p;align-items:center;flex:0 1 104p;min-height:56p;padding:2p 8p 2p 6p;animation:fRise .26s ease-out backwards}@ .fUp:nth-child(2){animation-delay:.06s}@ .fUp:nth-child(3){animation-delay:.12s}@ .fUp:nth-child(4){animation-delay:.18s}
@ .fUp b,@ .fUp small{display:block}@ .fort .fUp small{color:#fff2cf}@ .fUp .low{display:flex;align-items:center;justify-content:space-between;min-height:11p;margin-top:2p}@ .fUp .link{margin-left:auto;display:flex;align-items:center;gap:2p;height:18p;margin-top:-6p;padding-right:3p;background:#54546f}@ .fort .fUp:active .link{background:#a6a6b9}
@ .fort .fBtn[disabled]{color:#a6a6b9}@ .fPlay .fActs .fGrid .fBtn{gap:3p;padding:0;height:calc(var(--lp)*var(--tap,40))}
@ .fPrize{animation:fRise .22s ease-out backwards}@ .fort .fPrize.fNote{grid-template-columns:18p minmax(0,1fr) auto;gap:7p;min-height:24p;padding:2p 7p 2p 4p;--line:#a6a6b9}@ .fort .fPrize small{text-align:right}@ .fort .fPrize.evo{--fill:#fff2cf;--line:#fff2cf;color:#211d36}@ .fort .fPrize.evo small{color:#211d36}@ .fort .fPrize.fresh{grid-template-columns:36p minmax(0,1fr);--line:#fff2cf;--fill:#54546f}@ .fort .fPrize.fresh small{text-align:left;color:#fff2cf}
.f-cofre .fBody{justify-content:flex-start;padding-top:10p}.f-cofre .fActs{display:grid;grid-template-columns:auto 1fr;align-items:center;gap:6p;padding-left:8p}
@ .f-reliquia .fArt h2,@ .f-reliquia .hall h2{position:absolute;inset:24p 0 auto;margin:0;text-align:center;white-space:nowrap;color:#fff2cf;font-family:"Toy Pixel 32";font-size:32p;line-height:36p;text-shadow:0 2p 0 #211d36,2p 0 0 #211d36,-2p 0 0 #211d36,0 -2p 0 #211d36;animation:lvlPop .5s steps(8) backwards}.hall{position:relative;flex:none}@ .fort .hall p{position:absolute;inset:62p 0 auto;margin:0;text-align:center;color:#fff2cf;font-size:8p;line-height:12p}
@ .altars{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5p}@ .fort button.altar{display:block;padding:4p 0 6p;overflow:hidden;text-align:center;animation:late .01s .5s backwards}@ .altar b,@ .altar small{display:block}@ .altar b{margin:5p 0 3p}@ .fort .altar small{color:#fff2cf;min-height:33p;padding:0 4p}
@ .altar:not(.set) b,@ .altar:not(.set) small{visibility:hidden}@ .fort .altar.set{--line:#fff2cf}@ .altars.wait,@ .altars.done{pointer-events:none}@ .altars.done .altar:not(.won){visibility:hidden}@ .fort .altars .altar.won{--line:#fff2cf;--fill:#54546f;animation:wonHop .42s steps(6) 2}@ .fort .altars.both .altar.won{animation:wonHop .5s steps(6) 3}@ .fort .altars.both .altar.won:nth-child(2){animation-delay:.25s}@keyframes wonHop{40%{transform:translateY(-6p)}}
@keyframes lvlPop{0%{transform:translateY(30p);opacity:0}60%{transform:translateY(-6p);opacity:1}100%{transform:none}}
.f-final .fBody{gap:6p;padding-top:0}@ .tomb{display:flex;justify-content:center;overflow:hidden}@ .f-final .fBody>*:not(.tomb):not(.bigTime),@ .f-final .fActs{animation:late .01s 2.5s backwards}@ .now .f-final .fBody>*,@ .now .f-final .fActs{animation:none!important}@ .fort .f-final .fStat.fCell,@ .f-final .fStat{gap:4p}@ .foe{display:flex;justify-content:center}
/* Pregunta */
.fAsk{position:absolute;inset:0;z-index:5;display:flex;align-items:center;padding:12p;background:repeating-conic-gradient(#211d36 0 25%,#211d36b0 0 50%) 0 0/2p 2p}.fAsk>div{width:100%;display:flex;flex-direction:column;gap:6p;padding:10p 8p;background:#211d36;box-shadow:0 0 0 2p #fff2cf,0 0 0 4p #211d36,0 0 0 5p #a6a6b9;animation:fPop .18s ease-out}@keyframes fPop{from{transform:translateY(14p)}}
@ .fAsk .fi{margin:0 auto}@ .fort .fAsk h3{margin:0;text-align:center;color:#fff2cf;font-family:"Toy Pixel 16";font-size:16p;line-height:20p}@ .fort .fAsk p{margin:0 0 4p;color:#fff2cf;font-size:8p;line-height:12p;text-align:center}
@media(prefers-reduced-motion:reduce){.fort *,.fort{animation:none!important;transition:none!important}}
`.replace(/@ /g,'html.pocket ').replace(/(-?\d*\.?\d+)p\b/g,'calc(var(--lp)*$1)');
 const st=document.createElement('style');st.id='fort-css';st.textContent=css;document.head.append(st);
 return {leave,open,stage,resume,trim,width,merlons,tower,flag,wall,torch,icon,bit,pips,bar,art,row,face,archive,settings,ask,options,bindOptions,tick:tick_,stone,B,ivy,fit,get now(){return now},get ready(){return !!window.cartoonArt?.frames?.mini}};
})();
