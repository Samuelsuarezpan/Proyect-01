/* Estilo Pocket: 16 fotogramas por personaje a partir de los píxeles originales de cada lámina
   (tools/pocket-grid.cjs), siempre a un múltiplo entero: enemigos ×2, jefes ×3. Los héroes y el dragón
   usan los ciclos dibujados de pocket-motion.webp, que el juego amplía ×2. Halo claro de 1 px.
   También saca iconos y pivotes a tamaño original, el atlas de los menús y los suelos sin costura.
   Uso: node tools/pocket-frames.cjs */
const sharp=require('sharp'),fs=require('fs'),path=require('path'),{floor,widen}=require('./pack-cartoon.cjs');
const grid=require('./pocket-grid.cjs');
const dist=path.join(__dirname,'..','dist'),P=[[16,44,32],[53,96,59],[139,172,80],[199,217,139]],N=16;
const tone=(r,g,b)=>{const y=(r*54+g*183+b*19)/256;return y<62?0:y<122?1:y<184?2:3};
const fam={slime:['bud','mini','splitter','fuser','fused','regen'],flyer:['zigzag','jumper','skater','parasite','chameleon'],ghost:['ghost'],heavy:['tank','brute','breaker','shell','shield','protector','deflector','crystalline','shard','carrier','pusher'],spider:['crab','sweeper']};
const family=id=>id.startsWith('e:boss')?(/tar|split/.test(id)?'boss':'boss'):Object.keys(fam).find(k=>fam[k].includes(id.slice(2)))||'walk';
// De punto de destino (x de -.5 a .5, h altura desde los pies 0..1) a punto de la figura original.
const move={
 slime:(x,h,f)=>{const s=Math.sin(f),k=1+.13*s;return [x*(1+.11*s)-.05*Math.sin(f-1)*h*h,(h-Math.max(0,s)*.09)/k]},
 flyer:(x,h,f)=>{const w=Math.pow(Math.abs(x)*2,1.3);return [x*(1+.06*Math.cos(f)*w),h-.16*Math.sin(f)*w+.045*Math.sin(f)]},
 ghost:(x,h,f)=>[x-.07*Math.sin(f+(1-h)*3.4)*(1-h*.7),h-.04*Math.sin(f)],
 spider:(x,h,f)=>{const w=Math.min(1,Math.abs(x)*2.6)*(1-h*.55);return [x,h-.07*Math.sin(f*2+x*13)*w-.02*Math.sin(f*2)]},
 walk:(x,h,f)=>{const leg=Math.max(0,Math.min(1,(.36-h)/.14)),side=x<0?0:Math.PI,l=Math.max(0,Math.sin(f+side));return [x-(.055*Math.cos(f+side))*leg-.035*Math.sin(f)*h*(1-leg),h-.10*l*leg-(1-leg)*.032*Math.abs(Math.sin(f))]},
 heavy:(x,h,f)=>{const leg=Math.max(0,Math.min(1,(.30-h)/.12)),side=x<0?0:Math.PI,l=Math.max(0,Math.sin(f+side));return [x-(.035*Math.cos(f+side))*leg-.045*Math.sin(f)*h*(1-leg),h-.075*l*leg-(1-leg)*.022*Math.abs(Math.sin(f))]},
 boss:(x,h,f)=>{const s=Math.sin(f);return [x*(1-.03*s*h)-.03*Math.sin(f-1.2)*h,h/(1+.05*s)]},
};
(async()=>{
 const raw=async f=>{const {data,info}=await sharp(path.join(dist,f)).ensureAlpha().raw().toBuffer({resolveWithObject:true});return {data,w:info.width,h:info.height}};
 const motion=await raw('pocket-motion.webp'),data=JSON.parse(fs.readFileSync(path.join(dist,'pocket-data.json'))),drawn=JSON.parse(fs.readFileSync(path.join(dist,'pocket-motion.json'))),art=await grid();
 for(const [id,s] of Object.entries(art)){ // chispas claras sueltas junto a las figuras
  if(!/^[eh]:/.test(id))continue;const seen=new Set();for(let i=0;i<s.px.length;i++){if(s.px[i]<0||seen.has(i))continue;const q=[i];seen.add(i);for(let f=0;f<q.length;f++)for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]]){const x=q[f]%s.w+a,y=(q[f]/s.w|0)+b,k=y*s.w+x;if(x>=0&&y>=0&&x<s.w&&y<s.h&&s.px[k]>=0&&!seen.has(k)){seen.add(k);q.push(k)}}if(q.length<s.px.length*.04)for(const k of q)s.px[k]=-1}
  let y0=s.h,x0=s.w,x1=0;for(let i=0;i<s.px.length;i++)if(s.px[i]>=0){y0=Math.min(y0,i/s.w|0);x0=Math.min(x0,i%s.w);x1=Math.max(x1,i%s.w)}
  const w=x1-x0+1,h=s.h-y0,px=new Int8Array(w*h);for(let y=0;y<h;y++)for(let x=0;x<w;x++)px[y*w+x]=s.px[(y+y0)*s.w+x+x0];Object.assign(s,{w,h,px})}
 const ids=Object.keys(data.index).filter(k=>/^[he]:/.test(k)),index={},useDrawn=id=>id[0]==='h'||id==='e:boss-frost';let Y=0;
 for(const id of ids){const d=useDrawn(id),c=d?64:id.startsWith('e:boss')?124:80;index[id]={y:Y,c,m:d?2:1,b:c-4};Y+=c}
 const W=124*N,out=Buffer.alloc(W*Y*4);
 for(const id of ids){const e=index[id],C=e.c,m=useDrawn(id)&&drawn[id],F=family(id),s=art[id],K=id.startsWith('e:boss')?3:2,size=Math.max(s.w,s.h)*K;let low=0;
  for(let n=0;n<N;n++){const px=new Int8Array(C*C).fill(-1);
   for(let y=0;y<C;y++)for(let x=0;x<C;x++){
    if(m){const i=((m.y+y)*motion.w+m.x+n*C+x)*4;if(motion.data[i+3]>128){px[y*C+x]=tone(motion.data[i],motion.data[i+1],motion.data[i+2]);if(!n)low=Math.max(low,y+1)}continue}
    const [u,h]=move[F]((x+.5-C/2)/size,(C-4-y-.5)/size,n/N*Math.PI*2),sx=Math.floor(s.w/2+u*size/K),sy=Math.floor(s.h-h*size/K);
    if(sx>=0&&sy>=0&&sx<s.w&&sy<s.h)px[y*C+x]=s.px[sy*s.w+sx]}
   for(let y=0;y<C;y++)for(let x=0;x<C;x++){let t=px[y*C+x];if(t<0)for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]]){const X=x+dx,Z=y+dy;if(X>=0&&Z>=0&&X<C&&Z<C&&px[Z*C+X]>=0){t=3;break}}
    if(t<0)continue;const o=((e.y+y)*W+n*C+x)*4;P[t].forEach((v,c)=>out[o+c]=v);out[o+3]=255}}
  if(m)e.b=low}
 await sharp(out,{raw:{width:W,height:Y,channels:4}}).webp({lossless:true,effort:5}).toFile(path.join(dist,'pocket-frames.webp'));
 // Pivotes oscuros con símbolo claro, e iconos, a tamaño original.
 const small=Object.keys(art).filter(k=>/^[pi]:/.test(k)),B=26,cols=10,mini={},mb=Buffer.alloc(B*cols*B*Math.ceil(small.length/cols)*4),put=(buf,w,x,y,t)=>{const o=(y*w+x)*4;P[t].forEach((v,c)=>buf[o+c]=v);buf[o+3]=255};
 small.forEach((id,i)=>{const s=art[id];if(id[0]==='p'){const at=(x,y)=>x<0||y<0||x>=s.w||y>=s.h?-1:s.px[y*s.w+x],q=s.px.slice();
   for(let y=0;y<s.h;y++)for(let x=0;x<s.w;x++){const t=at(x,y);if(t<0)continue;let rim=9;for(let dy=-2;dy<3;dy++)for(let dx=-2;dx<3;dx++)if(at(x+dx,y+dy)<0)rim=Math.min(rim,Math.max(Math.abs(dx),Math.abs(dy)));q[y*s.w+x]=rim===1?0:rim===2&&t===3?1:t===3?3:Math.max(0,t-1)}s.px=q}
  mini[id]={x:i%cols*B,y:(i/cols|0)*B,w:s.w,h:s.h};for(let y=0;y<s.h;y++)for(let x=0;x<s.w;x++)if(s.px[y*s.w+x]>=0)put(mb,B*cols,mini[id].x+x,mini[id].y+y,s.px[y*s.w+x])});
 await sharp(mb,{raw:{width:B*cols,height:mb.length/4/(B*cols),channels:4}}).webp({lossless:true}).toFile(path.join(dist,'pocket-mini.webp'));
 // Atlas de los menús: las mismas figuras a ×5, sin píxeles partidos.
 const ab=Buffer.alloc(1536*1728*4);for(const id of ids){const e=data.index[id],s=art[id],k=Math.min(5,Math.floor(188/Math.max(s.w,s.h))),l=(192-s.w*k)>>1,t=186-s.h*k;for(let y=0;y<s.h*k;y++)for(let x=0;x<s.w*k;x++){const v=s.px[(y/k|0)*s.w+(x/k|0)];if(v>=0)put(ab,1536,e.x+l+x,e.y+Math.max(0,t)+y,v)}}
 await sharp(ab,{raw:{width:1536,height:1728,channels:4}}).webp({lossless:true}).toFile(path.join(dist,'pocket-atlas.webp'));
 // Suelos: líneas en el tono medio claro sobre el más claro; el resto de tonos queda para los personajes.
 const src=path.join(__dirname,'..','arte','pocket','07-mundos.webp'),fl=[];
 for(let i=0;i<4;i++){const f=await widen(await floor(src,i,[12,110,2]),i,34,false);fl.push(f)}
 const fw=Math.max(...fl.map(f=>f.W)),fh=Math.max(...fl.map(f=>f.T)),board=Buffer.alloc(fw*4*fh*3);
 fl.forEach((f,i)=>{for(let y=0;y<f.T;y++)for(let x=0;x<f.W;x++){const k=(y*f.W+x)*3,o=(y*fw*4+i*fw+x)*3,t=tone(f.data[k],f.data[k+1],f.data[k+2])<2&&(x+y)%2===0?2:3; // trama alterna: el suelo se insinúa
   for(let c=0;c<3;c++)board[o+c]=P[t][c]}});
 await sharp(board,{raw:{width:fw*4,height:fh,channels:3}}).webp({lossless:true}).toFile(path.join(dist,'pocket-floors.webp'));
 fs.writeFileSync(path.join(dist,'pocket-frames.json'),JSON.stringify({frames:N,index,mini,floors:{cell:fw,heights:fl.map(f=>f.T)}}));
 console.log(ids.length,'personajes x',N,'suelos',fw,fl.map(f=>f.T).join(' '));
})().catch(e=>{console.error(e);process.exit(1)});
