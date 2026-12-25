/* Repack the approved enemy art into the existing Pocket atlases.
 * Usage: node tools/refresh-enemy-art.cjs <directory containing original three webps>
 * Requires sharp. Does not alter runtime code, gameplay, or the hero frames.
 */
const fs=require('fs'),path=require('path'),sharp=require('sharp');
const root=path.resolve(__dirname,'..'),dist=path.join(root,'dist'),src=path.join(root,'arte/pocket-refresh');
const original=path.resolve(process.argv[2]||dist);
const spec=JSON.parse(fs.readFileSync(path.join(src,'index.json'))),frames=JSON.parse(fs.readFileSync(path.join(dist,'pocket-frames.json'))),data=JSON.parse(fs.readFileSync(path.join(dist,'pocket-data.json')));
const keys=Object.keys(spec.entries),pal=spec.palette.map(v=>[parseInt(v.slice(1,3),16),parseInt(v.slice(3,5),16),parseInt(v.slice(5,7),16),255]);
const read=async p=>{let {data,info}=await sharp(p).ensureAlpha().raw().toBuffer({resolveWithObject:true});return {data,w:info.width,h:info.height}};
const write=(img,p)=>sharp(img.data,{raw:{width:img.w,height:img.h,channels:4}}).webp({lossless:true,effort:5}).toFile(p);
function bounds(img,x,y,w,h){let l=w,r=-1,t=h,b=-1;for(let j=0;j<h;j++)for(let i=0;i<w;i++)if(img.data[((y+j)*img.w+x+i)*4+3]>127){l=Math.min(l,i);r=Math.max(r,i);t=Math.min(t,j);b=Math.max(b,j)}if(r<0)throw Error('Empty frame');return{x:l,y:t,w:r-l+1,h:b-t+1}}
function clear(img,x,y,w,h){for(let j=0;j<h;j++)img.data.fill(0,((y+j)*img.w+x)*4,((y+j)*img.w+x+w)*4)}
function paint(img,s,x,y,w,h,warp){for(let j=0;j<h;j++)for(let i=0;i<w;i++){if(x+i<0||y+j<0||x+i>=img.w||y+j>=img.h)continue;let u=(i+.5)/w,v=(j+.5)/h;if(warp){[u,v]=warp(u,v)}if(u<0||v<0||u>=1||v>=1)continue;const k=(Math.min(s.h-1,Math.floor(v*s.h))*s.w+Math.min(s.w-1,Math.floor(u*s.w)))*4;if(s.data[k+3])s.data.copy(img.data,((y+j)*img.w+x+i)*4,k,k+4)}}
function fit(s,w,h){let f=Math.min(w/s.w,h/s.h);return [Math.max(1,Math.round(s.w*f)),Math.max(1,Math.round(s.h*f))]}
const flight=new Set(['zigzag','jumper','skater','bee']),spirits=new Set(['ghost','parasite','chameleon']),slimes=new Set(['bud','mini','splitter','fuser','fused','regen','boss-tar']),legs=new Set(['runner','thief','saboteur','builder','explosive','ember','cog','linked','pusher','tank','brute','breaker','shield','shell','protector','deflector','wolf','mummy','lizard','penguin','boss-breaker','boss-yeti','boss-lava']);
function motion(id,n){if(n===0)return null;const p=2*Math.PI*n/16,s=Math.sin(p),c=Math.cos(p);return (u,v)=>{ // local pixel movement, in addition to the original frame's silhouette motion.
 if(flight.has(id))v-=s*.11*Math.pow(Math.abs(u-.5)*2,2);
 else if(spirits.has(id))u-=s*.05*Math.pow(v,2);
 else if(legs.has(id))v-=s*.065*Math.max(0,(v-.60)/.4)*(u<.5?1:-1);
 else if(id==='boss-frost'||id==='boss-split'||id==='crab'||id==='sweeper')v-=s*.035*Math.pow(Math.abs(u-.5)*2,2);
 return [u,v]}}
