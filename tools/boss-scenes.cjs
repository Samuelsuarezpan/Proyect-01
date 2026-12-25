/* Ilustraciones de llegada de los jefes: una escena de noche por mundo y el jefe en grande, en cuatro tonos.
   Los cuatro primeros salen de la lámina pintada; los nuevos, del dibujo vectorial.
   Uso: node tools/boss-scenes.cjs → dist/pocket-bosses.webp (una columna de escenas de W×H). */
const sharp=require('sharp'),path=require('path'),{raster}=require('./creature-raster.cjs');
const W=272,H=232,P=[[16,44,32],[53,96,59],[139,172,80],[199,217,139]],G=['#000000','#555555','#aaaaaa','#ffffff'];
const order=['frost','tar','breaker','split','tree','lich','lava','yeti'],place={frost:3,yeti:3,tar:0,tree:0,split:1,lich:1,breaker:2,lava:2};
const rnd=s=>()=>((s=s*16807%2147483647)/2147483647);
function scene(w){const r=rnd(77+w),g=[],p=(d,t)=>g.push(`<path d="${d}" fill="${G[t]}"/>`),o=(x,y,q,t)=>g.push(`<circle cx="${x}" cy="${y}" r="${q}" fill="${G[t]}"/>`);
 p(`M0 0H${W}V${H}H0z`,0);for(let i=0;i<46;i++){const a=r()<.2?2:1;p(`M${r()*W|0} ${r()*150|0}h${a}v${a}h-${a}z`,2)}
 for(let i=0;i<18;i++){const a=i*Math.PI/9,b=a+.17;p(`M136 112L${136+Math.cos(a)*300} ${112+Math.sin(a)*300}L${136+Math.cos(b)*300} ${112+Math.sin(b)*300}z`,1)}
 o(136,104,100,1);o(136,104,92,2);
 if(w===0){for(let i=0;i<9;i++){const x=i*34-6+r()*8,h=70+r()*50,q=Math.abs(i-4)<2?.55:1;p(`M${x} 210L${x+17} ${210-h*q*1.5}L${x+34} 210z`,0);p(`M${x+4} 185L${x+17} ${200-h*q*1.6}L${x+30} 185z`,0)}for(const x of [10,38,226,252])p(`M${x} 232V60h12V232zM${x+10} 110l20-16l2 5l-20 20z`,0);for(let i=0;i<8;i++)o(14+r()*244,140+r()*50,1.6,3)}
 if(w===1){for(const x of [-14,206])p(`M${x} 232V74q0-52 40-60q40 8 40 60V232h-14V78q0-34-26-42q-26 8-26 42V232z`,0);for(const [x,h] of [[62,34],[88,24],[172,26],[198,36]])p(`M${x} 214v-${h}q0-12 11-12t11 12v${h}zM${x+9} ${214-h-4}h4v14h-4zM${x+5} ${214-h}h12v4H${x+5}z`,0);for(const x of [26,246]){p(`M${x-4} 176h8v26h-8z`,3);p(`M${x} 156q8 10 0 18q-8-8 0-18z`,3)}}
 if(w===2){p('M-20 220L70 86L92 96L116 82L152 98L176 84L300 220z',0);p('M92 96L116 82L152 98L140 118L128 108L120 150L108 116L98 124z',3);p('M176 84l14 30l8 40l-14-26l-10-20z',2);for(let i=0;i<26;i++){const q=1+r()*2.4;p(`M${r()*W} ${r()*180}h${q}v${q}h-${q}z`,3)}for(const [x,y,q] of [[70,40,16],[52,30,20],[198,34,18],[220,22,22]])o(x,y,q,0)}
 if(w===3){p('M-10 220L50 70L84 130L110 96L150 170L186 60L232 128L250 96L300 220z',0);p('M50 70L68 102L56 112L48 100L38 112L34 108zM186 60L206 92L194 104L184 92L172 106L170 104zM250 96L262 122L252 116L244 122L240 114z',3);for(let i=0;i<60;i++){const q=r()<.3?3:2;p(`M${r()*W|0} ${r()*215|0}h${q}v${q}h-${q}z`,3)}}
 p(`M0 206Q70 192 136 198T272 204V${H}H0z`,0);p('M0 212q70-10 136-8t136 6v4q-70-6-136-6T0 218z',w===3?3:1);
 return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" shape-rendering="crispEdges">${g.join('')}</svg>`}
// Recorta un jefe de la lámina pintada y lo pasa a cuatro tonos con su propio contraste.
async function painted(col,row,size,levels){
 const C=362,{data,info}=await sharp(path.join(__dirname,'..','arte','cartoon','01-heroes-jefes.webp')).extract({left:col*C,top:row*C,width:C,height:C}).removeAlpha().raw().toBuffer({resolveWithObject:true}),n=info.width;
 const bg=(i)=>data[i*3]>235&&data[i*3+1]>225&&data[i*3+2]>200,out=new Uint8Array(n*n),q=[];for(let i=0;i<n;i++)for(const k of [i,i*n,i*n+n-1,(n-1)*n+i])if(bg(k)&&!out[k]){out[k]=1;q.push(k)}
 while(q.length){const k=q.pop(),x=k%n,y=k/n|0;for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const X=x+a,Y=y+b,j=Y*n+X;if(X>=0&&Y>=0&&X<n&&Y<n&&!out[j]&&bg(j)){out[j]=1;q.push(j)}}}
 const seen=new Uint8Array(n*n);let best=[];for(let i=0;i<n*n;i++){if(out[i]||seen[i])continue;const c=[i];seen[i]=1;for(let f=0;f<c.length;f++){const x=c[f]%n,y=c[f]/n|0;for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const X=x+a,Y=y+b,j=Y*n+X;if(X>=0&&Y>=0&&X<n&&Y<n&&!out[j]&&!seen[j]){seen[j]=1;c.push(j)}}}if(c.length>best.length)best=c}
 const inn=new Uint8Array(n*n);for(const k of best)inn[k]=1;let x0=n,x1=0,y0=n,y1=0;for(const k of best){const x=k%n,y=k/n|0;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
 const z=size/Math.max(x1-x0+1,y1-y0+1),w=Math.round((x1-x0+1)*z),h=Math.round((y1-y0+1)*z),L=new Float32Array(w*h).fill(-1);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){let s=0,c=0,m=0;for(let v=Math.floor(y0+y/z);v<y0+(y+1)/z;v++)for(let u=Math.floor(x0+x/z);u<x0+(x+1)/z;u++){m++;const k=v*n+u;if(!inn[k])continue;c++;s+=data[k*3]*.3+data[k*3+1]*.59+data[k*3+2]*.11}if(c>m*.5)L[y*w+x]=s/c}
 const px=new Int8Array(w*h).fill(-1);for(let i=0;i<w*h;i++)if(L[i]>=0){px[i]=L[i]<levels[0]?0:L[i]<levels[1]?1:L[i]<levels[2]?2:3}
 for(let r=0;r<2;r++){const o=px.slice();for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const t=o[y*w+x];if(t<0)continue;const n8=[];for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)if(a||b)n8.push(o[(y+a)*w+x+b]);if(n8.filter(v=>v===t).length<2){const c=[0,0,0,0];n8.forEach(v=>v>=0&&c[v]++);px[y*w+x]=c.indexOf(Math.max(...c))}}}
 return {w,h,px}}
