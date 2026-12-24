/* Crea las animaciones de los héroes a partir de las nueve poses pintadas de arte/cartoon/08-hero-actions.
   No redibuja nada: separa el arma, deforma el cuerpo entre poses siguiendo puntos marcados a mano
   (deformación rígida por mínimos cuadrados) y gira el arma en arco alrededor de la mano.
   Uso: node tools/animate-heroes.cjs  ->  dist/cartoon-hero-*.webp y dist/cartoon-heroes.json */
const sharp=require('sharp'),fs=require('fs'),path=require('path'),{figures}=require('./pack-cartoon.cjs');
const base=path.join(__dirname,'..'),dist=path.join(base,'dist');
const CW=234,CH=210,AX=100,AY=190,Q=.5,COLS=10; // celda, posición de los pies y escala sobre la lámina
const clips={idle:20,walk:14,windup:8,release:7,recover:10};
const D=Math.PI/180;
// feet: punto de apoyo. grip/ang: mano que sujeta el arma y su dirección. arma: polígonos que la contienen.
// Puntos: [nombre, pose 0, pose 1, pose 2].
const heroes={
 normal:{feet:[[225,378],[635,378],[983,378]],grip:[[320,250],[678,172],[1062,332]],ang:[-77,-77,11],
  weapon:[[[[300,115],[382,115],[382,195],[352,205],[344,232],[318,230],[306,200]],[[304,268],[328,270],[312,332],[288,324]]],
   [[[658,40],[740,40],[740,115],[715,130],[698,156],[670,152],[660,120]],[[666,180],[648,222],[668,228],[686,195]],[[626,262],[652,268],[640,304],[613,298]]],
   [[[1016,310],[1050,316],[1050,340],[1020,334]],[[1086,325],[1125,318],[1160,305],[1208,310],[1208,400],[1120,398],[1112,378],[1086,360]]]],
  points:[['tip',[222,52],[508,65],[1075,62]],['tip',[278,108],[585,82],[1130,128]],['head',[217,145],[545,125],[1062,158]],['head',[75,210],[460,262],[903,168]],['head',[312,188],[660,120],[1157,220]],['head',[208,215],[570,190],[1030,222]],['head',[252,210],[615,165],[1072,232]],['head',[235,248],[620,205],[1040,262]],['arm',[125,262],[645,242],[1003,310]],['hand',[320,250],[678,172],[1062,332]],['body',[235,325],[640,318],[1000,325]],['cape',[75,350],[495,350],[865,325]],['hem',[312,345],[732,340],[1088,345]],['body',[170,265],[560,270],[935,265]],['footL',[160,365],[565,365],[912,365]],['footR',[290,365],[702,365],[1055,365]]]},
 rapid:{feet:[[205,766],[615,766],[990,766]],grip:[[330,658],[702,587],[1138,654]],ang:[91,77,98],
  weapon:[[[[203,629],[343,627],[343,609],[400,632],[350,660],[343,645],[203,648]],[[285,543],[330,543],[357,600],[354,634],[318,630],[310,590],[264,634],[256,626]],[[354,674],[352,700],[320,746],[281,744],[283,715],[318,690],[316,674]]],
   [[[518,608],[690,574],[694,591],[522,628]],[[640,486],[680,486],[744,560],[742,650],[714,702],[683,700],[683,675],[706,655],[702,606],[724,600],[722,568],[698,560],[668,520],[643,514]],[[650,512],[662,520],[628,577],[616,570]],[[600,611],[692,672],[688,686],[594,622]]],
   [[[1120,528],[1152,528],[1178,600],[1174,642],[1130,634],[1150,600],[1130,562],[1118,550]],[[1152,670],[1147,700],[1120,757],[1088,752],[1090,730],[1122,700],[1122,670]],[[1124,558],[1136,562],[1106,640],[1106,730],[1088,730],[1086,640]]]],
  points:[['tip',[78,560],[437,585],[875,550]],['head',[195,465],[520,470],[975,465]],['tip',[320,448],[652,443],[1120,460]],['head',[232,535],[595,508],[1035,535]],['head',[212,600],[550,565],[1008,600]],['head',[248,598],[598,552],[1050,605]],['head',[235,640],[590,610],[1015,660]],['arm',[180,645],[505,635],[880,625]],['hand',[330,658],[702,587],[1138,654]],['body',[222,685],[612,670],[998,692]],['cape',[60,715],[455,725],[840,735]],['hem',[170,708],[560,702],[925,712]],['hem',[280,705],[668,698],[1075,708]],['footL',[140,750],[545,750],[920,750]],['footR',[270,750],[685,750],[1060,750]]]},
 impact:{feet:[[200,1165],[622,1165],[955,1165]],grip:[[285,1035],[635,900],[1015,1113]],ang:[-61,-165,4],
  weapon:[[[[318,885],[280,900],[272,965],[300,972],[288,1018],[312,1024],[325,997],[362,1012],[396,940],[394,920]]],
   [[[522,804],[586,845],[584,864],[612,885],[606,920],[570,905],[546,897],[490,937],[448,895],[480,818]],[[640,888],[664,896],[656,917],[638,913]],[[690,916],[724,932],[717,964],[683,946]]],
   [[[1030,1103],[1082,1113],[1074,1150],[1028,1140]],[[1110,1053],[1190,1073],[1204,1100],[1197,1190],[1120,1190],[1066,1182],[1080,1080]]]],
  points:[['tip',[108,868],[455,930],[965,865]],['tip',[262,868],[578,892],[1115,875]],['head',[195,895],[540,912],[1015,900]],['head',[232,950],[585,935],[1068,980]],['head',[205,985],[580,965],[1020,1015]],['head',[250,985],[612,950],[1075,1015]],['head',[225,1022],[605,992],[1035,1052]],['hand',[270,1050],[655,910],[1015,1112]],['arm',[180,1055],[640,1000],[965,1060]],['body',[212,1110],[655,1075],[955,1108]],['cape',[58,1110],[472,1105],[838,1045]],['hem',[130,1100],[540,1105],[890,1095]],['hem',[290,1105],[712,1095],[1045,1112]],['footL',[125,1150],[545,1150],[885,1150]],['footR',[280,1150],[705,1150],[1035,1155]]]}};
