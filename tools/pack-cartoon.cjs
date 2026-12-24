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
// Se separa la hoja entera para no cortar alas ni armas en el borde de la celda. El relleno entra desde
// fuera por el fondo y, en la franja de los pies, por la sombra pintada. Los huecos de fondo cerrados por
// el dibujo (arco, patas...) se indican con un punto; así no se tocan ojos, dientes ni barbas.
const pockets={'01-heroes-jefes':[[273,199],[615,171],[654,222],[950,165]],'02-slimes-goblins':[]};
async function figures(input,columns,rows,cream,seeds=[],size=C,fit=fits){
 const {data,info}=await sharp(input).ensureAlpha().raw().toBuffer({resolveWithObject:true}),w=info.width,h=info.height,n=w*h,out=new Uint8Array(n),q=new Int32Array(n);let rear=0,front=0;
 const B=[0,1,2].map(k=>{const v=[];for(let x=5;x<w;x+=9)v.push(data[(5*w+x)*4+k]);return v.sort((a,b)=>a-b)[v.length>>1]});
 const far=i=>Math.hypot(data[i*4]-B[0],data[i*4+1]-B[1],data[i*4+2]-B[2]);
 const open=i=>{if(far(i)<(cream?30:95))return true;if(!cream||((i/w|0)/h*rows)%1<.78)return false;
  const r=data[i*4],g=data[i*4+1],b=data[i*4+2];return r>84&&r-g>9&&r-g<58&&b-g>3&&b-g<48&&Math.abs(r-b)<30};
 const add=i=>{if(!out[i]&&open(i)){out[i]=1;q[rear++]=i}};
 for(let x=0;x<w;x++){add(x);add((h-1)*w+x)}for(let y=0;y<h;y++){add(y*w);add(y*w+w-1)}for(const [x,y] of seeds)add(y*w+x);
 const flood=()=>{while(front<rear){const i=q[front++],x=i%w;if(x)add(i-1);if(x<w-1)add(i+1);if(i>=w)add(i-w);if(i<n-w)add(i+w)}};flood();
 if(!cream)for(let i=0;i<n;i++)if(far(i)<60)out[i]=1;
 // Migas de la sombra pintada: grises violáceos junto a los pies que ya están casi rodeados de fondo.
 if(cream)for(let pass=0;pass<6;pass++){const gone=[];for(let i=w*3;i<n-w*3;i++){if(out[i]||((i/w|0)/h*rows)%1<.78)continue;const r=data[i*4],g=data[i*4+1],b=data[i*4+2];if(r<60||r-g<-6||b-g<-12||Math.abs(r-b)>42||Math.max(r,g,b)-Math.min(r,g,b)>62)continue;
  let k=0;for(let y=-2;y<3;y++)for(let x=-2;x<3;x++)k+=out[i+y*w+x];if(k>8)gone.push(i)}if(!gone.length)break;for(const i of gone)out[i]=1}
 if(process.env.HUECOS&&cream)for(let i=0;i<n;i++)if(!out[i]&&far(i)<16){const a=rear;add(i);flood();if(rear-a>70)console.log(path.basename(input),i%w,i/w|0,'px',rear-a)}
 // Una figura por celda: la pieza mayor cuyo centro cae en ella. Chispas y motas se descartan.
 const label=new Int32Array(n),best=[];let id=0;
 for(let s=0;s<n;s++){if(out[s]||label[s])continue;id++;let a=0,b=0,sx=0,sy=0,x0=w,x1=0,y0=h,y1=0;q[b++]=s;label[s]=id;
  while(a<b){const i=q[a++],x=i%w,y=(i-x)/w;sx+=x;sy+=y;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);for(let dy=-1;dy<2;dy++)for(let dx=-1;dx<2;dx++){const X=x+dx,Y=y+dy,j=Y*w+X;if(X>=0&&Y>=0&&X<w&&Y<h&&!out[j]&&!label[j]){label[j]=id;q[b++]=j}}}
  const c=Math.floor(sy/b/h*rows)*columns+Math.floor(sx/b/w*columns);if(b>200&&(!best[c]||b>best[c].b))best[c]={id,b,x0,x1,y0,y1}}
 // Distancia de cada píxel al exterior (hasta 4), para reconocer el borde.
 const depth=new Uint8Array(n).fill(9);for(let i=0;i<n;i++)if(out[i])depth[i]=0;
 for(let d=1;d<5;d++)for(let i=0;i<n;i++)if(depth[i]===9){const x=i%w;if((x&&depth[i-1]===d-1)||(x<w-1&&depth[i+1]===d-1)||(i>=w&&depth[i-w]===d-1)||(i<n-w&&depth[i+w]===d-1))depth[i]=d}
 return Promise.all(best.map(async o=>{const W=o.x1-o.x0+1,H=o.y1-o.y0+1,p=Buffer.alloc(W*H*4);
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const X=x+o.x0,Y=y+o.y0,i=Y*w+X,k=(y*W+x)*4;if(label[i]!==o.id)continue;
   let c=[data[i*4],data[i*4+1],data[i*4+2]],al=255;
   // Los 3 px del borde llevan fondo mezclado: se resta usando el color pintado justo hacia dentro.
   if(depth[i]<4){const f=[0,0,0];let m=0;for(let dy=-4;dy<5;dy++)for(let dx=-4;dx<5;dx++){const a=X+dx,b=Y+dy,j=b*w+a;if(a<0||b<0||a>=w||b>=h||label[j]!==o.id||depth[j]<Math.min(4,depth[i]+2))continue;const v=1/(1+dx*dx+dy*dy);m+=v;for(let t=0;t<3;t++)f[t]+=data[j*4+t]*v}
    if(m){for(let t=0;t<3;t++)f[t]/=m;const L=f.reduce((s,v,t)=>s+(B[t]-v)**2,0);if(L>2500){const mix=Math.max(0,Math.min(1,c.reduce((s,v,t)=>s+(v-f[t])*(B[t]-f[t]),0)/L));if(mix>.06){al=Math.round(255*(1-mix));c=f}}}}
   p[k]=c[0];p[k+1]=c[1];p[k+2]=c[2];p[k+3]=al}
  if(!fit)return {data:p,W,H,x0:o.x0,y0:o.y0};
  const v=await sharp(p,{raw:{width:W,height:H,channels:4}}).resize(fit,fit,{fit:'inside',kernel:'lanczos3'}).png().toBuffer({resolveWithObject:true});
  return {input:v.data,width:v.info.width,height:v.info.height,localX:Math.floor((size-v.info.width)/2),localY:Math.floor((size-v.info.height)/2)}}));
}
// Suelo sin costura y sin estirar: el final de la pintura se solapa con su principio y se unen por el
// camino que menos se nota (el solape y el desplazamiento se eligen midiendo ese camino).
async function floor(input,i,[lo,hi,step]=[40,300,4]){
 const m=await sharp(input).metadata(),x0=Math.round(i*m.width/4)+2,W=Math.round((i+1)*m.width/4)-2-x0,H=m.height;
 const d=await sharp(input).extract({left:x0,top:0,width:W,height:H}).removeAlpha().raw().toBuffer();
 const soft=await sharp(d,{raw:{width:W,height:H,channels:3}}).blur(1.2).raw().toBuffer();
 const cut=ov=>{const e=new Float32Array(W*ov),from=new Int8Array(W*ov);
  for(let x=0;x<W;x++)for(let y=0;y<ov;y++){const a=((H-ov+y)*W+x)*3,b=(y*W+x)*3;let v=(soft[a]-soft[b])**2+(soft[a+1]-soft[b+1])**2+(soft[a+2]-soft[b+2])**2;
   if(y<4||y>=ov-4)v+=1e5;if(x){let k=0,z=1e30;for(let t=-2;t<3;t++){const Y=y+t;if(Y<0||Y>=ov)continue;const c=e[(x-1)*ov+Y]+Math.abs(t)*30;if(c<z){z=c;k=t}}v+=z;from[x*ov+y]=k}e[x*ov+y]=v}
  let y=0;for(let k=1;k<ov;k++)if(e[(W-1)*ov+k]<e[(W-1)*ov+y])y=k;const cost=e[(W-1)*ov+y],line=[];for(let x=W-1;x>=0;x--){line[x]=y;y+=from[x*ov+y]}return {ov,cost,line}};
 let best=null;for(let ov=lo;ov<=hi;ov+=step){const c=cut(ov);if(!best||c.cost<best.cost)best=c}
 const {ov,line}=best,T=H-ov,out=Buffer.alloc(W*T*3);
 for(let x=0;x<W;x++)for(let y=0;y<T;y++){const k=(y*W+x)*3;let a=y<ov?Math.max(0,Math.min(1,(y-line[x]+3)/6)):1;for(let c=0;c<3;c++){const top=d[k+c],low=y<ov?d[((T+y)*W+x)*3+c]:top;out[k+c]=Math.round(low+(top-low)*a)}}
 console.log('suelo',i,'solape',ov,'coste',Math.round(Math.sqrt(best.cost/W)));
 return {data:out,W,T};
}
// La lámina es estrecha y, a todo el ancho del tablero, piedras y setas salían gigantes. Se unen tres
// columnas de la misma pintura (desplazadas en vertical y la central en espejo) por el corte que menos se
// nota. El corte empieza y acaba en el mismo punto, así que el conjunto sigue repitiéndose sin costura.
let OV=104;
function shifted({data,W,T},dy,flip){const o=Buffer.alloc(W*T*3);for(let y=0;y<T;y++)for(let x=0;x<W;x++){const k=(((y+dy)%T)*W+(flip?W-1-x:x))*3;data.copy(o,(y*W+x)*3,k,k+3)}return {data:o,W,T}}
const small=async f=>({data:await sharp(f.data,{raw:{width:f.W,height:f.T,channels:3}}).blur(1.4).raw().toBuffer(),W:f.W,T:f.T});
function seam(A,B){ // A y B suavizadas; el final de A se solapa con el principio de B
 const T=A.T,e=new Float32Array(T*OV),c=new Float32Array(T*OV),from=new Int8Array(T*OV);
 for(let y=0;y<T;y++)for(let x=0;x<OV;x++){const a=(y*A.W+A.W-OV+x)*3,b=(y*B.W+x)*3;e[y*OV+x]=Math.hypot(A.data[a]-B.data[b],A.data[a+1]-B.data[b+1],A.data[a+2]-B.data[b+2])**1.5+(x<5||x>OV-6?1e4:0)}
 let best=null;for(let x0=10;x0<OV-8;x0+=12){c.fill(1e30,0,OV);c[x0]=e[x0];
  for(let y=1;y<T;y++)for(let x=0;x<OV;x++){let z=1e30,k=0;for(let t=-2;t<3;t++){const X=x+t;if(X<0||X>=OV)continue;const v=c[(y-1)*OV+X]+Math.abs(t)*12;if(v<z){z=v;k=t}}c[y*OV+x]=z+e[y*OV+x];from[y*OV+x]=k}
  const cost=c[(T-1)*OV+x0];if(!best||cost<best.cost){const line=[];let x=x0;for(let y=T-1;y>=0;y--){line[y]=x;x+=from[y*OV+x]}best={cost,line}}}
 return best}
