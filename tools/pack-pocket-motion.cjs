/* Import generated frame-by-frame cycles; quantize, trim jointly, and pack.
   Usage: node tools/pack-pocket-motion.cjs path/to/mapping.json
   Mapping: entity ID -> original GIF (source animation). */
const sharp=require('sharp'),fs=require('fs'),path=require('path');
const C=64,P=[[16,44,32],[53,96,59],[139,172,80],[199,217,139]],nFrames=16;
function key(data,w,h,green){
 const n=w*h,seen=new Uint8Array(n),q=new Int32Array(n);let a=0,b=0;
 const bg=i=>{const p=i*4,r=data[p],g=data[p+1],bl=data[p+2];return data[p+3]<128||(green? g>175&&r>155&&bl>75&&g-r<65&&g-bl>20:r>145&&bl>130&&g<r*.55)};
 const add=i=>{if(i>=0&&i<n&&!seen[i]&&bg(i)){seen[i]=1;q[b++]=i}};
 for(let x=0;x<w;x++){add(x);add((h-1)*w+x)}for(let y=0;y<h;y++){add(y*w);add(y*w+w-1)}
 while(a<b){const i=q[a++],x=i%w;data[i*4+3]=0;if(x>0)add(i-1);if(x<w-1)add(i+1);add(i-w);add(i+w)}
 for(let i=0;i<n;i++){let p=i*4;if(!green&&bg(i))data[p+3]=0;if(data[p+3]<128){data.fill(0,p,p+4);continue}const y=(data[p]*54+data[p+1]*183+data[p+2]*19)>>8,c=P[y<59?0:y<115?1:y<177?2:3];data[p]=c[0];data[p+1]=c[1];data[p+2]=c[2];data[p+3]=255}
}
(async()=>{
 const items=JSON.parse(fs.readFileSync(process.argv[2])),comp=[],meta={};let row=0;
 for(const [id,file] of Object.entries(items)){
  const src=path.resolve('..','generated_images',file),m=await sharp(src,{animated:true}).metadata(),w=m.width,h=m.pageHeight||m.height,frames=[];
  let x0=w,y0=h,x1=0,y1=0;
  for(let i=0;i<nFrames;i++){const {data}=await sharp(src,{page:i%(m.pages||1),pages:1}).ensureAlpha().raw().toBuffer({resolveWithObject:true});key(data,w,h,/b58d4fa0|12e23933/.test(file));for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(data[(y*w+x)*4+3]){x0=Math.min(x,x0);x1=Math.max(x,x1);y0=Math.min(y,y0);y1=Math.max(y,y1)}frames.push(data)}
  const extent=Math.max(x1-x0+1,y1-y0+1),fit=54,scale=fit/extent;
  for(let i=0;i<nFrames;i++){const {data,info}=await sharp(frames[i],{raw:{width:w,height:h,channels:4}}).extract({left:x0,top:y0,width:x1-x0+1,height:y1-y0+1}).resize(Math.max(1,Math.round((x1-x0+1)*scale)),Math.max(1,Math.round((y1-y0+1)*scale)),{fit:'fill',kernel:'nearest'}).png().toBuffer({resolveWithObject:true});comp.push({input:data,left:i*C+Math.floor((C-info.width)/2),top:row*C+Math.floor((C-info.height)/2)})}
  meta[id]={x:0,y:row*C,cell:C,spriteW:fit,spriteH:fit,frames:nFrames,ms:70};row++;
 }
 await sharp({create:{width:C*nFrames,height:C*row,channels:4,background:{r:0,g:0,b:0,alpha:0}}}).composite(comp).webp({lossless:true,effort:5}).toFile('dist/pocket-motion.webp');fs.writeFileSync('dist/pocket-motion.json',JSON.stringify(meta,null,2));console.log('Packed',row*nFrames,'distinct animation frames across',row,'cycles');
})().catch(e=>{console.error(e);process.exit(1)});
