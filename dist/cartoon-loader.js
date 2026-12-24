/* The original 3D assets remain in the repo as an untouched fallback. */
(async()=>{
 const loadImage=url=>new Promise((resolve,reject)=>{const i=new Image();i.onload=()=>resolve(i);i.onerror=()=>reject(Error('Asset unavailable: '+url));i.src=url});
 try{
  const [data,image,icons,worlds]=await Promise.all([fetch('./cartoon-data.json').then(r=>{if(!r.ok)throw Error('Missing cartoon-data.json');return r.json()}),loadImage('./cartoon-atlas.webp'),loadImage('./cartoon-icons.webp'),loadImage('./cartoon-worlds.webp')]);
  const actions=Object.keys(data.actionIndex||{}).length?await loadImage('./cartoon-actions.webp').catch(()=>null):null;
  const materialsImage=data.materials?await loadImage('./gouache-ui.webp').catch(()=>null):null;
  window.cartoonArt={...data,image,icons,worldsImage:worlds,actions,materialsImage};
  window.toyAtlas={index:data.index,image};
  window.dispatchEvent(new Event('cartoon-art-ready'));
 }catch(e){console.warn('Cartoon assets unavailable; using built-in fallback',e)}
})();