function join(A,B,line){const W=A.W+B.W-OV,T=A.T,o=Buffer.alloc(W*T*3);for(let y=0;y<T;y++)for(let x=0;x<W;x++){const u=x-(A.W-OV),m=u<0?0:u>=OV?1:Math.max(0,Math.min(1,(u-line[y]+3)/6)),k=(y*W+x)*3;for(let c=0;c<3;c++){const a=m<1?A.data[(y*A.W+x)*3+c]:0,b=m>0?B.data[(y*B.W+u)*3+c]:0;o[k+c]=Math.round(a*(1-m)+b*m)}}return {data:o,W,T}}
// Bosque: un solo camino. En las columnas laterales el camino se cubre con pradera de otras alturas.
async function meadow(f){
 const {data,W,T}=f,mask=Buffer.alloc(W*T);for(let i=0;i<W*T;i++){const r=data[i*3],g=data[i*3+1],b=data[i*3+2];mask[i]=r>g+18&&r>118&&b<g?255:0}
 // Solo la mancha grande es camino (las flores y raíces se quedan).
 const seen=new Uint8Array(W*T);for(let s=0;s<W*T;s++){if(seen[s]||!mask[s])continue;const q=[s];seen[s]=1;for(let a=0;a<q.length;a++){const i=q[a],x=i%W,y=(i-x)/W;for(const [X,Y] of [[x-1,y],[x+1,y],[x,(y+1)%T],[x,(y+T-1)%T]]){const j=Y*W+X;if(X>=0&&X<W&&!seen[j]&&mask[j]){seen[j]=1;q.push(j)}}}if(q.length<9000)for(const i of q)mask[i]=0}
 const spread=async(m,r)=>{const b=await sharp(m,{raw:{width:W,height:T,channels:1}}).blur(r).toColourspace('b-w').raw().toBuffer();return b};
 const wide=await spread(mask,9),need=new Float32Array(W*T);for(let i=0;i<W*T;i++)need[i]=Math.min(1,wide[i]/38);
 const out=Float32Array.from(data),left=Float32Array.from(need);
 const tries=[];for(let dy=20;dy<T;dy+=14)for(const fl of [false,true])tries.push([dy,fl]);
 for(let pass=0;pass<7;pass++){let best=null;for(const [dy,fl] of tries){let g=0;for(let y=0;y<T;y+=5)for(let x=0;x<W;x+=5){const j=((y+dy)%T)*W+(fl?W-1-x:x);if(left[y*W+x]>.02&&need[j]<.02)g+=left[y*W+x]}if(!best||g>best.g)best={g,dy,fl}}
  if(best.g<4)break;for(let y=0;y<T;y++)for(let x=0;x<W;x++){const i=y*W+x,j=((y+best.dy)%T)*W+(best.fl?W-1-x:x),w=Math.min(left[i],1)*Math.max(0,1-need[j]*3);if(w<=0)continue;const n=need[i]||1,u=w/n;for(let c=0;c<3;c++)out[i*3+c]=pass&&false?0:out[i*3+c]*(1-w)+data[j*3+c]*w;left[i]-=w}}
 return {data:Buffer.from(out.map(v=>Math.max(0,Math.min(255,Math.round(v))))),W,T}}
