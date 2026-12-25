/* Retrato del mago para «Elige héroe» y su icono. Lleva lo del dibujo de referencia (sombrero de seta enroscado
   con lunares, ala inclinada, nariz redonda y bigote que se riza), pero visto de cerca para que se lea la cara.
   Las formas están en una cuadrícula de 112 y se pintan directamente al tamaño pedido: nunca se reescala. */
module.exports=function mago(N){
 const s=N/112,o=new Int8Array(N*N).fill(-1),line=Math.max(1,Math.round(2.6*s)),big=N>50,mid=N>20;
 const smooth=p=>{const q=[];for(let i=0;i<p.length;i++){const [a,b,c,d]=[-1,0,1,2].map(k=>p[(i+k+p.length)%p.length]);for(let t=0;t<1;t+=.1)q.push([0,1].map(j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t)))}return q};
 const mask=p=>{const m=new Uint8Array(N*N);for(let y=0;y<N;y++)for(let x=0;x<N;x++){const X=(x+.5)/s,Y=(y+.5)/s;let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const [a,b]=p[i],[u,v]=p[j];if(b>Y!==v>Y&&X<(u-a)*(Y-b)/(v-b)+a)c=!c}m[y*N+x]=c?1:0}return m};
 const put=(m,t,edge=line,clip)=>{if(edge)for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(!m[y*N+x]){let n=false;for(let j=-edge;j<=edge&&!n;j++)for(let i=-edge;i<=edge;i++)if(i*i+j*j<=edge*edge+(edge>1?1:0)&&x+i>=0&&y+j>=0&&x+i<N&&y+j<N&&m[(y+j)*N+x+i]){n=true;break}if(n&&(!clip||clip[y*N+x]))o[y*N+x]=0}for(let i=0;i<m.length;i++)if(m[i]&&(!clip||clip[i]))o[i]=t;return m};
 const blob=(p,t,e,c)=>put(mask(smooth(p)),t,e,c),oval=(x,y,a,b,t,e,c,r=0)=>put(mask(Array.from({length:40},(_,i)=>{const A=i*Math.PI/20,u=Math.cos(A)*a,v=Math.sin(A)*b;return [x+u*Math.cos(r)-v*Math.sin(r),y+u*Math.sin(r)+v*Math.cos(r)]})),t,e,c);
 // Trazo que se afina: puntos [x,y,grosor].
 const stroke=(p,t,e=line,c)=>{const m=new Uint8Array(N*N),q=[];for(let i=0;i+1<p.length;i++){const [a,b,k,d]=[-1,0,1,2].map(j=>p[Math.max(0,Math.min(p.length-1,i+j))]);for(let u=0;u<1;u+=.04)q.push([0,1,2].map(j=>.5*(2*b[j]+(k[j]-a[j])*u+(2*a[j]-5*b[j]+4*k[j]-d[j])*u*u+(3*b[j]-a[j]-3*k[j]+d[j])*u*u*u)))}
  for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(q.some(([a,b,r])=>Math.hypot((x+.5)/s-a,(y+.5)/s-b)<=Math.max(r,.5/s)))m[y*N+x]=1;return put(m,t,e,c)};
 // Punta enroscada del sombrero.
 const tail=stroke([[50,8,10],[36,4,8],[21,5,7],[11,14,5.6],[9,27,4.8],[16,37,4],[26,34,3.2],[26,26,2.4],[21,25,1.8]],2);
 if(big)stroke([[44,14,4],[32,9,3],[20,12,2.2],[13,20,1.6],[12,28,1.2]],1,0,tail);
 // Setas que crecen en la copa.
 if(mid){stroke([[85,20,3],[88,10,3]],3);blob([[75,12],[78,4],[87,1],[96,5],[98,12],[87,14]],2);if(big)stroke([[80,7,1.6],[86,4,1.8]],3,0)}
 // Copa.
 const cone=blob([[10,60],[27,44],[36,28],[35,10],[46,-4],[62,-2],[79,12],[93,26],[100,36],[60,52]],2);
 if(big)blob([[12,62],[28,46],[37,28],[35,8],[41,8],[45,26],[39,42],[27,58]],1,0,cone);
 blob([[52,6],[60,3],[68,8],[68,16],[60,20],[52,15]],3,line,cone);blob([[74,23],[81,19],[89,26],[86,33],[76,32]],3,line,cone);
 blob([[47,31],[54,27],[62,32],[59,39],[50,40]],3,line,cone);if(mid)blob([[24,50],[30,45],[36,48],[33,54],[26,56]],3,line,cone);
 // Cara y barba.
 const face=blob([[20,62],[60,50],[100,38],[105,58],[102,80],[80,96],[44,98],[22,88]],2);
 blob([[10,58],[60,44],[108,28],[108,42],[64,57],[22,71]],1,0,face);
 blob([[24,80],[34,88],[60,86],[84,82],[102,74],[106,90],[100,112],[96,126],[24,126],[18,104]],3);
 if(big)for(const p of [[[36,104,1],[40,112,1.2]],[[54,104,1],[56,112,1.2]],[[72,102,1],[72,112,1.2]],[[88,98,1],[86,112,1.2]]])stroke(p,2,0);
 // Ojos mirando a la derecha.
 for(const [x,y,a,b] of [[46,67,10,11.5],[80,59,10,11.5]]){const m=oval(x,y,a,b,3);oval(x+3.4,y+1.5,4.6,6.4,0,0,m);if(big)oval(x+5,y-1.6,1.7,2,3,0,m)}
 // Bigote de dos guías: una se enrosca a la izquierda y la otra sube a la derecha, como en el dibujo.
 const L=stroke([[63,92,6],[50,94,7.5],[35,95,6.5],[22,100,5],[12,97,3.4],[10,88,2.4],[16,85,1.8]],3),R=stroke([[69,91,6],[82,90,7],[94,94,5.4],[103,90,3.6],[104,81,2.4],[98,79,1.8]],3);
 if(big){stroke([[62,97,2],[50,100,2.2],[36,100,2],[24,104,1.6]],2,0,L);stroke([[72,96,2],[84,95.5,2.2],[95,98,1.6]],2,0,R)}
 // Nariz.
 const n=oval(65,79,9.5,8.5,2);blob([[58,78],[61,73],[68,72],[69,77],[63,80]],3,0,n);
 // Ala del sombrero, inclinada, con el borde claro.
 const brim=stroke([[6,61,3.6],[34,54,5],[64,44,5.6],[92,33,5],[106,26,3.4]],3);stroke([[4,57,2.6],[34,49,3.4],[62,39,3.8],[90,28,3.4],[105,22,2.6]],2,0,brim);
 // Los huecos cerrados se quedan oscuros, sin borde claro por dentro.
 const out=new Uint8Array(N*N),q=[];for(let i=0;i<N;i++)q.push(i,(N-1)*N+i,i*N,i*N+N-1);while(q.length){const i=q.pop();if(out[i]||o[i]>=0)continue;out[i]=1;const x=i%N,y=i/N|0;if(x)q.push(i-1);if(x<N-1)q.push(i+1);if(y)q.push(i-N);if(y<N-1)q.push(i+N)}for(let i=0;i<o.length;i++)if(o[i]<0&&!out[i])o[i]=0;
 return o}
