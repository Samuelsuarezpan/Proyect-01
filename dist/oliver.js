/* OLIVER, el cuarto héroe: capucha remendada, capa y tirachinas. Sus láminas salen de arte/oliver con tools/oliver-pack.py
   (pocket-oliver.webp): fila 0 al tamaño de partida, fila 1 al de los menús, y debajo retrato, figura grande y caras.
   Kin son los tres familiares cuando aparecen un momento a su lado en la muralla. */
const Oliver=(()=>{
 const W=104,H=96,AX=50,AY=92,N={idle0:0,idle1:1,blink:2,idle3:3,pre:4,pre1:5,pre2:6,aim:7,shoot:8,power:9,rest:10,idle2:11,hurt:12,fall:13};
 // Recortes de la lámina: x, y, ancho, alto.
 const CUT={retrato:[0,192,112,80],grande:[160,192,172,157],cara36:[360,192,36,36],cara18:[400,192,18,18]},cache=new Map();
 const sheet=new Image(),ready=new Promise((ok,no)=>{let n=0;sheet.onload=()=>ok(sheet);sheet.onerror=()=>++n<4?setTimeout(()=>sheet.src='./pocket-oliver.webp?'+n,500*n):no(Error('No se pudo cargar pocket-oliver.webp'))});ready.catch(()=>{});sheet.src='./pocket-oliver.webp';
 const loaded=()=>sheet.complete&&sheet.naturalWidth>0;
 // Un recorte suelto; flat lo pinta entero de un tono (silueta).
 function cut(id,flat){const k=id+(flat??'');if(cache.has(k))return cache.get(k);const [x,y,w,h]=CUT[id]||[N[id.slice(1)]*W,id[0]==='g'?0:H,W,H],c=document.createElement('canvas');c.width=w;c.height=h;if(!loaded())return c;
  const g=c.getContext('2d',{willReadFrequently:true});const cc=Character16.source(sheet,x,y,w,h,'oliver',/^[gm]idle/.test(id));g.drawImage(cc||sheet,...(cc?[0,0]:[x,y,w,h,0,0,w,h]));if(flat!==undefined){g.globalCompositeOperation='source-in';g.fillStyle=Pix.T[flat];g.fillRect(0,0,w,h)}if(Character16.loaded)cache.set(k,c);return c}
 // px: puntos de pantalla por unidad del mundo; d: densidad del lienzo (1.5 en partida, 1 en menús).
 function draw(g,pose,x,feet,px=1,d=1,o={}){const c=cut((d>1.2?'g':'m')+(pose in N?pose:'idle0'),o.flat),k=px*d;g.imageSmoothingEnabled=false;g.drawImage(c,(Math.round(x*k)-AX)/k,(Math.round(feet*k)-AY)/k,W/k,H/k);return true}
 // Respira despacio y parpadea de vez en cuando.
 const idle=t=>{const k=((t/3.2)%1+1)%1;return k>.9&&k<.95?'blink':'idle'+Math.floor(k*4)};
 // Las mismas fases que los demás héroes (state-selector.js): saca la piedra, tensa, suelta y vuelve.
 function pose(o){const m=PocketSiegeStateMotion.hero('normal',o),p=m.progress||0;if(o.cast)return o.cast.t>2.3?'aim':'power';
  return ({hurt:'hurt',defeat:'fall',anticipation:['pre','pre1','pre2','aim'][Math.min(3,Math.floor(p*4))],shoot:'shoot',recover:p<.35?'shoot':'rest'})[m.name]||idle(o.calm?0:o.t||0)}
 // Fotograma de las láminas de menú: 0-23 reposo, 24-49 golpe, 50+ derrota.
 const byFrame=n=>n<24?'idle'+Math.floor(n/6):n<32?['pre','pre1','pre2','aim'][Math.floor((n-24)/2)]:n<42?'shoot':n<50?'rest':'fall';
 // Cara para botones y tarjetas.
 const faces={};function face(w=32,h=32,flat){const k=w+','+h+','+(flat??'');if(faces[k])return faces[k];const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d',{willReadFrequently:true});g.fillStyle=flat!==undefined?Pix.T[1]:'#3d4a72';g.fillRect(0,0,w,h);const i=cut(w>60?'retrato':w>=30?'cara36':'cara18',flat);g.drawImage(i,Math.round((w-i.width)/2),w>60?Math.max(2,h-i.height):Math.round((h-i.height)/2));if(loaded())faces[k]=c;return c}
 const urls={};const url=(w,h,flat)=>{const k=[w,h,flat].join();if(urls[k])return urls[k];const u=face(w,h,flat).toDataURL();if(loaded())urls[k]=u;return u};
 return {draw,pose,byFrame,idle,face,url,cut,ready,loaded};
})();
const Kin=(()=>{
 let list=[];const IDS=['normal','rapid','impact'];
 // Huecos libres en la muralla, del más cercano a Oliver al más lejano.
 const slots=()=>[1,-1,2,-2,3,-3].map(i=>gunX+i*66).filter(x=>x>36&&x<384);
 function call(id,x,ttl){list.push({id,x,t:0,ttl});rings.push({x,y:HERO_Y-26,r:44,t:.35,max:.35,c:'#ffe08a'});return list.at(-1)}
 function all(ttl){const s=slots();return IDS.map((id,i)=>call(id,s[i],ttl))}
 function update(dt){for(const a of list){const was=a.t;a.t+=dt;if(was<a.ttl&&a.t>=a.ttl)rings.push({x:a.x,y:HERO_Y-26,r:44,t:.35,max:.35,c:'#ffe08a'})}list=list.filter(a=>a.t<a.ttl)}
 // Aparecen y se van parpadeando, como un recuerdo.
 function draw(){const k=canvas.width/W;for(const a of list){const edge=Math.min(a.t,a.ttl-a.t);if(!calmMotion&&edge<.35&&Math.floor(edge*22)%2)continue;Pocket.shade(ctx,a.x,HERO_Y-3,26,k);
   const o={t:time,rate:1,fireTimer:.5,active:true,cast:{t:Math.max(.2,Math.min(1.3,a.t)),k:.5},calm:calmMotion};if(a.id==='impact')o.cast.t=a.guard?.2:Math.min(.6,a.t);SiegeMotion.hero(ctx,a.id,o,a.x,HERO_Y,k)||Pocket.sprite(ctx,cartoonArt,'h:'+a.id,30,a.x,HERO_Y,k)}}
 return {call,all,update,draw,reset(){list=[]},find:id=>list.find(a=>a.id===id),get list(){return list}};
})();