const inside=(poly,x,y)=>{let r=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const [a,b]=poly[i],[c,d]=poly[j];if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)r=!r}return r};
const local=(h,p)=>([x,y])=>[(x-h.feet[p][0])*Q+AX,(y-h.feet[p][1])*Q+AY];
const lerp=(a,b,t)=>a+(b-a)*t;
// Capas de una pose en su celda (RGBA premultiplicado): cuerpo y arma.
async function layers(h,p,fig){
 const {data,W,H,x0,y0}=fig,body=Buffer.from(data),arm=Buffer.alloc(data.length);
 const gone=new Uint8Array(W*H);
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const k=(y*W+x)*4;if(!data[k+3]||!h.weapon[p].some(q=>inside(q,x+x0,y+y0)))continue;const [r,g,b]=[data[k],data[k+1],data[k+2]];
  // Túnica, piel, barba y tela no son arma. La cuerda del arco trae restos del fondo magenta: se pinta de marrón.
  const violet=r>g+15&&b>g+15;if((violet&&h===heroes.normal)||(r>180&&g>110&&b>90&&r-b>28)||(r>215&&b>195&&r>=b)||(g>r+12&&b<g-10))continue;
  data.copy(arm,k,k,k+4);if(violet&&h===heroes.rapid){arm[k]=92;arm[k+1]=56;arm[k+2]=40}body[k+3]=0;gone[y*W+x]=1}
 // Motas sueltas del contorno, en cualquiera de las dos capas.
 for(const buf of [body,arm]){const seen=new Uint8Array(W*H);for(let s=0;s<W*H;s++){if(seen[s]||!buf[s*4+3])continue;const q=[s];seen[s]=1;for(let f=0;f<q.length;f++){const i=q[f],x=i%W,y=(i-x)/W;for(const [X,Y] of [[x-1,y],[x+1,y],[x,y-1],[x,y+1]]){const j=Y*W+X;if(X>=0&&Y>=0&&X<W&&Y<H&&!seen[j]&&buf[j*4+3]){seen[j]=1;q.push(j)}}}if(q.length<170)for(const i of q)buf[i*4+3]=0}}
 // Donde el arma tapaba el cuerpo se prolonga la pintura de alrededor.
 const reach=46;for(let y=0;y<H;y++)for(let x=0;x<W;x++){if(!gone[y*W+x])continue;let m=0,c=[0,0,0],hits=0;for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]])for(let s=1;s<reach;s++){const X=x+dx*s,Y=y+dy*s;if(X<0||Y<0||X>=W||Y>=H)break;const j=Y*W+X;if(gone[j])continue;if(body[j*4+3]>200){const v=1/(s*s);m+=v;hits++;for(let t=0;t<3;t++)c[t]+=body[j*4+t]*v}break}
  if(hits>=6){const k=(y*W+x)*4;for(let t=0;t<3;t++)body[k+t]=c[t]/m;body[k+3]=255;gone[y*W+x]=2}}
 const put=async buf=>{const left=Math.round((x0-h.feet[p][0])+AX/Q),top=Math.round((y0-h.feet[p][1])+AY/Q);
  const big=await sharp({create:{width:CW/Q+80,height:CH/Q+80,channels:4,background:{r:0,g:0,b:0,alpha:0}}}).composite([{input:buf,raw:{width:W,height:H,channels:4},left:left+40,top:top+40}]).png().toBuffer();
  const raw=await sharp(big).extract({left:40,top:40,width:CW/Q,height:CH/Q}).resize(CW,CH,{kernel:'lanczos3'}).raw().toBuffer(),f=new Float32Array(raw.length);
  for(let i=0;i<raw.length;i+=4){const a=raw[i+3]/255;f[i]=raw[i]*a;f[i+1]=raw[i+1]*a;f[i+2]=raw[i+2]*a;f[i+3]=raw[i+3]}return f};
 return {body:await put(body),arm:await put(arm)};
}
function sample(src,x,y,out,w){const X=Math.floor(x),Y=Math.floor(y),fx=x-X,fy=y-Y;if(X<0||Y<0||X>=CW-1||Y>=CH-1)return;const i=(Y*CW+X)*4,a=(1-fx)*(1-fy)*w,b=fx*(1-fy)*w,c=(1-fx)*fy*w,d=fx*fy*w,s=CW*4;for(let k=0;k<4;k++)out[k]+=src[i+k]*a+src[i+4+k]*b+src[i+s+k]*c+src[i+s+4+k]*d}
// Deformación rígida: para cada píxel de destino, dónde mirar en la pose original.
function warp(from,to,x,y){
 let W=0,ax=0,ay=0,bx=0,by=0;const n=from.length,w=warp.w;for(let i=0;i<n;i++){const dx=from[i][0]-x,dy=from[i][1]-y,v=1/Math.pow(dx*dx+dy*dy+2,1.35);w[i]=v;W+=v;ax+=from[i][0]*v;ay+=from[i][1]*v;bx+=to[i][0]*v;by+=to[i][1]*v}
 ax/=W;ay/=W;bx/=W;by/=W;let c=0,s=0;for(let i=0;i<n;i++){const px=from[i][0]-ax,py=from[i][1]-ay,qx=to[i][0]-bx,qy=to[i][1]-by;c+=w[i]*(px*qx+py*qy);s+=w[i]*(px*qy-py*qx)}
 const l=Math.hypot(c,s)||1;c/=l;s/=l;const dx=x-ax,dy=y-ay;return [bx+dx*c-dy*s,by+dx*s+dy*c]}
