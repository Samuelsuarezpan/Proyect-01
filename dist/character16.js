/* V1.56: original 16-bit character repaint. The idle art is newly drawn;
   active/attack/hit/defeat frames retain authored contours, timings and anchors.
   The new artwork provides material hues for the remaining special poses. */
window.Character16=(()=>{
 const defs=window.Character16Data,atlas=new Image(),refs={},portraits=new Map(),cache=new WeakMap();
 const K=[33,29,54],canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
 let enabled=false;
 const ready=new Promise(resolve=>{
  atlas.onload=()=>{for(const [id,d] of Object.entries(defs)){
   const c=canvas(d.w,d.h),g=c.getContext('2d',{willReadFrequently:true});g.drawImage(atlas,d.x,d.y,d.w,d.h,0,0,d.w,d.h);
   const p=g.getImageData(0,0,d.w,d.h).data,nearest=new Int32Array(d.w*d.h).fill(-1),q=new Int32Array(nearest.length);let head=0,tail=0;
   // Extend the colour field underneath the transparent pixels so gestures and weapons can move.
   for(let i=0;i<nearest.length;i++)if(p[i*4+3]>0){nearest[i]=i;q[tail++]=i}
   while(head<tail){const i=q[head++],x=i%d.w,y=i/d.w|0;for(const j of [x>0?i-1:-1,x<d.w-1?i+1:-1,y>0?i-d.w:-1,y<d.h-1?i+d.w:-1])if(j>=0&&nearest[j]<0){nearest[j]=nearest[i];q[tail++]=j}}
   refs[id]={...d,c,p,nearest};
  }enabled=true;resolve(true)};atlas.onerror=()=>resolve(false);atlas.src='./pocket-character16.webp';
 });
 const clean=id=>id.replace(/^(e:boss-|[bh]:)/,'').replace(/\+$/,'');
 const hero=id=>/^(normal|rapid|impact|oliver)$/.test(id);
 const lum=c=>.23*c[0]+.65*c[1]+.12*c[2];
 const distance=(a,b)=>2*(a[0]-b[0])**2+3*(a[1]-b[1])**2+(a[2]-b[2])**2;
 const nearestColor=(p,colors)=>{let v=Infinity,c=colors[0];for(const k of colors){const n=distance(p,k);if(n<v){v=n;c=k}}return c};
 function source(im,x,y,w,h,id,idle=false,card=false){
  // Los héroes usan un solo dibujo en todas sus poses, y los jefes también: así no cambian de estilo al atacar.
  id=clean(id);const r=refs[id];if(!r)return null;if(!card)idle=false;
  let m=cache.get(im);if(!m){m=new Map();cache.set(im,m)}const k=[x,y,w,h,id,+idle,+card].join(':');if(m.has(k))return m.get(k);
  const c=canvas(w,h),g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingEnabled=false;g.drawImage(im,x,y,w,h,0,0,w,h);
  // Copia pequeña del fotograma: dibujar cada vez desde la lámina entera sale hasta cuatro veces más caro.
  if(hero(id)){if(m.size>=96)m.delete(m.keys().next().value);m.set(k,c);return c}
  const data=g.getImageData(0,0,w,h),a=data.data;let l=w,t=h,b=0,f=0,n=0,mono=0;
  for(let i=0;i<w*h;i++){let p=i*4;if(!a[p+3])continue;let X=i%w,Y=i/w|0;l=Math.min(l,X);t=Math.min(t,Y);b=Math.max(b,X);f=Math.max(f,Y);n++;if((a[p]===16&&a[p+1]===44&&a[p+2]===32)||(a[p]===53&&a[p+1]===96&&a[p+2]===59)||(a[p]===139&&a[p+1]===172&&a[p+2]===80)||(a[p]===199&&a[p+1]===217&&a[p+2]===139))mono++}
  if(!n)return c;const bw=b-l+1,bh=f-t+1;
  if(idle){
   // Use the new illustration directly at the authored frame's feet and size.
   // Preserve the idle animation's original per-frame position and breathing bounds.
   const s=Math.min(bw/r.w,bh/r.h),dw=Math.max(1,Math.round(r.w*s)),dh=Math.max(1,Math.round(r.h*s));g.clearRect(0,0,w,h);
   g.drawImage(r.c,Math.round(l+(bw-dw)/2),f-dh+1,dw,dh);
  }else{
   const mostlyMono=mono/n>.90,colors=r.palette,L=[27,86,151,216],cm=new Map();
   for(let i=0;i<w*h;i++){let p=i*4;if(!a[p+3])continue;let X=i%w,Y=i/w|0,original=[a[p],a[p+1],a[p+2]],col;
    if(mostlyMono){
     const tone=Color16.tone(...original);if(tone===0){col=K}else{
      const u=Math.min(r.w-1,Math.max(0,Math.round((X-l)/Math.max(1,bw-1)*(r.w-1)))),v=Math.min(r.h-1,Math.max(0,Math.round((Y-t)/Math.max(1,bh-1)*(r.h-1)))),j=r.nearest[v*r.w+u]*4;
      const sample=[r.p[j],r.p[j+1],r.p[j+2]],sl=lum(sample),target=L[tone]*.63+sl*.37;
      // Retain original shadow/light boundaries, borrow the new material hue.
      const ideal=sample.map(v=>Math.max(0,Math.min(255,target+(v-sl)*1.12)));col=Color16.snap(nearestColor(ideal,colors));
     }
    }else{
     // Authored hero colours already carry material boundaries; map them conservatively
     // to the richer illustrated palette rather than changing the weapon or face.
     const key=original.join(',');if(cm.has(key))col=cm.get(key);else{const q=nearestColor(original,colors);col=original.map((v,j)=>Math.round(v*.28+q[j]*.72));cm.set(key,col)}
    }
    a[p]=col[0];a[p+1]=col[1];a[p+2]=col[2];
   }g.putImageData(data,0,0);
  }
  // Weakly owned caches: a discarded animation sheet can release its frames.
  if(m.size>=96)m.delete(m.keys().next().value);m.set(k,c);return c;
 }
 function draw(g,im,x,y,w,h,X,Y,W,H,id,idle=false,card=false){const c=source(im,x,y,w,h,id,idle,card);g.imageSmoothingEnabled=false;if(c){g.drawImage(c,X,Y,W,H);return true}Color16.draw(g,im,x,y,w,h,X,Y,W,H,id);return false}
 function portrait(id,rows=112,dark=false){
  id=clean(id);if(!enabled||!hero(id))return null;const k=[id,rows,dark].join(':');if(portraits.has(k))return portraits.get(k);
  const r=refs[id],c=canvas(112,rows),g=c.getContext('2d');g.imageSmoothingEnabled=false;
  for(let i=0;i<12;i++){let a=i*Math.PI/6;g.fillStyle=i%2?'#5c5a78':'#3a3655';g.beginPath();g.moveTo(56,rows*.72);g.arc(56,rows*.72,160,a,a+Math.PI/6);g.closePath();g.fill()}
  const focus={normal:[.43,.44],rapid:[.57,.36],impact:[.51,.39],oliver:[.53,.39]}[id],size=112,scale=Math.max(1.05,size/r.w*1.17);
  const layer=canvas(112,rows),lg=layer.getContext('2d');lg.imageSmoothingEnabled=false;lg.drawImage(r.c,Math.round(56-r.w*scale*focus[0]),Math.round(rows*.45-r.h*scale*focus[1]),Math.round(r.w*scale),Math.round(r.h*scale));
  if(dark){lg.globalCompositeOperation='source-in';lg.fillStyle='#77718a';lg.fillRect(0,0,112,rows)}g.drawImage(layer,0,0);const url=c.toDataURL();portraits.set(k,url);return url;
 }
 return {ready,source,draw,portrait,has:id=>!!refs[clean(id)],get loaded(){return enabled}};
})();
