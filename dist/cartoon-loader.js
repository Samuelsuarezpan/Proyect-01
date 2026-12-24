/* Carga el arte ilustrado. Reintenta si falla la red; como último recurso usa los modelos
   RPG de V0.39 (toy-atlas), nunca los robots originales. */
(()=>{
 const wait=ms=>new Promise(r=>setTimeout(r,ms));
 const retry=async f=>{for(let i=0;;i++)try{return await f()}catch(e){if(i>=2)throw e;await wait(500*(i+1))}};
 const loadImage=url=>retry(()=>new Promise((resolve,reject)=>{const i=new Image();i.onload=()=>resolve(i);i.onerror=()=>reject(Error('No se pudo cargar '+url));i.src=url}));
 const loadJSON=url=>retry(()=>fetch(url).then(r=>{if(!r.ok)throw Error('No se pudo cargar '+url);return r.json()}));
 let turn=0;const ready=(art,mine)=>{if(mine!==turn)return;window.cartoonArt=art;window.toyAtlas={index:art.index,image:art.image};window.dispatchEvent(new Event('cartoon-art-ready'))};
 async function pocket(mine){
  const [data,frames,image,mini,sheet,floors]=await Promise.all([loadJSON('./pocket-data.json'),loadJSON('./pocket-frames.json'),...['atlas','mini','frames','floors'].map(n=>loadImage('./pocket-'+n+'.webp'))]);
  await Promise.race([document.fonts?.load('8px "Press Start 2P"').catch(()=>{}),wait(4000)]);
  const iconIndex={};for(const [k,v] of Object.entries(frames.mini))if(k[0]==='i')iconIndex[k.slice(2)]=v;
  ready({...data,iconIndex,pocket:true,frames,image,icons:mini,mini,sheet,floors},mine)}
 window.loadArt=async style=>{
 const mine=++turn;
 if(style==='pocket')try{return await pocket(mine)}catch(e){console.warn(e.message+'; se usa el estilo pintado');return setStyle('painted',false)}
 try{
  const [data,image]=await Promise.all([loadJSON('./cartoon-data.json'),loadImage('./cartoon-atlas.webp')]);
  // Iconos, fondos y poses son opcionales: el juego sabe dibujar los suyos.
  const [icons,worldsImage,actions,materialsImage,rig]=await Promise.all([...['cartoon-icons','cartoon-worlds','cartoon-actions','gouache-ui'].map(n=>loadImage('./'+n+'.webp').catch(()=>null)),loadJSON('./cartoon-heroes.json').catch(()=>null)]);
  // Las animaciones pesan: se carga la del héroe en uso y las otras dos cuando la página ya está lista.
  const heroes={};if(rig){let mine='normal';try{mine=JSON.parse(localStorage.getItem('toy-attack-unlocks-v18'))?.starter||mine}catch{}
   const load=id=>loadImage('./cartoon-hero-'+id+'.webp').then(im=>(im.decode?im.decode().catch(()=>{}):null,heroes[id]=im)).catch(()=>{});load(mine).then(()=>['normal','rapid','impact'].forEach(id=>heroes[id]||load(id)))}
  ready({...data,iconIndex:icons?data.iconIndex:{},image,icons,worldsImage,actions,materialsImage,rig,heroes},mine);
 }catch(e){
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
 setStyle(visualStyle,false).then(()=>{if(state==='menu')showBoards()});
})();
