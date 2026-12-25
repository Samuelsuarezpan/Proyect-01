/* Presentación: los tres héroes suben a la muralla, cae el título y espera un toque (que además enciende el sonido). */
const Splash=(()=>{
 let done=false;
 async function show(){
  state='splash';overlay.classList.remove('hidden');overlay.classList.add('splashOn');panel.innerHTML='<button id="splash" aria-label="Toy Attack. Toca para empezar"></button>';const el=panel.firstChild;
  const wait=ms=>new Promise(r=>setTimeout(r,ms)),img=new Image();
  const art=new Promise((ok,no)=>{img.onload=ok;img.onerror=no;img.src='./pocket-splash.webp'}),fonts=Promise.all([8,32].map(n=>document.fonts?.load(n+'px "Toy Pixel '+n+'"'))).catch(()=>{});
  try{await Promise.race([art,wait(9000).then(()=>{throw 0})]);await Promise.race([fonts,wait(3000)])}catch{return leave()}
  if(done)return;
  el.innerHTML='<i class="sp bg"></i><i class="sp normal"></i><i class="sp rapid"></i><i class="sp impact"></i><i class="sp wall"></i>'+Pocket.logo(['TOY','ATTACK'],true)+'<b>Cargando</b>';
  // En pantallas bajas la escena baja un poco; en las altas el título se centra en el cielo.
  const fit=()=>{const lp=parseFloat(getComputedStyle(game).getPropertyValue('--lp'))||1,h=el.clientHeight/lp;el.style.setProperty('--low',Math.round(clamp(500-h,0,40)));el.style.setProperty('--top',Math.round(Math.max(4,(h-492)/2)))};fit();window.addEventListener('resize',()=>{if(!done)fit()});
  const t=performance.now();while(!window.cartoonArt&&performance.now()-t<12000)await wait(60);
  await wait(Math.max(0,(calmMotion?0:1150)-(performance.now()-t)));if(done)return;
  el.querySelector('b').textContent='Toca para empezar';el.classList.add('ready');el.onclick=()=>{if(el.classList.contains('go'))return;el.classList.add('go');beginAudio();Chip.fx('start');setTimeout(leave,calmMotion?0:420)};el.focus({preventScroll:true})}
 function leave(){if(done)return;done=true;overlay.classList.remove('splashOn');showBoards()}
 return {show,get done(){return done}}
})();
