try{
 const [index,image]=await Promise.all([fetch('./toy-atlas.json').then(r=>r.json()),new Promise((resolve,reject)=>{let i=new Image();i.onload=()=>resolve(i);i.onerror=reject;i.src='./toy-atlas.png'})]);
 window.toyAtlas={index,image};
}catch(e){console.warn('Toy sprites unavailable; default rendering',e)}
