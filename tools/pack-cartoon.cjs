/* Packs the approved illustrated source sheets into mobile-friendly atlases.
   Regenerate with: npm install sharp && node tools/pack-cartoon.cjs
   Source image art is not redrawn here: only cell extraction, background key,
   trim, uniform sizing, placement and encoding are performed. */
const sharp=require('sharp');
const fs=require('fs'),path=require('path');
const base=path.join(__dirname,'..'),dist=path.join(base,'dist'),art=path.join(base,'arte','cartoon');
const order=JSON.parse(fs.readFileSync(path.join(base,'arte','orden.json')));
const old=JSON.parse(fs.readFileSync(path.join(dist,'toy-atlas.json')));
const srcs=['01-heroes-jefes','02-slimes-goblins','03-murcielagos-huesos-orcos','04-caballeros-magos','05-piezas','06-iconos'];
const C=192, fits=170;
const kOf=a=>a.tipo==='hero'?'h:'+a.id:a.tipo==='boss'?'e:boss-'+a.id:a.tipo==='enemy'?'e:'+a.id:a.tipo==='peg'?'p:'+a.id:'i:'+a.id;
const newImage=(width,height)=>({create:{width,height,channels:4,background:{r:0,g:0,b:0,alpha:0}}});
const srcFile=k=>path.join(art,k+'.webp');
async function isolate(input,col,row,columns,rows,white=false,size=C,fit=fits){
 const {width:w,height:h}=await sharp(input).metadata();
 const left=Math.round(w*col/columns)+1,top=Math.round(h*row/rows)+1;
 const width=Math.round(w*(col+1)/columns)-left-1,height=Math.round(h*(row+1)/rows)-top-1;
 const {data,info}=await sharp(input).extract({left,top,width,height}).ensureAlpha().raw().toBuffer({resolveWithObject:true});
 const sw=info.width,sh=info.height,n=sw*sh,seen=new Uint8Array(n),q=new Int32Array(n);let rear=0,front=0;
 const bg=i=>{const p=i*4,r=data[p],g=data[p+1],b=data[p+2];return data[p+3]<8||(white?Math.min(r,g,b)>210&&Math.max(r,g,b)-Math.min(r,g,b)<48:r>140&&b>135&&Math.min(r,b)-g>65)};
 const add=i=>{if(i<0||i>=n||seen[i]||!bg(i))return;seen[i]=1;q[rear++]=i};
 for(let x=0;x<sw;x++){add(x);add((sh-1)*sw+x)}
 for(let y=0;y<sh;y++){add(y*sw);add(y*sw+sw-1)}
 while(front<rear){let i=q[front++],x=i%sw;data[i*4+3]=0;if(x>0)add(i-1);if(x<sw-1)add(i+1);add(i-sw);add(i+sw)}
 // Color key only pure-magenta residual pockets (never white inside faces).
 if(!white)for(let i=0;i<n;i++){let p=i*4;if(data[p]>215&&data[p+1]<38&&data[p+2]>210)data[p+3]=0}
 let x0=sw,y0=sh,x1=-1,y1=-1;
 for(let y=0;y<sh;y++)for(let x=0;x<sw;x++){const i=(y*sw+x)*4;if(data[i+3]>16){x0=Math.min(x,x0);x1=Math.max(x,x1);y0=Math.min(y,y0);y1=Math.max(y,y1)}}
 if(x1<x0)throw Error('Empty asset '+input+' '+col+','+row);
 const cropped=await sharp(data,{raw:{width:sw,height:sh,channels:4}}).extract({left:x0,top:y0,width:x1-x0+1,height:y1-y0+1}).resize(fit,fit,{fit:'inside',kernel:'lanczos3'}).png().toBuffer({resolveWithObject:true});
 // Center sprites on a predictable square pivot; do not distort their shape.
 return {input:cropped.data,width:cropped.info.width,height:cropped.info.height,localX:Math.floor((size-cropped.info.width)/2),localY:Math.floor((size-cropped.info.height)/2)};
}
// Láminas de personajes: se separa la hoja entera para no cortar alas ni armas en el borde de la celda.
// El relleno atraviesa el fondo y la sombra pintada en el suelo; el contorno oscuro lo detiene, así que
// los huecos entre las patas quedan transparentes sin tocar ojos, dientes ni barbas.
// Huecos de fondo cerrados por el dibujo (arco, asa del martillo, patas...): un punto de cada uno.
const pockets={'01-heroes-jefes':[[627,197],[589,192],[968,181],[255,215],[69,890],[108,1013]],'02-slimes-goblins':[[1329,494],[971,906],[623,923],[962,934]]};
async function figures(input,columns,rows,cream,seeds=[]){
 const {data,info}=await sharp(input).ensureAlpha().raw().toBuffer({resolveWithObject:true}),w=info.width,h=info.height,n=w*h,out=new Uint8Array(n),q=new Int32Array(n);let rear=0,front=0;
 const open=i=>{const r=data[i*4],g=data[i*4+1],b=data[i*4+2],lo=Math.min(r,g,b),hi=Math.max(r,g,b);
  return cream?(lo>200&&hi-lo<48)||(r>84&&r-g>9&&r-g<58&&b-g>3&&b-g<48&&Math.abs(r-b)<30):r>140&&b>135&&Math.min(r,b)-g>65};
 const add=i=>{if(!out[i]&&open(i)){out[i]=1;q[rear++]=i}};
 for(let x=0;x<w;x++){add(x);add((h-1)*w+x)}for(let y=0;y<h;y++){add(y*w);add(y*w+w-1)}for(const [x,y] of seeds)add(y*w+x);
 while(front<rear){const i=q[front++],x=i%w;if(x)add(i-1);if(x<w-1)add(i+1);if(i>=w)add(i-w);if(i<n-w)add(i+w)}
 if(!cream)for(let i=0;i<n;i++)if(data[i*4]>215&&data[i*4+1]<38&&data[i*4+2]>210)out[i]=1;
 // Una figura por celda: la pieza mayor cuyo centro cae en ella. Chispas y motas se descartan.
 const label=new Int32Array(n),best=[];let id=0;
 for(let s=0;s<n;s++){if(out[s]||label[s])continue;id++;let a=0,b=0,sx=0,sy=0,x0=w,x1=0,y0=h,y1=0;q[b++]=s;label[s]=id;
  while(a<b){const i=q[a++],x=i%w,y=(i-x)/w;sx+=x;sy+=y;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);for(let dy=-1;dy<2;dy++)for(let dx=-1;dx<2;dx++){const X=x+dx,Y=y+dy,j=Y*w+X;if(X>=0&&Y>=0&&X<w&&Y<h&&!out[j]&&!label[j]){label[j]=id;q[b++]=j}}}
  const c=Math.floor(sy/b/h*rows)*columns+Math.floor(sx/b/w*columns);if(b>200&&(!best[c]||b>best[c].b))best[c]={id,b,x0,x1,y0,y1}}
 return Promise.all(best.map(async(o,c)=>{const W=o.x1-o.x0+1,H=o.y1-o.y0+1,p=Buffer.alloc(W*H*4);
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const X=x+o.x0,Y=y+o.y0,i=Y*w+X,k=(y*W+x)*4;if(label[i]!==o.id)continue;let edge=false;
   for(let dy=-2;dy<3&&!edge;dy++)for(let dx=-2;dx<3;dx++){const a=X+dx,b=Y+dy;if(a<0||b<0||a>=w||b>=h||out[b*w+a]){edge=true;break}}
   let [r,g,b]=[data[i*4],data[i*4+1],data[i*4+2]],al=255;
   // Borde de 2 px: se convierte la mezcla con el fondo en transparencia sobre el color del contorno.
   if(edge){const lum=.3*r+.59*g+.11*b,mix=cream?(lum-60)/185:(Math.min(r,b)-g-15)/225;al=Math.round(255*(1-Math.max(0,Math.min(1,mix))));if(mix>.04){r=42;g=20;b=36}}
   p[k]=r;p[k+1]=g;p[k+2]=b;p[k+3]=al}
  const v=await sharp(p,{raw:{width:W,height:H,channels:4}}).resize(fits,fits,{fit:'inside',kernel:'lanczos3'}).png().toBuffer({resolveWithObject:true});
  return {input:v.data,width:v.info.width,height:v.info.height,localX:Math.floor((C-v.info.width)/2),localY:Math.floor((C-v.info.height)/2)}}));
}
(async()=>{
 const items=[],icons=[],actions=[];
 for(let s=0;s<srcs.length;s++){
  const name=srcs[s],sheet=order.laminas[name],input=srcFile(name);
  if(!fs.existsSync(input))throw Error('Missing source '+input);
  const cut=s<4?await figures(input,sheet.columnas,sheet.filas,s<2,pockets[name]):null;if(cut&&cut.filter(Boolean).length!==sheet.orden.length)throw Error('Figuras perdidas en '+name);
  for(let i=0;i<sheet.orden.length;i++){
   const k=kOf(sheet.orden[i]),isIcon=k.startsWith('i:'),v=cut?cut[i]:await isolate(input,i%sheet.columnas,Math.floor(i/sheet.columnas),sheet.columnas,sheet.filas,s<2,isIcon?128:C,isIcon?116:fits);
   const entry=isIcon?{x:(i%6)*128,y:Math.floor(i/6)*128,cell:128}:old[k];
   if(!entry)throw Error('No atlas ID: '+k);
   const target={input:v.input,left:entry.x+v.localX,top:entry.y+v.localY};
   if(isIcon)icons.push({id:k.slice(2),...entry,spriteW:v.width,spriteH:v.height,target});
   else items.push({id:k,...entry,cell:C,spriteW:v.width,spriteH:v.height,target});
  }
 }
 if(items.length!==Object.keys(old).length)throw Error('Incomplete entities');
 const index={};for(const {id,target,...rest} of items)index[id]=rest;
 await sharp(newImage(C*8,C*9)).composite(items.map(x=>x.target)).webp({quality:90,alphaQuality:100,effort:6}).toFile(path.join(dist,'cartoon-atlas.webp'));
 const iconIndex={};for(const {id,target,...rest} of icons)iconIndex[id]=rest;
 await sharp(newImage(128*6,128*5)).composite(icons.map(x=>x.target)).webp({quality:92,alphaQuality:100,effort:6}).toFile(path.join(dist,'cartoon-icons.webp'));
 const ap=srcFile('08-hero-actions');
 if(fs.existsSync(ap)){
  for(let r=0;r<3;r++)for(let c=0;c<3;c++){
   const id=['normal','rapid','impact'][r],v=await isolate(ap,c,r,3,3,false,C,fits);
   actions.push({id:id+':'+c,x:c*C,y:r*C,cell:C,spriteW:v.width,spriteH:v.height,target:{input:v.input,left:c*C+v.localX,top:r*C+v.localY}})
  }
  await sharp(newImage(C*3,C*3)).composite(actions.map(x=>x.target)).webp({quality:91,alphaQuality:100,effort:6}).toFile(path.join(dist,'cartoon-actions.webp'))
 }
 const actionIndex={};for(const{id,target,...rest}of actions)actionIndex[id]=rest;
 // The four environmental strips are separated into four texture regions.
 const wp=srcFile('07-mundos'),m=await sharp(wp).metadata(),worlds=[];
 for(let i=0;i<4;i++){const left=Math.round(i*m.width/4)+3,w=Math.round((i+1)*m.width/4)-left-3;const v=await sharp(wp).extract({left,top:3,width:w,height:m.height-6}).resize(420,960,{fit:'fill'}).webp({quality:85,effort:5}).toBuffer();worlds.push({input:v,left:i*420,top:0})}
 await sharp(newImage(420*4,960)).composite(worlds).webp({quality:87,effort:6}).toFile(path.join(dist,'cartoon-worlds.webp'));
 fs.writeFileSync(path.join(dist,'cartoon-data.json'),JSON.stringify({index,iconIndex,actionIndex,worlds:{width:420,height:960,count:4}},null,2));
 console.log('Packed',items.length,'entities,',icons.length,'icons,',actions.length,'hero key poses, 4 worlds');
})().catch(e=>{console.error(e);process.exit(1)});