warp.w=new Float64Array(40);
function render(h,L,pts,parts,target,grip,ang){
 // parts: [[pose, peso], ...]; el peso suma 1.
 const out=new Float32Array(CW*CH*4),px=[0,0,0,0],top=[0,0,0,0];
 for(let y=0;y<CH;y++)for(let x=0;x<CW;x++){px.fill(0);top.fill(0);
  for(const [p,w] of parts){if(w<=0)continue;const [u,v]=warp(target,pts[p],x,y);sample(L[p].body,u,v,px,w);
   const a=(h.ang[p]-ang)*D,c=Math.cos(a),s=Math.sin(a),g=local(h,p)(h.grip[p]),dx=x-grip[0],dy=y-grip[1];sample(L[p].arm,g[0]+dx*c-dy*s,g[1]+dx*s+dy*c,top,w)}
  const k=(y*CW+x)*4,q=1-top[3]/255;for(let t=0;t<4;t++)out[k+t]=top[t]+px[t]*q}
 return out;
}
// Desplazamiento de cada parte en los ciclos de reposo y de paso (en px de lámina).
const sway={
 idle:(n,f)=>{const s=Math.sin(f),l=Math.sin(f-.9),u={tip:[6*l,-6*s],head:[1.4*l,-5*s],hand:[0,-4*l],arm:[1.5*l,-4*l],body:[0,-2.6*s],cape:[-9*l,-5*Math.sin(f-1.6)],hem:[-2.5*l,-1*s]}[n];return u||[0,0]},
 walk:(n,f)=>{const b=-5*Math.cos(2*f),l=Math.sin(2*f-.8);if(n==='footL')return [17*Math.cos(f),-20*Math.max(0,Math.sin(f))];if(n==='footR')return [-17*Math.cos(f),-20*Math.max(0,-Math.sin(f))];
  return {tip:[-7+3*l,b-3*l],head:[3,b],hand:[2+4*Math.sin(f),b*.8],arm:[2-6*Math.sin(f),b*.8],body:[1,b*.8],cape:[-12+5*l,-9+6*l],hem:[-3+3*Math.cos(f),b*.5]}[n]||[0,0]}};
