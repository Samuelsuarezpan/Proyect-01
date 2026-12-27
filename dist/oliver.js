/* OLIVER, el cuarto héroe. *** DIBUJO PROVISIONAL *** hecho por código, hasta tener su lámina definitiva.
   Para sustituirlo basta añadir la lámina `oliver` a siege-motion (mismas posturas que los otros héroes): en cuanto
   exista en el manifiesto, el juego la usa sola y este dibujo queda solo para menús y escenas.
   Kin son los tres familiares cuando aparecen un momento a su lado en la muralla. */
const Oliver=(()=>{
 const W=62,H=64,AX=29,AY=60,cache=new Map();
 // Posturas: idle0-3, pre (coge impulso), shoot, power, hurt, fall · home: en casa, sin espada, escudo ni mochila.
 function paint(q,pose,home){
  q.y0=2;const n=pose.startsWith('idle')?+pose[4]:0,up=[0,.7,1,.6][n]||0,shoot=pose==='shoot',pre=pose==='pre',power=pose==='power',hurt=pose==='hurt'||pose==='fall';
  const b=(shoot?2:pre?1:hurt?2:0)-up,hy=22+b*1.1,by=b*.7,lean=hurt?-2:shoot?1:0;
  if(!home){q.e(22+lean,41+by,8,8,1);q.e(37+lean,41+by,8,8,1);q.r(17+lean,38+by,3,6,2)}
  // Piernas y zapatillas.
  q.r(22,48,6,7,1);q.r(31,48,6,7,1);q.e(24,56,5,2.6,2);q.e(35,56,5,2.6,2);q.r(20,57,9,1.4,3);q.r(31,57,9,1.4,3);
  // Jersey de rayas.
  q.e(29.5+lean*.5,42+by,9,8.6,3);q.r(21+lean*.5,42+by,17,7.6,3);for(const y of [38,42,46])q.r(21.4+lean*.5,y+by,16.4,2,1);
  if(!home){q.r(22.5+lean,35+by,2,8,2);q.r(34.5+lean,35+by,2,8,2)}
  // Cabeza, orejas y pelo despeinado.
  const x=29.5+lean;q.e(x-13.5,hy+2,3,3.4,3);q.e(x+13.5,hy+2,3,3.4,3);q.e(x,hy,14,12.6,3);
  q.e(x,hy-1.5,14.6,12.6,1,-9,-.32);q.p([[x-14.6,hy-5],[x-15,hy+3],[x-11.6,hy-1],[x-10,hy-7]],1);q.p([[x+14.6,hy-5],[x+15,hy+3],[x+11.6,hy-1],[x+10,hy-7]],1);
  q.p([[x-11,hy-9],[x-8,hy-1],[x-4,hy-6],[x-1,hy-.6],[x+3,hy-6],[x+7,hy-2],[x+11,hy-9]],1);
  q.p([[x-12,hy-9],[x-17,hy-14],[x-8,hy-12]],1);q.p([[x-7,hy-11],[x-8,hy-18],[x,hy-12.4]],1);q.p([[x,hy-12],[x+4,hy-19],[x+7,hy-11]],1);q.p([[x+7,hy-11],[x+16,hy-14],[x+12,hy-7]],1);
  q.r(x-7,hy-11,6,1.4,2);q.r(x+2,hy-10.4,5,1.4,2);
  // Cara.
  if(hurt){for(const s of [-1,1]){q.l(x+s*6-2,hy+.4,x+s*6+2,hy+3.4,1.5,0);q.l(x+s*6-2,hy+3.4,x+s*6+2,hy+.4,1.5,0)}q.e(x,hy+8,2.4,2,0)}
  else{for(const s of [-1,1]){if(n===2&&!shoot)q.r(x+s*5.6-2,hy+3,4,1.3,0);else{q.e(x+s*5.6,hy+2.4,2.2,3,0);q.r(x+s*5.6-1.2,hy+.6,1.2,1.6,3)}q.r(x+s*9.4-1.5,hy+5.4,3,1.4,2)}
   if(shoot||power)q.e(x,hy+7.6,2.6,2.2,0);else{q.r(x-2.4,hy+7.2,5,1.2,0);q.r(x-3.2,hy+6.4,1.2,1.2,0);q.r(x+2.2,hy+6.4,1.2,1.2,0)}}
  if(home){q.e(20+lean,45+by,3,3.4,3);q.e(39+lean,45+by,3,3.4,3);return}
  // Escudo: una tapa de olla.
  const sx=16+lean,sy=45+by-(hurt?3:0);q.e(sx,sy,7.6,8,0);q.e(sx,sy,6.8,7.2,2);q.e(sx,sy,5,5.2,3);q.e(sx,sy,2.2,2.4,1);q.r(sx-4,sy-4.4,3,1.3,2);
  // Espada de madera.
  const [hx,hY,ex,ey]=shoot?[42,46,51,59]:pre?[42,38,54,21]:power?[41,33,46,7]:hurt?[42,46,57,48]:[42,43,53,24];
  const X=hx+lean,Y=hY+by,dx=ex-hx,dy=ey-hY,d=Math.hypot(dx,dy),ux=dx/d,uy=dy/d;q.l(X-ux*3,Y-uy*3,X+dx,Y+dy,6.4,0);q.l(X-ux*2,Y-uy*2,X+dx-ux,Y+dy-uy,4.4,2);q.l(X+ux*4,Y+uy*4,X+dx-ux*2,Y+dy-uy*2,1.4,3);
  q.l(X+ux*3-uy*5,Y+uy*3+ux*5,X+ux*3+uy*5,Y+uy*3-ux*5,3.6,0);q.l(X+ux*3-uy*4,Y+uy*3+ux*4,X+ux*3+uy*4,Y+uy*3-ux*4,2,1);q.e(X,Y,3,3,3)}
 function image(pose,s=1,o={}){const k=[pose,s,o.home?1:0,o.flat??''].join();let c=cache.get(k);if(!c)cache.set(k,c=Pix.make(W,H,q=>paint(q,pose,o.home),{s,flat:o.flat,halo:!o.home&&o.flat===undefined}));return c}
 // px: puntos de pantalla por unidad del mundo; d: densidad del lienzo.
 function draw(g,pose,x,feet,px=1,d=1,o={}){const c=image(pose,d,o),k=px*d;g.imageSmoothingEnabled=false;g.drawImage(c,(Math.round(x*k)-Math.round(AX*d))/k,(Math.round(feet*k)-Math.round(AY*d))/k,c.width/k,c.height/k);return true}
 const idle=t=>'idle'+Math.floor((t/1.5%1+1)%1*4);
 // Las mismas fases que los demás héroes (state-selector.js).
 function pose(o){const m=PocketSiegeStateMotion.hero('normal',o);if(o.cast)return o.cast.t>2.3?'pre':'power';return ({hurt:'hurt',defeat:'fall',anticipation:'pre',shoot:'shoot',recover:m.progress<.35?'shoot':'idle0'})[m.name]||idle(o.calm?0:o.t||0)}
 // Fotograma de las láminas de menú: 0-23 reposo, 24-49 golpe, 50+ derrota.
 const byFrame=n=>n<24?'idle'+Math.floor(n/6):n<32?'pre':n<42?'shoot':n<50?'idle0':'fall';
 // Cara para botones y tarjetas.
 const faces={};function face(w=32,h=32,flat){const k=w+','+h+','+(flat??'');if(faces[k])return faces[k];const s=w>60?2.6:1,c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d',{willReadFrequently:true});g.fillStyle=Pix.T[flat!==undefined?1:2];g.fillRect(0,0,w,h);const i=image('idle0',s,{flat});g.drawImage(i,Math.round(w/2-29.5*s),w>60?Math.round(h-41*s):Math.round(h/2-21*s));return faces[k]=c}
 const urls={};const url=(w,h,flat)=>urls[[w,h,flat]]??=face(w,h,flat).toDataURL();
 return {draw,image,pose,byFrame,idle,face,url,W,H};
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
