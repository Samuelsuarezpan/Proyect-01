/* Sequential Arturo/Arthur animation from approved design. Existing clip timing contracts retained.
   Run from repository root with sharp installed, then python3 tools/siege-pack.py.
   Optional preview: node tools/arthur-motion-v2.cjs --preview /absolute/path/to/dir
   Preview frames are written to the given directory, not the game. */
const sharp=require('sharp'),fs=require('fs'),path=require('path');
const S='arte/family-final/',D='dist/',P=[[16,44,32],[53,96,59],[139,172,80],[199,217,139]];
const blank=(w,h)=>({w,h,d:Buffer.alloc(w*h*4)});
async function read(p){const {data,info}=await sharp(p).ensureAlpha().raw().toBuffer({resolveWithObject:true});return {w:info.width,h:info.height,d:data}}
function paste(a,b,x,y,alpha=false){for(let j=0;j<b.h;j++)if(j+y>=0&&j+y<a.h)for(let i=0;i<b.w;i++)if(i+x>=0&&i+x<a.w){let k=(j*b.w+i)*4;if(!alpha||b.d[k+3])b.d.copy(a.d,((j+y)*a.w+i+x)*4,k,k+4)}}
function region(a,x,y,w,h){const b=blank(w,h);for(let j=0;j<h;j++)a.d.copy(b.d,j*w*4,((y+j)*a.w+x)*4,((y+j)*a.w+x+w)*4);return b}
function quant(a){const b=blank(a.w,a.h);for(let i=0;i<a.d.length;i+=4){let [r,g,z,t]=a.d.subarray(i,i+4);if(t<128||(r>g+28&&z>g+25))continue;let v=P.map(([x,y,b])=>(r-x)**2+(g-y)**2+(z-b)**2),c=P[v.indexOf(Math.min(...v))];b.d.set([...c,255],i)}return b}
function trim(a){let l=a.w,r=-1,t=a.h,b=-1;for(let y=0;y<a.h;y++)for(let x=0;x<a.w;x++)if(a.d[(y*a.w+x)*4+3]){l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y)}if(r<0)throw Error('empty sprite');return region(a,l,t,r-l+1,b-t+1)}
function resize(a,w,h){w=Math.max(1,Math.round(w));h=Math.max(1,Math.round(h));let b=blank(w,h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){let k=(Math.min(a.h-1,Math.floor((y+.5)*a.h/h))*a.w+Math.min(a.w-1,Math.floor((x+.5)*a.w/w)))*4;a.d.copy(b.d,(y*w+x)*4,k,k+4)}return b}
function frame(a,w,h,ax,ay,s,dx=0,dy=0,squash=1){const f=blank(w,h),b=resize(a,a.w*s,a.h*s*squash);let weight=0,sum=0;for(let y=Math.floor(b.h*.78);y<b.h;y++)for(let x=0;x<b.w;x++)if(b.d[(y*b.w+x)*4+3]){weight++;sum+=x}let root=weight?sum/weight:b.w/2,left=Math.max(0,Math.min(w-b.w,Math.round(ax-root)+dx));paste(f,b,left,ay-b.h+dy);return f}
async function write(a,p){let s=sharp(a.d,{raw:{width:a.w,height:a.h,channels:4}});await (p.endsWith('.png')?s.png():s.webp({lossless:true,effort:4})).toFile(p)}
async function sheet(p){let a=await read(p),out=[];for(let j=0;j<3;j++){let y=Math.round(a.h*j/3),h=Math.round(a.h*(j+1)/3)-y,parts=[0,1,2,3].map(()=>blank(a.w,h));for(let Y=0;Y<h;Y++){let cuts=[0,1,2,3,4].map(v=>Math.round(a.w*v/4));if(p.includes("secondary")&&j===1)cuts[2]=Math.round(a.w*.485);if(p.includes("cast-v2")&&j===1){cuts[1]=Math.round(a.w*.242);cuts[2]=Math.round(a.w*(Y/h<.50?.488:.455));cuts[3]=Math.round(a.w*(Y/h<.56?.744:.705))}for(let i=0;i<4;i++){let x=cuts[i],w=cuts[i+1]-x;a.d.copy(parts[i].d,(Y*a.w+x)*4,((y+Y)*a.w+x)*4,((y+Y)*a.w+x+w)*4)}}for(let part of parts)out.push(trim(quant(part)))}return out}
const segments={
 idle:[[0,0,0,1],[12,0,0,1],[13,0,0,1],[14,0,-1,1],[12,0,0,1],[15,0,0,1],[0,0,0,1]],
 anticipation:[[0,0,0,1],[1,0,0,1],[2,-1,0,1],[3,-2,0,1],[4,-2,0,1]],
 shoot:[[5,1,0,1],[6,4,0,1],[7,2,0,1]],
 recover:[[8,1,0,1],[9,0,0,1],[10,0,0,1],[11,0,0,1],[0,0,0,1]],
 powerCharge:[[0,0,0,1],[16,-2,0,1],[17,0,-1,1]],
 powerHold:[[17,0,0,1],[17,0,-1,1],[17,0,0,.98],[17,1,0,1],[17,0,-1,1],[17,0,0,1]],
 powerRelease:[[18,3,0,1],[19,2,0,1],[8,1,0,1],[10,0,0,1],[0,0,0,1]],
 hurt:[[20,-3,0,1],[20,-2,0,1],[21,0,0,1],[0,0,0,1]],
 defeat:[[20,-2,0,1],[21,0,0,1],[22,0,0,1],[23,0,0,1],[23,0,0,1]]
};
function sample(k,i){let a=segments[k],t=Math.min(a.length-1,Math.floor(i*a.length/24));return a[t]}
function make(p,s,k,i,w=128,h=128,ax=64,ay=113){let [n,dx,dy,sq]=sample(k,i);return frame(p[n],w,h,ax,ay,s,Math.round(dx*s/.30),dy,sq)}
async function main(){let a=await sheet(S+'arthur-cast-v2.png'),b=await sheet(S+'arthur-secondary-v2.png'),p=a.concat(b);
 // Normalize the two source sheets separately against the approved in-game idle height.
 const ratios=[91/a[0].h,91/b[0].h];p=p.map((r,i)=>resize(r,r.w*ratios[i>=12?1:0],r.h*ratios[i>=12?1:0]));
 const s=Math.min(1,116/Math.max(...p.map(a=>a.w)),108/Math.max(...p.map(a=>a.h)));
 console.log('Pose sizes',p.map(a=>a.w+'x'+a.h).join(' '),'game scale',s);
 for(const k of Object.keys(segments)){let z=blank(768,512);for(let i=0;i<24;i++)paste(z,make(p,s,k,i),i%6*128,(i/6|0)*128);await write(z,D+'siege-motion/atlases/normal-'+k+'.png')}
 // Menu/soul fallback cycles: reuse atlas area appended by the family update; allocate enough room for every unique frame.
 const old=await read(D+'pocket-cast.webp'),js=JSON.parse(fs.readFileSync(D+'pocket-cast.json')),entry=js.index['h:normal'],base=3160,z=blank(old.w,base+144);paste(z,region(old,0,0,old.w,base),0,0);
 const unique=new Map();entry.f=[];
 for(let i=0;i<50;i++){let k=i<24?'idle':i<32?'anticipation':i<42?'shoot':'recover',j=i<24?i:i<32?Math.floor((i-24)*24/8):i<42?Math.floor((i-32)*24/10):Math.floor((i-42)*24/8),key=JSON.stringify(sample(k,j));if(!unique.has(key)){let q=unique.size,x=q%28*72,y=base+(q/28|0)*72;paste(z,make(p,s*.62,k,j,72,72,36,70),x,y);unique.set(key,[x,y,72,72,-36,-70])}entry.f.push(...unique.get(key))}
 await write(z,D+'pocket-cast.webp');fs.writeFileSync(D+'pocket-cast.json',JSON.stringify(js));
 const arg=process.argv.indexOf('--preview');if(arg!==-1){let out=process.argv[arg+1];fs.mkdirSync(out,{recursive:true});let clips=[['idle'],['anticipation','shoot','recover'],['powerCharge','powerHold','powerRelease'],['hurt','defeat']];
 for(let i=0;i<72;i++){const c=blank(256,256);for(let j=0;j<c.d.length;j+=4)c.d.set([...P[3],255],j);for(let j=0;j<4;j++){let seq=clips[j],k=seq[Math.min(seq.length-1,Math.floor(i*seq.length/72))],f=(i*seq.length)%72/3|0;paste(c,make(p,s,k,f),j%2*128,(j/2|0)*128,true)}await write(resize(c,512,512),path.join(out,String(i).padStart(3,'0')+'.png'))}}
}
main().catch(e=>{console.error(e);process.exit(1)});
