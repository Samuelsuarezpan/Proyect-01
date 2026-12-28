/* Ilustraciones de la historia, en los cuatro tonos. Todo ocurre en el mundo medieval del juego: nada del mundo real.
   Casi todas son láminas de arte/oliver; las demás (marca, amuleto, cierra, fin) se dibujan por código. Cada función recibe
   (lienzo, ancho, alto, segundos, argumento) y llena la pantalla. */
const SceneArt=(()=>{
 const T=Pix.T,B=(g,c,x,y,w,h)=>{g.fillStyle=T[c];g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))},still=t=>calmMotion?0:t,cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
 const RGB=[[16,44,32],[53,96,59],[139,172,80],[199,217,139]],cache={},pic=(k,w,h,f,o)=>cache[k]??=Pix.make(w,h,f,o),put=(g,c,x,feet)=>g.drawImage(c,Math.round(x-c.width/2),Math.round(feet-c.height));
 const txt=(g,s,x,y,z,c,e)=>Pocket.text(g,s,x,y,z,T[c],'center',1,e!==undefined?T[e]:undefined);
 const disc=(g,c,x,y,r)=>{for(let j=-r;j<=r;j++){const q=Math.round(Math.sqrt(r*r-j*j));B(g,c,x-q,y+j,q*2+1,1)}};
 // --- Láminas (tools/oliver-pack.py) --- Vienen a su tamaño y en cuatro tonos; aquí se ajustan al ancho de la pantalla,
 // punto por punto: cada uno toma el tono que más ocupa, así no hay bordes borrosos ni píxeles de otro tamaño.
 const files={},fits=new Map();
 function warm(names=['llega','familia','alba','adios','castillo','tumba','tumbas','entra','olvido','cinta','puerta','reflejo']){for(const n of names)if(!files[n]){const i=files[n]=new Image();i.onerror=()=>{delete files[n]};i.src='./pocket-scene-'+n+'.webp'}}
 function fitted(name,w,dim=0){const k=name+w+'-'+dim;if(fits.has(k))return fits.get(k);warm([name]);const i=files[name];if(!i.complete||!i.naturalWidth)return null;const W=i.naturalWidth,H=i.naturalHeight,h=Math.round(H*w/W),s=document.createElement('canvas');s.width=W;s.height=H;const q=s.getContext('2d',{willReadFrequently:true});q.drawImage(i,0,0);
  const d=q.getImageData(0,0,W,H).data,n=new Uint8Array(W*H);for(let j=0;j<n.length;j++){const v=d[j*4+1];n[j]=v<70?0:v<134?1:v<195?2:3}
  const c=document.createElement('canvas');c.width=w;c.height=h;const o=c.getContext('2d'),im=o.createImageData(w,h),r=W/w,v=[0,0,0,0];
  for(let y=0;y<h;y++){const a=y*r,b=Math.min(H,a+r);for(let x=0;x<w;x++){const e=x*r,f=Math.min(W,e+r);v[0]=v[1]=v[2]=v[3]=0;for(let j=a|0;j<b;j++){const p=Math.min(b,j+1)-Math.max(a,j);for(let l=e|0;l<f;l++)v[n[j*W+l]]+=p*(Math.min(f,l+1)-Math.max(e,l))}v[0]*=1.2;let m=0;for(let z=1;z<4;z++)if(v[z]>v[m])m=z;m=Math.max(0,m-dim);const z=(y*w+x)*4;im.data[z]=RGB[m][0];im.data[z+1]=RGB[m][1];im.data[z+2]=RGB[m][2];im.data[z+3]=255}}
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
 // Silueta de un jefe para el prólogo, recortada a su dibujo: aún no se sabe cómo son.
 const EIGHT=['tar','tree','split','lich','breaker','lava','frost','yeti'],sil={};
 const silhouette=id=>{if(sil[id])return sil[id];const a=window.cartoonArt;if(!a?.cast)return null;const c=document.createElement('canvas');c.width=c.height=320;const q=c.getContext('2d',{willReadFrequently:true}),k=a.enemies54?.index['b:'+id]?1/a.enemies54.scale:1;if(!Pocket.sprite(q,a,'b:'+id,0,160,300,k))return null;
  q.globalCompositeOperation='source-in';q.fillStyle=T[0];q.fillRect(0,0,320,320);const d=q.getImageData(0,0,320,320).data;let l=320,r=0,u=320,b=0;for(let y=0;y<320;y++)for(let x=0;x<320;x++)if(d[(y*320+x)*4+3]>127){l=Math.min(l,x);r=Math.max(r,x);u=Math.min(u,y);b=Math.max(b,y)}if(r<l)return null;
  const o=document.createElement('canvas');o.width=r-l+1;o.height=b-u+1;o.getContext('2d').drawImage(c,-l,-u);return sil[id]=o};
 // --- El Olvido se lleva a un héroe ---
 // Campo de noche con la muralla. dim: cuánto se ha ido apagando.
 const night=(g,w,h,dim,at=.70)=>{const base=Math.round(Math.min(h-104,h*at)),c=n=>Math.max(0,n-dim);B(g,c(2),0,0,w,h);for(let y=0;y<base;y+=10){const k=1-y/base;for(let x=(y/10%2)*8;x<w;x+=16)B(g,c(1),x,y,Math.round(16*k*k)+1,Math.round(8*k)+1)}
  for(let x=0;x<w;x+=2){const u=Math.round(base-26-Math.sin(x*.03)*9-Math.sin(x*.011+1)*12);B(g,c(1),x,u,2,base-u)}
  B(g,0,0,base,w,h-base);B(g,c(3),0,base,w,3);for(let y=base+5,r=0;y<h;y+=12,r++)for(let x=-(r%2)*13;x<w;x+=26)B(g,c(1),x,y,24,10);return {base,sky:Math.round(Math.max(76,base*.36))}};
 const shadow=(g,w,y,t,open=false)=>Forgotten.body(g,w>>1,y,calmMotion?0:t,1.25,{open,blink:!calmMotion&&t%3.1<.12,look:0});
 // La lámina de derrota de Arthur sigue de pie: aquí se le doblan las piernas y quedan en el suelo el sombrero y la barba.
 const slump=(g,id,x,base,p)=>{if(id!=='normal')return SiegeMotion.heroFall(g,id,x,base,2/3,p);g.save();g.beginPath();g.rect(x-70,base-120,140,120);g.clip();const ok=SiegeMotion.heroFall(g,id,x+(p>0&&p<.3?Math.round(Math.sin(p*60)*2):0),base+Math.round(38*cl((p-.25)/.55)**2),2/3,p);g.restore();return ok};
 // El héroe tendido, en granos de 3 puntos: [x, y, tono, turno], medidos desde sus pies.
 const grains={};const crumbs=id=>{if(grains[id]?.length)return grains[id];const c=document.createElement('canvas');c.width=c.height=140;const q=c.getContext('2d',{willReadFrequently:true});if(!slump(q,id,70,120,1))return [];const d=q.getImageData(0,0,140,140).data,o=[];
  for(let y=1;y<140;y+=3)for(let x=1;x<140;x+=3){const i=(y*140+x)*4;if(d[i+3]<128)continue;const v=d[i+1],n=v<70?0:v<134?1:v<195?2:3;o.push([x-71,y-121,n,(x*7+y*13)%17/17*.6+(120-y<30?.4-(120-y)/75:0)])}return grains[id]=o};
 // Escudo de cada uno, igual que en el combate final: estrella, martillo y arco.
 const crest=(g,x,y,n)=>{const E=(c,k)=>{for(let i=0;i<34-k*2;i++){const w=Math.round((i<18-k?17:17*Math.sqrt(Math.max(0,1-((i-18+k)/(17-k))**2)))-k);if(w>0)B(g,c,x-w,y-17+k+i,w*2,1)}};E(0,-1);E(3,0);E(0,2);E(2,5);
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
  /* PRÓLOGO: la leyenda del cartucho, en cinco páginas, antes de que el niño empiece a jugar.
     paz: el castillo · sombra: algo tapa la luna y abre los ojos · ocho: siluetas de los jefes · mago y reto: Arthur en la muralla. */
  prologo(g,w,h,t,page,q){if(page==='paz'||page==='sombra'){art.castillo(g,w,h,t,'paz');if(page==='paz'){if(h>=360)plate(g,w/2,16,['PRÓLOGO'],150,32);return}
     const s=calmMotion?9:q,k=cl(s/2.4),edge=h*1.15*k;for(let y=0;y<Math.min(h,edge);y+=2){const d=cl((edge-y)/(h*.45))*(y<h*.5?1:1-(y/h-.5)*.9);for(let x=0;x<w;x+=2)if(BAYER[(y>>1)%4*4+(x>>1)%4]<d*17)B(g,0,x,y,2,2)}
     if(s>2.3&&(calmMotion||s%3.4>.12||s<2.6)){const n=Math.min(12,Math.round((s-2.3)*40)),y=Math.round(h*.27);for(const d of [-1,1]){const x=(w>>1)+d*26;B(g,3,x-11,y-n,22,n*2);B(g,3,x-8,y-Math.round(n*1.3),16,Math.round(n*2.6));if(n>8)B(g,0,x-4,y-5,8,12)}}return}
   if(page==='ocho'){B(g,2,0,0,w,h);for(let y=0;y<h;y+=8)for(let x=(y/8%2)*8;x<w;x+=16)B(g,1,x,y,3,3);const top=12,rows=h>=400?4:2,cols=8/rows,ch=(h-86-top)/rows,cw=w/cols;
     EIGHT.forEach((id,i)=>{const s=calmMotion?9:q-.15-i*.16;if(s<0)return;const c=silhouette(id);if(!c)return;const z=Math.max(1,Math.min(2,Math.floor(Math.min(ch*.94/c.height,cw*.94/c.width)))),cx=Math.round(cw*(i%cols+.5)),feet=Math.round(top+ch*(Math.floor(i/cols)+1)-4),up=Math.round(Math.max(0,1-s/.22)**2*18);
      B(g,1,cx-Math.round(c.width*z*.4),feet-2,Math.round(c.width*z*.8),4);g.drawImage(c,cx-Math.round(c.width*z/2),feet-c.height*z-up,c.width*z,c.height*z)});return}
   const n=night(g,w,h,1,page==='reto'?.46:.66),cx=w>>1,s=still(t);
   for(let y=n.base+5,r=0;y<h;y+=12,r++)for(let x=-(r%2)*13;x<w;x+=26)B(g,1,x,y,24,10);
   // Noche sin luna: unas estrellas y la luz del bastón alrededor del mago.
   for(let i=0;i<22;i++)if((i+Math.floor(s*1.5))%7)B(g,i%3?2:3,(i*.618%1)*w,(i*.377%1)*n.base*.62,2,2);
   const R=72+Math.round(Math.sin(s*2.2)*3),ly=n.base-40;for(let y=ly-R;y<n.base;y+=2)for(let x=cx-R;x<cx+R;x+=2){const d=Math.hypot(x-cx,y-ly)/R;if(d<1&&BAYER[(y>>1&3)*4+(x>>1&3)]<(1.25-d)*17)B(g,2,x,y,2,2)}
   // Los enemigos trepan por la muralla, como en la partida.
   if(page==='reto'){const a=window.cartoonArt;if(a?.cast)[['e:runner',-.37],['e:shell',-.13],['e:splitter',.13],['e:runner',.37]].forEach(([id,d],i)=>{const k=a.enemies54?.index[id]?1/a.enemies54.scale:1,s=calmMotion?3:Math.max(0,q-i*.18),y=Math.round((n.base+h-84)/2)+(i%2?34:14)+Math.round(120*(1-cl(s/1.1))**2)-(calmMotion?0:Math.round(Math.abs(Math.sin(t*3+i))*5));
     g.save();g.beginPath();g.rect(0,n.base+6,w,h);g.clip();Pocket.sprite(g,a,id,calmMotion?0:Math.floor((t*.9+i*.2)%1*24),cx+d*w,y,k);g.restore()})}
   SiegeMotion.hero(g,'normal',{t:still(t),calm:calmMotion},cx,n.base,2/3)},
  /* Láminas de arte/oliver. castillo: rodeado de sombras · castillo:paz: ya sin nadie. */
  castillo(g,w,h,t,mode){const y=photo(g,'castillo',w,h);if(mode==='paz')hedge(g,w,h,y*.7);else for(let i=0;i<14;i++){const k=(still(t)*.06+i*.137)%1;B(g,i%3?2:3,(i*.618+k*.3)%1*w,y*(.72-k*.5),2,1)}},
  // Una lápida, o las tres encendiéndose de una en una. Las tres llevan el mismo día.
  lapidas(g,w,h,t,n){n=+n;const y=Math.min(h,photo(g,n>1?'tumbas':'tumba',w,h,n>1?2:0)),on=i=>calmMotion?1:cl((t-1.1-i*2.1)/.7);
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
     el héroe que se deshace en puntos hacia la sombra. Solo queda su escudo: son los tres que luego se le quitan en el combate. */
  caida(g,w,h,t,id){const s=calmMotion?2:t,k=cl(s/1.7),e=1-(1-k)**3,q=night(g,w,h,0);shadow(g,w,Math.round(-90+(q.sky+90)*e)+(calmMotion?0:Math.round(Math.sin(t*2)*3)),s);
   SiegeMotion.hero(g,id,{t:s,calm:calmMotion},w>>1,q.base,2/3)},
  cae(g,w,h,t,id){const s=calmMotion?9:t,q0=night(g,w,h,s<3.4?0:s<3.8?1:2),cx=w>>1,base=q0.base,HIT=.55,fall=cl((s-HIT)/1),gone=(s-1.9)/1.7,dive=s<HIT?cl((s-.15)/(HIT-.15))**2:Math.max(0,1-(s-HIT)/.7);
   const y=Math.round(q0.sky+(base-96-q0.sky)*dive+(calmMotion?0:Math.sin(s*2)*3)),up=s>3.6?Math.round((s-3.6)**2*190):0;
   if(gone<=0)s<HIT?SiegeMotion.hero(g,id,{t:s},cx,base,2/3):slump(g,id,cx,base,fall);
   if(s>2.6)crest(g,cx,base-17,({normal:0,impact:1,rapid:2})[id]);
   if(y-up>-160)shadow(g,w,y-up,s,gone>0&&gone<1);
   if(gone>0&&gone<1.25)for(const [x,yy,c,d] of crumbs(id)){const z=(gone-d*.45)/.7;if(z>=1)continue;const f=z<=0?0:z*z,X=cx+x+(0-x*.55)*f+Math.sin(d*40+z*6)*9*cl(z*3)*(1-f),Y=base+yy+(y+14-base-yy)*f;B(g,c,X,Y,3,3)}
   if(!calmMotion&&s>HIT&&s<HIT+.09)B(g,3,0,0,w,h)},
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
   const ey=y0+Math.round(324*u),run=Math.round(74*u);
   for(const [at,side] of [[SEEN+3.8,-1],[SEEN+5.6,1]]){const q=t-at;if(q>0&&q<2.6){const d=Math.round(run*cl(q/2.4)**1.6),x=Math.round((230+side*56)*u)+side*Math.round(d*.1);B(g,2,x-1,ey,2,d);B(g,3,x-2,ey+d,4,5);B(g,3,x-1,ey+d-2,2,2)}}
   TEARS.forEach(([at,x,y,r])=>{const q=t-at;if(q<0)return;x=Math.round(w*x);y=Math.round(h*y);
    if(q<.34){const R=r+q*46;for(let i=0;i<10;i++){const a=i*Math.PI/5+.3;B(g,q<.2?3:2,x+Math.cos(a)*R,y+Math.sin(a)*R*.8,2,2)}}
    const s=Math.max(0,q-1.5),d=Math.round(Math.min(s*s*7,h));if(y+d>h+20)return;
    if(d>4)for(let i=Math.max(0,d-46);i<d-r;i+=3)B(g,1,x+Math.round(Math.sin((y+i)*.09)*2),y+i,1,2);
    bead(g,x+Math.round(Math.sin((y+d)*.09)*2),y+d,q<.08?r+3:r,d>2)})},
  // NUEVO HÉROE DESBLOQUEADO: cinta arriba, rayos, la figura en grande sobre el muro y su nombre.
  heroe(g,w,h,t,id){const tall=h>=470,gate=tall&&fitted('puerta',w),base=h-(gate?gate.height:0)-62,top=fitted('cinta',w),cx=w>>1,cy=base-78,a0=still(t)*.12;B(g,0,0,0,w,h);const y0=top?Math.round(top.height*.8):60;
   for(let y=y0;y<base;y+=2)for(let x=0;x<w;x+=2){const k=((Math.atan2(y-cy,x-cx)+a0)/6.2832*14+28)%1;B(g,k<.42?3:2,x,y,2,2)}
   if(top)g.drawImage(top,0,0);const ty=top?Math.round(top.height*.685):30;txt(g,'NUEVO HÉROE',cx,ty-11,32,3);txt(g,'DESBLOQUEADO',cx,ty+10,32,3);
   B(g,0,0,base-1,w,2);B(g,1,0,base+1,w,13);for(let x=0;x<w;x+=18){B(g,2,x,base+1,16,3);B(g,0,x+16,base+1,2,13)}B(g,0,0,base+14,w,2);
   const dark=t<.55&&!calmMotion,flat=dark?(Math.floor(t*14)%2?0:3):undefined;
   if(id==='oliver'){const c=Oliver.cut('grande',flat);g.drawImage(c,cx-(c.width>>1),base-c.height)}
   else{const c=document.createElement('canvas');c.width=c.height=72;const q=c.getContext('2d');const m=window.cartoonArt;if(m){Pocket.sprite(q,m,'h:'+id,0,36,70,1);if(flat!==undefined){q.globalCompositeOperation='source-in';q.fillStyle=T[flat];q.fillRect(0,0,72,72)}g.imageSmoothingEnabled=false;g.drawImage(c,cx-82,base-164,164,164)}}
   plate(g,cx,base+22,[Narrative.say('{'+({impact:'padre',rapid:'madre',oliver:'nene'})[id]+'}').toUpperCase()],Math.min(w-40,190),32);if(gate)g.drawImage(gate,0,h-gate.height)},
  fin(g,w,h,t){B(g,0,0,0,w,h);const i=art.logo??=Object.assign(new Image(),{src:'./pocket-logo.webp'}),show=(d,f)=>{if(calmMotion||t>d)f()};show(.6,()=>{if(i.complete&&i.naturalWidth)g.drawImage(i,Math.round((w-i.naturalWidth)/2),Math.round(h*.46-i.naturalHeight/2))});show(1.9,()=>{Scene.lines(StoryTexts.console.motto,Math.floor((w-20)/8)).forEach((s,k)=>txt(g,s,w/2,h*.76+k*13,8,3));txt(g,'ECHO SYSTEMS - 1988',w/2,h*.87,8,2)})}};
 // Los rayos se pintan con bordes suaves: aquí vuelven a los cuatro tonos.
 return Object.assign(art,{warm});
})();
