/* Approved dynamic boss introduction illustrations.
 * Source: arte/pocket-refresh/boss-intro-poses.png (background + isolated pose per row).
 * Usage: node tools/boss-scenes.cjs -> dist/pocket-bosses.webp
 * Preserves the runtime atlas layout: 8 rows, 272x232 background, 12 x 236x236 frames.
 */
const sharp=require('sharp'),path=require('path');
const W=272,H=232,C=236,B=226,N=12,TW=W+N*C,TH=8*C,SW=W+C;
const order=['frost','tar','breaker','split','tree','lich','lava','yeti'];
const sizes=[[218,184],[216,213],[218,198],[218,191],[218,198],[209,213],[214,213],[184,213]];
(async()=>{
 const source=await sharp(path.join(__dirname,'..','arte','pocket-refresh','boss-intro-poses.png')).ensureAlpha().raw().toBuffer({resolveWithObject:true});
 if(source.info.width!==SW||source.info.height!==TH)throw Error('Incorrect boss intro source dimensions');
 const out=Buffer.alloc(TW*TH*4);
 for(const [i,id] of order.entries()){
  for(let y=0;y<C;y++){const start=(i*C+y)*SW*4;source.data.copy(out,(i*C+y)*TW*4,start,start+W*4)}
  const [w,h]=sizes[i];
  const pose=Buffer.alloc(w*h*4);
  for(let y=0;y<h;y++){const start=((i*C+y)*SW+W)*4;source.data.copy(pose,y*w*4,start,start+w*4)}
  for(let n=0;n<N;n++){
   const f=n/N*Math.PI*2,nw=Math.round(w*(1+.009*Math.sin(f))),nh=Math.round(h*(1+.015*Math.sin(f+.3))),x0=Math.round((C-nw)/2),y0=Math.round(B-nh+((i===1||i===5)?Math.sin(f)*3:0));
   const pixels=await sharp(pose,{raw:{width:w,height:h,channels:4}}).resize(nw,nh,{kernel:'nearest'}).raw().toBuffer();
   for(let y=0;y<nh;y++)for(let x=0;x<nw;x++){
    const X=x0+x,Y=y0+y,a=(y*nw+x)*4;
    if(X<0||Y<0||X>=C||Y>=C||!pixels[a+3])continue;
    pixels.copy(out,((i*C+Y)*TW+W+n*C+X)*4,a,a+4);
   }
  }
 }
 await sharp(out,{raw:{width:TW,height:TH,channels:4}}).webp({lossless:true,effort:5}).toFile(path.join(__dirname,'..','dist','pocket-bosses.webp'));
 console.log('Boss introductions: '+order.length+' x '+N+' frames');
})().catch(e=>{console.error(e);process.exit(1)});