async function widen(f,i,ov=104,path=true){
 OV=ov;const side=i===0&&path?await meadow(f):f,T=f.T,mid=shifted(f,0,true),midS=await small(mid);let L=null,R=null;
 const jobs=[];for(let k=2;k<=14;k++)jobs.push(Math.round(T*k/16));
 for(const dy of jobs){const C=shifted(side,dy,false),cs=await small(C),l=seam(cs,midS),r=seam(midS,cs);if(!L||l.cost<L.cost)L={...l,C,dy};if(!R||r.cost<R.cost)R={...r,C,dy}}
 const out=join(join(L.C,mid,L.line),R.C,R.line);console.log('ancho',i,out.W+'x'+T,'cortes',L.dy,R.dy,Math.round(L.cost/T),Math.round(R.cost/T));return out}
async function rim(v){
 const R=3.2,m=4,W=v.width+m*2,H=v.height+m*2,src=await sharp(v.input).ensureAlpha().raw().toBuffer(),o=Buffer.alloc(W*H*4),al=(x,y)=>x<m||y<m||x>=W-m||y>=H-m?0:src[((y-m)*v.width+x-m)*4+3];
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){let a=0;for(let dy=-4;dy<5;dy++)for(let dx=-4;dx<5;dx++){const X=x+dx,Y=y+dy;if(X<0||Y<0||X>=W||Y>=H)continue;const q=al(X,Y)*Math.max(0,Math.min(1,R+.5-Math.hypot(dx,dy)));if(q>a)a=q}
  const k=(y*W+x)*4,t=al(x,y)/255,j=((y-m)*v.width+x-m)*4,b=a/255*.92,out=t+b*(1-t);for(let c=0;c<3;c++)o[k+c]=out?((t?src[j+c]*t:0)+[255,244,218][c]*b*(1-t))/out:0;o[k+3]=out*255}
 v.input=await sharp(o,{raw:{width:W,height:H,channels:4}}).png().toBuffer();v.localX-=m;v.localY-=m}
