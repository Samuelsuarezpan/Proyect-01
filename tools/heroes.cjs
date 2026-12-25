/* Héroes a partir de arte/heroes/*.txt: el dibujo de referencia, píxel a píxel (0-3 tonos, '.' hueco).
   Nada se redibuja ni se reescala: el cuerpo respira quitando filas lisas y báculo, orbe, arco y martillo son
   trozos del propio dibujo que se mueven enteros. 24 fotogramas de reposo y 26 de ataque (3-6 carga, 7-11 golpe, 12-15 vuelta). */
const fs=require('fs'),path=require('path'),{abs,max,min,sin,PI}=Math,dir=path.join(__dirname,'..','arte','heroes');
const map=id=>{const r=fs.readFileSync(path.join(dir,id+'.txt'),'utf8').trimEnd().split('\n');return {w:r[0].length,h:r.length,px:Int8Array.from(r.join(''),c=>c==='.'?-1:+c)}};
// Piezas sueltas: qué puntos del dibujo son suyos.
const spec={
 normal:{cx:24,parts:{orb:(x,y)=>x>=40&&y<23,staff:(x,y)=>x>=39&&y>=23&&y<45&&!(x<40&&y>36&&y<39)}},
 rapid:{cx:27,parts:{drops:(x,y)=>x>=44&&x<51&&y>20&&y<31&&!(x<46&&y<27&&y>25),bow:(x,y)=>x>=46&&(y<21||x>50||y>30)||x>=40&&y>=44}},
 impact:{cx:27,parts:{hammer:(x,y)=>x>=42&&y>=25&&y<48&&!(x<44&&y>41)}}};
const lerp=(k,f)=>{for(let i=1;i<k.length;i++)if(f<=k[i][0]){const [a,u]=k[i-1],[b,v]=k[i],t=(f-a)/(b-a);return u+(v-u)*t*t*(3-2*t)}return k[k.length-1][1]};
function cast(id,{master,pose}){
 const s=map(id),{cx,parts}=spec[id],C=112,B=98,body={...s,px:s.px.slice()},P={};
 for(const [n,own] of Object.entries(parts)){const l=P[n]=[];for(let y=0;y<s.h;y++)for(let x=0;x<s.w;x++)if(s.px[y*s.w+x]>=0&&own(x,y)){l.push([x-cx,y-s.h,s.px[y*s.w+x]]);body.px[y*s.w+x]=-1}}
 // Lo que asoma del cuerpo al apartarse la pieza: manga del pícaro y mango del martillo.
 const fill=(x0,x1,rows)=>rows.forEach(([y,t])=>{for(let x=x0;x<=x1;x++)body.px[y*s.w+x]=t});
 if(id==='rapid')fill(42,48,[[39,0],[40,2],[41,0]]);
 const m=master(body,{exact:cx,face:[.3,.8]}),frames=[];
 const make=({q=0,shift,lift=0,at={},extra})=>{const out=pose(m,C,B,{q,shift,lift}),dot=(x,y,t)=>{x+=C/2;y+=B;if(x>=0&&y>=0&&x<C&&y<C&&t>=0)out[y*C+x]=t};
  for(const n of Object.keys(P)){const a=at[n]||[0,0];if(a)for(const [x,y,t] of P[n])if(!a[2]||Math.hypot(x-(44-cx),y+s.h-18)<=a[2])dot(x+Math.round(a[0]),y+Math.round(a[1]),t)}
  extra&&extra(dot);frames.push(out)};
 const wave=(f,d=0)=>sin(2*PI*(f-d)),star=(dot,x,y,r)=>{for(let i=-r;i<=r;i++){dot(x+i,y,3);dot(x,y+i,3)}for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)dot(x+i,y+j,3)};
 for(let n=0;n<24;n++){const f=n/24,q=.7+.8*wave(f),d=Math.round(q);
  make(id==='normal'?{q,at:{orb:[0,-1.4*wave(f,.2)],staff:[0,d>1?1:0]}}:id==='rapid'?{q,at:{drops:[0,1.4*wave(f*2%1,.1)],bow:[0,d>1?1:0]}}:{q,at:{hammer:[0,d>1?1:0]}})}
 for(let n=0;n<26;n++){const p=3+n/2;
  if(id==='normal'){ // Alza báculo y orbe, los baja de golpe y el orbe sale disparado; luego vuelve a formarse.
   const y=lerp([[3,0],[6,-6],[7,-6],[8.5,3],[11,2],[15.5,0]],p),lean=lerp([[3,0],[6,-2],[7,-2],[8.5,3],[11,2],[15.5,0]],p),q=lerp([[3,1],[6,-1],[8.5,4],[11,2],[15.5,1]],p),o=p<8?[lean/2,y,0]:p<12?null:[0,0,1+(p-12)*3.2];
   make({q,shift:u=>u>.7?lean:u>.35?lean/2:0,at:{staff:[max(0,lean/2),y],orb:o},extra:dot=>{if(p>=8&&p<9.5)star(dot,20,-s.h+20,p<8.5?5:p<9?4:2)}})}
  else if(id==='rapid'){ // Se echa atrás tensando, suelta y da un respingo; la flecha es la del carcaj.
   const lean=lerp([[3,0],[6,-3],[7,-3],[8,2],[10,1],[15.5,0]],p),bow=lerp([[3,0],[6,1],[7,1],[8,-1],[10,0],[15.5,0]],p),q=lerp([[3,1],[6,2],[8,-1],[10,1],[15.5,1]],p),tip=p<7.5?lerp([[3,18],[6,27],[7.5,27]],p):27+(p-7.5)*14;
   make({q,shift:u=>u>.62?lean:u>.4?lean/2:0,at:{bow:[bow,0],drops:[lean+(p>7&&p<10?2:0),p>7&&p<10?-2:0]},extra:dot=>{if(p<4||p>8.6)return;const y=-s.h+36,L=16;for(let i=0;i<=L;i++){const x=Math.round(tip)-i;for(const v of [-1,1])dot(x,y+v,0);dot(x,y,3)}for(const [a,b] of [[0,0],[1,1],[2,2],[3,2]])for(let v=-b-1;v<=b+1;v++)dot(Math.round(tip)+4-a-1,y+v,abs(v)>b?0:3);dot(Math.round(tip)+4,y,0)}})}
  else{ // Levanta la cabeza del martillo y la deja caer: se aplasta y salta el polvo.
   const y=lerp([[3,0],[6,-10],[7,-10],[8,9],[10,9],[13,1],[15.5,0]],p),q=lerp([[3,1],[6,-2],[7,-2],[8,5],[10,3],[15.5,1]],p),lean=lerp([[3,0],[6,-2],[7,-2],[8,2],[10,1],[15.5,0]],p);
   make({q,shift:u=>u>.55?lean:0,at:{hammer:[lean>0?lean:0,y]},extra:dot=>{if(p<8||p>10.5)return;const r=(p-8)*3;for(const [a,b,z] of [[34,-3,3],[12,-2,2],[38,-8,2]]){const X=Math.round(a+(a>20?r:-r)),Y=Math.round(b-r*.6),R=max(1,z-(p-8)*.7);for(let i=-4;i<5;i++)for(let j=-4;j<5;j++){const d=Math.hypot(i,j);if(d<=R+1)dot(X+i,Y+j,d<=R?3:0)}}}})}}
 return {C,B,frames,w:s.w,h:s.h}}
