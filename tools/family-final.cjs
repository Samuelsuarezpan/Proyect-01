/* Approved family artwork -> existing runtime atlas contracts. Run from repository root.
   Node + sharp, then python3 tools/siege-pack.py. No gameplay timing is changed. */
const sharp=require('sharp'),fs=require('fs'),path=require('path');
const S='arte/family-final/',D='dist/',P=[[16,44,32],[53,96,59],[139,172,80],[199,217,139]];
const defs={normal:['arthur','webp',91,60],rapid:['eleanor','jpeg',93,63],impact:['thomas','webp',85,57],oliver:['oliver','jpeg',79,58]};
const blank=(w,h)=>({w,h,d:Buffer.alloc(w*h*4)});
async function read(p){const {data,info}=await sharp(p).ensureAlpha().raw().toBuffer({resolveWithObject:true});return {w:info.width,h:info.height,d:data}}
function paste(a,b,x,y){for(let j=0;j<b.h;j++)if(j+y>=0&&j+y<a.h)for(let i=0;i<b.w;i++)if(i+x>=0&&i+x<a.w)b.d.copy(a.d,((j+y)*a.w+i+x)*4,(j*b.w+i)*4,(j*b.w+i)*4+4)}
function region(a,x,y,w,h){const b=blank(w,h);for(let j=0;j<h;j++)a.d.copy(b.d,j*w*4,((y+j)*a.w+x)*4,((y+j)*a.w+x+w)*4);return b}
function q(r,g,b){let n=0,v=Infinity;for(let i=0;i<4;i++){let p=P[i],z=(r-p[0])**2+(g-p[1])**2+(b-p[2])**2;if(z<v){n=i;v=z}}return n}
function quant(a,key=false){const b=blank(a.w,a.h);for(let i=0;i<a.d.length;i+=4){let [r,g,z,t]=a.d.subarray(i,i+4);if(t<128||(key&&r>g+28&&z>g+25))continue;let c=P[q(r,g,z)];b.d[i]=c[0];b.d[i+1]=c[1];b.d[i+2]=c[2];b.d[i+3]=255}return b}
function trim(a){let l=a.w,r=-1,t=a.h,b=-1;for(let y=0;y<a.h;y++)for(let x=0;x<a.w;x++)if(a.d[(y*a.w+x)*4+3]){l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y)}if(r<0)throw Error('empty sprite');return region(a,l,t,r-l+1,b-t+1)}
function resize(a,w,h){w=Math.max(1,Math.round(w));h=Math.max(1,Math.round(h));let b=blank(w,h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){let k=(Math.min(a.h-1,Math.floor((y+.5)*a.h/h))*a.w+Math.min(a.w-1,Math.floor((x+.5)*a.w/w)))*4;a.d.copy(b.d,(y*w+x)*4,k,k+4)}return b}
function scale(a,s){return resize(a,a.w*s,a.h*s)}
function fit(a,w,h){return scale(a,Math.min(w/a.w,h/a.h))}
function frame(a,w,h,ax,ay,s,dx=0,dy=0){const f=blank(w,h),b=scale(a,s);paste(f,b,Math.round(ax-b.w/2)+dx,ay-b.h+dy);return f}
async function write(a,p){let s=sharp(a.d,{raw:{width:a.w,height:a.h,channels:4}});await (p.endsWith('.png')?s.png():s.webp({lossless:true,effort:4})).toFile(p)}
const clips={idle:[[0,0],[8,0],[0,0]],anticipation:[[0,0],[1,0],[4,0]],shoot:[[2,-1],[2,0],[3,0]],recover:[[3,0],[0,0]],powerCharge:[[1,0],[4,-1]],powerHold:[[4,0],[4,-1]],powerRelease:[[5,-1],[5,0],[3,0]],hurt:[[6,-1],[6,0],[0,0]],defeat:[[6,0],[7,0]]};
function anim(k,i){if(k==='idle')return [i===20||i===21?8:0, i>=7&&i<=15?-1:0];let a=clips[k];return a[Math.min(a.length-1,Math.floor(i*a.length/24))]}
function portrait(src,id){let top=id==='rapid'?.635:id==='oliver'?.605:.60;let bottom=id==='rapid'?.932:id==='oliver'?.925:.94;let a=quant(region(src,0,Math.floor(src.h*top),Math.floor(src.w*.20),Math.floor(src.h*(bottom-top))));let seen=new Uint8Array(a.w*a.h),stack=[];const add=(x,y)=>{if(x<0||y<0||x>=a.w||y>=a.h)return;let k=y*a.w+x;if(!seen[k]&&a.d[k*4+1]>=(id==='oliver'?172:200)&&!(id==='impact'&&y>a.h*.6&&y<a.h*.945&&x>a.w*.05&&x<a.w*.98)){seen[k]=1;stack.push(k)}};for(let x=0;x<a.w;x++)add(x,0);/* por abajo no: ahí la figura está cortada y se vaciarían barba y ropa */for(let y=0;y<a.h;y++){add(0,y);add(a.w-1,y)}while(stack.length){let k=stack.pop(),x=k%a.w,y=k/a.w|0;a.d.fill(0,k*4,k*4+4);add(x-1,y);add(x+1,y);add(x,y-1);add(x,y+1)}/* ribete: el suavizado de la hoja deja un hilo de tono medio por fuera del contorno */if(id!=='oliver')for(let n=0;n<2;n++){const off=[];for(let y=0;y<a.h;y++)for(let x=0;x<a.w;x++){const k=y*a.w+x;if(a.d[k*4+3]&&a.d[k*4+1]===172&&((x&&!a.d[k*4-1])||(x<a.w-1&&!a.d[k*4+7])||(y&&!a.d[(k-a.w)*4+3])||(y<a.h-1&&!a.d[(k+a.w)*4+3])))off.push(k)}for(const k of off)a.d.fill(0,k*4,k*4+4)}return trim(a)}
function card(a,w,h,off=false,bg=true){let z=blank(w,h);if(bg)for(let i=0;i<z.d.length;i+=4){let c=P[off?0:1];z.d.set([...c,255],i)}let b=fit(a,w-2,h-2);if(off)for(let i=0;i<b.d.length;i+=4)if(b.d[i+3])b.d.set([...P[2],255],i);paste(z,b,Math.floor((w-b.w)/2),h-b.h-1); // transparent pixels should retain card background
if(bg)for(let i=0;i<z.d.length;i+=4)if(!z.d[i+3])z.d.set([...P[off?0:1],255],i);return z}
async function main(){
let poses={},portraits={};
for(const [id,[name,ext,target,menu]] of Object.entries(defs)){
 portraits[id]=portrait(await read(S+name+'-model.'+ext),id);
 if(id==='normal')continue; // Arthur conserva la animación original de V1.18.
 const a=await read(S+name+'-poses.png'),p=[];for(let j=0;j<3;j++)for(let i=0;i<3;i++){let x=Math.round(a.w*i/3),y=Math.round(a.h*j/3);p.push(trim(quant(region(a,x,y,Math.round(a.w*(i+1)/3)-x,Math.round(a.h*(j+1)/3)-y),true)))}
 poses[id]=p;
 const s=Math.min(target/p[0].h,118/Math.max(...p.map(a=>a.w)),108/Math.max(...p.map(a=>a.h)));
 console.log(id,p.map(a=>a.w+'x'+a.h).join(' '),'scale',s);
 if(id==='oliver')continue;
 for(const k of Object.keys(clips)){let sheet=blank(768,512);for(let i=0;i<24;i++){let [n,dy]=anim(k,i);paste(sheet,frame(p[n],128,128,64,113,s,0,dy),i%6*128,(i/6|0)*128)}await write(sheet,D+'siege-motion/atlases/'+id+'-'+k+'.png')}
}
const icons=await read(D+'pocket-icons.webp'),ij=JSON.parse(fs.readFileSync(D+'pocket-icons.json'));
const old=await read(D+'pocket-cast.webp'),cj=JSON.parse(fs.readFileSync(D+'pocket-cast.json')),base=3088,cast=blank(old.w,base+72);paste(cast,region(old,0,0,old.w,base),0,0);
const atlas=await read(D+'pocket-atlas.webp'),aj=JSON.parse(fs.readFileSync(D+'pocket-data.json'));let cell=0;
for(const id of ['normal','rapid','impact']){
 const a=portraits[id];
 const f=ij.index['face:'+id];paste(icons,card(a,112,112),f.x,f.y);paste(icons,card(a,112,112,true),f.x,f.off);
 for(const key of ['i:face-'+id,'i:face-'+id+'+']){let z=ij.index[key];paste(icons,card(a,z.w,z.h,false,false),z.x,z.y)}
 if(id==='normal')continue; // No modificar sus fotogramas de menú ni sprite estático.
 const p=poses[id],menu=defs[id][3],s=Math.min(menu/p[0].h,68/Math.max(...p.map(a=>a.w)),68/Math.max(...p.map(a=>a.h)));
 const entry=cj.index['h:'+id];entry.f=[];const unique=new Map();
 for(let i=0;i<50;i++){let n=i<24?anim('idle',i)[0]:i<32?1:i<42?2:3,dy=i<24?anim('idle',i)[1]:0,key=n+':'+dy;
 if(!unique.has(key)){let x=cell%28*72,y=base+(cell/28|0)*72;cell++;paste(cast,frame(p[n],72,72,36,70,s,0,dy),x,y);unique.set(key,[x,y,72,72,-36,-70])}entry.f.push(...unique.get(key))}
 const e=aj.index['h:'+id];paste(atlas,frame(p[0],192,192,96,181,Math.min(170/p[0].w,170/p[0].h)),e.x,e.y);e.spriteW=Math.round(p[0].w*Math.min(170/p[0].w,170/p[0].h));e.spriteH=Math.round(p[0].h*Math.min(170/p[0].w,170/p[0].h));
}
await write(icons,D+'pocket-icons.webp');await write(cast,D+'pocket-cast.webp');fs.writeFileSync(D+'pocket-cast.json',JSON.stringify(cj));await write(atlas,D+'pocket-atlas.webp');fs.writeFileSync(D+'pocket-data.json',JSON.stringify(aj));
const o=blank(1456,356),p=poses.oliver,a=portraits.oliver,order=[0,0,8,0,1,1,1,4,2,5,3,0,6,7];
for(let r=0;r<2;r++){let s=Math.min((r?58:79)/p[0].h,100/Math.max(...p.map(a=>a.w)),90/Math.max(...p.map(a=>a.h)));for(let i=0;i<14;i++)paste(o,frame(p[order[i]],104,96,50,92,s,0,[1,3].includes(i)?-1:0),i*104,r*96)}
paste(o,card(a,112,80,false,false),0,192);paste(o,frame(p[0],172,157,86,154,Math.min(165/p[0].w,151/p[0].h)),160,192);paste(o,card(a,36,36,false,false),360,192);paste(o,card(a,18,18,false,false),400,192);await write(o,D+'pocket-oliver.webp');
const panels=await read(S+'story-panels.png');for(const [i,n,w] of [[0,'llega',459],[1,'familia',460],[2,'alba',460],[3,'adios',458]]){const x=Math.round(panels.w*i/4)+5,end=Math.round(panels.w*(i+1)/4)-5;await scene(region(panels,x,3,end-x,panels.h-6),D+'pocket-scene-'+n+'.webp',w,682)}
for(const [n,w,h] of [['entra',458,682],['olvido',740,282],['splash',320,568]]){const src=S+n+'.png';if(fs.existsSync(src))await scene(await read(src),D+(n==='splash'?'pocket-splash':'pocket-scene-'+n)+'.webp',w,h)}
}
async function scene(a,p,w,h){const s=Math.max(w/a.w,h/a.h),b=resize(a,a.w*s,a.h*s);await write(quant(region(b,Math.floor((b.w-w)/2),Math.floor((b.h-h)/2),w,h)),p)}
main().catch(e=>{console.error(e);process.exit(1)});
