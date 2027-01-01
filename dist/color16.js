/* Pocket Siege: colour art direction; original pixel masks and animation timings are preserved.
   Four-tone assets are rendered with local colour ramps, never a global monochrome filter. */
window.Color16=(()=>{
 // Paleta maestra (tools/paleta/paleta.json): todo lo que se dibuja sale de aquí, con la misma sombra y la misma luz.
 const originalMaster=["#211d36","#3a3655","#5c5a78","#8d8ba3","#bdb8c4","#e3e6ee","#fff2cf","#5c2844","#8f3547","#c04b4c","#ea6c57","#ff9d7a","#7a4040","#b4582f","#e8842f","#f8b840","#ffe08e","#fbdf55","#4d3446","#6f4a49","#96694f","#c1905f","#e8ba88","#ffd9ad","#243f48","#2f6150","#4b8850","#7dbb46","#c4e66a","#27496b","#3a7c93","#62b9bd","#b4ead8","#333c78","#4a65ad","#7ea0db","#c6dcf5","#452a63","#704392","#a56fc0","#d8a9dc"];
 const master=[...new Set([...originalMaster,...["#181a2d","#302742","#4a4666","#72738f","#a5b4cb","#d6e5ec","#fff8e4","#622e56","#a23c55","#e25c69","#ff8a86","#ffb8a0","#663752","#984c53","#cd7142","#f49e4e","#ffcc60","#fff0ad","#514044","#81543f","#b77a51","#dda66f","#f4c892","#ffdfb5","#1e3940","#335b52","#4b7953","#6ca952","#9ed070","#d5ed9b","#233a61","#3e688c","#55a8c4","#84dbea","#c9f3ee","#39416d","#5f70ad","#a4b9e8","#e0e9fa","#3a285b","#5d438e","#8764ba","#b699db","#eed7f0"]])];
 const lab=c=>{const [r,g,b]=c.map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4}),l=Math.cbrt(.4122*r+.5363*g+.0514*b),m=Math.cbrt(.2119*r+.6807*g+.1074*b),s=Math.cbrt(.0883*r+.2817*g+.63*b);return [.2105*l+.7936*m-.0041*s,2.1*(1.978*l-2.4286*m+.4506*s),2.1*(.0259*l+.7828*m-.8087*s)]};
 const mrgb=master.map(c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16))),mlab=mrgb.map(lab),near=new Map();
 function snap(c){const k=c[0]<<16|c[1]<<8|c[2];let v=near.get(k);if(!v){const q=lab(c);let b=9;mlab.forEach((p,i)=>{const d=(p[0]-q[0])**2+(p[1]-q[1])**2+(p[2]-q[2])**2;if(d<b){b=d;v=mrgb[i]}});if(near.size>20000)near.clear();near.set(k,v)}return v}
 const hex=c=>'#'+snap([1,3,5].map(i=>parseInt(c.slice(i,i+2),16))).map(v=>v.toString(16).padStart(2,'0')).join('');
 const ui=['#211d36','#4a4666','#a5b4cb','#fff8e4'];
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
  grass:['#28464c','#2c5150','#325d52','#447150'],
  crypt:['#262447','#34325a','#43426c','#5c5d85'],
  lava:['#342339','#5b3e48','#8b5a4f','#b18767'],
  snow:['#304468','#3a5276','#446184','#4a6b85'],
 };
 const castle=['#211d36','#3a3655','#8d8ba3','#bdb8c4']; // piedra del castillo: deja el crema para los textos y las luces
 // En partida, la piedra toma el color del mundo: [oscuro, sombra, piedra, luz, sillar medio, sillar oscuro, sillar claro, junta].
 const stones=[
  ['#1c2436','#264049','#56806c','#8fb08a','#335a57','#2b4c4f','#42705f','#2f5253'],
  ['#211d36','#322d59','#6a629f','#a79fd0','#454078','#3a3567','#565090','#3e396e'],
  ['#251a33','#46273f','#955550','#cf9270','#643948','#542f43','#7a464c','#5b3345'],
  ['#1e2340','#2a4569','#5f8bb0','#a9cadd','#3b6189','#325378','#4b769c','#365a81']];
 const shades=['#1b3840','#1e1a3c','#22152c','#22385c'];
 Object.assign(ramps,{gold:['#30243a','#99613d','#edb852','#fff0ad'],red:['#36223e','#9e4050','#f17b68','#ffc8a4'],green:['#243a3e','#44764c','#83bf5b','#e2f5af'],cyan:['#193b50','#347e98','#70e1de','#defff2'],blue:['#26324e','#456fa3','#8db4e9','#eef6ff'],magic:['#302342','#694b97','#ba8ae0','#f4dcff'],wood:['#392b3e','#85523f','#ce915c','#f5d8a4'],ice:['#25334f','#476d9f','#8fe0f6','#efffff'],shadow:['#211b34','#493856','#80658d','#dad0e3'],electric:['#3b2e3e','#9b6e2d','#f6d14e','#fff9c9']});
 const rgb=p=>p.map(c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)));
 const source=[['102c20',0],['35603b',1],['8bac50',2],['c7d98b',3]];
 const tone=(r,g,b)=>{if(r===16&&g===44&&b===32)return 0;if(r===53&&g===96&&b===59)return 1;if(r===139&&g===172&&b===80)return 2;if(r===199&&g===217&&b===139)return 3;const l=(54*r+183*g+19*b)/256;return l<59?0:l<115?1:l<177?2:3};
 function pal(id=''){id=id.replace(/^(e:boss-|[ehbip]:)/,'').replace(/\+$/,'');
  if(/^(normal|lich|teleport|divider|multiball|ghost|parasite|split|eye|splitter|zigzag)$/.test(id))return ramps.magic;
  if(/^(venom|rapid|bud|mini|fuser|fused|regen|tree|healer|breeder|chameleon|lizard|turtle|wolf)$/.test(id))return ramps.green;
  if(/^(impact|breaker|brute|explosive|ember|lava|heart|damage|blastpeg|bomb|rage|crab|multiplier)$/.test(id))return ramps.red;
  if(/^(frost|cryo|yeti|snowman|penguin|icepeg|ice|freeze)$/.test(id))return ramps.ice;
  if(/^(electric|bolt)$/.test(id))return ramps.electric;
  if(/^(gem|crystal|crystalline|shard|magnet|gemMagnet|boost|elastic|elemental|skater)$/.test(id))return ramps.cyan;
  if(/^(oliver|coin|flag|bumper|bee|cannon|artillery|speed|power|target|runner|mummy)$/.test(id))return ramps.gold;
  if(/^(tar|forgotten|thief|saboteur)$/.test(id))return ramps.shadow;
  if(/^(fragile|builder|lever|egg|carrier)$/.test(id))return ramps.wood;
  if(/^(spread|sniper|arrows|hunter|luck|wind|web|jelly|heal)$/.test(id))return ramps.green;
  if(/^(wall|bricks|home|miner|scroll|gate|trap|horn)$/.test(id))return ramps.wood;
  if(/^(staff|rune|echo|wave|breath|amulet|music|lock)$/.test(id))return ramps.magic;
  if(/^(trophy|crown|hourglass|clock|bolt|bell|light|play|dice|collector|multi)$/.test(id))return ramps.gold;
  if(/^(meteor|phoenix|smash|heavy|caliber|seek)$/.test(id))return ramps.red;
  if(/^(rhythm|gemBlast|gemSplit|shards|rebound|redo|soundOn)$/.test(id))return ramps.cyan;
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
 return {ui,master,snap,hex,castle,stones,shades,ramps,pal,world,rgb,tone,recolor,crop,draw,icons,color};
})();
