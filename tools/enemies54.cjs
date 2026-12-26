// Animación nativa del bestiario aprobado: 1.5x píxeles, mismo tamaño en juego.
const fs=require('fs'),path=require('path'),sharp=require('sharp');
const {master,pose,M,of,calm}=require('./cast-frames.cjs');
const root=path.join(__dirname,'..'),dist=path.join(root,'dist'),src=path.join(root,'arte','pocket-enemies54');
const palette=[[16,44,32],[53,96,59],[139,172,80],[199,217,139]],S=1.5,C=96,B=84,W=1024;
const all=[],index={};
function push(id,p){let a=C,b=-1,c=C,d=-1;for(let i=0;i<p.length;i++)if(p[i]>=0){let x=i%C,y=i/C|0;a=Math.min(a,x);b=Math.max(b,x);c=Math.min(c,y);d=Math.max(d,y)}
 if(b<0){a=b=C/2;c=d=B-1}const w=b-a+1,h=d-c+1,q=new Int8Array(w*h);for(let y=0;y<h;y++)for(let x=0;x<w;x++)q[y*w+x]=p[(y+c)*C+x+a];
 all.push({id,w,h,q,ox:a-C/2,oy:c-B});}
(async()=>{for(const [name,rect] of Object.entries(JSON.parse(fs.readFileSync(path.join(src,'masters.json'))))){
 const id='e:'+name,{data,info}=await sharp(path.join(src,'masters.png')).extract(rect).ensureAlpha().raw().toBuffer({resolveWithObject:true}),{width:w,height:h}=info,px=new Int8Array(w*h).fill(-1);
 for(let i=0;i<px.length;i++){const j=i*4;if(data[j+3]===255){px[i]=palette.findIndex(p=>p.every((v,k)=>v===data[j+k]));if(px[i]<0)throw Error('palette '+name)}else if(data[j+3]!==0)throw Error('alpha '+name);}
 // master exact: no resampling; frame zero is the approved art.
 const A=master({w,h,px},{exact:Math.ceil(w/2)}),animate=M[of(name)],k=A.S/48;
 if(!animate)throw Error('motion '+id);
 index[id]={w,h,f:[]};
 const neutral=new Int8Array(C*C).fill(-1);for(let y=0;y<h;y++)for(let x=0;x<w;x++)neutral[(B-h+y)*C+C/2-Math.ceil(w/2)+x]=px[y*w+x];
 push(id,neutral);
 for(let n=1;n<24;n++)push(id,pose(A,C,B,calm(animate(n/24,k))));
 [.10,.06,-.05,-.03,0,0].forEach((v,n)=>push(id,pose(A,C,B,{q:v*A.h,wide:v*A.w*.7,flash:n===0})));
 // The game uses first defeat pose and then its own family-specific particle effect.
 for(let n=0;n<10;n++){if(n<3)push(id,pose(A,C,B,{q:[.12,-.06,-.1][n]*A.h,wide:[.08,-.04,-.06][n]*A.w,lift:[0,3,6][n],flash:n===1}));
 else{const p=new Int8Array(C*C).fill(-1),q=(n-3)/7,r=A.S*.48*(1-q),cy=B-A.h*.45;for(let j=0;j<6;j++){let a=j*Math.PI/3,x=C/2+Math.cos(a)*q*A.S*.55,y=cy+Math.sin(a)*q*A.S*.55;for(let Y=0;Y<C;Y++)for(let X=0;X<C;X++){let d=Math.hypot(X-x,Y-y),R=r*.55;if(d<R)p[Y*C+X]=d<R-1?2:0}}push(id,p)}}
 }
 const seen=new Map();let X=0,Y=0,H=0;for(const f of [...all].sort((a,b)=>b.h-a.h||b.w-a.w)){let key=f.w+'x'+f.h+':'+Buffer.from(f.q.buffer).toString('latin1'),old=seen.get(key);if(old){f.x=old.x;f.y=old.y;continue}if(X+f.w>W){X=0;Y+=H+1;H=0}f.x=X;f.y=Y;X+=f.w+1;H=Math.max(H,f.h);seen.set(key,f)}
 const TH=Y+H,buf=Buffer.alloc(W*TH*4);for(const f of seen.values())for(let y=0;y<f.h;y++)for(let x=0;x<f.w;x++){let t=f.q[y*f.w+x];if(t<0)continue;let j=((f.y+y)*W+f.x+x)*4;buf.set([...palette[t],255],j)}
 for(const f of all)index[f.id].f.push(f.x,f.y,f.w,f.h,f.ox,f.oy);
 await sharp(buf,{raw:{width:W,height:TH,channels:4}}).webp({lossless:true,effort:4}).toFile(path.join(dist,'pocket-enemies54.webp'));
 fs.writeFileSync(path.join(dist,'pocket-enemies54.json'),JSON.stringify({scale:S,loop:24,hit:6,death:10,index}));
 console.log(Object.keys(index).length,'enemies',all.length,'frames',seen.size,'unique',W+'x'+TH);
})().catch(e=>{console.error(e);process.exit(1)});
