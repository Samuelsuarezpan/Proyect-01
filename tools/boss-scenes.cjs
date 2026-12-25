/* Ilustraciones de llegada de los jefes: una escena de noche por mundo y, aparte, el jefe en grande con su
   ciclo de 12 fotogramas, redibujado desde arte/pocket-refresh al mismo píxel que el resto.
   Uso: node tools/boss-scenes.cjs → dist/pocket-bosses.webp */
const sharp=require('sharp'),path=require('path');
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
(async()=>{
 const {prep,draw,M,of,soft,halo}=require('./cast-frames.cjs'),src=path.join(__dirname,'..','arte','pocket-refresh'),spec=JSON.parse(require('fs').readFileSync(path.join(src,'index.json'))).entries;
 const N=12,C=236,B=226,TW=W+N*C,TH=C*order.length,buf=Buffer.alloc(TW*TH*4),put=(x,y,t)=>{const o=(y*TW+x)*4;P[t].forEach((v,c)=>buf[o+c]=v);buf[o+3]=255};
 const sheet=await sharp(path.join(src,'05-bosses.png')).ensureAlpha().raw().toBuffer({resolveWithObject:true}),tone=(r,g,b)=>{const y=(r*54+g*183+b*19)/256;return y<62?0:y<122?1:y<184?2:3};
 for(const [i,id] of order.entries()){
  const {data}=await sharp(Buffer.from(scene(place[id]))).removeAlpha().raw().toBuffer({resolveWithObject:true});for(let k=0;k<W*H;k++)put(k%W,i*C+(k/W|0),Math.round(data[k*3]/85));
  // El jefe, al doble de alto que en la partida pero redibujado: mismo píxel, contorno de 2 y halo claro de 2.
  const e=spec['e:boss-'+id],c=e.content,w=c.width/2,h=c.height/2,px=new Int8Array(w*h).fill(-1);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const k=((e.y+c.y+y*2)*sheet.info.width+e.x+c.x+x*2)*4;if(sheet.data[k+3]>127)px[y*w+x]=tone(sheet.data[k],sheet.data[k+1],sheet.data[k+2])}
  const s=prep({w,h,px}),m=M[of('boss-'+id)],a=(soft['boss-'+id]||1)*.8;for(let n=0;n<N;n++){const p=halo(halo(draw(s,C,B,(x,y)=>{const q=m(x,y,n/N,a);return [x+(q[0]-x)*.7,y+(q[1]-y)*.7]},{k:2,line:1}),C),C);p.forEach((t,k)=>{if(t>=0)put(W+n*C+k%C,i*C+(k/C|0),t)})}}
 const out=path.join(__dirname,'..','dist','pocket-bosses.webp');await sharp(buf,{raw:{width:TW,height:TH,channels:4}}).webp({lossless:true,effort:4}).toFile(out);console.log('escenas',order.length,TW+'x'+TH,require('fs').statSync(out).size)
})().catch(e=>{console.error(e);process.exit(1)});
