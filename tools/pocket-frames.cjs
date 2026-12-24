/* Estilo Pocket: genera los fotogramas a tamaño real de pantalla (1 píxel del dibujo = 1 píxel del LCD).
   Usa los 11 ciclos dibujados de pocket-motion.webp y anima el resto de criaturas de pocket-atlas.webp
   según su familia. Añade un halo de 1 px del tono más claro para separarlas del suelo.
   También une los suelos en teselas sin costura. Uso: node tools/pocket-frames.cjs */
const sharp=require('sharp'),fs=require('fs'),path=require('path'),{floor,widen}=require('./pack-cartoon.cjs');
const dist=path.join(__dirname,'..','dist'),P=[[16,44,32],[53,96,59],[139,172,80],[199,217,139]],C=64,N=16;
const tone=(r,g,b)=>{const y=(r*54+g*183+b*19)/256;return y<62?0:y<122?1:y<184?2:3};
const fam={slime:['bud','mini','splitter','fuser','fused','regen'],flyer:['zigzag','jumper','skater','parasite','chameleon'],ghost:['ghost'],heavy:['tank','brute','breaker','shell','shield','protector','deflector','crystalline','shard','carrier','pusher'],spider:['crab','sweeper']};
const family=id=>id.startsWith('e:boss')?(/tar|split/.test(id)?'boss':'boss'):Object.keys(fam).find(k=>fam[k].includes(id.slice(2)))||'walk';
const fit=id=>id.startsWith('e:boss')?60:id==='e:mini'?42:id==='e:fused'?50:family(id)==='slime'?47:family(id)==='heavy'?58:52;
// De punto de destino (x de -.5 a .5, h altura desde los pies 0..1) a punto de la figura original.
const move={
 slime:(x,h,f)=>{const s=Math.sin(f),k=1+.17*s;return [x*(1+.13*s)-.05*Math.sin(f-1)*h*h,(h-Math.max(0,s)*.09)/k]},
 flyer:(x,h,f)=>{const w=Math.pow(Math.abs(x)*2,1.3);return [x*(1+.06*Math.cos(f)*w),h-.16*Math.sin(f)*w+.045*Math.sin(f)]},
 ghost:(x,h,f)=>[x-.07*Math.sin(f+(1-h)*3.4)*(1-h*.7),h-.04*Math.sin(f)],
 spider:(x,h,f)=>{const w=Math.min(1,Math.abs(x)*2.6)*(1-h*.55);return [x,h-.07*Math.sin(f*2+x*13)*w-.02*Math.sin(f*2)]},
 walk:(x,h,f)=>{const leg=Math.max(0,Math.min(1,(.36-h)/.14)),side=x<0?0:Math.PI,l=Math.max(0,Math.sin(f+side));return [x-(.055*Math.cos(f+side))*leg-.035*Math.sin(f)*h*(1-leg),h-.10*l*leg-(1-leg)*.032*Math.abs(Math.sin(f))]},
 heavy:(x,h,f)=>{const leg=Math.max(0,Math.min(1,(.30-h)/.12)),side=x<0?0:Math.PI,l=Math.max(0,Math.sin(f+side));return [x-(.035*Math.cos(f+side))*leg-.045*Math.sin(f)*h*(1-leg),h-.075*l*leg-(1-leg)*.022*Math.abs(Math.sin(f))]},
 boss:(x,h,f)=>{const s=Math.sin(f);return [x*(1-.03*s*h)-.03*Math.sin(f-1.2)*h,h/(1+.05*s)]},
};
(async()=>{
 const raw=async f=>{const {data,info}=await sharp(path.join(dist,f)).ensureAlpha().raw().toBuffer({resolveWithObject:true});return {data,w:info.width,h:info.height}};
 const atlas=await raw('pocket-atlas.webp'),motion=await raw('pocket-motion.webp'),data=JSON.parse(fs.readFileSync(path.join(dist,'pocket-data.json'))),drawn=JSON.parse(fs.readFileSync(path.join(dist,'pocket-motion.json')));
 const ids=Object.keys(data.index).filter(k=>/^[he]:/.test(k)),out=Buffer.alloc(C*N*C*ids.length*4),index={};
 ids.forEach((id,row)=>{
  const e=data.index[id],m=drawn[id],F=family(id),size=fit(id);let x0=192,x1=0,y0=192,y1=0;
  if(!m)for(let y=0;y<192;y++)for(let x=0;x<192;x++)if(atlas.data[((e.y+y)*atlas.w+e.x+x)*4+3]>128){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
  const sw=x1-x0+1,sh=y1-y0+1,k=Math.max(sw,sh)/size,mid=(x0+x1+1)/2,base=C-5;
  for(let n=0;n<N;n++){const px=new Int8Array(C*C).fill(-1);
   for(let y=0;y<C;y++)for(let x=0;x<C;x++){
    if(m){const i=((m.y+y)*motion.w+m.x+n*C+x)*4;if(motion.data[i+3]>128)px[y*C+x]=tone(motion.data[i],motion.data[i+1],motion.data[i+2]);continue}
    let a=0,r=0,g=0,b=0,dark=0;for(let j=0;j<16;j++){const X=x+(j%4+.5)/4-C/2,Y=base-(y+((j>>2)+.5)/4),[u,h]=move[F](X/size,Y/size,n/N*Math.PI*2);const sx=Math.floor(mid+u*size*k),sy=Math.floor(y1+1-h*size*k);if(sx<x0||sx>x1||sy<y0||sy>y1)continue;const i=((e.y+sy)*atlas.w+e.x+sx)*4;if(atlas.data[i+3]<128)continue;a++;r+=atlas.data[i];g+=atlas.data[i+1];b+=atlas.data[i+2];if(tone(atlas.data[i],atlas.data[i+1],atlas.data[i+2])===0)dark++}
    if(a>=8)px[y*C+x]=dark/a>.46?0:tone(r/a,g/a,b/a)}
   // Motas sueltas fuera y halo claro alrededor.
   for(let y=0;y<C;y++)for(let x=0;x<C;x++){const i=y*C+x;if(px[i]<0)continue;let c=0;for(let dy=-1;dy<2;dy++)for(let dx=-1;dx<2;dx++){const X=x+dx,Y=y+dy;if((dx||dy)&&X>=0&&Y>=0&&X<C&&Y<C&&px[Y*C+X]>=0)c++}if(c<2)px[i]=-1}
   for(let y=0;y<C;y++)for(let x=0;x<C;x++){let t=px[y*C+x];if(t<0)for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]]){const X=x+dx,Y=y+dy;if(X>=0&&Y>=0&&X<C&&Y<C&&px[Y*C+X]>=0){t=3;break}}
    if(t<0)continue;const o=((row*C+y)*C*N+n*C+x)*4;out[o]=P[t][0];out[o+1]=P[t][1];out[o+2]=P[t][2];out[o+3]=255}}
  index[id]=row});
 await sharp(out,{raw:{width:C*N,height:C*ids.length,channels:4}}).webp({lossless:true,effort:5}).toFile(path.join(dist,'pocket-frames.webp'));
 // Suelos: líneas en el tono medio claro sobre el más claro; el resto de tonos queda para los personajes.
 const src=path.join(__dirname,'..','arte','pocket','07-mundos.webp'),fl=[];
 for(let i=0;i<4;i++){const f=await widen(await floor(src,i,[12,110,2]),i,34,false);fl.push(f)}
 const fw=Math.max(...fl.map(f=>f.W)),fh=Math.max(...fl.map(f=>f.T)),board=Buffer.alloc(fw*4*fh*3);
 fl.forEach((f,i)=>{for(let y=0;y<f.T;y++)for(let x=0;x<f.W;x++){const k=(y*f.W+x)*3,o=(y*fw*4+i*fw+x)*3,t=tone(f.data[k],f.data[k+1],f.data[k+2])<2&&(x+y)%2===0?2:3; // trama alterna: el suelo se insinúa
   for(let c=0;c<3;c++)board[o+c]=P[t][c]}});
 await sharp(board,{raw:{width:fw*4,height:fh,channels:3}}).webp({lossless:true}).toFile(path.join(dist,'pocket-floors.webp'));
 fs.writeFileSync(path.join(dist,'pocket-frames.json'),JSON.stringify({cell:C,frames:N,index,floors:{cell:fw,heights:fl.map(f=>f.T)}}));
 console.log(ids.length,'personajes x',N,'suelos',fw,fl.map(f=>f.T).join(' '));
})().catch(e=>{console.error(e);process.exit(1)});
