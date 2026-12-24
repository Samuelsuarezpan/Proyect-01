/* The original 3D assets remain in the repo as an untouched fallback. */
(async()=>{
 const loadImage=url=>new Promise((resolve,reject)=>{const i=new Image();i.onload=()=>resolve(i);i.onerror=()=>reject(Error('Asset unavailable: '+url));i.src=url});
 try{
  const [data,image,icons,worlds]=await Promise.all([fetch('./pocket-data.json').then(r=>{if(!r.ok)throw Error('Missing pocket-data.json');return r.json()}),loadImage('./pocket-atlas.webp'),loadImage('./pocket-icons.webp'),loadImage('./pocket-worlds.webp')]);
  const actions=Object.keys(data.actionIndex||{}).length?await loadImage('./pocket-actions.webp').catch(()=>null):null;
  const materialsImage=data.materials?await loadImage('./gouache-ui.webp').catch(()=>null):null;
  const [motionIndex,motion]=await Promise.all([fetch('./pocket-motion.json').then(r=>r.json()).catch(()=>null),loadImage('./pocket-motion.webp').catch(()=>null)]);
  window.cartoonArt={...data,image,icons,worldsImage:worlds,actions,materialsImage,motionIndex,motion};
  window.toyAtlas={index:data.index,image};
  window.dispatchEvent(new Event('cartoon-art-ready'));
 }catch(e){console.warn('Cartoon assets unavailable; using built-in fallback',e)}
})();