(async()=>{
 const buf=Buffer.alloc(W*H*order.length*3),src={frost:()=>painted(3,0,214,[52,112,176]),tar:()=>painted(0,1,206,[56,120,168]),breaker:()=>painted(1,1,214,[44,82,150]),split:()=>painted(2,1,216,[42,70,130])};
 for(const [n,id] of order.entries()){
  const {data}=await sharp(Buffer.from(scene(place[id]))).removeAlpha().raw().toBuffer({resolveWithObject:true}),t=new Int8Array(W*H);for(let i=0;i<W*H;i++)t[i]=Math.round(data[i*3]/85);
  const s=src[id]?await src[id]():await raster('boss-'+id,206),X=(W-s.w)>>1,Y=H-8-s.h,at=(x,y)=>x<0||y<0||x>=s.w||y>=s.h?-1:s.px[y*s.w+x];
  // Halo claro de 2 px: la figura salta del fondo.
  for(let y=-3;y<s.h+3;y++)for(let x=-3;x<s.w+3;x++){let v=at(x,y);if(v<0)for(let a=-2;a<3&&v<0;a++)for(let b=-2;b<3;b++)if(a*a+b*b<6&&at(x+a,y+b)>=0){v=3;break}if(v>=0&&X+x>=0&&X+x<W&&Y+y>=0&&Y+y<H)t[(Y+y)*W+X+x]=v}
  for(let i=0;i<W*H;i++)P[t[i]].forEach((v,c)=>buf[(n*W*H+i)*3+c]=v)}
 await sharp(buf,{raw:{width:W,height:H*order.length,channels:3}}).webp({lossless:true,effort:6}).toFile(path.join(__dirname,'..','dist','pocket-bosses.webp'));console.log('escenas',order.length)
})().catch(e=>{console.error(e);process.exit(1)});
