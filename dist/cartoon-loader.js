/* Carga el arte de la consola verde. Reintenta si falla la red; como último recurso usa los modelos
   RPG de V0.39 (toy-atlas), nunca los robots originales. */
(()=>{
 const wait=ms=>new Promise(r=>setTimeout(r,ms));
 const retry=async f=>{for(let i=0;;i++)try{return await f()}catch(e){if(i>=2)throw e;await wait(500*(i+1))}};
 const loadImage=url=>retry(()=>new Promise((resolve,reject)=>{const i=new Image();i.onload=()=>resolve(i);i.onerror=()=>reject(Error('No se pudo cargar '+url));i.src=url}));
 const loadJSON=url=>retry(()=>fetch(url).then(r=>{if(!r.ok)throw Error('No se pudo cargar '+url);return r.json()}));
 let turn=0;const ready=(art,mine)=>{if(mine!==turn)return;window.cartoonArt=art;window.toyAtlas={index:art.index,image:art.image};window.dispatchEvent(new Event('cartoon-art-ready'))};
 async function pocket(mine){
  const [data,frames,icons,cast,image,mini,castSheet,floors]=await Promise.all([loadJSON('./pocket-data.json'),loadJSON('./pocket-frames.json'),loadJSON('./pocket-icons.json'),loadJSON('./pocket-cast.json'),...['atlas','icons','cast','floors'].map(n=>loadImage('./pocket-'+n+'.webp'))]),bosses=await loadImage('./pocket-bosses.webp').catch(()=>null);
  const [enemies54,enemies54Sheet]=await Promise.all([loadJSON('./pocket-enemies54.json'),loadImage('./pocket-enemies54.webp')]).catch(()=>[null,null]);
  await Promise.race([Promise.all([Oliver.ready.catch(()=>{}),Character16.ready]),wait(4000)]);
  await Promise.race([Promise.all([8,16,32].map(n=>document.fonts?.load(n+'px "Toy Pixel '+n+'"'))).catch(()=>{}),wait(4000)]);
  const colorMini=Color16.icons(mini,icons.index);frames.mini=icons.index;const iconIndex={};for(const [k,v] of Object.entries(frames.mini))if(/^i:.*[^+]$/.test(k))iconIndex[k.slice(2)]=v;
  ready({...data,iconIndex,pocket:true,frames,image,icons:colorMini,mini:colorMini,sourceMini:mini,cast,castSheet,floors,bosses,enemies54,enemies54Sheet},mine)}
 window.loadArt=async()=>{
 const mine=++turn;
 try{return await pocket(mine)}catch(e){
  console.warn(e.message+'; se usan las figuras de reserva');
  try{
   const [index,image]=await Promise.all([loadJSON('./toy-atlas.json'),loadImage('./toy-atlas.png')]);
   // Tamaño real de cada figura dentro de su celda, para dibujarla a la escala correcta.
   const c=document.createElement('canvas');c.width=image.width;c.height=image.height;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(image,0,0);
   for(const v of Object.values(index)){const d=g.getImageData(v.x,v.y,192,192).data;let a=192,b=0,t=192,u=0;for(let i=3;i<d.length;i+=4)if(d[i]>40){const x=(i>>2)%192,y=(i>>2)/192|0;a=Math.min(a,x);b=Math.max(b,x);t=Math.min(t,y);u=Math.max(u,y)}v.spriteW=Math.max(20,b-a);v.spriteH=Math.max(20,u-t)}
   ready({index,image,iconIndex:{},actionIndex:{}},mine);
  }catch(e2){console.warn(e2.message)}
 }
};
 setStyle().then(()=>{if(state==='menu')showBoards()});
})();