async function hero(id,figs){
 const h=heroes[id],L=await Promise.all([0,1,2].map(p=>layers(h,p,figs[p]))),pts=[0,1,2].map(p=>h.points.map(q=>local(h,p)(q[p+1]))),grips=[0,1,2].map(p=>local(h,p)(h.grip[p])),frames=[];
 for(const c of ['idle','walk'])for(let i=0;i<clips[c];i++){const f=i/clips[c]*Math.PI*2,off=h.points.map(q=>sway[c](q[0],f)),hand=h.points.findIndex(q=>q[0]==='hand');
  frames.push(render(h,L,pts,[[0,1]],pts[0].map((p,k)=>[p[0]+off[k][0]*Q,p[1]+off[k][1]*Q]),[grips[0][0]+off[hand][0]*Q,grips[0][1]+off[hand][1]*Q],h.ang[0]+(c==='idle'?1.8*Math.sin(f-1.1):3*Math.sin(f))))}
 for(const [c,a,b] of [['windup',0,1],['release',1,2],['recover',2,0]])for(let i=0;i<clips[c];i++){const t=(i+1)/clips[c],w=t>.52?1:0; // cambio limpio de pintura a mitad de camino: sin fantasmas
  frames.push(render(h,L,pts,[[a,1-w],[b,w]],pts[a].map((p,k)=>[lerp(p[0],pts[b][k][0],t),lerp(p[1],pts[b][k][1],t)]),[lerp(grips[a][0],grips[b][0],t),lerp(grips[a][1],grips[b][1],t)],lerp(h.ang[a],h.ang[b],t)))}
 const rows=Math.ceil(frames.length/COLS),sheet=Buffer.alloc(CW*COLS*CH*rows*4);
 frames.forEach((f,n)=>{const ox=n%COLS*CW,oy=Math.floor(n/COLS)*CH;for(let y=0;y<CH;y++)for(let x=0;x<CW;x++){const i=(y*CW+x)*4,k=((oy+y)*CW*COLS+ox+x)*4,a=f[i+3];if(a<3)continue;for(let t=0;t<3;t++)sheet[k+t]=Math.max(0,Math.min(255,Math.round(f[i+t]*255/a)));sheet[k+3]=Math.min(255,Math.round(a))}});
 await sharp(sheet,{raw:{width:CW*COLS,height:CH*rows,channels:4}}).webp({quality:84,alphaQuality:90,effort:5}).toFile(path.join(dist,'cartoon-hero-'+id+'.webp'));
 console.log(id,frames.length,'fotogramas',(fs.statSync(path.join(dist,'cartoon-hero-'+id+'.webp')).size/1024|0)+' KB');
}
(async()=>{
 const figs=await figures(path.join(base,'arte','cartoon','08-hero-actions.webp'),3,3,false,[],0,0);
 await Promise.all(Object.keys(heroes).map((id,r)=>hero(id,figs.slice(r*3,r*3+3))));
 let start=0;const index={};for(const c in clips){index[c]=[start,clips[c]];start+=clips[c]}
 fs.writeFileSync(path.join(dist,'cartoon-heroes.json'),JSON.stringify({w:CW,h:CH,ax:AX,ay:AY,cols:COLS,clips:index}));
})().catch(e=>{console.error(e);process.exit(1)});
