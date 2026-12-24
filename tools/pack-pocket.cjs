/* Packs the approved illustrated source sheets into mobile-friendly atlases.
   Regenerate with: npm install sharp && node tools/pack-cartoon.cjs
   Source image art is not redrawn here: only cell extraction, background key,
   trim, uniform sizing, placement and encoding are performed. */
const sharp=require('sharp');
const fs=require('fs'),path=require('path');
const base=path.join(__dirname,'..'),dist=path.join(base,'dist'),art=path.join(base,'arte','pocket');
const order=JSON.parse(fs.readFileSync(path.join(base,'arte','orden.json')));
const old=JSON.parse(fs.readFileSync(path.join(dist,'toy-atlas.json')));
const srcs=['01-heroes-jefes','02-slimes-goblins','03-murcielagos-huesos-orcos','04-caballeros-magos','05-piezas','06-iconos'];
const C=192, fits=170;
const kOf=a=>a.tipo==='hero'?'h:'+a.id:a.tipo==='boss'?'e:boss-'+a.id:a.tipo==='enemy'?'e:'+a.id:a.tipo==='peg'?'p:'+a.id:'i:'+a.id;
const newImage=(width,height)=>({create:{width,height,channels:4,background:{r:0,g:0,b:0,alpha:0}}});
const srcFile=k=>path.join(art,k+'.webp');
const palette=[[16,44,32],[53,96,59],[139,172,80],[199,217,139]];
function quantize(data){for(let i=0;i<data.length;i+=4){if(data[i+3]<128||data[i]>145&&data[i+2]>130&&data[i+1]<data[i]*.55){data[i]=data[i+1]=data[i+2]=data[i+3]=0;continue}const y=(data[i]*54+data[i+1]*183+data[i+2]*19)>>8,c=palette[y<59?0:y<115?1:y<177?2:3];data[i]=c[0];data[i+1]=c[1];data[i+2]=c[2];data[i+3]=255}}
async function isolate(input,col,row,columns,rows,white=false,size=C,fit=fits){
 const {width:w,height:h}=await sharp(input).metadata();
 const left=Math.round(w*col/columns)+1,top=Math.round(h*row/rows)+1;
 const width=Math.round(w*(col+1)/columns)-left-1,height=Math.round(h*(row+1)/rows)-top-1;
 const {data,info}=await sharp(input).extract({left,top,width,height}).ensureAlpha().raw().toBuffer({resolveWithObject:true});
 const sw=info.width,sh=info.height,n=sw*sh,seen=new Uint8Array(n),q=new Int32Array(n);let rear=0,front=0;
 const bg=i=>{const p=i*4,r=data[p],g=data[p+1],b=data[p+2];return data[p+3]<8||(white?r>237&&g>218&&b>185&&r-b<72&&g-b<48:r>145&&b>130&&g<r*.55)};
 const add=i=>{if(i<0||i>=n||seen[i]||!bg(i))return;seen[i]=1;q[rear++]=i};
 for(let x=0;x<sw;x++){add(x);add((sh-1)*sw+x)}
 for(let y=0;y<sh;y++){add(y*sw);add(y*sw+sw-1)}
 while(front<rear){let i=q[front++],x=i%sw;data[i*4+3]=0;if(x>0)add(i-1);if(x<sw-1)add(i+1);add(i-sw);add(i+sw)}
 // Color key only pure-magenta residual pockets (never white inside faces).
 if(!white)for(let i=0;i<n;i++){let p=i*4;if(data[p]>145&&data[p+2]>130&&data[p+1]<data[p]*.55)data[p+3]=0}
 const visited=new Uint8Array(n),parts=[];let biggest=0;
 for(let i=0;i<n;i++){if(visited[i]||data[i*4+3]<16)continue;let count=0,touch=false;let r=0,f=0;q[r++]=i;visited[i]=1;while(f<r){const j=q[f++],x=j%sw,y=(j/sw)|0;count++;if(x<4||x>=sw-4||y<4||y>=sh-4)touch=true;for(const k of [x>0?j-1:-1,x<sw-1?j+1:-1,y>0?j-sw:-1,y<sh-1?j+sw:-1])if(k>=0&&!visited[k]&&data[k*4+3]>=16){visited[k]=1;q[r++]=k}};if(count>biggest)biggest=count;parts.push({count,touch,px:q.slice(0,r)})}
 for(const part of parts)if(part.touch&&part.count<biggest*.047)for(const p of part.px)data[p*4+3]=0;
 let x0=sw,y0=sh,x1=-1,y1=-1;
 for(let y=0;y<sh;y++)for(let x=0;x<sw;x++){const i=(y*sw+x)*4;if(data[i+3]>16){x0=Math.min(x,x0);x1=Math.max(x,x1);y0=Math.min(y,y0);y1=Math.max(y,y1)}}
 if(x1<x0)throw Error('Empty asset '+input+' '+col+','+row);
 const small=await sharp(data,{raw:{width:sw,height:sh,channels:4}}).extract({left:x0,top:y0,width:x1-x0+1,height:y1-y0+1}).resize(size===128?22:36,size===128?22:36,{fit:'inside',kernel:'nearest'}).ensureAlpha().raw().toBuffer({resolveWithObject:true});
 quantize(small.data);
 const cropped=await sharp(small.data,{raw:{width:small.info.width,height:small.info.height,channels:4}}).resize(fit,fit,{fit:'inside',kernel:'nearest'}).png().toBuffer({resolveWithObject:true});
 // Center sprites on a predictable square pivot; do not distort their shape.
 return {input:cropped.data,width:cropped.info.width,height:cropped.info.height,localX:Math.floor((size-cropped.info.width)/2),localY:Math.floor((size-cropped.info.height)/2)};
}
(async()=>{
 const items=[],icons=[],actions=[];
 for(let s=0;s<srcs.length;s++){
  const name=srcs[s],sheet=order.laminas[name],input=srcFile(name);
  if(!fs.existsSync(input))throw Error('Missing source '+input);
  for(let i=0;i<sheet.orden.length;i++){
   const k=kOf(sheet.orden[i]),isIcon=k.startsWith('i:'),v=await isolate(input,i%sheet.columnas,Math.floor(i/sheet.columnas),sheet.columnas,sheet.filas,false,isIcon?128:C,isIcon?116:fits);
   const entry=isIcon?{x:(i%6)*128,y:Math.floor(i/6)*128,cell:128}:old[k];
   if(!entry)throw Error('No atlas ID: '+k);
   const target={input:v.input,left:entry.x+v.localX,top:entry.y+v.localY};
   if(isIcon)icons.push({id:k.slice(2),...entry,spriteW:v.width,spriteH:v.height,target});
   else items.push({id:k,...entry,cell:C,spriteW:v.width,spriteH:v.height,target});
  }
 }
 if(items.length!==Object.keys(old).length)throw Error('Incomplete entities');
 const index={};for(const {id,target,...rest} of items)index[id]=rest;
 await sharp(newImage(C*8,C*9)).composite(items.map(x=>x.target)).webp({lossless:true,effort:4}).toFile(path.join(dist,'pocket-atlas.webp'));
 const iconIndex={};for(const {id,target,...rest} of icons)iconIndex[id]=rest;
 await sharp(newImage(128*6,128*5)).composite(icons.map(x=>x.target)).webp({lossless:true,effort:4}).toFile(path.join(dist,'pocket-icons.webp'));
 const ap=srcFile('08-hero-actions');
 if(fs.existsSync(ap)){
  for(let r=0;r<3;r++)for(let c=0;c<3;c++){
   const id=['normal','rapid','impact'][r],v=await isolate(ap,c,r,3,3,false,C,fits);
   actions.push({id:id+':'+c,x:c*C,y:r*C,cell:C,spriteW:v.width,spriteH:v.height,target:{input:v.input,left:c*C+v.localX,top:r*C+v.localY}})
  }
  await sharp(newImage(C*3,C*3)).composite(actions.map(x=>x.target)).webp({lossless:true,effort:4}).toFile(path.join(dist,'pocket-actions.webp'))
 }
 const actionIndex={};for(const{id,target,...rest}of actions)actionIndex[id]=rest;
 // The four environmental strips are separated into four texture regions.
 const wp=srcFile('07-mundos'),m=await sharp(wp).metadata(),worlds=[];
 for(let i=0;i<4;i++){const left=Math.round(i*m.width/4)+3,w=Math.round((i+1)*m.width/4)-left-3;const v=await sharp(wp).extract({left,top:3,width:w,height:m.height-6}).resize(210,480,{fit:'fill',kernel:'nearest'}).ensureAlpha().raw().toBuffer({resolveWithObject:true});for(let j=0;j<v.data.length;j+=4){let y=(v.data[j]*54+v.data[j+1]*183+v.data[j+2]*19)>>8;const c=palette[y<140?2:3];v.data[j]=c[0];v.data[j+1]=c[1];v.data[j+2]=c[2];v.data[j+3]=255}const out=await sharp(v.data,{raw:{width:210,height:480,channels:4}}).resize(420,960,{kernel:'nearest'}).png().toBuffer();worlds.push({input:out,left:i*420,top:0})}
 await sharp(newImage(420*4,960)).composite(worlds).webp({lossless:true,effort:4}).toFile(path.join(dist,'pocket-worlds.webp'));
 const mp=srcFile('obsolete-materials');let materials=null;
 if(fs.existsSync(mp)){const m=await sharp(mp).metadata(),tiles=[];for(let i=0;i<8;i++){const c=i%4,r=Math.floor(i/4),left=Math.round(c*m.width/4)+3,top=Math.round(r*m.height/2)+3,width=Math.round((c+1)*m.width/4)-left-3,height=Math.round((r+1)*m.height/2)-top-3;const v=await sharp(mp).extract({left,top,width,height}).resize(256,256,{fit:'fill'}).webp({quality:79}).toBuffer();tiles.push({input:v,left:c*256,top:r*256})}
 await sharp(newImage(1024,512)).composite(tiles).webp({quality:84,effort:4}).toFile(path.join(dist,'gouache-ui.webp'));materials={cell:256,columns:4,rows:2};
 }
 fs.writeFileSync(path.join(dist,'pocket-data.json'),JSON.stringify({index,iconIndex,actionIndex,worlds:{width:420,height:960,count:4},materials},null,2));
 console.log('Packed',items.length,'entities,',icons.length,'icons,',actions.length,'hero key poses, 4 worlds');
})().catch(e=>{console.error(e);process.exit(1)});