(async()=>{
 const oldFrames=await read(path.join(original,'pocket-frames.webp')),oldAtlas=await read(path.join(original,'pocket-atlas.webp')),oldCards=await read(path.join(original,'pocket-bosses.webp'));
 const sources={},cache={};for(const key of keys){const e=spec.entries[key],a=cache[e.atlas]??(cache[e.atlas]=await read(path.join(src,e.atlas)));const b=e.content;const w=b.width,h=b.height,buf=Buffer.alloc(w*h*4);for(let y=0;y<h;y++){const off=((e.y+b.y+y)*a.w+e.x+b.x)*4;a.data.copy(buf,y*w*4,off,off+w*4)}sources[key]={data:buf,w,h}}
 let count=0;for(const [key,e] of Object.entries(frames.index)){const base=key.replace(/\+$/,'');if(!sources[base])continue;const s=sources[base],id=base.slice(2),bs=Array.from({length:frames.frames},(_,n)=>bounds(oldFrames,n*e.c,e.y,e.c,e.c)),b0=bs[0],max=Math.max(b0.w,b0.h),[bw,bh]=fit(s,max,max);
 for(let n=0;n<frames.frames;n++){const b=bs[n],w=Math.min(e.c-2,Math.max(1,Math.round(bw*b.w/b0.w))),h=Math.min(e.c-2,Math.max(1,Math.round(bh*b.h/b0.h))),x=Math.max(0,Math.min(e.c-w,Math.round(b.x+b.w/2-w/2))),y=Math.max(0,Math.min(e.c-h,b.y+b.h-h));clear(oldFrames,n*e.c,e.y,e.c,e.c);paint(oldFrames,s,n*e.c+x,e.y+y,w,h,motion(id,n));count++}}
 for(const key of keys){const e=data.index[key],s=sources[key],c=e.cell||192,b=bounds(oldAtlas,e.x,e.y,c,c),m=Math.max(b.w,b.h),[w,h]=fit(s,m,m);clear(oldAtlas,e.x,e.y,c,c);paint(oldAtlas,s,e.x+Math.round((c-w)/2),e.y+Math.round((c-h)/2),w,h)}
 // All eight boss arrival portraits: same canvas size and ordering as the shipped animation.
 // Four-tone, restrained backdrop. The approved boss sprite is the only character artwork.
 const bossOrder=['frost','tar','breaker','split','tree','lich','lava','yeti'];
 for(let n=0;n<bossOrder.length;n++){const s=sources['e:boss-'+bossOrder[n]],W=272,H=232,Y=n*H;for(let y=0;y<H;y++)for(let x=0;x<W;x++){let dx=x-W/2,dy=y-103,r=Math.hypot(dx,dy),a=Math.atan2(dy,dx);let p=r<93?2:r<96?3:(Math.floor((a+Math.PI)*6/Math.PI)%2===0?0:1);if(y>=211)p=0;const k=((Y+y)*oldCards.w+x)*4;oldCards.data.set(pal[p],k)}
 const [w,h]=fit(s,222,204);const x=Math.round((W-w)/2),y=Y+211-h; // dark drop shadow below feet, clean silhouette
 for(let j=207;j<217;j++)for(let i=37;i<W-37;i++){const dx=(i-W/2)/100,dy=(j-212)/5;if(dx*dx+dy*dy<1)oldCards.data.set(pal[1],((Y+j)*oldCards.w+i)*4)}
 paint(oldCards,s,x,y,w,h);
 }
 await write(oldFrames,path.join(dist,'pocket-frames.webp'));await write(oldAtlas,path.join(dist,'pocket-atlas.webp'));await write(oldCards,path.join(dist,'pocket-bosses.webp'));
 console.log({characters:keys.length,animationFrames:count,bossPortraits:8})
})().catch(e=>{console.error(e);process.exit(1)});
