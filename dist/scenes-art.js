/* Ilustraciones de la historia, dibujadas por código en los cuatro tonos. Todo ocurre en el mundo medieval del juego: nada del mundo real. *** PROVISIONALES ***: se pueden cambiar una a
   una por láminas; cada función recibe (lienzo, ancho, alto, segundos, argumento) y llena la pantalla. */
const SceneArt=(()=>{
 const T=Pix.T,B=(g,c,x,y,w,h)=>{g.fillStyle=T[c];g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))},still=t=>calmMotion?0:t,cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
 const cache={},pic=(k,w,h,f,o)=>cache[k]??=Pix.make(w,h,f,o),put=(g,c,x,feet)=>g.drawImage(c,Math.round(x-c.width/2),Math.round(feet-c.height));
 const txt=(g,s,x,y,z,c,e)=>Pocket.text(g,s,x,y,z,T[c],'center',1,e!==undefined?T[e]:undefined);
 const snow=(g,w,h,t,n=60,c=3,v=16)=>{for(let i=0;i<n;i++){const k=1+i%3*.5,y=(i*.3819%1*(h+6)+still(t)*v*k)%(h+6)-3,x=(i*.618%1*w+Math.sin(still(t)*.6+i)*7+w)%w;B(g,i%4?c:Math.max(1,c-1),x,y,i%5?1:2,i%5?1:2)}};
 const disc=(g,c,x,y,r)=>{for(let j=-r;j<=r;j++){const q=Math.round(Math.sqrt(r*r-j*j));B(g,c,x-q,y+j,q*2+1,1)}};
 const tree=(s,bare)=>pic('tree'+s+bare,130,150,q=>{q.p([[56,150],[60,92],[54,70],[76,70],[70,92],[76,150]],1);q.l(63,96,36,62,7,1);q.l(66,92,96,58,7,1);q.l(65,80,66,40,8,1);q.r(60,96,2,40,2);q.r(65,104,1.4,34,0);
   if(bare){q.l(38,66,22,44,4,1);q.l(44,72,46,42,4,1);q.l(92,62,108,40,4,1);q.l(82,72,84,40,4,1);q.l(66,48,56,20,4,1);q.l(66,48,78,18,4,1);return}
   for(const [x,y,r] of [[34,56,26],[65,34,32],[97,56,26],[50,60,24],[80,60,24]])q.e(x,y,r,r*.86,2);for(const [x,y,r] of [[28,48,13],[58,22,17],[92,46,12]])q.e(x,y,r,r*.6,3);for(const [x,y] of [[40,68],[66,60],[92,70],[74,42],[48,44],[104,60]])q.e(x,y,7,3,1)},{s});
 function slab(g,x,y,w,h,name,mark,flowers){const R=Math.min(24,w>>1);const s=(c,a,b,W,H,r)=>{for(let i=0;i<H;i++){const q=i<r?Math.round(r-Math.sqrt(r*r-(r-i)**2)):0;B(g,c,a+q,b+i,W-q*2,1)}};
  s(0,x-w/2-2,y-h-2,w+4,h+2,R);s(3,x-w/2,y-h,w,h,R-1);s(2,x-w/2+2,y-h+2,w-3,h-2,R-2);B(g,1,x+w/2-4,y-h+R,4,h-R);const big=name.length*16<w-12;
  // Emblema de cada uno, tallado: estrella, martillo y arco. Las tres llevan el mismo día.
  const E=[['...0...','...0...','..000..','0000000','..000..','...0...','...0...'],['0000000','0000000','0000000','...0...','...0...','...0...','...0...'],['..00...','.0..0..','.0...0.','0000000','.0...0.','.0..0..','..00...']][mark];
  E.forEach((r,j)=>[...r].forEach((c,i)=>{if(c==='0'){B(g,3,x-6+i*2,y-h+11+j*2,2,2);B(g,0,x-7+i*2,y-h+10+j*2,2,2)}}));
  txt(g,name,x,y-h+42,big?32:8,0);txt(g,"26",x,y-h+(big?66:61),big?32:8,0);txt(g,"DICIEMBRE",x,y-h+(big?84:73),8,0);
  for(let k=-w/2;k<w/2+4;k+=6){B(g,1,x+k,y-4,1,5);B(g,2,x+k+2,y-6,1,7)}
  if(flowers)for(const k of [-.36,-.2,.22,.38]){const X=Math.round(x+w*k),Y=y-9-Math.round(Math.abs(k)*10);B(g,2,X,Y,1,10);B(g,3,X-2,Y-1,5,2);B(g,3,X-1,Y-2,2,5);B(g,0,X,Y,1,1)}}
 const hero=(g,id,x,feet,t)=>(id==='oliver'?Oliver.draw(g,Oliver.idle(still(t)),x,feet,2/3,1.5):SiegeMotion.hero(g,id,{t:still(t),rate:1,fireTimer:.5},x,feet,2/3)||Pocket.sprite(g,window.cartoonArt,'h:'+id,Math.floor(still(t)/1.6%1*24),x,feet,1));
 const art={
  negro(g,w,h){B(g,0,0,0,w,h)},
  // Encendido de la consola: baja el nombre de la compañía y, al llegar, suelta su eco.
  marca(g,w,h,t){B(g,2,0,0,w,h);const cx=w/2,cy=Math.round(h*.44),k=calmMotion?1:cl(t/1.1),y=Math.round(-30+(cy+30)*k),[a,b]=StoryTexts.console.maker.split(' '),e=t-1.1;
   if(k>=1&&!calmMotion)for(let i=0;i<3;i++){const r=(e-i*.22)*150+40;if(r>95&&r<230)for(let j=0;j<72;j++){const q=j*Math.PI/36;B(g,r<150?0:1,cx+Math.cos(q)*r,cy+10+Math.sin(q)*r*.7,2,2)}}
   // Letras de bloque, dibujadas a mano: trazo de 9 puntos.
   const L={E:[[0,0,9,46],[0,0,34,9],[0,18,28,9],[0,37,34,9]],C:[[4,0,30,9],[0,4,9,38],[4,37,30,9]],H:[[0,0,9,46],[25,0,9,46],[0,18,34,9]],O:[[4,0,26,9],[4,37,26,9],[0,4,9,38],[25,4,9,38]]},x0=Math.round(cx-(a.length*42-8)/2);
   [...a].forEach((c,i)=>(L[c]||[]).forEach(([X,Y,W,H])=>B(g,0,x0+i*42+X,y-23+Y,W,H)));if(k>=1){B(g,0,cx-80,cy+31,160,2);txt(g,b.split('').join(' '),cx,cy+50,32,0)}},
  // El tablero se apaga de arriba abajo y queda en negro.
  cierra(g,w,h,t){if(calmMotion||t>1.3)return B(g,0,0,0,w,h);const k=Math.floor(h*cl(t/1.3)/8)*8;B(g,0,0,0,w,k);for(let y=k;y<k+24;y+=2)for(let x=(y/2%2)*2;x<w;x+=4)B(g,0,x,y,2,2)},
  lapidas(g,w,h,t,n){n=+n;const end=Saga.done.end,ground=Math.round(h*.8),t0=1.1,gap=n>1?2.1:0;B(g,0,0,0,w,h);disc(g,2,Math.round(w*.8),Math.round(h*.13),13);disc(g,0,Math.round(w*.8)-6,Math.round(h*.13)-4,12);
   put(g,tree(h>330?1.5:1.1,!end),w*(n>1?.5:.2),ground+4);if(!end)snow(g,w,h,t,46,2);else for(let i=0;i<20;i++)B(g,i%3?1:2,6+i*61%(w-12),5+i*37%(h*.4),2,2);
   for(let i=0;i<w;i++){const y=ground+Math.round(Math.sin(i/w*3.1+.4)*-5);B(g,1,i,y,1,h-y)}for(let i=0;i<40;i++)B(g,end?2:3,i*.618%1*w,ground+4+i*.271%1*Math.max(8,h-ground-6),end?1:2,1+(end?2:0));
   const who=[['ARTHUR',0],['THOMAS',1],['ELEANOR',2]],tw=n>1?Math.min(86,(w-14)/3):Math.min(150,w-70),th=n>1?104:118;
   for(let i=0;i<n;i++){const k=calmMotion?1:cl((t-t0-i*gap)/1.3);if(k<=0)continue;const x=n>1?w/2+(i-1)*(tw+3):w/2,y=ground+2,s=k<1?Math.round(Math.sin(t*50)):0;g.save();g.beginPath();g.rect(x-tw/2-4,y-th-6,tw+8,th+7);g.clip();slab(g,x+s,y+Math.round((1-k)*th),tw,th,who[i][0],who[i][1],end);g.restore();if(k<1)for(let j=0;j<7;j++)B(g,2,x-tw/2+j*tw/6+s,y-2-j%3,4,3)}},
  /* El roble del bosque, bajo el que acaba todo. Sin nada: de día, los cuatro · noche: nadie, en silencio · alba: sale el sol
     y llegan · adios: los tres se van en luz y él se queda mirando. */
  arbol(g,w,h,t,mode){const night=mode==='noche',dawn=mode==='alba',bye=mode==='adios',f=Math.round(h*.68),rise=dawn?(calmMotion?1:cl(t/3.4)):1,sky=night||dawn&&rise<.25?0:dawn&&rise<.6?1:dawn&&rise<.95?2:3;B(g,sky,0,0,w,h);
   if(sky<2)for(let i=0;i<34;i++)B(g,i%3?1:2,i*.618%1*w,i*.271%1*h*.5,2,2);
   if(!night){const sx=Math.round(w*.5),sy=Math.round(f-10-(dawn?rise:1)*h*.42);g.fillStyle=T[sky===3?2:Math.min(3,sky+1)];if(dawn||bye)for(let i=0;i<16;i++){const a=i*Math.PI/8+still(t)*.05;for(let r=46;r<w;r+=10)B(g,sky===3?2:sky+1,sx+Math.cos(a)*r,sy+Math.sin(a)*r,4,4)}if(dawn)disc(g,3,sx,sy,30);if(!dawn&&!bye)for(let i=0;i<4;i++){const x=(i*97+still(t)*4)%(w+60)-30,y=20+i*23;B(g,2,x,y,34,4);B(g,2,x+8,y-4,18,4)}}
   for(let x=0;x<w;x++){const y=f-34+Math.round(Math.sin(x*.035)*8);B(g,sky===2?1:night?1:2,x,y,1,h-y)}
   put(g,tree(h>330?2:1.6,night),w/2,f+4);B(g,night?0:1,0,f+2,w,h);for(let i=0;i<70;i++){const x=i*53%w,y=f+4+i*31%Math.max(10,h-f-6);B(g,night?1:2,x,y,1,3);if(i%6===0&&!night){B(g,3,x-1,y-2,3,3);B(g,0,x,y-1,1,1)}}
   for(let i=0;i<9;i++){const k=(still(t)*.13+i*.111)%1;B(g,night?2:1,w*.2+i*w*.075+Math.sin(k*9+i)*8,f*.35+k*f*.62,3,2)}
   if(night)return;const q=Math.min(84,w*.225),o=f+36,ox=w/2-q*.44;
   [['normal',-1.45,0],['rapid',.52,-2],['impact',1.5,0]].forEach(([id,dx,dy],i)=>{const x=w/2+q*dx,go=bye?t-1-i*1.3:-1;if(dawn&&!calmMotion&&t<2.6+i*.4)return;
    if(go<0||calmMotion)hero(g,id,x,o+dy,t+i*.5);else if(go<.7&&Math.floor(go*16)%2)hero(g,id,x,o+dy,t);
    if(go>=0&&!calmMotion)for(let k=0;k<16;k++){const a=go-k*.05;if(a>0&&a<2.6)B(g,k%3?3:2,x+Math.sin(k*2.4+a)*20,o-8-k%5*9-a*46,3,3)}});
   Oliver.draw(g,Oliver.idle(still(t)),ox,o+10,2/3,1.5)},
  // Los cuatro en la muralla, sin nada que defender.
  muralla(g,w,h,t){const y=Math.round(h*.56);B(g,2,0,0,w,h);Pocket.castle(g,w,0,y,t,calmMotion,Progress.castle);Pocket.rampart(g,w,y,y+18,false,Progress.castle);for(let i=0;i<30;i++)B(g,1,i*61%w,y+30+i*37%Math.max(8,h-y-34),3,2);
   const q=Math.min(78,w*.225);[['normal',-1.5],['oliver',-.5],['rapid',.5],['impact',1.5]].forEach(([id,k],i)=>hero(g,id,w/2+q*k,y,t+i*.6));Pocket.rampart(g,w,y,y+18,false,Progress.castle)},
  // Amuleto mágico, como los de las reliquias.
  amuleto(g,w,h,t){B(g,0,0,0,w,h);const cx=Math.round(w/2),cy=Math.round(h*.44),s=still(t);for(let i=0;i<16;i++){const a=i*Math.PI/8+s*.1;for(let r=62;r<130;r+=9)B(g,r>100?1:2,cx+Math.cos(a)*r,cy+Math.sin(a)*r,3,3)}disc(g,1,cx,cy,56);
   put(g,pic('amuleto',60,72,q=>{for(let i=0;i<=26;i++){const a=Math.PI*(i/26);q.r(30+Math.cos(a)*22-1.5,4+Math.sin(a)*32-1.5,3,3,3)}q.p([[30,34],[43,48],[30,68],[17,48]],3);q.p([[30,40],[38,48],[30,61],[22,48]],1);q.p([[30,40],[34,48],[30,53],[26,48]],2);q.r(27,30,6,6,2)},{s:1.5}),cx,cy+48);
   if(calmMotion||Math.floor(t*2)%3===0){B(g,3,cx+16,cy-6,9,3);B(g,3,cx+19,cy-9,3,9)}},
  heroe(g,w,h,t,id){B(g,0,0,0,w,h);const cx=w/2,cy=Math.round(h*.6);g.fillStyle=T[1];for(let i=0;i<14;i++){const a=i*Math.PI/7+still(t)*.12;g.beginPath();g.moveTo(cx,cy);g.lineTo(cx+Math.cos(a)*h,cy+Math.sin(a)*h);g.lineTo(cx+Math.cos(a+.2)*h,cy+Math.sin(a+.2)*h);g.fill()}
   disc(g,2,cx|0,cy,Math.round(Math.min(w,h)*.27));B(g,0,cx-50,cy+46,100,5);const c=document.createElement('canvas');c.width=180;c.height=150;const q=c.getContext('2d',{willReadFrequently:true}),k=t<.55&&!calmMotion;hero(q,id,90,136,t);if(k){q.globalCompositeOperation='source-in';q.fillStyle=T[Math.floor(t*14)%2?0:3];q.fillRect(0,0,180,150)}g.drawImage(c,Math.round(cx-90),cy+48-136);solid(g,w,h)},
  // Oliver cae del cielo y aterriza en la muralla.
  entra(g,w,h,t){const y=Math.round(h*.56);B(g,2,0,0,w,h);Pocket.castle(g,w,0,y,t,calmMotion,Progress.castle);Pocket.rampart(g,w,y,y+18,false,Progress.castle);for(let i=0;i<26;i++)B(g,1,i*61%w,y+30+i*37%Math.max(8,h-y-34),3,2);const k=calmMotion?1:cl(t/1.1),Y=y+Math.round((k*k-1)*(y+20));Oliver.draw(g,k<1?'fall':t<1.5?'shoot':t<2.4?'power':Oliver.idle(t),w/2,Y,2/3,1.5);Pocket.rampart(g,w,y,y+18,false,Progress.castle);if(k>=1&&t<1.5)for(const s of [-1,1])for(let i=0;i<3;i++)B(g,3,w/2+s*(18+(t-1.1)*60+i*6),y-3-i*2,4,3)},
  // El castillo, con ocho sombras alrededor. paz: sin nadie, en silencio.
  castillo(g,w,h,t,mode){const y=Math.round(h*.62);B(g,0,0,0,w,h);disc(g,3,w*.76|0,h*.15|0,14);for(let i=0;i<34;i++)B(g,i%3?1:2,i*.618%1*w,i*.271%1*h*.5,2,2);const c=pic('torre',200,150,q=>{q.r(30,60,140,90,2);q.r(12,40,38,110,2);q.r(150,40,38,110,2);q.r(76,22,48,128,2);for(const [x,w,y] of [[8,46,32],[146,46,32],[72,56,14],[50,100,54]])for(let i=0;i<w;i+=12)q.r(x+i,y,8,12,3);q.r(8,42,46,4,1);q.r(146,42,46,4,1);q.r(72,24,56,4,1);q.r(86,104,28,46,0);q.e(100,104,14,14,0);for(const [x,y] of [[27,66],[165,66],[96,46],[27,98],[165,98]])q.r(x,y,8,14,0);for(let i=0;i<16;i++)q.r(34+i*37%130,66+i*23%76,9,2,1);q.r(99,-8,2,24,3);q.p([[101,-8],[120,-2],[101,4]],3)},{s:h>420?1.5:1});
   put(g,c,w/2,y+4);B(g,1,0,y,w,h);for(let i=0;i<40;i++)B(g,2,i*.618%1*w,y+8+i*.271%1*(h-y),3,2);
   if(mode==='paz')return;for(let i=0;i<8;i++){const x=Math.round(w*(.09+i*.117)),Y=y+34+(i%2)*26+Math.round(calmMotion?0:Math.sin(t*2+i)*2),r=11+i%3*2;for(let j=-r;j<=r;j+=2){const q=Math.round(Math.sqrt(r*r-j*j));B(g,0,x-q,Y+j,q*2,j>0?6:2)}B(g,3,x-6,Y-3,4,4);B(g,3,x+3,Y-3,4,4)}},
  fin(g,w,h,t){B(g,0,0,0,w,h);const i=art.logo??=Object.assign(new Image(),{src:'./pocket-logo.webp'}),show=(d,f)=>{if(calmMotion||t>d)f()};show(.6,()=>{if(i.complete&&i.naturalWidth)g.drawImage(i,Math.round((w-i.naturalWidth)/2),Math.round(h*.46-i.naturalHeight/2))});show(1.9,()=>{Scene.lines(StoryTexts.console.motto,Math.floor((w-20)/8)).forEach((s,k)=>txt(g,s,w/2,h*.76+k*13,8,3));txt(g,'ECHO SYSTEMS - 1988',w/2,h*.87,8,2)})}};
 // Los rayos se pintan con bordes suaves: aquí vuelven a los cuatro tonos.
 function solid(g,w,h){const d=g.getImageData(0,0,w,h),p=d.data,R=[[16,44,32],[53,96,59],[139,172,80],[199,217,139]];for(let i=0;i<p.length;i+=4){const v=p[i+1],k=v<70?0:v<134?1:v<195?2:3;p[i]=R[k][0];p[i+1]=R[k][1];p[i+2]=R[k][2]}g.putImageData(d,0,0)}
 return Object.assign(art,{tree,slab});
})();
