/* Ilustraciones de la historia, en los cuatro tonos. Todo ocurre en el mundo medieval del juego: nada del mundo real.
   Casi todas son láminas de arte/oliver; las demás (marca, amuleto, cierra, fin) se dibujan por código. Cada función recibe
   (lienzo, ancho, alto, segundos, argumento) y llena la pantalla. */
const SceneArt=(()=>{
 const T=Pix.T,B=(g,c,x,y,w,h)=>{g.fillStyle=T[c]||c;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))},still=t=>calmMotion?0:t,cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
 const RGB=Color16.rgb(Color16.ui),cache={},pic=(k,w,h,f,o)=>cache[k]??=Pix.make(w,h,f,o),put=(g,c,x,feet)=>g.drawImage(c,Math.round(x-c.width/2),Math.round(feet-c.height));
 const txt=(g,s,x,y,z,c,e)=>Pocket.text(g,s,x,y,z,T[c],'center',1,e!==undefined?T[e]:undefined);
 const disc=(g,c,x,y,r)=>{for(let j=-r;j<=r;j++){const q=Math.round(Math.sqrt(r*r-j*j));B(g,c,x-q,y+j,q*2+1,1)}};
 // --- Láminas (tools/oliver-pack.py) --- Vienen a su tamaño y en cuatro tonos; aquí se ajustan al ancho de la pantalla,
 // Traen el color puesto (tools/color-escenas.py): cuatro tonos por material.
 const MAT=[["#211d36","#343a70","#5b67ab","#fff0b8"],["#211d36","#5796cd","#8fc8ea","#fff2cf"],["#211d36","#4c4a86","#b5748f","#ffdca4"],["#211d36","#c37b5c","#f1b06c","#fff0b0"],["#211d36","#40336e","#75559f","#ffe2ac"],["#211d36","#8a6a5a","#e5b55d","#fff3bb"],["#211d36","#565478","#9a95aa","#e8dfcd"],["#211d36","#7b6460","#c0a07c","#f6e0b0"],["#211d36","#3f3b68","#645d92","#cfc3da"],["#211d36","#5a4656","#977062","#e6c096"],["#211d36","#2e6b50","#6fae4c","#d3e782"],["#211d36","#2c6050","#69a14c","#e0eb9c"],["#211d36","#2c4f5c","#4b7f5c","#e8c98c"],["#211d36","#3a6fae","#6db6dc","#e6fbff"],["#211d36","#98394a","#e05f50","#ffd9a0"],["#211d36","#5f3b88","#9d64c2","#fff1de"],["#211d36","#38508f","#5f82cf","#f2e6cc"],["#211d36","#2c6d4a","#55a04c","#f0e6a8"],["#211d36","#9c5f34","#eeb03c","#ffeb9a"],["#211d36","#7a4a3a","#b9804c","#f3cc8a"],["#211d36","#96452f","#de7a3a","#ffc27a"],["#211d36","#ad5c45","#eaa174","#ffdfb8"],["#211d36","#8b8cae","#c5cbe4","#fdfbf4"],["#211d36","#8c7a70","#cdb794","#fff4d6"],["#211d36","#a63c34","#f08436","#ffe670"],["#211d36","#5580b8","#96cdec","#f4fcff"],["#211d36","#2f8052","#74c848","#e6f88c"],["#211d36","#5c3a80","#a867bf","#f3c8dc"],["#211d36","#2f6751","#e88aa0","#fff3e6"],["#211d36","#2d5558","#4e8260","#ff9d74"],["#211d36","#7e3a45","#cc6640","#ffcb62"],["#211d36","#3c487d","#64a24c","#fff1bc"],["#211d36","#6e3f3c","#a8684a","#f0bf8a"]].map(p=>Color16.rgb(p)),TINT=new Map();MAT.forEach((p,i)=>p.forEach((c,t)=>t&&TINT.set(c[0]<<16|c[1]<<8|c[2],i*4+t)));
 // punto por punto: cada uno toma el tono que más ocupa, así no hay bordes borrosos ni píxeles de otro tamaño.
 const files={},fits=new Map();
 function warm(names=['llega','familia','alba','adios','castillo','tumba','tumbas','entra','olvido','cinta','puerta','reflejo','cine-paz','cine-sombra','cine-ocho','cine-mago']){for(const n of names)if(!files[n]){const i=files[n]=new Image();i.onerror=()=>{delete files[n]};i.src='./pocket-scene-'+n+'.webp'}}
 function fitted(name,w,dim=0){const k=name+w+'-'+dim;if(fits.has(k))return fits.get(k);warm([name]);const i=files[name];if(!i.complete||!i.naturalWidth)return null;const W=i.naturalWidth,H=i.naturalHeight,h=Math.round(H*w/W),s=document.createElement('canvas');s.width=W;s.height=H;const q=s.getContext('2d',{willReadFrequently:true});q.drawImage(i,0,0);
  const d=q.getImageData(0,0,W,H).data,n=new Uint8Array(W*H),mono=/reflejo/.test(name);for(let j=0;j<n.length;j++){const v=d[j*4+1];n[j]=mono?v<70?0:v<134?1:v<195?2:3:TINT.get(d[j*4]<<16|v<<8|d[j*4+2])||0}
  const c=document.createElement('canvas');c.width=w;c.height=h;const o=c.getContext('2d'),im=o.createImageData(w,h),r=W/w,v=[0,0,0,0],kinds=new Float32Array(MAT.length*4);
  for(let y=0;y<h;y++){const a=y*r,b=Math.min(H,a+r);for(let x=0;x<w;x++){const e=x*r,f=Math.min(W,e+r),seen=[];v[0]=v[1]=v[2]=v[3]=0;for(let j=a|0;j<b;j++){const p=Math.min(b,j+1)-Math.max(a,j);for(let l=e|0;l<f;l++){const z=n[j*W+l],s=p*(Math.min(f,l+1)-Math.max(e,l));v[z&3]+=s;if(!kinds[z])seen.push(z);kinds[z]+=s}}
   v[0]*=1.2;let m=0,k=0,top=0;for(let z=1;z<4;z++)if(v[z]>v[m])m=z;for(const z of seen){if((z&3)===m&&kinds[z]>top){top=kinds[z];k=z>>2}kinds[z]=0}m=Math.max(0,m-dim);const q=mono?RGB[m]:MAT[k][m],z=(y*w+x)*4;im.data[z]=q[0];im.data[z+1]=q[1];im.data[z+2]=q[2];im.data[z+3]=255}}
  o.putImageData(im,0,0);if(fits.size>12)fits.delete(fits.keys().next().value);fits.set(k,c);return c}
 // Pinta la lámina arriba y devuelve hasta dónde llega; lo que sobra queda oscuro, para los textos.
 function photo(g,name,w,h,dim=0){B(g,0,0,0,w,h);const c=fitted(name,w,dim);if(c)g.drawImage(c,0,0);return c?c.height:h}
 // Maleza en sombra, de y hacia abajo.
 const hedge=(g,w,h,y)=>{for(let x=0;x<w;x+=2){const q=Math.round(y+Math.sin(x*.045)*7+Math.abs(Math.sin(x*.21))*-6);B(g,0,x,q,2,h-q);if(x%6===0)B(g,1,x,q+3,2,2)}};
 // Cartel con marco, como los de los menús.
 const plate=(g,x,y,L,w,z)=>{const s=z>8?17:11,h=L.length*s+9;x=Math.round(x-w/2);y=Math.round(y);B(g,3,x+2,y,w-4,h);B(g,3,x,y+2,w,h-4);B(g,0,x+2,y+2,w-4,h-4);L.forEach((q,i)=>txt(g,q,x+w/2,y+5+Math.round(s/2)+i*s,z,3))};
 // «Echo Systems» en puntos, como el rótulo de una consola al encenderse.
 const LOGO=['######.......##.................#####..........................................','##...........##................##...................##.........................','##...........##................##...................##.........................','#####...####.#####...####.......####..##..##..####.####..####..#########...####','##.....##....##..##.##..##.........##.##..##.##.....##..##..##.##..##..##.##...','##.....##....##..##.##..##.........##.##..##..###...##..######.##..##..##..###.','##.....##....##..##.##..##.........##.##..##....##..##..##.....##..##..##....##','######..####.##..##..####......#####...#####.####....##..#####.##..##..##.####.','..........................................##...................................','......................................#####....................................'];
 // Gota sobre el cristal: achatada mientras se posa y con cola cuando resbala; luz arriba a la izquierda y brillo en el borde de abajo.
 const bead=(g,x,y,r,tail=0)=>{x=Math.round(x);y=Math.round(y);const up=tail?Math.round(r*1.5):Math.round(r*.8),dn=tail?r:Math.round(r*.85);
  for(let j=-up;j<=dn;j++){const k=j<0?tail?(1+j/up)**.8:Math.sqrt(1-(j/up)**2):Math.sqrt(Math.max(0,1-(j/dn)**2)),q=Math.round(r*k);B(g,2,x-q,y+j,q*2+1,1);if(j<0&&q>2)B(g,1,x-q+2,y+j,Math.max(1,q),1);if(j>dn*.35&&q>2)B(g,3,x-(q>>1),y+j,q,1)}
  B(g,3,x-Math.round(r*.45),y-Math.round(r*.35),Math.max(2,Math.round(r*.35)),Math.max(2,Math.round(r*.3)))};
 // El reflejo guarda cuatro niveles; aquí pasan a los tonos del cristal oscuro, con el pelo en trama.
 let glass=null;const mirror=w=>{if(glass?.width===w)return glass;const c=fitted('reflejo',w);if(!c)return null;const o=document.createElement('canvas');o.width=w;o.height=c.height;const q=o.getContext('2d'),d=c.getContext('2d').getImageData(0,0,w,c.height),a=d.data;for(let i=0;i<w*c.height;i++){const v=a[i*4+1],n=v>200?2:v>150?1:v>80&&(i%w+(i/w|0))%2===0?1:0;a[i*4]=RGB[n][0];a[i*4+1]=RGB[n][1];a[i*4+2]=RGB[n][2]}q.putImageData(d,0,0);return glass=o};
 // --- El Olvido se lleva a un héroe ---
 // Campo de noche con la muralla. dim: cuánto se ha ido apagando.
 const night=(g,w,h,dim)=>{const base=Math.round(Math.min(h-104,h*.70)),c=n=>['#211d36','#343a70','#5b67ab','#fff0b8'][Math.max(0,n-dim)];B(g,c(2),0,0,w,h);for(let y=0;y<base;y+=10){const k=1-y/base;for(let x=(y/10%2)*8;x<w;x+=16)B(g,c(1),x,y,Math.round(16*k*k)+1,Math.round(8*k)+1)}
  for(let x=0;x<w;x+=2){const u=Math.round(base-26-Math.sin(x*.03)*9-Math.sin(x*.011+1)*12);B(g,c(1),x,u,2,base-u)}
  B(g,0,0,base,w,h-base);B(g,c(3),0,base,w,3);for(let y=base+5,r=0;y<h;y+=12,r++)for(let x=-(r%2)*13;x<w;x+=26)B(g,c(1),x,y,24,10);return {base,sky:Math.round(Math.max(76,base*.36))}};
 const shadow=(g,w,y,t,open=false)=>Forgotten.body(g,w>>1,y,calmMotion?0:t,1.25,{open,blink:!calmMotion&&t%3.1<.12,look:0});
 // La lámina de derrota de Arthur sigue de pie: aquí se le doblan las piernas y quedan en el suelo el sombrero y la barba.
 const slump=(g,id,x,base,p)=>{if(id!=='normal')return SiegeMotion.heroFall(g,id,x,base,2/3,p);g.save();g.beginPath();g.rect(x-70,base-120,140,120);g.clip();const ok=SiegeMotion.heroFall(g,id,x+(p>0&&p<.3?Math.round(Math.sin(p*60)*2):0),base+Math.round(38*cl((p-.25)/.55)**2),2/3,p);g.restore();return ok};
 // El héroe tendido, en granos de 3 puntos: [x, y, tono, turno], medidos desde sus pies.
 const grains={};const crumbs=id=>{if(grains[id]?.length)return grains[id];const c=document.createElement('canvas');c.width=c.height=140;const q=c.getContext('2d',{willReadFrequently:true});if(!slump(q,id,70,120,1))return [];const d=q.getImageData(0,0,140,140).data,o=[];
  for(let y=1;y<140;y+=3)for(let x=1;x<140;x+=3){const i=(y*140+x)*4;if(d[i+3]<128)continue;const v=d[i+1],n=v<70?0:v<134?1:v<195?2:3;o.push([x-71,y-121,n,(x*7+y*13)%17/17*.6+(120-y<30?.4-(120-y)/75:0)])}return grains[id]=o};
 // Escudo de cada uno, igual que en el combate final: estrella, martillo y arco.
 const crest=(g,x,y,n)=>{const E=(c,k)=>{for(let i=0;i<34-k*2;i++){const w=Math.round((i<18-k?17:17*Math.sqrt(Math.max(0,1-((i-18+k)/(17-k))**2)))-k);if(w>0)B(g,c,x-w,y-17+k+i,w*2,1)}};E(0,-1);E(3,0);E(0,2);E(['#9d64c2','#e05f50','#55a04c'][n]||2,5);
  if(n===0){B(g,0,x-1,y-11,3,17);B(g,0,x-8,y-4,17,3);B(g,0,x-4,y-6,8,8);B(g,3,x-1,y-4,3,3)}else if(n===1){B(g,0,x-9,y-10,18,8);B(g,3,x-7,y-8,5,2);B(g,0,x-2,y-2,4,11)}else{B(g,0,x-10,y-3,20,2);B(g,0,x+7,y-5,2,6);for(let i=-8;i<9;i++)B(g,0,x-1+Math.round(Math.sqrt(81-i*i)*.7)-2,y-2+i,3,1);B(g,0,x-3,y-11,1,18)}};
 const BAYER=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
 // Lágrimas que caen en la pantalla: [segundo, x, y, tamaño]. Sus sonidos están en `scenes.end` de story-texts.js.
 const TEARS=[[1.2,.74,.30,10],[3,.20,.20,7],[4.4,.36,.13,11],[5.3,.86,.44,8]],SEEN=6.4;
 const art={
  negro(g,w,h){B(g,0,0,0,w,h)},
  // Encendido de la consola: pantalla oscura y vacía, letras claras; el nombre de la compañía baja despacio desde arriba, en puntos gordos,
  // y se para en seco en el centro. El sonido lo pone scenes.js al llegar (`chime`).
  marca(g,w,h,t){B(g,0,0,0,w,h);const rows=LOGO,n=rows[0].length,d=Math.max(2,Math.floor((w-24)/n)),H=rows.length*d,to=Math.round(h*.46-H/2),k=calmMotion?1:cl((t-.35)/2.25),y=Math.round((-H+(to+H)*k)/d)*d+to%d;
   if(t<.35&&!calmMotion)return;rows.forEach((r,j)=>{for(let i=0;i<n;i++)if(r[i]==='#'){let e=i;while(r[e+1]==='#')e++;B(g,3,Math.round((w-n*d)/2)+i*d,y+j*d,(e-i+1)*d,d);i=e}})},
  // El tablero se apaga de arriba abajo y queda en negro.
  cierra(g,w,h,t){if(calmMotion||t>1.3)return B(g,0,0,0,w,h);const k=Math.floor(h*cl(t/1.3)/8)*8;B(g,0,0,0,w,k);for(let y=k;y<k+24;y+=2)for(let x=(y/2%2)*2;x<w;x+=4)B(g,0,x,y,2,2)},
  // Amuleto mágico, como los de las reliquias.
  amuleto(g,w,h,t){B(g,0,0,0,w,h);const cx=Math.round(w/2),cy=Math.round(h*.44),s=still(t);for(let i=0;i<16;i++){const a=i*Math.PI/8+s*.1;for(let r=62;r<130;r+=9)B(g,r>100?1:2,cx+Math.cos(a)*r,cy+Math.sin(a)*r,3,3)}disc(g,1,cx,cy,56);
   put(g,pic('amuleto',60,72,q=>{for(let i=0;i<=26;i++){const a=Math.PI*(i/26);q.r(30+Math.cos(a)*22-1.5,4+Math.sin(a)*32-1.5,3,3,3)}q.p([[30,34],[43,48],[30,68],[17,48]],3);q.p([[30,40],[38,48],[30,61],[22,48]],1);q.p([[30,40],[34,48],[30,53],[26,48]],2);q.r(27,30,6,6,2)},{s:1.5}),cx,cy+48);
   if(calmMotion||Math.floor(t*2)%3===0){B(g,3,cx+16,cy-6,9,3);B(g,3,cx+19,cy-9,3,9)}},
  /* PRÓLOGO: cuatro láminas cinematográficas. La cámara recorre el arte alto, sin deformarlo ni interpolar píxeles.
     mt es la edad de la página (argBorn), no de todo el prólogo. El texto y el avance por toque siguen a cargo de Scene. */
  prologo(g,w,h,t,page,mt=0){
   const plan={paz:[1,.46,5.2,1],sombra:[1,0,5.3,1],ocho:[1,.12,5,1.108],mago:[.12,.80,5.2,1]}[page];
   B(g,0,0,0,w,h);if(!plan)return;
   const [from,to,duration,zoom]=plan,c=fitted('cine-'+page,Math.max(w,Math.round(w*zoom)));if(!c)return;
   const vh=Math.min(h,c.height,Math.max(1,Math.round(w*682/460))),maxY=Math.max(0,c.height-vh);
   const k=calmMotion?1:cl((mt-.35)/(duration-.8)),e=(1-Math.cos(Math.PI*k))/2;
   const x=Math.max(0,Math.round((c.width-w)/2)),y=Math.round(maxY*(from+(to-from)*e));
   g.save();g.beginPath();g.rect(0,0,w,vh);g.clip();g.imageSmoothingEnabled=false;g.drawImage(c,-x,-y);g.restore();
  },
  /* Láminas de arte/oliver. castillo: rodeado de sombras · castillo:paz: ya sin nadie. */
  castillo(g,w,h,t,mode){const y=photo(g,'castillo',w,h);if(mode==='paz')hedge(g,w,h,y*.7);else for(let i=0;i<14;i++){const k=(still(t)*.06+i*.137)%1;B(g,i%3?2:3,(i*.618+k*.3)%1*w,y*(.72-k*.5),2,1)}},
  // Una lápida, o las tres encendiéndose de una en una. Las tres llevan el mismo día.
  lapidas(g,w,h,t,n){n=+n;// Las placas quedan por encima del bocadillo de Oliver, que empieza en el suelo del tablero: la fecha tiene que leerse.
   const y=Math.min(h,photo(g,n>1?'tumbas':'tumba',w,h,n>1?2:0),Math.floor(FLOOR*w/W)),on=i=>calmMotion?1:cl((t-1.1-i*2.1)/.7);
   if(n<2){if(on(0)>=1)plate(g,w/2,y-46,['ARTHUR','26 DICIEMBRE'],Math.min(w-24,214),16);return}
   [['ARTHUR',1],['THOMAS',2],['ELEANOR',0]].forEach(([name,c],i)=>{const k=on(i);if(k<=0)return;const x=Math.round(c*w/3),W=Math.round((c+1)*w/3)-x;g.save();g.beginPath();g.rect(x,0,W,h);g.clip();photo(g,'tumbas',w,h,k<.5?1:0);if(k>=1)plate(g,x+W/2,y-46,[name,'26','DICIEMBRE'],W-6,8);g.restore()})},
  /* El roble, bajo el que acaba todo. noche: nadie, en silencio · alba: amanece · sin nada: los cuatro · adios: los tres se van en luz. */
  arbol(g,w,h,t,mode){if(mode==='noche'){const y=photo(g,'tumba',w,h);hedge(g,w,h,y*.465);return}
   const y=photo(g,mode==='adios'?'adios':'alba',w,h,mode==='alba'&&!calmMotion?t<1?2:t<2.1?1:0:0);if(mode==='adios'&&!calmMotion)for(let i=0;i<34;i++){const k=(t*.11+i*.271)%1,s=k>.75?1:2;B(g,i%4?3:2,w*(.5+i*.618%1*.46)+Math.sin(t+i)*5,y*(.74-k*.62),s,s)}},
  // Los cuatro juntos, sin nada que defender.
  muralla(g,w,h){photo(g,'familia',w,h)},
  // Oliver cruza la puerta, y Arthur le tiende la mano.
  entra(g,w,h){photo(g,'entra',w,h)},llega(g,w,h){photo(g,'llega',w,h)},
  // La sombra que queda. Lámina apaisada a tamaño real: primero Oliver; con «mira», la cámara va hasta el monstruo.
  olvido(g,w,h,t,mode,mt){B(g,0,0,0,w,h);const W=740,c=fitted('olvido',W);if(!c)return;const y=Math.max(6,Math.round(h*.4-c.height/2)),k=mode==='mira'?calmMotion?1:cl((mt-.15)/2.2):0,to=Math.max(0,Math.min(W-w,476-w/2));
   g.drawImage(c,-Math.round(to*k*k*(3-2*k)),y);B(g,2,0,y-3,w,2);B(g,2,0,y+c.height+1,w,2)},
  /* EL OLVIDO SE LLEVA A UN HÉROE. caida: baja del cielo y se planta ante él, mientras hablan · cae: el golpe, la caída, y
     el héroe que se deshace en puntos hacia la sombra. El escudo también asciende y es absorbido: luego Oliver recupera los tres. */
  caida(g,w,h,t,id){const s=calmMotion?2:t,k=cl(s/1.7),e=1-(1-k)**3,q=night(g,w,h,0);shadow(g,w,Math.round(-90+(q.sky+90)*e)+(calmMotion?0:Math.round(Math.sin(t*2)*3)),s);
   SiegeMotion.hero(g,id,{t:s,calm:calmMotion},w>>1,q.base,2/3)},
  cae(g,w,h,t,id){const emblem=({normal:0,impact:1,rapid:2})[id];
   if(calmMotion){const q=night(g,w,h,1),cx=w>>1;shadow(g,w,q.sky,0);crest(g,Math.min(w-25,cx+83),q.sky+28,emblem);return}
   const s=t,q0=night(g,w,h,s<3.4?0:s<3.8?1:2),cx=w>>1,base=q0.base,HIT=.55,fall=cl((s-HIT)/1),gone=(s-1.9)/1.7,dive=s<HIT?cl((s-.15)/(HIT-.15))**2:Math.max(0,1-(s-HIT)/.7);
   const y=Math.round(q0.sky+(base-96-q0.sky)*dive+(calmMotion?0:Math.sin(s*2)*3)),up=s>3.6?Math.round((s-3.6)**2*190):0;
   if(gone<=0)s<HIT?SiegeMotion.hero(g,id,{t:s},cx,base,2/3):slump(g,id,cx,base,fall);
   if(y-up>-160)shadow(g,w,y-up,s,gone>0&&gone<1);
   // El emblema viaja hacia el borde de la sombra y desaparece dentro, no queda abandonado en el suelo.
   if(s>=2.6&&s<3.75){const k=cl((s-2.6)/1.15),e=k*k*(3-2*k),side=Math.min(70,Math.max(18,w*.2));
    const X=Math.round(cx+Math.sin(k*Math.PI)*side),Y=Math.round(base-17+(y-up+15-(base-17))*e);
    if(k<.86||Math.floor(s*24)%2===0)crest(g,X,Y,emblem);
   }
   if(gone>0&&gone<1.25)for(const [x,yy,c,d] of crumbs(id)){const z=(gone-d*.45)/.7;if(z>=1)continue;const f=z<=0?0:z*z,X=cx+x+(0-x*.55)*f+Math.sin(d*40+z*6)*9*cl(z*3)*(1-f),Y=base+yy+(y+14-base-yy)*f;B(g,c,X,Y,3,3)}
   if(s>HIT&&s<HIT+.09)B(g,3,0,0,w,h)},
  // La consola se apaga: la luz se encoge a una raya, a un punto, y nada.
  apaga(g,w,h,t){B(g,0,0,0,w,h);if(calmMotion)return;const cy=h>>1,cx=w>>1;if(t<.09)return B(g,2,0,0,w,h);
   if(t<.34){const q=Math.max(2,Math.round(h*(1-cl((t-.09)/.25))/2)*2);B(g,2,0,cy-(q>>1),w,q);B(g,3,0,cy-1,w,2)}
   else if(t<.62){const q=Math.max(4,Math.round(w*(1-cl((t-.34)/.28))/2)*2);B(g,3,cx-(q>>1),cy-1,q,2)}
   else if(t<1)B(g,t<.8?3:2,cx-1,cy-1,2,2)},
  /* Con la pantalla negra, primero caen las lágrimas sobre el cristal: salpican, se quedan un momento y resbalan. Nadie sabe
     aún de quién son. Después aparece el reflejo, y se ve que es el niño: la última le baja ya por la cara. */
  reflejo(g,w,h,t){const c=mirror(w);B(g,0,0,0,w,h);if(!c)return;const y0=Math.min(0,h-c.height)+Math.max(0,h-c.height),u=w/460;
   // Aparece por trama, como cuando la vista se acostumbra a la oscuridad.
   const seen=calmMotion?1:cl((t-SEEN)/3),n=Math.floor(seen*8);if(n>0)g.drawImage(c,0,y0);
   if(n>0&&n<8)for(let y=Math.max(0,y0);y<h;y+=2)for(let x=0;x<w;x+=2)if(BAYER[(y>>1)%4*4+(x>>1)%4]>=n*2)B(g,0,x,y,2,2);
   if(calmMotion){for(const [x,y] of [[.72,.27],[.27,.17]])bead(g,w*x,h*y,9);return}
   // Las lágrimas de la cara nacen bajo los ojos de la nueva lámina (460 × 682).
   const run=Math.round(57*u);
   for(const [at,px,py,side] of [[SEEN+3.8,182,407,-1],[SEEN+5.6,281,405,1]]){const q=t-at;if(q>0&&q<2.6){const ey=y0+Math.round(py*u),d=Math.round(run*cl(q/2.4)**1.6),x=Math.round(px*u)+side*Math.round(d*.1);B(g,2,x-1,ey,2,d);B(g,3,x-2,ey+d,4,5);B(g,3,x-1,ey+d-2,2,2)}}
   TEARS.forEach(([at,x,y,r])=>{const q=t-at;if(q<0)return;x=Math.round(w*x);y=Math.round(h*y);
    if(q<.34){const R=r+q*46;for(let i=0;i<10;i++){const a=i*Math.PI/5+.3;B(g,q<.2?3:2,x+Math.cos(a)*R,y+Math.sin(a)*R*.8,2,2)}}
    const s=Math.max(0,q-1.5),d=Math.round(Math.min(s*s*7,h));if(y+d>h+20)return;
    if(d>4)for(let i=Math.max(0,d-46);i<d-r;i+=3)B(g,1,x+Math.round(Math.sin((y+i)*.09)*2),y+i,1,2);
    bead(g,x+Math.round(Math.sin((y+d)*.09)*2),y+d,q<.08?r+3:r,d>2)})},
  // NUEVO HÉROE DESBLOQUEADO: cinta arriba, rayos, la figura en grande sobre el muro y su nombre.
  // El rótulo del nombre queda siempre por encima del bocadillo.
  heroe(g,w,h,t,id){const tall=h>=470,gate=tall&&fitted('puerta',w),base=Math.min(h-(gate?gate.height:0)-62,Math.floor(FLOOR*w/W)-52),top=fitted('cinta',w),cx=w>>1,cy=base-78,a0=still(t)*.12;B(g,0,0,0,w,h);const y0=top?Math.round(top.height*.8):60;
   for(let y=y0;y<base;y+=2)for(let x=0;x<w;x+=2){const k=((Math.atan2(y-cy,x-cx)+a0)/6.2832*14+28)%1;B(g,k<.42?'#ffebb5':'#eeb878',x,y,2,2)}
   if(top)g.drawImage(top,0,0);const ty=top?Math.round(top.height*.685):30;txt(g,'NUEVO HÉROE',cx,ty-11,32,3);txt(g,'DESBLOQUEADO',cx,ty+10,32,3);
   B(g,0,0,base-1,w,2);B(g,1,0,base+1,w,13);for(let x=0;x<w;x+=18){B(g,2,x,base+1,16,3);B(g,0,x+16,base+1,2,13)}B(g,0,0,base+14,w,2);
   const dark=t<.55&&!calmMotion,flat=dark?(Math.floor(t*14)%2?0:3):undefined;
   if(id==='oliver'){const c=Oliver.cut('grande',flat);g.drawImage(c,cx-(c.width>>1),base-c.height)}
   else{const c=document.createElement('canvas');c.width=c.height=72;const q=c.getContext('2d');const m=window.cartoonArt;if(m){Pocket.sprite(q,m,'h:'+id,0,36,70,1);if(flat!==undefined){q.globalCompositeOperation='source-in';q.fillStyle=T[flat];q.fillRect(0,0,72,72)}g.imageSmoothingEnabled=false;g.drawImage(c,cx-82,base-164,164,164)}}
   plate(g,cx,base+22,[Narrative.say('{'+({impact:'padre',rapid:'madre',oliver:'nene'})[id]+'}').toUpperCase()],Math.min(w-40,190),32);if(gate)g.drawImage(gate,0,h-gate.height)},
  fin(g,w,h,t){B(g,0,0,0,w,h);const i=art.logo??=Object.assign(new Image(),{src:'./pocket-logo.webp'}),show=(d,f)=>{if(calmMotion||t>d)f()};show(.6,()=>{if(i.complete&&i.naturalWidth)g.drawImage(i,Math.round((w-i.naturalWidth)/2),Math.round(h*.46-i.naturalHeight/2))});show(1.9,()=>{Scene.lines(StoryTexts.console.motto,Math.floor((w-20)/8)).forEach((s,k)=>txt(g,s,w/2,h*.76+k*13,8,3));txt(g,'ECHO SYSTEMS - 1988',w/2,h*.87,8,2)})}};
 // Los rayos se pintan con bordes suaves: aquí vuelven a los cuatro tonos.
 return Object.assign(art,{warm,SEEN,TEARS});
})();



