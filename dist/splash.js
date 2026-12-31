/* Pocket Siege title screen. All artwork and effects share the physical LCD pixel grid.
 * Only the presentation changes: sound activation, loading and start flow remain the same.
 */
const Splash=(()=>{
 let done=false,raf=0,stop=false;
 const tones=Color16.ui;
 const lerp=(a,b,t)=>a+(b-a)*t,clamp01=t=>Math.max(0,Math.min(1,t));
 const ease=t=>1-(1-clamp01(t))**3;
 const load=url=>new Promise((resolve,reject)=>{const i=new Image();i.onload=()=>resolve(i);i.onerror=reject;i.src=url});
 // Encendido: el logo de la compañía y después el splash. La historia empieza al jugar (saga.js, capítulo 'intro').
 async function opening(){if(document.readyState==='loading')await new Promise(r=>document.addEventListener('DOMContentLoaded',r,{once:true}));
  await Promise.race([Promise.all([8,16,32].map(n=>document.fonts?.load(n+'px "Toy Pixel '+n+'"'))),new Promise(r=>setTimeout(r,1500))]).catch(()=>{});
  await new Promise(r=>Scene.play(StoryTexts.scenes[Narrative.on&&Saga.fresh()&&!Narrative.seen(['t-boot'])?'boot1':'boot'],r));state='splash'}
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
  /* Composición a tamaño real (1 punto del dibujo = 1 píxel): nunca se estira. Logo arriba y texto abajo; la escena se
     recorta o el cielo crece según la pantalla, y el dragón se recoloca para no taparse con el logo ni salirse. */
  let w=0,h=0;const O={};
  const place=()=>{const extra=h-H,up=Math.min(Math.max(0,-extra),62),x=Math.round((w-W)/2),y=extra>0?extra:-up,top=extra>0?Math.round(extra*.36):0,side=Math.max(0,-x);
   O.scene=[x,y];O.archer=[x,y];O.dragon=[x-Math.round(side*.6),extra>0?Math.round(extra*.8):-Math.min(up,6)];O.logo=[Math.round((w-meta.logo[2])/2)-meta.logo[0],top];O.start=[Math.round((w-meta.start[2])/2)-meta.start[0],h-H];O.cut=-extra>62};
  /* Cada pieza en su lienzo y solo con sus puntos: en la lámina los recuadros se pisan (el del dragón incluye parte del
     logo y del orbe). El dragón y el arquero llevan un borde oscuro de 2 puntos para despegarse de lo que tengan detrás. */
  const inOrb=(x,y)=>((x-197)/11)**2+((y-204)/11)**2<=1.02,mine={dragon:(x,y)=>!inOrb(x,y)&&!(x<255&&y<111),orb:inOrb},pieces={};
  for(const name of ['archer','dragon','orb','logo','start']){const [x,y,pw,ph]=meta[name],c=pieces[name]=document.createElement('canvas');c.width=pw+4;c.height=ph+4;const q=c.getContext('2d');q.drawImage(layers,x,y,pw,ph,2,2,pw,ph);
   const d=q.getImageData(0,0,pw+4,ph+4),a=d.data,N=pw+4;if(mine[name])for(let i=0;i<a.length/4;i++)if(!mine[name](i%N+x-2,(i/N|0)+y-2))a[i*4+3]=0;
   if(name==='dragon'||name==='archer'){const on=new Uint8Array(a.length/4);for(let i=0;i<on.length;i++)on[i]=a[i*4+3]>0?1:0;for(let i=0;i<on.length;i++){if(on[i])continue;const X=i%N,Y=i/N|0;let near=false;for(let v=-2;v<=2&&!near;v++)for(let u=-2;u<=2;u++)if(Math.abs(u)+Math.abs(v)<4&&X+u>=0&&X+u<N&&Y+v>=0&&Y+v<ph+4&&on[(Y+v)*N+X+u]){near=true;break}if(near){a[i*4]=33;a[i*4+1]=29;a[i*4+2]=54;a[i*4+3]=255}}}
   q.putImageData(d,0,0);if(name!=='archer')Color16.recolor(q,0,0,c.width,c.height,({dragon:Color16.ramps.magic,orb:Color16.ramps.cyan,logo:Color16.ramps.gold,start:Color16.ramps.gold})[name])}
  // Fondo ya compuesto una sola vez por tamaño; a los lados, si sobra sitio, se refleja el borde del dibujo.
  const back=document.createElement('canvas');
  const compose=()=>{back.width=w;back.height=h;const b=back.getContext('2d',{alpha:false}),[x,y]=O.scene;b.imageSmoothingEnabled=false;b.fillStyle=tones[0];b.fillRect(0,0,w,h);
   const strip=(from,rows,at)=>{b.drawImage(art,0,from,W,rows,x,at,W,rows);if(x>0){const n=Math.min(x+1,W);for(const [sx,dx] of [[0,x],[W-n,x+W+n]]){b.save();b.translate(dx,0);b.scale(-1,1);b.drawImage(art,sx,from,n,rows,0,at,n,rows);b.restore()}}};
   strip(SKY+12,H-SKY-12,SKY+12+y);strip(0,SKY,0);
   // Con margen estrecho el reflejo doblaba el martillo: aquí acaba en su borde y detrás siguen el monte y el polvo.
   if(x>0&&x<=45){const X=x+W,n=w-X;b.save();b.translate(X+n,0);b.scale(-1,1);for(let r=256;r<298;r++)b.drawImage(art,W-n,511-r,n,1,0,r+y,n,1);b.restore();
    for(let c=0;c<n;c++){const top=297-Math.round(c*.25)-[0,2,3,1][(c>>2)%4];b.fillStyle='#ffe3a8';b.fillRect(X+c,top+y,1,356-top);b.fillStyle='#c58f62';b.fillRect(X+c,top+y,1,2)}
    b.fillStyle=tones[0];b.fillRect(X,297+y,3,56)}};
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
   const intro=calm?1:ease((T-.1)/.70),dragonIn=calm?1:ease((T-.13)/.68);
   // Independent body layers move in whole pixels, without resampling the character.
   const archerRecoil=calm?0:step>.55&&step<.8?-Math.round(3*Math.sin((step-.55)/.25*Math.PI)):0;
   part('archer',archerRecoil,Math.round((1-intro)*17));
   const dip=calm?0:Math.round(3*Math.sin(step*2*Math.PI/3.6)),hit=calm?0:step>1.08&&step<1.38?Math.round(4*Math.sin((step-1.08)/.30*Math.PI)):0;
   part('dragon',Math.round((1-dragonIn)*100)+hit,Math.round((1-dragonIn)*-45)+dip-hit);
   // A recurring spell flies from the wand, meets the dragon, rebounds and fades.
   // Coordenadas del dibujo original: S sigue a la escena y D al dragón.
   const [Sx,Sy]=O.scene,[Dx,Dy]=O.dragon;O.orb=O.scene;
   if(calm||T<1.15){part('orb',0,0)}
   else{
    const p=clamp01((step-.12)/1.02),q=clamp01((step-1.15)/.72);
    if(step<1.15){const at=f=>[lerp(160+Sx,218+Dx,f),lerp(231+Sy,180+Dy,f)-Math.sin(f*Math.PI)*12],[x,y]=at(p);O.orb=[0,0];
     part('orb',x-197,y-204);for(let i=1;i<=3;i++){let f=Math.max(0,p-i*.07),[xx,yy]=at(f);px(xx,yy,4-i,3-i%2)}
    }else if(step<1.87){O.orb=[0,0];const x=lerp(218+Dx,266+Dx,q),y=lerp(180+Dy,249+Sy,q)-Math.sin(q*Math.PI)*30;part('orb',x-197,y-204)}
    if(step>1.06&&step<1.36){const a=(step-1.06)/.3;spark(218+Dx,180+Dy,4+Math.sin(a*Math.PI)*12);for(let i=0;i<6;i++){const t=i*Math.PI/3;px(218+Dx+Math.cos(t)*a*23,180+Dy+Math.sin(t)*a*23,2,2)}}
    // Hammer and wand impacts are secondary pixel effects; never recolor or distort the illustration.
    if(step>2.05&&step<2.5){let v=(step-2.05)/.45;spark(222+Sx,300+Sy,2+Math.sin(v*Math.PI)*8);px(213+Sx-v*12,294+Sy-v*16,2,3);px(232+Sx+v*9,314+Sy+v*10,2,2)}
   }
   // Tras el desenlace, Oliver está con los demás: de pie en la muralla, entre Arthur y Thomas.
   if(Saga.done.end)Oliver.draw(g,Oliver.idle(calm?0:T),O.scene[0]+158,O.scene[1]+284-Math.round((1-intro)*40),2/3,1.5);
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
 // La primera vez no hay menú: del título al prólogo y a jugar. Si los dibujos aún no han llegado, se les espera un poco.
 let waited=false;
 function leave(){if(done)return;const first=Saga.fresh(),art=()=>!!window.cartoonArt?.pocket;
  if(first&&!art()&&!waited){waited=true;const b=panel.querySelector('.splashLoading');if(b)b.hidden=false;const go=()=>{clearTimeout(t);leave()},t=setTimeout(go,8000);window.addEventListener('cartoon-art-ready',()=>setTimeout(go,0),{once:true});return}
  done=true;cancelAnimationFrame(raf);overlay.classList.remove('splashOn');if(first&&art()){panel.innerHTML='';start()}else showBoards()}
 return {show,get done(){return done}}
})();
