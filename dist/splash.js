/* Pocket Siege title screen. All artwork and effects share the physical LCD pixel grid.
 * Only the presentation changes: sound activation, loading and start flow remain the same.
 */
const Splash=(()=>{
 let done=false,raf=0,stop=false;
 const tones=['#102c20','#35603b','#8bac50','#c7d98b'];
 const lerp=(a,b,t)=>a+(b-a)*t,clamp01=t=>Math.max(0,Math.min(1,t));
 const ease=t=>1-(1-clamp01(t))**3;
 const load=url=>new Promise((resolve,reject)=>{const i=new Image();i.onload=()=>resolve(i);i.onerror=reject;i.src=url});
 // Encendido: el logo de la compañía y después el splash. La historia empieza al jugar (saga.js, capítulo 'intro').
 async function opening(){if(document.readyState==='loading')await new Promise(r=>document.addEventListener('DOMContentLoaded',r,{once:true}));
  await Promise.race([Promise.all([8,16,32].map(n=>document.fonts?.load(n+'px "Toy Pixel '+n+'"'))),new Promise(r=>setTimeout(r,1500))]).catch(()=>{});
  await new Promise(r=>Scene.play(StoryTexts.scenes.boot,r));state='splash'}
 async function show(){
  state='splash';overlay.classList.remove('hidden');overlay.classList.add('splashOn');
  // Los archivos del splash se piden ya, mientras sale la compañía.
  const files=Promise.race([Promise.all([load('./pocket-splash.webp'),load('./pocket-splash-layers.webp'),fetch('./pocket-splash-layers.json').then(r=>{if(!r.ok)throw Error('Missing splash layers');return r.json()})]),new Promise(r=>setTimeout(r,9000)).then(()=>{throw Error('Splash timeout')})]);files.catch(()=>{});
  panel.innerHTML='';await opening();if(done)return;
  panel.innerHTML='<button id="splash" aria-label="Pocket Siege. Toca para empezar"><canvas class="siegeSplash" aria-hidden="true"></canvas><b class="splashLoading">Cargando</b></button>';
  const el=panel.firstChild,canvas=el.querySelector('canvas'),loading=el.querySelector('b');
  const wait=ms=>new Promise(r=>setTimeout(r,ms));
  let art,layers,meta;
  try{[art,layers,meta]=await files}catch(e){return leave()}
  if(done)return;
  const scene=document.createElement('canvas');const g=scene.getContext('2d',{alpha:false}),out=canvas.getContext('2d',{alpha:false});
  const W=meta.width,H=meta.height,SKY=88;
  // La lámina familiar definitiva es una composición integrada. Logo y llamada a jugar conservan sus capas.
  let w=0,h=0;const O={};
  /* A tamaño real (1 punto del dibujo = 1 píxel): nunca se estira ni se encoge. En pantallas altas la escena baja y el
     cielo crece; en las bajas se recorta por abajo, para que el dragón no se meta detrás del logo. */
  const place=()=>{const extra=h-H,x=Math.round((w-W)/2),y=extra>0?Math.round(extra*.6):0;O.scene=[x,y];
   O.logo=[Math.round((w-meta.logo[2])/2)-meta.logo[0],extra>0?Math.round(extra*.36):0];O.start=[Math.round((w-meta.start[2])/2)-meta.start[0],h-H];O.cut=h<H-8};
  const pieces={};for(const name of ['logo','start']){const [x,y,pw,ph]=meta[name],c=pieces[name]=document.createElement('canvas');c.width=pw+4;c.height=ph+4;c.getContext('2d').drawImage(layers,x,y,pw,ph,2,2,pw,ph)}
  const back=document.createElement('canvas');
  const compose=()=>{back.width=w;back.height=h;const b=back.getContext('2d',{alpha:false});b.imageSmoothingEnabled=false;b.fillStyle=tones[0];b.fillRect(0,0,w,h);
   // El cielo se queda arriba y la escena se coloca debajo. Si sobra ancho, se refleja el borde del dibujo.
   const [x,y]=O.scene,strip=(from,rows,at)=>{b.drawImage(art,0,from,W,rows,x,at,W,rows);if(x>0){const n=Math.min(x+1,W);for(const [sx,dx] of [[0,x],[W-n,x+W+n]]){b.save();b.translate(dx,0);b.scale(-1,1);b.drawImage(art,sx,from,n,rows,0,at,n,rows);b.restore()}}};
   strip(SKY,H-SKY,SKY+y);strip(0,SKY,0)};
  const part=(name,dx=0,dy=0)=>{const [x,y]=meta[name],[ox,oy]=O[name];g.drawImage(pieces[name],Math.round(x+ox+dx)-2,Math.round(y+oy+dy)-2)};
  const px=(x,y,n=1,c=3)=>{g.fillStyle=tones[c];g.fillRect(Math.round(x),Math.round(y),n,n)};
  const spark=(x,y,r)=>{x=Math.round(x);y=Math.round(y);r=Math.max(1,Math.round(r));g.fillStyle=tones[3];g.fillRect(x-r,y-1,r*2+1,3);g.fillRect(x-1,y-r,3,r*2+1);px(x,y,1,1)};
  const fit=()=>{const lp=parseFloat(getComputedStyle(game).getPropertyValue('--lp'))||1,nw=Math.max(1,Math.round(el.clientWidth/lp)),nh=Math.max(1,Math.round(el.clientHeight/lp));if(w!==nw||h!==nh){w=nw;h=nh;canvas.width=scene.width=w;canvas.height=scene.height=h;canvas.style.width=w*lp+'px';canvas.style.height=h*lp+'px';place();compose()}};
  let start=performance.now(),ready=false;
  function paint(now){
   if(done||stop)return;fit();
   const T=(now-start)/1000,calm=calmMotion,loop=((T-1.15)%3.6+3.6)%3.6,step=calm?0:Math.floor(loop*24)/24;
   g.imageSmoothingEnabled=false;g.fillStyle=tones[0];g.fillRect(0,0,w,h);
   g.drawImage(back,0,0);
   if(!calm&&T<.32){const cut=Math.round(h*ease(T/.32));g.fillStyle=tones[0];g.fillRect(0,0,w,h-cut)}
   const intro=calm?1:ease((T-.1)/.70);
   // Píxeles de magia flotando cerca de la esfera de Arthur sin duplicar la ilustración.
   if(!calm){const [sx,sy]=O.scene;for(let i=0;i<8;i++){const f=(T*.23+i*.127)%1;const x=sx+(117+Math.sin(i*2.7+f*3)*15),y=sy+(391-f*31);if(f<.8)px(x,y,f<.25?2:1,3)}}
   // Tras el desenlace, Oliver está con los demás.
   if(Saga.done.end)Oliver.draw(g,Oliver.idle(calm?0:T),w/2+4,h-(O.cut?52:62)+Math.round((1-intro)*40),2/3,1.5);
   const drop=calm?1:ease((T-.48)/.42),bounce=calm?0:T>.9&&T<1.17?Math.round(-4*Math.sin((T-.9)/.27*Math.PI)):0;
   part('logo',0,Math.round((1-drop)*-(114+O.logo[1]))+bounce);
   // En pantallas bajas el texto cae sobre la ilustración: lleva su placa.
   const shown=ready&&(calm||Math.floor((T-1.15)/.75)%2===0);if(O.cut&&shown){const [,,pw,ph]=meta.start,X=Math.round((w-pw)/2)-6,Y=h-29-5;g.fillStyle=tones[3];g.fillRect(X-1,Y-1,pw+14,ph+12);g.fillStyle=tones[0];g.fillRect(X,Y,pw+12,ph+10)}
   if(shown)part('start');
   // Composite to the live LCD raster. Destination coordinates and all drawing are integer pixel aligned.
   out.imageSmoothingEnabled=false;out.drawImage(scene,0,0);
   raf=requestAnimationFrame(paint);
  }
  raf=requestAnimationFrame(paint);
  const t=performance.now();while(!window.cartoonArt&&performance.now()-t<12000&&!done)await wait(60);
  await wait(Math.max(0,(calmMotion?0:1150)-(performance.now()-t)));if(done)return;
  ready=true;Narrative.emit('console:boot');loading.hidden=true;el.classList.add('ready');el.onclick=()=>{if(done||stop)return;stop=true;cancelAnimationFrame(raf);el.classList.add('go');beginAudio();Chip.fx('start');setTimeout(leave,calmMotion?0:220)};el.focus({preventScroll:true});
 }
 function leave(){if(done)return;done=true;cancelAnimationFrame(raf);overlay.classList.remove('splashOn');showBoards()}
 return {show,get done(){return done}}
})();