module.exports={figures,floor,widen};
if(require.main===module)(async()=>{
 const items=[],icons=[],actions=[];
 for(let s=0;s<srcs.length;s++){
  const name=srcs[s],sheet=order.laminas[name],input=srcFile(name);
  if(!fs.existsSync(input))throw Error('Missing source '+input);
  const small=s===5,cut=await figures(input,sheet.columnas,sheet.filas,s<2,pockets[name],small?128:C,small?116:fits);if(cut.filter(Boolean).length!==sheet.orden.length)throw Error('Figuras perdidas en '+name);
  // Los enemigos llevan un borde claro fino: así se despegan de cualquier suelo y no se confunden con las piezas.
  if(s<4)for(const v of cut)await rim(v);
  for(let i=0;i<sheet.orden.length;i++){
   const k=kOf(sheet.orden[i]),isIcon=k.startsWith('i:'),v=cut[i];
   const entry=isIcon?{x:(i%6)*128,y:Math.floor(i/6)*128,cell:128}:old[k];
   if(!entry)throw Error('No atlas ID: '+k);
   const target={input:v.input,left:entry.x+v.localX,top:entry.y+v.localY};
   if(isIcon)icons.push({id:k.slice(2),...entry,spriteW:v.width,spriteH:v.height,target});
   else items.push({id:k,...entry,cell:C,spriteW:v.width,spriteH:v.height,target});
  }
 }
 if(items.length!==Object.keys(old).length)throw Error('Incomplete entities');
 const index={};for(const {id,target,...rest} of items)index[id]=rest;
 await sharp(newImage(C*8,C*9)).composite(items.map(x=>x.target)).webp({quality:86,alphaQuality:100,effort:4}).toFile(path.join(dist,'cartoon-atlas.webp'));
 const iconIndex={};for(const {id,target,...rest} of icons)iconIndex[id]=rest;
 await sharp(newImage(128*6,128*5)).composite(icons.map(x=>x.target)).webp({quality:92,alphaQuality:100,effort:4}).toFile(path.join(dist,'cartoon-icons.webp'));
 const ap=srcFile('08-hero-actions');
 if(fs.existsSync(ap)){
  const poses=await figures(ap,3,3,false);
  for(let r=0;r<3;r++)for(let c=0;c<3;c++){
   const id=['normal','rapid','impact'][r],v=poses[r*3+c];
   actions.push({id:id+':'+c,x:c*C,y:r*C,cell:C,spriteW:v.width,spriteH:v.height,target:{input:v.input,left:c*C+v.localX,top:r*C+v.localY}})
  }
  await sharp(newImage(C*3,C*3)).composite(actions.map(x=>x.target)).webp({quality:91,alphaQuality:100,effort:4}).toFile(path.join(dist,'cartoon-actions.webp'))
 }
 const actionIndex={};for(const{id,target,...rest}of actions)actionIndex[id]=rest;
 // Cuatro suelos en columnas, algo apagados para que destaquen los personajes; cada uno mide W x altos[i] y se repite en vertical sin costura.
 const fl=await Promise.all([0,1,2,3].map(i=>floor(srcFile('07-mundos'),i).then(f=>widen(f,i)))),fw=Math.max(...fl.map(f=>f.W)),fh=Math.max(...fl.map(f=>f.T));
 // Fondo de verdad: menos color, menos contraste y un punto de desenfoque. El volcán conserva la lava.
 const tone=[[.58,.78],[.55,.76],[.86,.74],[.55,.72]],quiet=await Promise.all(fl.map((f,i)=>sharp(f.data,{raw:{width:f.W,height:f.T,channels:3}}).blur(.9).modulate({saturation:tone[i][0],brightness:tone[i][1]}).linear(i===2?.72:.62,i===2?10:17).png().toBuffer()));
 await sharp(newImage(fw*4,fh)).composite(quiet.map((input,i)=>({input,left:i*fw,top:0}))).flatten({background:'#000'}).webp({quality:82,effort:5}).toFile(path.join(dist,'cartoon-worlds.webp'));
 const worlds={cell:fw,widths:fl.map(f=>f.W),heights:fl.map(f=>f.T)};
 const mp=srcFile('09-materiales');let materials=null;
 if(fs.existsSync(mp)){const m=await sharp(mp).metadata(),tiles=[];for(let i=0;i<8;i++){const c=i%4,r=Math.floor(i/4),left=Math.round(c*m.width/4)+3,top=Math.round(r*m.height/2)+3,width=Math.round((c+1)*m.width/4)-left-3,height=Math.round((r+1)*m.height/2)-top-3;const v=await sharp(mp).extract({left,top,width,height}).resize(256,256,{fit:'fill'}).webp({quality:79}).toBuffer();tiles.push({input:v,left:c*256,top:r*256})}
 await sharp(newImage(1024,512)).composite(tiles).webp({quality:84,effort:4}).toFile(path.join(dist,'gouache-ui.webp'));materials={cell:256,columns:4,rows:2};
 }
 fs.writeFileSync(path.join(dist,'cartoon-data.json'),JSON.stringify({index,iconIndex,actionIndex,worlds,materials},null,2));
 console.log('Packed',items.length,'entities,',icons.length,'icons,',actions.length,'hero key poses, 4 worlds');
})().catch(e=>{console.error(e);process.exit(1)});
