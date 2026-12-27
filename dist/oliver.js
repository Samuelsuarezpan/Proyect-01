/* OLIVER, el cuarto héroe: un pequeño escudero con túnica, capa, espada de madera y escudo. *** DIBUJO PROVISIONAL *** hecho por código, hasta tener su lámina definitiva.
   Para sustituirlo basta añadir la lámina `oliver` a siege-motion (mismas posturas que los otros héroes): en cuanto
   exista en el manifiesto, el juego la usa sola y este dibujo queda solo para menús y escenas.
   Kin son los tres familiares cuando aparecen un momento a su lado en la muralla. */
const Oliver=(()=>{
 const W=62,H=64,AX=29,AY=60,cache=new Map();
 // Posturas: idle0-3, pre (coge impulso), shoot, power, hurt, fall.
 function paint(q,pose){
  q.y0=2;const n=pose.startsWith('idle')?+pose[4]:0,up=[0,.7,1,.6][n]||0,shoot=pose==='shoot',pre=pose==='pre',power=pose==='power',hurt=pose==='hurt'||pose==='fall';
  const b=(shoot?2:pre?1:hurt?2:0)-up,hy=22+b*1.1,by=b*.7,lean=hurt?-2:shoot?1:0;
  // Capa, que ondea un poco.
  const wv=n%2;q.p([[22+lean,34+by],[37+lean,34+by],[43+lean+wv,55+by*.4],[37+lean,53+by*.4],[30+lean,56+by*.4],[22+lean,53+by*.4],[15+lean-wv,55+by*.4]],1);
  // Calzas y botas.
  q.r(23,49,5,6,2);q.r(31,49,5,6,2);q.r(22,52,6.6,5,1);q.r(30.6,52,6.6,5,1);q.e(24,57,4.6,2,1);q.e(35.4,57,4.6,2,1);q.r(22,51.4,6.6,1.6,3);q.r(30.6,51.4,6.6,1.6,3);
  // Túnica con faldón y cinturón.
  const tx=29.5+lean*.5;q.p([[tx-6.5,35+by],[tx+6.5,35+by],[tx+10,51.5+by],[tx-10,51.5+by]],3);q.p([[tx-1,46+by],[tx+1,46+by],[tx+2.4,51.5+by],[tx-2.4,51.5+by]],2);q.r(tx-8.4,43.4+by,16.8,2.8,0);q.r(tx-2,42.8+by,4,4,2);
  // Capucha echada hacia atrás, cerrada con un broche.
  q.e(tx,36+by,9.6,4,1);q.e(tx,38.4+by,1.8,1.8,3);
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
  // Escudo pequeño, redondo, de madera.
  const sx=16+lean,sy=45+by-(hurt?3:0);q.e(sx,sy,7.6,8,0);q.e(sx,sy,6.8,7.2,2);q.e(sx,sy,5,5.2,3);q.e(sx,sy,2.2,2.4,1);q.r(sx-4,sy-4.4,3,1.3,2);
  // Espada de madera.
  const [hx,hY,ex,ey]=shoot?[42,46,51,59]:pre?[42,38,54,21]:power?[41,33,46,7]:hurt?[42,46,57,48]:[42,43,53,24];
  const X=hx+lean,Y=hY+by,dx=ex-hx,dy=ey-hY,d=Math.hypot(dx,dy),ux=dx/d,uy=dy/d;q.l(X-ux*3,Y-uy*3,X+dx,Y+dy,6.4,0);q.l(X-ux*2,Y-uy*2,X+dx-ux,Y+dy-uy,4.4,2);q.l(X+ux*4,Y+uy*4,X+dx-ux*2,Y+dy-uy*2,1.4,3);
  q.l(X+ux*3-uy*5,Y+uy*3+ux*5,X+ux*3+uy*5,Y+uy*3-ux*5,3.6,0);q.l(X+ux*3-uy*4,Y+uy*3+ux*4,X+ux*3+uy*4,Y+uy*3-ux*4,2,1);q.e(X,Y,3,3,3)}
 function image(pose,s=1,o={}){const k=[pose,s,o.flat??''].join();let c=cache.get(k);if(!c)cache.set(k,c=Pix.make(W,H,q=>paint(q,pose),{s,flat:o.flat,halo:o.flat===undefined}));return c}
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
