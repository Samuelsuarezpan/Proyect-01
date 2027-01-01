const assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm'),{createCanvas,loadImage}=require('@napi-rs/canvas');
const ctx={window:{},document:{createElement:()=>createCanvas(1,1),documentElement:{style:{setProperty(){}}}}};
vm.runInNewContext(fs.readFileSync('dist/color16.js','utf8'),ctx);
const C=ctx.window.Color16;
(async()=>{
 assert.equal(C.color('#102c20'),'#211d36');assert.equal(C.color('#c7d98b88'),C.ui[3]+'88');assert.equal(C.color('#fd8166'),'#fd8166');
 const im=await loadImage('arte/pocket-enemies54/masters.png'),D=JSON.parse(fs.readFileSync('arte/pocket-enemies54/masters.json'));
 const colors=new Set(), source=new Set();for(const id of ['e:bud','e:cryo','e:explosive','e:ghost']){
  const {left:x,top:y,width:w,height:h}=D[id.slice(2)],frame=C.crop(im,x,y,w,h,C.pal(id)),raw=createCanvas(w,h),g=raw.getContext('2d');g.drawImage(im,x,y,w,h,0,0,w,h);
  const old=g.getImageData(0,0,w,h).data,n=frame.getContext('2d').getImageData(0,0,w,h).data;
  for(let i=0;i<n.length;i+=4){assert.equal(n[i+3],old[i+3]);if(n[i+3]){colors.add([...n.slice(i,i+3)].join());source.add([...old.slice(i,i+3)].join())}}
  assert.equal(C.crop(im,x,y,w,h,C.pal(id)),frame);
 }
 assert.ok(colors.size>source.size,'more palette colours across enemies');
 const icons=await loadImage('dist/pocket-icons.webp'),map=JSON.parse(fs.readFileSync('dist/pocket-icons.json'));
 assert.equal(C.icons(icons,map.index).width,icons.width);
 assert.notDeepEqual(C.world(0),C.world(2));assert.equal(new Set(['venom','electric','frost','multiball'].map(id=>C.pal(id).join())).size,4);console.log('PASS: palettes, alpha masks, sprite cache, icon atlas, distinct biomes; '+colors.size+' colours in four enemy samples');
})().catch(e=>{console.error(e);process.exit(1)});
