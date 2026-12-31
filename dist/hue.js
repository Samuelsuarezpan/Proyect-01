/* Colores de cada criatura, sacados de su propio dibujo: sirven para el destello del golpe, las chispas y los restos al caer. */
window.Hue=(()=>{
 const sets=new Map(),flashes=new Map(),ramps=new Map(),hex=c=>'#'+c.map(v=>Math.round(v).toString(16).padStart(2,'0')).join('');
 const mix=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k),rgb=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),lum=c=>.3*c[0]+.59*c[1]+.11*c[2],LIGHT=[255,242,207],DARK=[33,29,54];
 const read=(im,x,y,w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,x,y,w,h,0,0,w,h);return [c,g,g.getImageData(0,0,w,h)]};
 // Cuatro tonos: contorno, sombra, color y luz. Manda el color más vivo y repetido.
 function of(id){if(sets.has(id))return sets.get(id);const art=window.cartoonArt,e=art?.enemies54?.index[id];if(!e){const p=Color16.pal(id);return ['#211d36',...p.slice(1)]}
  const f=e.f,a=read(art.enemies54Sheet,f[0],f[1],f[2],f[3])[2].data,m=new Map();for(let i=0;i<a.length;i+=4)if(a[i+3]){const k=a[i]<<16|a[i+1]<<8|a[i+2];m.set(k,(m.get(k)||0)+1)}
  let best=null,top=-1;for(const [k,n] of m){const c=[k>>16,k>>8&255,k&255],l=lum(c),s=Math.max(...c)-Math.min(...c),v=l<70||l>235?0:n*(.35+s/160);if(v>top){top=v;best=c}}
  const o=['#211d36',hex(mix(best,DARK,.45)),hex(best),hex(mix(best,LIGHT,.6))];sets.set(id,o);return o}
 // Destello del golpe: la misma criatura aclarada, no una silueta blanca. Toma los colores del fotograma siguiente.
 function flash(art,id,f,n){const key=id+n;if(flashes.has(key))return flashes.get(key);const S=art.enemies54Sheet,i=n*6,j=i+6,[c,g,im]=read(S,f[i],f[i+1],f[i+2],f[i+3]),base=rgb(of(id)[2]),q=read(S,f[j],f[j+1],f[j+2],f[j+3])[2],a=im.data,b=q.data,w=im.width,h=im.height;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const o=(y*w+x)*4;if(!a[o+3]||lum([a[o],a[o+1],a[o+2]])<150)continue;const p=(Math.min(q.height-1,Math.round(y*q.height/h))*q.width+Math.min(q.width-1,Math.round(x*q.width/w)))*4,v=[b[p],b[p+1],b[p+2]],k=mix(b[p+3]&&lum(v)>70?v:base,LIGHT,.5);a[o]=k[0];a[o+1]=k[1];a[o+2]=k[2]}
  g.putImageData(im,0,0);if(flashes.size>110)flashes.clear();flashes.set(key,c);return c}
 // Tres tonos para una chispa de color c: luz, color y sombra.
 function spark(c){let r=ramps.get(c);if(!r){const q=/^#[0-9a-f]{6}/i.test(c||'')?rgb(c):LIGHT,s=Math.max(...q)-Math.min(...q),v=q.map(k=>{const m=(q[0]+q[1]+q[2])/3;return Math.max(0,Math.min(255,m+(k-m)*(s>20?1.7:1)-18))});r=[hex(mix(q,[255,255,255],.35)),hex(v),hex(mix(v,DARK,.5))];ramps.set(c,r)}return r}
 return {of,flash,spark}
})();
