/* Final de la partida: noche, una lápida que cae de golpe, el tiempo aguantado que se va grabando en la piedra y el alma
   del héroe que sube. Los datos y los botones salen después; un toque lo salta todo. */
const Tomb=(()=>{
 // En pantallas altas la escena gana cielo para que suba el alma.
 const T=Color16.ui,W=236,HIT=.62,CUT=[1.05,2.05],SOUL=1.7,SHOW=2.5;
 let H=158,GROUND=134,secs=0,note='',record=false,born=0,hero='h:normal',ghost=null;
 const now=()=>calmMotion?9:(performance.now()-born)/1000;
 const box=(g,c,x,y,w,h)=>{g.fillStyle=T[c];g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))};
 const disc=(g,c,cx,cy,r)=>{g.fillStyle=T[c];for(let y=-r;y<=r;y++){const x=Math.round(Math.sqrt(r*r-y*y));g.fillRect(cx-x,cy+y,x*2,1)}};
 function html(s,o={}){secs=Math.floor(s);note=o.note||'';record=!!o.record;hero='h:'+starter;H=document.querySelector('#game').clientHeight>640?206:158;GROUND=H-24;return '<div class="tomb" role="img" aria-label="Has aguantado '+clock(secs)+'. '+note+'">'+Moments.canvas('tumba',W,H)+'</div><div class="bigTime" hidden>'+clock(secs)+'</div>'}
 // `still`: ya grabada, al volver del taller.
 function open(still){
  Fort.resume('final');const body=panel.querySelector('.fBody');born=performance.now()-(still?9000:0);const c=panel.querySelector('.tomb canvas');if(H>158&&body.scrollHeight>body.clientHeight+1){H=158;GROUND=H-24;c.height=H;c.style.setProperty('--h',H)}Moments.open('mMuerte');const el=panel.querySelector('.tomb'),live=()=>state==='end'&&el.isConnected&&overlay.classList.contains('mMuerte');overlay.classList.toggle('now',!!still||calmMotion);if(still)return;
  Chip.fx('over');if(calmMotion)return;const at=(s,f)=>setTimeout(()=>{if(live()&&!overlay.classList.contains('now'))f()},s*1000);
  at(HIT,()=>{sound(44,.24,.6);sound(70,.16,.3);const g=document.querySelector('#game');g.classList.remove('thud');void g.offsetWidth;g.classList.add('thud')});
  for(let i=0;i<7;i++)at(CUT[0]+i*.14,()=>sound(1500+i%2*300,.03,.04));at(CUT[1],()=>{sound(90,.12,.3);if(record)Chip.fx('record')});
  overlay.onpointerdown=()=>{if(live()&&now()>.3&&now()<SHOW){born=performance.now()-SHOW*1000;overlay.classList.add('now')}}}
 // El alma: el propio héroe en dos tonos, que se deshace en puntos al subir.
 function soul(g,t){const art=window.cartoonArt;if(!art?.cast||t<0||t>3.4)return;ghost||=Object.assign(document.createElement('canvas'),{width:90,height:90});const q=ghost.getContext('2d',{willReadFrequently:true});q.clearRect(0,0,90,90);Pocket.sprite(q,art,hero,Math.floor(t*12)%24,45,84,1);
  const img=q.getImageData(0,0,90,90),d=img.data,fade=t<.5?t/.5:t>2?Math.max(0,1-(t-2)/1.2):1,M=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  for(let i=0;i<d.length;i+=4){if(d[i+3]<110){d[i+3]=0;continue}const p=i/4,x=p%90,y=p/90|0;if(M[(y&3)*4+(x&3)]/16>=fade){d[i+3]=0;continue}const c=d[i]*54+d[i+1]*183+d[i+2]*19<256*110?[56,110,131]:[219,255,234];d[i]=c[0];d[i+1]=c[1];d[i+2]=c[2];d[i+3]=255}
  q.putImageData(img,0,0);g.drawImage(ghost,Math.round(W/2-45+Math.sin(t*2.6)*7),Math.round(GROUND-130-t*(H>160?25:14)))}
 function stone(g,cx,top,w,h){const x=cx-w/2,R=22,row=(c,i,o)=>{const u=R-i,s=i<R?Math.round(R-Math.sqrt(Math.max(0,R*R-u*u))):0;box(g,c,x+s+o,top+i,w-s*2-o*2,1)};
  for(let i=0;i<h;i++)row(0,i,-2);box(g,0,x+18,top-2,w-36,2);for(let i=0;i<h;i++)row(3,i,0);for(let i=3;i<h;i++)row(2,i,3);for(let i=6;i<h;i++){const u=Math.max(0,R-i),s=i<R?Math.round(R-Math.sqrt(R*R-u*u)):0;box(g,1,x+w-s-6,top+i,4,1)}
  // Grietas y musgo.
  for(const [a,b,l] of [[13,16,5],[16,18,3],[18,20,4]])box(g,1,x+a,top+b,l,2);for(let i=0;i<w-8;i+=7)box(g,1,x+4+i,top+h-5-(i*5%4),5,6)}
 function candle(g,x,y,t,on){box(g,2,x-3,y-12,6,12);box(g,3,x-3,y-12,2,12);box(g,1,x-1,y-15,1,3);if(on){const f=calmMotion?0:Math.floor(t*7+x)%3;disc(g,1,x,y-19,7);disc(g,2,x,y-19-(f>1?1:0),4);box(g,3,x-1,y-21-f,2,5+f)}}
 function legacyDraw(g){
  const t=now(),cx=W/2,label=clock(secs),w=Math.max(142,label.length*32+16),h=104,rest=GROUND-h+5;box(g,0,0,0,W,H);
  // Noche: luna, puntos de luz y loma.
  disc(g,1,W-30,28,20);disc(g,2,W-30,28,15);disc(g,0,W-37,23,13);for(let i=0;i<13;i++)if(calmMotion||Math.sin(t*1.3+i*2)>-.75)box(g,i%3?1:2,8+i*53%(W-14),6+i*29%(H-84),1+(i%4<1),1+(i%4<1));
  for(let x=0;x<W;x+=2){const y=GROUND-8+Math.round(((x-cx)/cx)**2*9);box(g,1,x,y,2,H-y);box(g,2,x,y,2,1)}
  if(t>=HIT)soul(g,t-SOUL);
  const fall=t<.3?null:t<HIT?rest-(1-((t-.3)/(HIT-.3))**2)*170:rest+(t<HIT+.09?4:0);
  if(fall!==null){stone(g,cx,fall,w,h);
   if(t>=HIT){const a=clamp((t-CUT[0])/(CUT[1]-CUT[0]),0,1),v=clock(secs*(1-(1-a)**2)),y=fall+50;Pocket.text(g,'D.E.P.',cx,fall+18,8,T[0],'center',1);
    if(a>0||t>=CUT[1]){const s=a<1?v:label;Pocket.text(g,s,cx+2,y+2,64,T[3],'center',1);Pocket.text(g,s,cx,y,64,T[0],'center',1)}
    if(a>0&&a<1)for(let i=0;i<7;i++){const k=(t*3+i*.31)%1;box(g,i%2?3:2,cx+(i-3)*17+k*8*(i%2?1:-1),y+8+k*k*34,2,2)}
    if(t>=CUT[1])Pocket.text(g,note,cx,fall+87,8,T[0],'center',1)}}
  // Hierba por delante y polvo del golpe.
  for(let x=2;x<W;x+=9){const y=GROUND+(x*7%5);box(g,2,x,y-3,1,5);box(g,2,x+2,y-5,1,7);box(g,2,x+4,y-2,1,4)}
  const k=(t-HIT)/.6;if(k>=0&&k<1)for(let i=0;i<10;i++){const s=i%2?1:-1,r=Math.round((9-i*.5)*(1-k));if(r>0)disc(g,i%3?3:2,Math.round(cx+s*(w/2-6+k*(18+i*3))),Math.round(GROUND+1-i%4*5*k-k*8),r)}
  for(const s of [-1,1])candle(g,Math.round(cx+s*(w/2+16)),GROUND+5,t,t>HIT+.9+(s>0?.25:0))}
 // Three original hero-specific gravestones, drawn in the native LCD palette.
 let art=new Image();art.src='./pocket-tombs.webp';
 // La noche en azul y la piedra en gris cálido, cada capa con su paleta.
 art.addEventListener('load',()=>{const im=art,c=document.createElement('canvas'),g=c.getContext('2d',{willReadFrequently:true});c.width=im.naturalWidth;c.height=im.naturalHeight;g.drawImage(im,0,0);Color16.recolor(g,0,0,c.width,206,[Color16.ui[0],...Color16.ramps.blue.slice(1)]);Color16.recolor(g,0,206,c.width,c.height-206,Color16.ramps.stone);c.complete=true;c.naturalWidth=c.width;art=c},{once:true});
 const heroIndex={'h:normal':0,'h:rapid':1,'h:impact':2};
 function draw(g){
  if(!art.complete||!art.naturalWidth)return legacyDraw(g);
  const t=now(),i=heroIndex[hero]??0,sy=H/206,cx=[127,121,119][i],dy=t<.3?-H:t<HIT?Math.round(-(1-((t-.3)/(HIT-.3))**2)*H):t<HIT+.09?2:0;
  g.imageSmoothingEnabled=false;g.drawImage(art,i*W,0,W,206,0,0,W,H);
  if(t>=HIT)soul(g,t-SOUL);
  g.drawImage(art,i*W,206,W,206,0,dy,W,H);
  if(t>=HIT){const a=clamp((t-CUT[0])/(CUT[1]-CUT[0]),0,1),label=clock(secs),v=clock(secs*(1-(1-a)**2));
   Pocket.text(g,'D.E.P.',cx,Math.round(80*sy)+dy,8,T[0],'center',1);
   if(a>0){const value=a<1?v:label;Pocket.text(g,value,cx,Math.round(111*sy)+dy,value.length<=5?32:8,T[0],'center',1);}
   if(t>=CUT[1]){const rows=note==='¡Nuevo récord!'?['¡RÉCORD!']:note.length>7?['Récord',note.replace(/^Récord /,'')]:[note];rows.forEach((v,j)=>Pocket.text(g,v,cx,Math.round((130-(rows.length-1)*4+j*11)*sy),8,T[0],'center',1));}
   if(a>0&&a<1)for(let j=0;j<7;j++){const k=(t*3+j*.31)%1;box(g,j%2?3:2,cx+(j-3)*10+k*8*(j%2?1:-1),Math.round(111*sy)+8+k*k*23,2,2)}
  }
  const k=(t-HIT)/.6;if(k>=0&&k<1)for(let j=0;j<10;j++){const s=j%2?1:-1,r=Math.round((7-j*.4)*(1-k));if(r>0)disc(g,j%3?3:2,Math.round(W/2+s*(64+k*(18+j*3))),Math.round(H-20-j%4*5*k-k*8),r)}
 }
 // La lápida pintada, para el cementerio: devuelve dónde cae su centro.
 function paint(g,id,c){if(!art.complete||!art.naturalWidth)return 0;const i=heroIndex['h:'+id]??0;g.imageSmoothingEnabled=false;for(const y of [0,206])g.drawImage(art,i*W,y,W,206,c-118,0,W,206);return [127,121,119][i]}
 return {html,open,draw,paint,now,SHOW};
})();
