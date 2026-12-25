/* Pocket Siege title screen. All artwork and effects share the physical LCD pixel grid.
 * Only the presentation changes: sound activation, loading and start flow remain the same.
 */
const Splash=(()=>{
 let done=false,raf=0,stop=false;
 const tones=['#102c20','#35603b','#8bac50','#c7d98b'];
 const lerp=(a,b,t)=>a+(b-a)*t,clamp01=t=>Math.max(0,Math.min(1,t));
 const ease=t=>1-(1-clamp01(t))**3;
 const load=url=>new Promise((resolve,reject)=>{const i=new Image();i.onload=()=>resolve(i);i.onerror=reject;i.src=url});
 async function show(){
  state='splash';overlay.classList.remove('hidden');overlay.classList.add('splashOn');
  panel.innerHTML='<button id="splash" aria-label="Pocket Siege. Toca para empezar"><canvas class="siegeSplash" aria-hidden="true"></canvas><b class="splashLoading">Cargando</b></button>';
  const el=panel.firstChild,canvas=el.querySelector('canvas'),loading=el.querySelector('b');
  const wait=ms=>new Promise(r=>setTimeout(r,ms));
  let art,layers,meta;
  try{[art,layers,meta]=await Promise.race([Promise.all([load('./pocket-splash.webp'),load('./pocket-splash-layers.webp'),fetch('./pocket-splash-layers.json').then(r=>{if(!r.ok)throw Error('Missing splash layers');return r.json()})]),wait(9000).then(()=>{throw Error('Splash timeout')})])}catch(e){return leave()}
  if(done)return;
  const scene=document.createElement('canvas');scene.width=meta.width;scene.height=meta.height;const g=scene.getContext('2d',{alpha:false}),out=canvas.getContext('2d',{alpha:false});
  const W=meta.width,H=meta.height;
  const part=(name,dx=0,dy=0)=>{const [x,y,w,h]=meta[name];g.drawImage(layers,x,y,w,h,Math.round(x+dx),Math.round(y+dy),w,h)};
  const px=(x,y,n=1,c=3)=>{g.fillStyle=tones[c];g.fillRect(Math.round(x),Math.round(y),n,n)};
  const spark=(x,y,r)=>{x=Math.round(x);y=Math.round(y);r=Math.max(1,Math.round(r));g.fillStyle=tones[3];g.fillRect(x-r,y-1,r*2+1,3);g.fillRect(x-1,y-r,3,r*2+1);px(x,y,1,1)};
  const fit=()=>{const lp=parseFloat(getComputedStyle(game).getPropertyValue('--lp'))||1,w=Math.max(1,Math.round(el.clientWidth/lp)),h=Math.max(1,Math.round(el.clientHeight/lp));if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}};
  let start=performance.now(),ready=false;
  function paint(now){
   if(done||stop)return;fit();
   const T=(now-start)/1000,calm=calmMotion,loop=((T-1.15)%3.6+3.6)%3.6,step=calm?0:Math.floor(loop*24)/24;
   g.imageSmoothingEnabled=false;g.fillStyle=tones[0];g.fillRect(0,0,W,H);
   g.drawImage(art,0,0);
   if(!calm&&T<.32){const cut=Math.round(H*ease(T/.32));g.fillStyle=tones[0];g.fillRect(0,0,W,H-cut)}
   const intro=calm?1:ease((T-.1)/.70),dragonIn=calm?1:ease((T-.13)/.68);
   // Independent body layers move in whole pixels, without resampling the character.
   const archerRecoil=calm?0:step>.55&&step<.8?-Math.round(3*Math.sin((step-.55)/.25*Math.PI)):0;
   part('archer',archerRecoil,Math.round((1-intro)*17));
   const dip=calm?0:Math.round(3*Math.sin(step*2*Math.PI/3.6)),hit=calm?0:step>1.08&&step<1.38?Math.round(4*Math.sin((step-1.08)/.30*Math.PI)):0;
   part('dragon',Math.round((1-dragonIn)*100)+hit,Math.round((1-dragonIn)*-45)+dip-hit);
   // A recurring spell flies from the wand, meets the dragon, rebounds and fades.
   if(calm||T<1.15){part('orb',0,0)}
   else{
    const p=clamp01((step-.12)/1.02),q=clamp01((step-1.15)/.72);
    if(step<1.15){const x=lerp(160,218,p),y=lerp(231,180,p)-Math.sin(p*Math.PI)*12;
     part('orb',x-197,y-204);for(let i=1;i<=3;i++){let f=Math.max(0,p-i*.07),xx=lerp(160,218,f),yy=lerp(231,180,f)-Math.sin(f*Math.PI)*12;px(xx,yy,4-i,3-i%2)}
    }else if(step<1.87){const x=lerp(218,266,q),y=lerp(180,249,q)-Math.sin(q*Math.PI)*30;part('orb',x-197,y-204)}
    if(step>1.06&&step<1.36){const a=(step-1.06)/.3;spark(218,180,4+Math.sin(a*Math.PI)*12);for(let i=0;i<6;i++){const t=i*Math.PI/3;px(218+Math.cos(t)*a*23,180+Math.sin(t)*a*23,2,2)}}
    // Hammer and wand impacts are secondary pixel effects; never recolor or distort the illustration.
    if(step>2.05&&step<2.5){let v=(step-2.05)/.45;spark(284,334,2+Math.sin(v*Math.PI)*8);px(275-v*12,328-v*16,2,3);px(294+v*9,348+v*10,2,2)}
   }
   const drop=calm?1:ease((T-.48)/.42),bounce=calm?0:T>.9&&T<1.17?Math.round(-4*Math.sin((T-.9)/.27*Math.PI)):0;
   part('logo',0,Math.round((1-drop)*-114)+bounce);
   if(ready&&(calm||Math.floor((T-1.15)/.75)%2===0))part('start');
   // Composite to the live LCD raster. Destination coordinates and all drawing are integer pixel aligned.
   out.imageSmoothingEnabled=false;out.fillStyle=tones[0];out.fillRect(0,0,canvas.width,canvas.height);
   const fitScale=Math.min(canvas.width/W,canvas.height/H),w=Math.max(1,Math.round(W*fitScale)),h=Math.max(1,Math.round(H*fitScale));out.drawImage(scene,Math.round((canvas.width-w)/2),Math.round((canvas.height-h)/2),w,h);
   raf=requestAnimationFrame(paint);
  }
  raf=requestAnimationFrame(paint);
  const t=performance.now();while(!window.cartoonArt&&performance.now()-t<12000&&!done)await wait(60);
  await wait(Math.max(0,(calmMotion?0:1150)-(performance.now()-t)));if(done)return;
  ready=true;loading.hidden=true;el.classList.add('ready');el.onclick=()=>{if(done||stop)return;stop=true;cancelAnimationFrame(raf);el.classList.add('go');beginAudio();Chip.fx('start');setTimeout(leave,calmMotion?0:220)};el.focus({preventScroll:true});
 }
 function leave(){if(done)return;done=true;cancelAnimationFrame(raf);overlay.classList.remove('splashOn');showBoards()}
 return {show,get done(){return done}}
})();
