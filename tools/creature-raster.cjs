/* Pasa una criatura vectorial a píxeles de cuatro tonos: cada píxel toma el tono que más lo cubre,
   con ventaja para el contorno. Devuelve {w,h,px} recortado, con el lado mayor igual a `size`. */
const sharp=require('sharp'),{svg}=require('./creatures.cjs'),K=6;
async function raster(id,size){
 const read=async n=>{const {data,info}=await sharp(Buffer.from(svg(id,n))).ensureAlpha().raw().toBuffer({resolveWithObject:true});return {d:data,n:info.width}};
 const a=await read(620);let x0=a.n,x1=0,y0=a.n,y1=0;for(let y=0;y<a.n;y++)for(let x=0;x<a.n;x++)if(a.d[(y*a.n+x)*4+3]>128){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
 const side=Math.max(x1-x0,y1-y0)+1,b=await read(Math.round(620*size*K/side)),q=b.n/a.n,X=Math.round(x0*q),Y=Math.round(y0*q),w=Math.ceil((x1-x0+1)*q/K),h=Math.ceil((y1-y0+1)*q/K),px=new Int8Array(w*h).fill(-1);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const n=[0,0,0,0];let on=0;for(let j=0;j<K;j++)for(let i=0;i<K;i++){const u=X+x*K+i,v=Y+y*K+j;if(u>=b.n||v>=b.n)continue;const o=(v*b.n+u)*4;if(b.d[o+3]<128)continue;on++;n[Math.min(3,Math.round(b.d[o]/85))]++}
  if(on<K*K*.45)continue;n[0]*=1.35;px[y*w+x]=n.indexOf(Math.max(...n))}
 return {w,h,px}}
module.exports={raster};
