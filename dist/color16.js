/* Pocket Siege: colour art direction; original pixel masks and animation timings are preserved.
   Four-tone assets are rendered with local colour ramps, never a global monochrome filter. */
window.Color16=(()=>{
 const ui=['#211d36','#54546f','#a6a6b9','#fff2cf'];
 const ramps={
  stone:ui, gold:['#30213c','#976044','#e5b55d','#fff3bb'],
  red:['#301c35','#973d4c','#eb6657','#ffcf9f'],
  green:['#20263d','#376b52','#76b45f','#dce9a0'],
  cyan:['#1b2c44','#386e83','#63c7cc','#dbffea'],
  blue:['#22223f','#3d5595','#789bd8','#ebf1ff'],
  magic:['#2a2041','#754a95','#c18bd6','#ffdbb9'],
  wood:['#32243b','#80513f','#c3945c','#ffe2a4'],
  ice:['#25334d','#557eaf','#9ed8e8','#f2fbff'],
  shadow:['#181b30','#443554','#766185','#c4b8d7'],
  grass:['#233d44','#36584c','#60845b','#819b70'],
  crypt:['#24263c','#40415e','#66677e','#8d8a9b'],
  lava:['#342339','#5b3e48','#8b5a4f','#b18767'],
  snow:['#263b53','#4e718c','#92b3c5','#bed2d7'],
 };
 const rgb=p=>p.map(c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)));
 const source=[['102c20',0],['35603b',1],['8bac50',2],['c7d98b',3]];
 const tone=(r,g,b)=>{if(r===16&&g===44&&b===32)return 0;if(r===53&&g===96&&b===59)return 1;if(r===139&&g===172&&b===80)return 2;if(r===199&&g===217&&b===139)return 3;const l=(54*r+183*g+19*b)/256;return l<59?0:l<115?1:l<177?2:3};
 function pal(id=''){id=id.replace(/^(e:boss-|[ehbip]:)/,'').replace(/\+$/,'');
  if(/^(normal|lich|teleport|divider|ghost|parasite|split|eye|venom|splitter|zigzag)$/.test(id))return ramps.magic;
  if(/^(rapid|bud|mini|fuser|fused|regen|tree|healer|breeder|chameleon|lizard|turtle|wolf)$/.test(id))return ramps.green;
  if(/^(impact|breaker|brute|explosive|ember|lava|heart|damage|blastpeg|bomb|rage|crab|multiplier)$/.test(id))return ramps.red;
  if(/^(frost|cryo|yeti|snowman|penguin|icepeg|ice|freeze)$/.test(id))return ramps.ice;
  if(/^(gem|crystal|crystalline|shard|electric|magnet|gemMagnet|boost|elastic|elemental|skater)$/.test(id))return ramps.cyan;
  if(/^(oliver|coin|flag|bumper|multiball|bee|cannon|artillery|speed|power|target|runner|mummy)$/.test(id))return ramps.gold;
  if(/^(tar|forgotten|thief|saboteur)$/.test(id))return ramps.shadow;
  if(/^(fragile|builder|lever|egg|carrier)$/.test(id))return ramps.wood;
  return ramps.blue;
 }
 const world=i=>[ramps.grass,ramps.crypt,ramps.lava,ramps.snow][i%4];
 function recolor(g,x,y,w,h,p,night=false){const im=g.getImageData(x,y,w,h),a=im.data,c=rgb(p);for(let i=0;i<a.length;i+=4){if(!a[i+3])continue;const v=c[tone(a[i],a[i+1],a[i+2])];a[i]=night?Math.round(v[0]*.63):v[0];a[i+1]=night?Math.round(v[1]*.70):v[1];a[i+2]=night?Math.min(255,Math.round(v[2]*.83+10)):v[2]}g.putImageData(im,x,y)}
 const cache=new WeakMap();
 function crop(im,x,y,w,h,p){let m=cache.get(im);if(!m){m=new Map();cache.set(im,m)}const k=[x,y,w,h,p.join()].join('|');if(m.has(k))return m.get(k);
  const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,x,y,w,h,0,0,w,h);recolor(g,0,0,w,h,p);if(m.size>=2200)m.delete(m.keys().next().value);m.set(k,c);return c}
 function draw(g,im,x,y,w,h,X,Y,W,H,id){if(/^(h:)?(normal|rapid|impact)$/.test(id)||(im===window.cartoonArt?.enemies54Sheet&&window.cartoonArt?.enemies54?.color16))g.drawImage(im,x,y,w,h,X,Y,W,H);else g.drawImage(window.Art16?Art16.sprite(im,x,y,w,h,id):crop(im,x,y,w,h,pal(id)),X,Y,W,H)} // los héroes ya vienen pintados (tools/heroes-color)
 function icons(im,index){const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0);for(const [id,r] of Object.entries(index))if(!/face[-:]/.test(id))recolor(g,r.x,r.y,r.w,r.h,pal(id));for(let i=0;i<3;i++){recolor(g,i*112,436,112,112,ramps.shadow)}document.documentElement.style.setProperty('--color-icons','url('+c.toDataURL()+')');return c}
 function color(c){if(typeof c!=='string')return c;return c.replace(/^#(102c20|35603b|8bac50|c7d98b)([0-9a-f]{2})?$/i,(_,h,a='')=>ui[source.find(v=>v[0]===h.toLowerCase())[1]]+a)}
 return {ui,ramps,pal,world,rgb,tone,recolor,crop,draw,icons,color};
})();