/* Cara en grande: un recorte del mismo dibujo al triple con Scale3x, que afina los escalones y deja 1 punto = 1 píxel. */
// Alrededor de la cara se dejan fuera los objetos (báculo, orbe, arco, carcaj) y los puntos sueltos.
const crop={normal:[4,9],rapid:[23,5],impact:[8,5]},skip={normal:(x,y)=>x>=39&&y<45||x>=26&&y<15&&x-y>17,rapid:(x,y)=>spec.rapid.parts.drops(x,y)||spec.rapid.parts.bow(x,y)||x<24&&y>14&&y<29,impact:()=>false};
function bust(id){const s=map(id),p=s.px;for(let i=0;i<p.length;i++)if(skip[id](i%s.w,i/s.w|0))p[i]=-1;if(id==='impact')return s;const o=p.slice();
 for(let y=1;y<s.h-1;y++)for(let x=1;x<s.w-1;x++){const i=y*s.w+x,N=[i-1,i+1,i-s.w,i+s.w];if(o[i]<0)continue;if(N.some(k=>o[k]<0)){p[i]=0;continue}if(o[i]===0||o[i]===3||N.some(k=>o[k]===o[i]))continue;const c=[0,0,0,0];for(const k of N)c[o[k]]++;p[i]=c.indexOf(max(...c))}
 return s}
function face(id,N,rays){
 const s=bust(id),[X,Y]=crop[id],g=(x,y)=>x<0||y<0||x>=s.w||y>=s.h?-1:s.px[y*s.w+x],k=N>50?3:1,o=new Int8Array(N*N).fill(-1);
 if(k===3)for(let y=0;y<N;y++)for(let x=0;x<N;x++){const a=X+(x/3|0),b=Y+(y/3|0),[A,U,C2,D,E,F,G,H,I]=[-1,0,1].flatMap(j=>[-1,0,1].map(i=>g(a+i,b+j)));let v=E;
   if(U!==H&&D!==F)v=[D===U?D:E,(D===U&&E!==C2)||(U===F&&E!==A)?U:E,U===F?F:E,(D===U&&E!==G)||(D===H&&E!==A)?D:E,E,(U===F&&E!==I)||(H===F&&E!==C2)?F:E,D===H?D:E,(D===H&&E!==I)||(H===F&&E!==G)?H:E,H===F?F:E][(y%3)*3+x%3];o[y*N+x]=v}
 else if(N===36)for(let y=0;y<N;y++)for(let x=0;x<N;x++)o[y*N+x]=g(X+x,Y+y);
 else for(let y=0;y<N;y++)for(let x=0;x<N;x++){const c=[0,0,0,0];let e=0;for(let j=0;j<2;j++)for(let i=0;i<2;i++){const t=g(X+x*2+i,Y+y*2+j);if(t<0)e++;else c[t]++}o[y*N+x]=e>2?-1:c.indexOf(max(...c))}
 if(id==='normal')o.set(require('./mago.cjs')(N)); // El mago tiene retrato propio.
 const p=o.slice(),h=N>50?2:1;for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(p[y*N+x]<0){let near=false;for(let i=-h;i<=h&&!near;i++)for(let j=-h;j<=h;j++)if(i*i+j*j<(h>1?6:2)&&x+j>=0&&y+i>=0&&x+j<N&&y+i<N&&p[(y+i)*N+x+j]>=0){near=true;break}
  o[y*N+x]=near?3:rays&&((Math.atan2(y-N*.55,x-N/2)/(PI/8)%2)+2)%2<1?1:0}
 if(k===3&&id==='rapid')for(const [cx,cy,R] of [[84,50,4],[80,70,4]])for(let y=-R*2;y<=R;y++)for(let x=-R;x<=R;x++)if(y<0?abs(x)<=R*(1+y/(R*2)):x*x+y*y<=R*R+1)o[(cy+y)*N+cx+x]=x+y>R?2:3;
 return o}
module.exports={cast,face,map};
