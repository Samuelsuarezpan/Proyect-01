/* Pocket Siege: richer 16-bit pixel art. New original material ramps and a tile painter.
   Geometry, sprite cell sizes, animation indices and collision shapes remain unchanged. */
window.Art16=(()=>{
 const K='#211d36';
 const M={
  skin:[K,'#795048','#b97858','#e5ad76','#ffdb9c'],
  leaf:[K,'#375443','#517d48','#79ae51','#c5db79'],
  slime:[K,'#335d52','#4d9252','#88c84e','#d6f18a'],
  cloth:[K,'#413866','#65508c','#9873b9','#d8b5e5'],
  steel:[K,'#414768','#657e9a','#a9bacc','#e1ece0'],
  bone:[K,'#876451','#bca17c','#e4cba3','#fff1c8'],
  gold:[K,'#805034','#b78636','#e5b34a','#ffe99b'],
  wood:[K,'#69473d','#996043','#c98e56','#edca89'],
  leather:[K,'#60404b','#88554c','#b87951','#e4ae72'],
  fire:[K,'#8a3548','#cc5140','#f59040','#ffd66b'],
  blue:[K,'#364c77','#4d83a6','#7bc1cb','#ccf5e4'],
  ice:[K,'#4e6794','#72a9c5','#a9dae0','#e6fff6'],
  shadow:[K,'#463454','#665075','#9a7ca2','#d5c3d6'],
  red:[K,'#813c4f','#b94c48','#e47756','#ffba7d'],
  white:[K,'#827b91','#b6bac0','#e5e2d5','#fff9ec']
 };
 for(const k in M)M[k]=M[k].map((c,i)=>i?Color16.hex(c):K);
 const rgb=p=>p.map(c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)));
 const materialRGB=Object.fromEntries(Object.entries(M).map(([k,p])=>[k,rgb(p)]));
 // Body, secondary material, accent. Masks use existing authored forms, not random single-pixel noise.
 const specs={
  artillery:['leaf','wood','gold','armed'],bee:['gold','steel','bone','wing'],breaker:['red','steel','bone','armor'],
  breeder:['red','bone','gold','mushroom'],brute:['leaf','leather','bone','armor'],bud:['slime','leaf','bone','slime'],
  builder:['leaf','wood','gold','armed'],carrier:['wood','gold','leaf','chest'],chameleon:['leaf','gold','red','wing'],
  cog:['steel','gold','bone','armor'],commander:['leaf','red','gold','armed'],crab:['fire','red','bone','wing'],
  cryo:['ice','blue','white','robe'],crystalline:['blue','ice','gold','crystal'],deflector:['steel','gold','leather','armor'],
  ember:['fire','red','gold','flame'],explosive:['red','steel','fire','flame'],eye:['shadow','bone','red','eye'],
  fused:['slime','leaf','gold','slime'],fuser:['slime','leaf','bone','slime'],generator:['cloth','gold','blue','robe'],
  ghost:['shadow','cloth','blue','ghost'],healer:['red','bone','leaf','mushroom'],jumper:['shadow','red','bone','wing'],
  linked:['bone','steel','cloth','armor'],lizard:['leaf','gold','bone','wing'],magnetic:['cloth','steel','gold','robe'],
  mini:['slime','leaf','white','slime'],mummy:['bone','leather','gold','armor'],parasite:['shadow','red','bone','ghost'],
  penguin:['blue','white','gold','belly'],protector:['steel','gold','leather','armor'],pusher:['leaf','steel','bone','armor'],
  regen:['slime','leaf','gold','slime'],runner:['leaf','leather','gold','armed'],saboteur:['leaf','red','steel','armed'],
  shard:['blue','ice','gold','crystal'],shell:['steel','gold','bone','armor'],shield:['steel','gold','red','armor'],
  skater:['shadow','cloth','bone','wing'],snowman:['white','red','wood','belly'],splitter:['slime','leaf','gold','slime'],
  sweeper:['shadow','red','bone','wing'],tank:['steel','gold','leather','armor'],thief:['leaf','leather','gold','armed'],
  turtle:['leaf','wood','gold','belly'],wolf:['shadow','white','red','wing'],zigzag:['shadow','cloth','bone','wing'],
  frost:['ice','blue','bone','wing'],tar:['slime','shadow','gold','slime'],split:['shadow','red','bone','wing'],
  tree:['wood','leaf','gold','tree'],lich:['cloth','bone','gold','robe'],lava:['fire','steel','gold','flame'],yeti:['white','ice','bone','belly'],
  forgotten:['shadow','red','bone','eye']
 };
 function mat(id,u,v,t){const [primary,secondary,accent,type]=specs[id]||['steel','gold','bone','armor'];
  const side=Math.abs(u-.5),head=v<.48&&side<.26;
  switch(type){
   case 'slime': return v<.23&&side<.3?secondary:t===3&&head&&side<.16?'white':v>.84?secondary:primary;
   case 'mushroom':return v<.49?primary:v<.83&&side<.32?secondary:accent;
   case 'armor':return (v>.78||side>.34&&v>.44)?secondary:head&&t>1&&v>.25?accent:v<.20?secondary:primary;
   case 'armed':return v>.72?secondary:side>.34&&v>.22?accent:head&&t===3?'bone':v<.23?accent:primary;
   case 'robe':return v<.32?secondary:side>.32&&v>.24?accent:head&&v>.34&&t>1?'skin':primary;
   case 'wing':return side>.29?secondary:head&&t===3?accent:primary;
   case 'belly':return v>.42&&v<.86&&side<.24?secondary:v>.83?accent:primary;
   case 'flame':return v<.32||t===3?primary:v>.75?secondary:accent;
   case 'crystal':return (u+v*.45)>.76?secondary:t===3?secondary:primary;
   case 'eye':return side<.22&&v>.23&&v<.72?(t===3?'white':accent):primary;
   case 'tree':return v<.38||side>.34&&v<.62?secondary:v>.8?accent:primary;
   case 'chest':return v<.22||v>.61&&v<.75||side<.13?secondary:primary;
   case 'ghost':return t===3&&head?accent:v>.74?secondary:primary;
  }return primary;
 }
 const sprites=new WeakMap();
 function sprite(im,x,y,w,h,id){
  const key=[x,y,w,h,id].join(':');let map=sprites.get(im);if(!map)sprites.set(im,map=new Map());if(map.has(key))return map.get(key);
  const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,x,y,w,h,0,0,w,h);
  const data=g.getImageData(0,0,w,h),a=data.data,ts=new Int8Array(w*h).fill(-1);let x0=w,x1=0,y0=h,y1=0;
  let mono=0,on=0;for(let i=0;i<ts.length;i++){let p=i*4;if(!a[p+3])continue;on++;let r=a[p],z=a[p+1],b=a[p+2];if((r===16&&z===44&&b===32)||(r===53&&z===96&&b===59)||(r===139&&z===172&&b===80)||(r===199&&z===217&&b===139))mono++;ts[i]=Color16.tone(r,z,b);let X=i%w,Y=i/w|0;x0=Math.min(x0,X);x1=Math.max(x1,X);y0=Math.min(y0,Y);y1=Math.max(y1,Y)}
  // Authored full-color sheets must never be quantized back into monochrome.
  if(on&&mono/on>.95){
   const get=(X,Y)=>X<0||Y<0||X>=w||Y>=h?-1:ts[Y*w+X];
   const clean=id.replace(/^(e:boss-|[ehb]:)/,'').replace(/\+$/,'');
   const ww=Math.max(1,x1-x0),hh=Math.max(1,y1-y0);
   for(let i=0;i<ts.length;i++){let t=ts[i];if(t<0)continue;const X=i%w,Y=i/w|0,u=(X-x0)/ww,v=(Y-y0)/hh,p=i*4;
    const edge=get(X-1,Y)<0||get(X+1,Y)<0||get(X,Y-1)<0||get(X,Y+1)<0;
    let color;
    if(t===0){color=materialRGB.shadow[edge?0:1]}
    else {const m=materialRGB[mat(clean,u,v,t)],lit=get(X-1,Y)<t||get(X,Y-1)<t,shade=get(X+1,Y)>t||get(X,Y+1)>t;
      let j=t===1?(lit&&u+v<.9?2:1):t===2?(lit&&u+v<1.17?3:2):shade&&u+v>1.3?3:4;color=m[j]}
    a[p]=color[0];a[p+1]=color[1];a[p+2]=color[2];
   }g.putImageData(data,0,0)
  }
  if(map.size>=1800)map.delete(map.keys().next().value);map.set(key,c);return c;
 }
 // Original floor painter: 4 vertically seamless patterned environments, explicit integer pixel clusters.
 const floors=[
  ['#354e40','#466345','#52794a','#628951','#779d5b','#9eb675','#82694d','#a48b5d','#b8a16b','#b0c979','#d1c37b'],
  ['#34364c','#46475d','#55566c','#62677a','#777e89','#89949a','#455d56','#647568','#9a8b61','#a79c76','#c3b39a'],
  ['#3a3042','#4e3947','#60434a','#75534e','#8b6151','#a27459','#8b413e','#bd6242','#e38d4d','#a78b6a','#e8b668'],
  ['#405875','#4c6a85','#5b8299','#739cac','#8fb8c5','#a9cbd0','#c3d9d4','#d4e4d7','#6a92ae','#e3eee0','#f1f5df']
 ];
 const hash=(x,y,s=0)=>{let n=Math.imul(x+151,374761393)+Math.imul(y+71,668265263)+Math.imul(s+5,1274126177);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967296};
 function floor(F){const {cell:W,height:H,wall:S,wallH:SH}=F,c=document.createElement('canvas');c.width=W*4;c.height=H+SH;const g=c.getContext('2d');g.imageSmoothingEnabled=false;
  for(let n=0;n<4;n++){const P=floors[n],X=n*W,rect=(x,y,w,h,k)=>{g.fillStyle=P[k];g.fillRect(X+Math.round(x),Math.round(y),w,h)},point=(x,y,k)=>rect(x,y,1,1,k);
   rect(0,0,W,H,2);
   if(n===0){
    // Worn grass with a dirt path; edge moss and flower clusters, all repeat with the same vertical period.
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){let q=Math.abs(x-W*.5-Math.sin(y/H*Math.PI*2)*W*.10),r=hash(x>>3,y>>3,n),z=hash(x,y,n);
      let k=q<W*.15+(r-.5)*8?(z<.035?6:r>.74?8:7):q<W*.15+7?(z<.25?6:3):r<.18?1:r>.78?3:2;
      if(z<.025)k=q<W*.15?8:4;point(x,y,k)}
    for(let y=4;y<H-4;y+=8)for(let x=4;x<W-4;x+=8){let r=hash(x,y,12),q=Math.abs(x-W*.5-Math.sin(y/H*Math.PI*2)*W*.10);if(q<W*.19||r>.29)continue;let X0=x+(r*7|0),Y=y+(hash(x,y,5)*4|0);rect(X0,Y,1,3,1);rect(X0-2,Y-1,2,2,3);rect(X0+1,Y-2,2,2,4);if(r<.055){point(X0,Y-2,10);point(X0+1,Y-3,9)}} 
   }else if(n===1){
    const tw=24,th=16;
    for(let y=0;y<H;y+=th)for(let x=-(y/th%2?12:0);x<W;x+=tw){const r=hash(x,y,n),k=r>.69?3:r<.19?1:2;rect(x,y,tw-1,th-1,k);rect(x+1,y+1,tw-3,1,Math.min(5,k+2));rect(x+1,y+2,1,th-4,k+1);rect(x+2,y+th-3,tw-4,2,Math.max(0,k-1));if(r<.15){for(let j=0;j<7;j++)point(x+5+j,y+3+(j>>1),0)}if(r>.85){rect(x+3,y+4,3,2,6);rect(x+4,y+5,4,2,7)}}
    for(let y=10;y<H;y+=48)for(let x=32;x<W;x+=72){if(hash(x,y,18)>.58){rect(x,y,12,1,8);rect(x,y+10,12,1,8);rect(x,y,1,11,8);rect(x+11,y,1,11,8);rect(x+4,y+4,4,3,9)}}
   }else if(n===2){
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){let r=hash(x>>4,y>>3,n),q=hash(x,y,n),k=r>.68?3:r<.19?1:2;if(q<.035)k++;point(x,y,k)}
    for(let y=0;y<H;y+=16)for(let x=0;x<W;x+=24){let r=hash(x,y,23);if(r>.38)continue;let q=hash(x,y,3)>.5?1:-1;for(let j=0;j<12;j++){let Y=y+j,X=x+((j*0.52)|0)*q+((y>>4)%2)*8;if(X<1||X>W-2||Y>=H)continue;point(X,Y,0);if(r<.12){point(X+1,Y,6);if(j%3!==0)point(X,Y,7);if(j%5===0)point(X+1,Y,8)}}}
   }else{
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){let r=hash(x>>4,y>>4,n),v=hash(x,y,n),k=r<.22?4:r>.72?3:2;if(v<.035)k++;point(x,y,k)}
    for(let y=0;y<H;y+=24)for(let x=0;x<W;x+=24){const r=hash(x,y,39);if(r>.48){rect(x+1,y+1,21,1,5);rect(x+1,y+2,1,19,4);rect(x+2,y+21,21,1,1);rect(x+22,y+2,1,19,1);if(r>.82)for(let i=0;i<12;i++){point(x+6+i,y+4+(i>>1),8);point(x+7+i,y+3+(i>>1),5)}}else if(r<.22){rect(x+3,y+4,9,3,6);rect(x+6,y+3,4,1,7);rect(x+2,y+7,15,1,5)}}
   }
   // Render both side-wall strips; moss/stone/obsidian/ice with separate face and rim values.
   for(let p=0;p<2;p++)for(let y=0;y<SH;y++)for(let x=0;x<S;x++){let u=p?S-1-x:x,block=(y%8===0)||((u+(y>>3)*5)%11===0),k=u>S-3?0:block?1:u<3?4:u<7?3:2;point(p*S+x,H+y,k)}
  }return c}
 // Sprite pixel treatment for mechanisms: cold dark cast-metal rim, coloured jewel/glowing inset and brass highlights.
 function pegPixel(rows,x,y,t,p){if(t===0)return K;const h=rows.length,w=rows[0].length,u=x/w,v=y/h;
  if(t===3)return p[3];
  if(t===2)return p[2];
  return p[1]}
 return {sprite,floor,pegPixel,M,specs,floors};
})();
