/* Luz de cada mundo. Un lienzo quieto, encima de la partida, que el navegador mezcla con lo de abajo (luz suave):
   baña por igual castillo, suelo, héroes y enemigos, y deja intactos el blanco de los textos y el contorno oscuro.
   Se pinta una vez por mundo; no cuesta nada en cada fotograma. */
window.Ambient=(()=>{
 // edge: rincones; lit: donde da la luz; rays: rayos entre los árboles o ventanales; glow: resplandor desde abajo; k: intensidad.
 const looks=[
  {edge:[58,66,150],lit:[172,154,98],rays:1,at:[.36,.50],k:.32},
  {edge:[50,46,112],lit:[158,136,176],rays:1,at:[.5,.42],k:.31},
  {edge:[92,48,112],lit:[250,146,62],glow:1,at:[.5,.86],k:.36},
  {edge:[52,66,136],lit:[116,136,166],rays:1,at:[.62,.40],k:.28}];
 let el=null,key='',dim='';
 function paint(w,h,top,wall,floor,i,night){
  el.width=w;el.height=h;const g=el.getContext('2d'),im=g.createImageData(w,h),d=im.data,L=looks[i],H=floor-top,N=7;
  for(let y=top;y<floor;y++)for(let x=0;x<w;x++){
   const X=x>>1,Y=y>>1,u=(X*2-w*L.at[0])/(w*.78),v=(Y*2-top-H*L.at[1])/(H*.72);let q=1.06-(u*u+v*v)*.78;
   if(L.glow)q=.30+.62*Math.max(0,(Y*2-wall)/(floor-wall))-u*u*.22;
   if(L.rays&&y>=wall)for(let r=0;r<3;r++){const p=X*2+Y*2*.42-w*(.30+r*.36),z=w*(.045+.014*r);if(Math.abs(p)<z)q+=.17}
   if(y>=wall)q-=.42*Math.max(0,1-(Y*2-wall)/(w*.075)); // sombra que echa la muralla
   q=Math.round(Math.max(0,Math.min(1,q))*N)/N*(night?.55:1);
   const o=(y*w+x)*4;for(let c=0;c<3;c++)d[o+c]=L.edge[c]+(L.lit[c]-L.edge[c])*q;d[o+3]=255*L.k}
  g.putImageData(im,0,0)}
 // Se llama en cada fotograma: solo trabaja si cambia el mundo o el tamaño.
 function show(box,w,h,top,wall,floor,i,night,soft){
  if(!el){el=document.createElement('canvas');el.id='pocket-ambient';el.className='pocketPart';el.setAttribute('aria-hidden','true');Object.assign(el.style,{zIndex:'1',mixBlendMode:'soft-light',imageRendering:'pixelated',pointerEvents:'none',transition:'opacity .5s'})}
  if(el.parentNode!==box.parentNode||el.previousElementSibling!==box)box.after(el);
  const k=[w,h,top,wall,floor,i,night].join();if(k!==key){key=k;paint(w,h,top,wall,floor,i,night);for(const s of ['left','top','width','height'])el.style[s]=box.style[s]}
  const o=soft?'.25':'1';if(o!==dim)el.style.opacity=dim=o}
 return {show,looks}
})();
