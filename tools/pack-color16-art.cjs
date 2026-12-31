/* Build the V1.55 original colour bestiary and terrain using generated art.
 Usage: node tools/pack-color16-art.cjs /path/enemies.png /path/terrain.png
 Sprite dimensions, feet anchors and timing remain compatible with the previous atlas.
 No copyrighted game assets; original Pocket Siege sprites were the generation references. */
const fs=require('fs'),sharp=require('sharp'),vm=require('vm'),{createCanvas}=require('@napi-rs/canvas');
const {master,pose,M,of,calm}=require('./cast-frames.cjs');
const names=Object.keys(JSON.parse(fs.readFileSync('arte/pocket-enemies54/masters.json'))),old=JSON.parse(fs.readFileSync('arte/pocket-enemies54/masters.json'));
const C=128,B=112,scale=2,W=1536,K=[37,32,57],FLASH=[255,243,202];
const dist=(a,b)=>2*(a[0]-b[0])**2+3*(a[1]-b[1])**2+(a[2]-b[2])**2;
function quantize(data,max=26){
 let pts=[];for(let i=0;i<data.length;i+=4)if(data[i+3]>=128)pts.push([data[i],data[i+1],data[i+2]]);
 let centers=[K,[99,73,80],[166,130,94],FLASH];while(centers.length<max){let a=pts[0],v=-1;for(let i=0;i<pts.length;i+=3){let q=Math.min(...centers.map(c=>dist(c,pts[i])));if(q>v){v=q;a=pts[i]}}if(v<16)break;centers.push(a.slice())}
 for(let k=0;k<6;k++){let sums=centers.map(()=>[0,0,0,0]);for(const p of pts){let j=0,b=Infinity;for(let i=0;i<centers.length;i++){let q=dist(p,centers[i]);if(q<b){b=q;j=i}}let s=sums[j];s[0]+=p[0];s[1]+=p[1];s[2]+=p[2];s[3]++}
  for(let i=1;i<centers.length;i++)if(i!==3&&sums[i][3])centers[i]=sums[i].slice(0,3).map(v=>Math.round(v/sums[i][3]))}
 return centers;
}
function indexOf(p,pal){let j=0,b=Infinity;for(let i=0;i<pal.length;i++){let v=dist(p,pal[i]);if(v<b){b=v;j=i}}return j}
async function enemies(path){
 const {data,info}=await sharp(path).ensureAlpha().raw().toBuffer({resolveWithObject:true}),w=info.width,h=info.height,m=new Uint8Array(w*h),q=new Int32Array(w*h),components=[];
 for(let i=0;i<m.length;i++)m[i]=data[i*4+3]>165?1:0;
 for(let i=0;i<m.length;i++)if(m[i]){let head=0,tail=0,x0=w,x1=0,y0=h,y1=0;q[tail++]=i;m[i]=0;while(head<tail){const j=q[head++],x=j%w,y=j/w|0;x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y);for(const z of [x?j-1:-1,x<w-1?j+1:-1,y?j-w:-1,y<h-1?j+w:-1])if(z>=0&&m[z]){q[tail++]=z;m[z]=0}}
  if(tail>1200)components.push({x0,y0,x1,y1,points:q.slice(0,tail)})}
 components.sort((a,b)=>Math.floor(a.y0/(h/6))-Math.floor(b.y0/(h/6))||a.x0-b.x0);
 if(components.length!==names.length)throw Error('Expected '+names.length+' complete silhouettes; found '+components.length);
 const atlas=[],index={},masterParts=[],masterIndex={};
 for(let ni=0;ni<names.length;ni++){const name=names[ni],id='e:'+name,co=components[ni],sw=co.x1-co.x0+1,sh=co.y1-co.y0+1,src=Buffer.alloc(sw*sh*4);
  for(const z of co.points){let u=z%w-co.x0,v=(z/w|0)-co.y0,p=(v*sw+u)*4;data.copy(src,p,z*4,z*4+3);src[p+3]=255}
  const ow=Math.round(old[name].width*scale/1.5),oh=Math.round(old[name].height*scale/1.5);
  // Preserve old physical height and width as bounds. The illustration retains its proportions.
  const k=Math.min(ow/sw,oh/sh),tw=Math.max(2,Math.round(sw*k)),th=Math.max(2,Math.round(sh*k));
  const raw=await sharp(src,{raw:{width:sw,height:sh,channels:4}}).resize(tw,th,{kernel:'nearest',fit:'fill'}).raw().toBuffer();
  const pal=quantize(raw,28),px=new Int8Array(tw*th).fill(-1), rgba=Buffer.alloc(raw.length);
  for(let y=0;y<th;y++)for(let x=0;x<tw;x++){let i=y*tw+x,j=i*4;if(raw[j+3]<128)continue;let edge=x===0||y===0||x===tw-1||y===th-1||raw[(i-1)*4+3]<128||raw[(i+1)*4+3]<128||raw[(i-tw)*4+3]<128||raw[(i+tw)*4+3]<128;
   px[i]=edge?0:indexOf([...raw.slice(j,j+3)],pal);rgba.set([...pal[px[i]],255],j)}
  const ax=ni%8*96+Math.floor((96-tw)/2),ay=(ni/8|0)*96+91-th;masterParts.push({input:await sharp(rgba,{raw:{width:tw,height:th,channels:4}}).png().toBuffer(),left:ax,top:ay});masterIndex[name]={left:ax,top:ay,width:tw,height:th,colors:pal};
  const A=master({w:tw,h:th,px},{exact:Math.ceil(tw/2)}),animate=M[of(name)],a=A.S/48;
  index[id]={w:tw,h:th,f:[]};
  const push=p=>{let x0=C,y0=C,x1=-1,y1=-1;for(let i=0;i<p.length;i++)if(p[i]>=0){let x=i%C,y=i/C|0;x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y)}if(x1<0)x0=x1=C/2,y0=y1=B-1;let w=x1-x0+1,h=y1-y0+1,b=Buffer.alloc(w*h*4);for(let y=0;y<h;y++)for(let x=0;x<w;x++){let v=p[(y+y0)*C+x+x0];if(v>=0)b.set([...pal[v],255],(y*w+x)*4)}atlas.push({id,w,h,b,ox:x0-C/2,oy:y0-B})};
  const base=new Int8Array(C*C).fill(-1);for(let y=0;y<th;y++)for(let x=0;x<tw;x++)base[(B-th+y)*C+C/2-Math.ceil(tw/2)+x]=px[y*tw+x];push(base);
  for(let n=1;n<24;n++)push(pose(A,C,B,calm(animate(n/24,a))));
  [.10,.06,-.05,-.03,0,0].forEach((v,n)=>push(pose(A,C,B,{q:v*A.h,wide:v*A.w*.7,flash:n===0})));
  for(let n=0;n<10;n++){if(n<3)push(pose(A,C,B,{q:[.12,-.06,-.1][n]*A.h,wide:[.08,-.04,-.06][n]*A.w,lift:[0,4,8][n],flash:n===1}));
   else{const p=new Int8Array(C*C).fill(-1),q=(n-3)/7,r=A.S*.48*(1-q),cy=B-A.h*.45;for(let j=0;j<6;j++){let t=j*Math.PI/3,x=C/2+Math.cos(t)*q*A.S*.55,y=cy+Math.sin(t)*q*A.S*.55;for(let Y=0;Y<C;Y++)for(let X=0;X<C;X++){let d=Math.hypot(X-x,Y-y),R=r*.55;if(d<R)p[Y*C+X]=d<R-1?2:0}}push(p)}}
 }
 await sharp({create:{width:768,height:576,channels:4,background:{r:0,g:0,b:0,alpha:0}}}).composite(masterParts).webp({lossless:true,effort:5}).toFile('arte/16bit/enemy-masters.webp');fs.writeFileSync('arte/16bit/enemy-masters.json',JSON.stringify(masterIndex));
 const seen=new Map();let X=0,Y=0,H=0;for(const f of [...atlas].sort((a,b)=>b.h-a.h||b.w-a.w)){let key=f.w+'x'+f.h+':'+f.b.toString('base64'),o=seen.get(key);if(o){f.x=o.x;f.y=o.y;continue}if(X+f.w>W){X=0;Y+=H+1;H=0}f.x=X;f.y=Y;X+=f.w+1;H=Math.max(H,f.h);seen.set(key,f)}
 const TH=Y+H,buf=Buffer.alloc(W*TH*4);for(const f of seen.values())for(let y=0;y<f.h;y++)f.b.copy(buf,((f.y+y)*W+f.x)*4,y*f.w*4,(y+1)*f.w*4);
 for(const f of atlas)index[f.id].f.push(f.x,f.y,f.w,f.h,f.ox,f.oy);
 await sharp(buf,{raw:{width:W,height:TH,channels:4}}).webp({lossless:true,effort:4}).toFile('dist/pocket-enemies54.webp');
 fs.writeFileSync('dist/pocket-enemies54.json',JSON.stringify({scale,loop:24,hit:6,death:10,color16:true,index}));
 console.log('New enemies:',names.length,atlas.length,'animation frames',W,TH);
}
async function terrain(path){
 const f=JSON.parse(fs.readFileSync('dist/pocket-frames.json')),F=f.floors,{cell:W,height:H,wallH:SH}=F;
 const js={window:{},document:{createElement:()=>createCanvas(1,1)}};vm.runInNewContext(fs.readFileSync('dist/art16.js','utf8'),js);
 const base=js.window.Art16.floor(F).toBuffer('image/png'),m=await sharp(path).metadata(),iw=Math.floor(m.width/2),ih=Math.floor(m.height/2),comp=[];
 for(let i=0;i<4;i++){const buf=await sharp(path).extract({left:(i%2)*iw,top:(i>>1)*ih,width:iw,height:ih}).resize(W,H,{fit:'fill',kernel:'nearest'}).removeAlpha().raw().toBuffer();
  // Blend a short periodic seam with an integer pixel dither, not a blurred stretch.
  const src=Buffer.from(buf),n=10;for(let y=0;y<n;y++)for(let x=0;x<W;x++){let a=(y*W+x)*3,b=((H-1-y)*W+x)*3,p=(n-y)/(n*2);for(let z=0;z<3;z++){let mid=Math.round(src[a+z]*(1-p)+src[b+z]*p);buf[a+z]=mid;buf[b+z]=Math.round(src[b+z]*(1-p)+src[a+z]*p)}}
  // Preserve texture but make the grass warmer, the crypt blue-purple and the snow less dazzling.
  const sat=[1.11,1.08,1.03,.86][i];for(let j=0;j<buf.length;j+=3){const v=.25*buf[j]+.6*buf[j+1]+.15*buf[j+2];for(let z=0;z<3;z++)buf[j+z]=Math.max(0,Math.min(255,Math.round((v+(buf[j+z]-v)*sat)/5)*5))}
  comp.push({input:await sharp(buf,{raw:{width:W,height:H,channels:3}}).png().toBuffer(),left:i*W,top:0});
 }
 await sharp(base).composite(comp).removeAlpha().webp({lossless:true,effort:4}).toFile('dist/pocket-floors.webp');f.floors.color16=true;fs.writeFileSync('dist/pocket-frames.json',JSON.stringify(f));
 console.log('New floor textures:',W,H,'x4');
}
(async()=>{await enemies(process.argv[2]);await terrain(process.argv[3])})().catch(e=>{console.error(e);process.exit(1)});
