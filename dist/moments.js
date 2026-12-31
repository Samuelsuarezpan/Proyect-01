/* Los tres momentos de premio, cada uno con su puesta en escena:
   nivel    → franja de rayos y cartas; claro y rápido.
   cofre    → un cofre que cae, tiembla y se abre soltando monedas; no se elige nada.
   reliquia → la pantalla se apaga y giran dos rodillos; se elige una de las dos para el resto de la partida.
   Todo se pinta en lienzos pequeños donde 1 punto = 1 píxel de la consola. */
const Moments=(()=>{
 const T=Color16.ui,GAP=3.5,sheet=new Image(),RP=['red','green','wood','ice','gold','stone','gold','ice','red','cyan','magic'].map(k=>Color16.ramps[k]),rel=(g,id,x,y)=>g.drawImage(Color16.crop(sheet,id*72,0,72,72,RP[id]),x,y);sheet.src='./relics.webp';
 let run=0,last=-99,reel=[],stops=[];
 const canvas=(kind,w,h,data='')=>'<canvas class="stage" data-kind="'+kind+'" width="'+w+'" height="'+h+'" style="--w:'+w+';--h:'+h+'" data-x="'+data+'" aria-hidden="true"></canvas>';
 const box=(g,t,x,y,w,h)=>{g.fillStyle=T[t];g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))};
 // Rayos que giran despacio, recortados en círculo.
 function rays(g,cx,cy,r,turn,n,t,inner=0){const {width:w,height:h}=g.canvas;g.fillStyle=T[t];for(let y=Math.max(0,cy-r|0);y<Math.min(h,cy+r);y++){let from=-1;for(let x=0;x<=w;x++){const dx=x-cx,dy=y-cy,d=dx*dx+dy*dy,on=x<w&&d<r*r&&d>=inner*inner&&((Math.atan2(dy,dx)/6.2832*n+turn+99)%1)<.5;if(on&&from<0)from=x;else if(!on&&from>=0){g.fillRect(from,y,x-from,1);from=-1}}}}
 const glint=(g,x,y,s,t=3)=>{box(g,t,x-s,y,s*2+1,1);box(g,t,x,y-s,1,s*2+1)};
 function coin(g,x,y,turn){const w=[7,5,1,5][turn&3];x=Math.round(x-w/2);y=Math.round(y);box(g,0,x-1,y,w+2,7);box(g,0,x,y-1,w,9);box(g,3,x,y,w,7);if(w>1){box(g,2,x+w-1,y,1,7);box(g,2,x+(w>>1),y+2,1,3)}}
 // Cofre de 64×46. `up` levanta la tapa: 0 cerrado, 1 abierto del todo.
 function chest(g,x,y,up){
  x=Math.round(x);y=Math.round(y);const bands=[6,50];
  if(up>0){const hgt=Math.round(8+12*up);box(g,0,x+1,y-hgt,62,hgt+8);box(g,1,x+3,y-hgt+2,58,hgt+4);box(g,0,x+6,y-hgt+5,52,hgt);for(const b of bands){box(g,2,x+b,y-hgt+1,8,4);box(g,3,x+b,y-hgt+1,8,1)}
   box(g,3,x+5,y-1,54,8);box(g,2,x+5,y+4,54,3);for(let i=0;i<8;i++){const cx=x+6+i*7,cy=y-4-(i*5%4)-(i>1&&i<6?3:0);box(g,0,cx-1,cy-1,8,8);box(g,3,cx,cy,6,6);box(g,2,cx+2,cy+2,2,3)}}
  else{box(g,0,x+4,y-14,56,2);box(g,0,x+2,y-12,60,3);box(g,0,x,y-9,64,16);box(g,2,x+4,y-12,56,3);box(g,2,x+2,y-9,60,14);box(g,3,x+5,y-12,54,1);box(g,3,x+3,y-9,58,2);box(g,1,x+2,y-1,60,1);for(const b of bands){box(g,0,x+b-1,y-12,10,17);box(g,3,x+b,y-12,8,17);box(g,2,x+b+5,y-12,3,17);box(g,0,x+b+3,y-6,2,2)}}
  box(g,0,x,y+5,64,27);box(g,2,x+2,y+7,60,23);box(g,3,x+2,y+7,60,1);box(g,1,x+2,y+14,60,1);box(g,1,x+2,y+22,60,1);box(g,1,x+2,y+28,60,2);
  for(const b of bands){box(g,0,x+b-1,y+5,10,27);box(g,3,x+b,y+7,8,23);box(g,2,x+b+5,y+7,3,23);for(const k of [10,25])box(g,0,x+b+3,y+k,2,2)}
  box(g,0,x+25,y+1,14,16);box(g,3,x+27,y+3,10,12);box(g,2,x+34,y+3,3,12);box(g,0,x+31,y+6,3,3);box(g,0,x+32,y+9,1,4)}
 const draw={
  tumba:g=>Tomb.draw(g),
  // La muralla del jugador con los rayos detrás: sube al empezar.
  nivel(g,t,w,h){box(g,0,0,0,w,h);rays(g,w/2,h+6,w,t*.25,18,1);const s=Math.round((1-Math.min(1,t/.25))*26);
   for(let i=0;i<6;i++){const x=[46,58,70,w-71,w-59,w-47][i],y=h-((t*26+i*17)%(h+12));box(g,2,x-3,y+3,7,2);box(g,2,x-2,y+1,5,2);box(g,3,x-1,y-1,3,2)}
   for(const x of [6,w-32]){Fort.flag(g,x+13,s+2,t,x>99?-1:1);Fort.tower(g,x,30+s,26,h,t)}Fort.merlons(g,0,h-12+s,w)},
  cofre(g,t,w,h){const open=1.05,cx=w>>1,y=h-41,q=t-open;box(g,0,0,0,w,h);
   if(q>0)rays(g,cx,y,Math.min(w,q*420),t*.3,14,1);
   Fort.wall(g,0,h-9,w,9);box(g,3,0,h-10,w,1);for(const x of [22,w-22])Fort.torch(g,x,h-52,t);
   if(q<0){const fall=t<.28?-(h-20)*(1-(t/.28)**2):t<.4?-5*Math.sin((t-.28)/.12*3.14):0,shake=t>.5?Math.round(Math.sin(t*58)*(1+(t-.5)*3)):0;chest(g,cx-32+shake,y+fall,0);if(t>.62)box(g,3,cx-30+shake,y+4,60,Math.min(3,(t-.62)*9))}
   else{const up=calmMotion?1:q<.12?q/.12*1.25:q<.24?1.25-.25*(q-.12)/.12:1;chest(g,cx-32,y,up);
    for(let i=0;i<14;i++){const a=(i%7-3)*21+(i>6?9:-5),v=150+i*37%70,k=q-i*.03,yy=y-8-v*k+215*k*k;if(k>0&&yy<h-3)coin(g,cx+a*k*1.35,yy,Math.floor(k*14+i))}
    for(let i=0;i<5;i++){const k=(t*1.1+i*.37)%1;if(k<.45)glint(g,cx+[-58,-38,3,40,60][i],[20,8,5,10,24][i],k<.15||k>.3?1:3,0)}
    }},
  // Un altar: el rodillo gira, frena y se para en la reliquia; entonces el fondo arde y ella flota.
  altar(g,t,w,h,i,id){const q=t-(stops[i]??0),cx=w/2,ready=sheet.complete&&sheet.naturalWidth;box(g,0,0,0,w,h);
   if(q<0){const r=-q,V=7,SLOW=1.1,d=r<SLOW?V*r*r/(2*SLOW):V*(r-SLOW/2),n=reel.length||1,at=reel.indexOf(id),gap=84;
    if(ready){g.save();g.beginPath();g.rect(0,4,w,h-18);g.clip();const k=Math.floor(d),f=d-k;for(const m of [-1,0,1,2]){const x=reel[(((at-k-m)%n)+n)%n];rel(g,x,cx-36,Math.round(10+(f-m)*gap))}g.restore()}
    for(const s of [0,1]){const x=s?w-9:2;for(let j=0;j<4;j++)box(g,3,s?x+3-j:x+j,46-3+j,1,7-j*2)}}
   else{rays(g,cx,46,Math.min(70,q*300),t*.18*(i?-1:1),12,1);const f=calmMotion?0:Math.round(q<.3?Math.sin(q/.3*3.14)*5:Math.sin(q*2.4)*2);
    if(ready)rel(g,id,cx-36,10+f);
    for(let j=0;j<6;j++){const k=(t*.7+j*.29)%1;if(k<.4)glint(g,[8,w-9,16,w-15,6,w-7][j],[16,28,70,76,48,58][j],k<.12||k>.28?1:2)}}
   box(g,2,cx-22,h-13,44,3);box(g,3,cx-22,h-13,44,1);box(g,1,cx-17,h-10,34,5);box(g,2,cx-26,h-5,52,5);box(g,3,cx-26,h-5,52,1)}};
 function play(){const id=++run,from=performance.now(),all=[...panel.querySelectorAll('canvas.stage')];let shown=-1;
  const step=now=>{if(id!==run||!all.some(c=>c.isConnected))return;const n=Math.floor((now-from)/33);if(n!==shown){shown=n;const t=calmMotion?9:n/30;for(const c of all){const [i,id]=c.dataset.x.split(',').map(Number);draw[c.dataset.kind](c.getContext('2d'),t,c.width,c.height,i,id)}if(calmMotion&&sheet.complete)return}requestAnimationFrame(step)};step(from)}
 // `mode` cambia el aspecto de toda la pantalla mientras dura el momento.
 function open(mode){Fort.leave();overlay.classList.remove('mNivel','mCofre','mReliquia','mMuerte','mTaller','tight','now');overlay.classList.add(mode);play()}
 function close(){run++;last=time;overlay.classList.remove('mNivel','mCofre','mReliquia','mMuerte','mTaller','tight','now')}
 function reset(){run++;last=-99;overlay.classList.remove('mNivel','mCofre','mReliquia','mMuerte','mTaller','tight','now')}
 // Respiro entre dos momentos; un cofre o una reliquia en camino pasan antes que el nivel.
 const free=()=>time-last>=GAP&&!Loot.pending&&!Relics.pending;
 return {spin(r,s){reel=r;stops=s},canvas,open,close,reset,free,sheet,GAP};
})();
