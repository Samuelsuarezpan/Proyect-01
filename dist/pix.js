/* Dibujo a píxel por código: formas sin suavizado en cuatro tonos, con contorno oscuro. Lo usan el dibujo PROVISIONAL de
   Oliver (oliver.js), el jefe secreto (boss-forgotten.js) y las ilustraciones de la historia (scenes-art.js).
   `s` es la escala: las medidas se escriben a tamaño 1 y se redondean al pintar. */
const Pix=(()=>{
 const T=['#102c20','#35603b','#8bac50','#c7d98b'],RGB=T.map(c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)));
 function make(w,h,paint,o={}){
  const s=o.s||1,W=Math.ceil(w*s),H=Math.ceil(h*s),a=new Int8Array(W*H).fill(-1),set=(x,y,c)=>{if(x>=0&&y>=0&&x<W&&y<H)a[y*W+x]=c},R=Math.round;
  const q={
   y0:0,r(x,y,w,h,c){y+=q.y0;for(let Y=R(y*s);Y<R((y+h)*s);Y++)for(let X=R(x*s);X<R((x+w)*s);X++)set(X,Y,c)},
   e(x,y,rx,ry,c,top=-9,low=9){y+=q.y0;x*=s;y*=s;rx*=s;ry*=s;for(let Y=Math.floor(y-ry);Y<=y+ry;Y++)for(let X=Math.floor(x-rx);X<=x+rx;X++){const v=(Y+.5-y)/ry;if(v>=top&&v<=low&&((X+.5-x)/rx)**2+v*v<=1)set(X,Y,c)}},
   p(pts,c){pts=pts.map(([x,y])=>[x*s,(y+q.y0)*s]);const ys=pts.map(q=>q[1]);for(let Y=Math.floor(Math.min(...ys));Y<=Math.max(...ys);Y++){const xs=[];for(let i=0;i<pts.length;i++){const [x1,y1]=pts[i],[x2,y2]=pts[(i+1)%pts.length],v=Y+.5;if((y1<=v)!==(y2<=v))xs.push(x1+(v-y1)/(y2-y1)*(x2-x1))}xs.sort((a,b)=>a-b);for(let i=0;i+1<xs.length;i+=2)for(let X=R(xs[i]);X<R(xs[i+1]);X++)set(X,Y,c)}},
   l(x1,y1,x2,y2,w,c){const d=Math.hypot(x2-x1,y2-y1)||1,nx=-(y2-y1)/d*w/2,ny=(x2-x1)/d*w/2;q.p([[x1+nx,y1+ny],[x2+nx,y2+ny],[x2-nx,y2-ny],[x1-nx,y1-ny]],c)},
   erase(f){for(let Y=0;Y<H;Y++)for(let X=0;X<W;X++)if(f(X/s,Y/s))a[Y*W+X]=-1}};
  paint(q);
  // Contorno oscuro y, con `halo`, otro claro por fuera, como en los héroes.
  let b=a;for(const c of [o.line===0?null:o.edge??0,o.halo?3:null]){if(c===null)continue;const a=b;b=a.slice();for(let Y=0;Y<H;Y++)for(let X=0;X<W;X++)if(a[Y*W+X]<0&&((X&&a[Y*W+X-1]>=0)||(X<W-1&&a[Y*W+X+1]>=0)||(Y&&a[(Y-1)*W+X]>=0)||(Y<H-1&&a[(Y+1)*W+X]>=0)))b[Y*W+X]=c}
  const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d',{willReadFrequently:true}),d=g.createImageData(W,H);
  for(let i=0;i<b.length;i++)if(b[i]>=0){const k=RGB[o.flat!==undefined?o.flat:b[i]];d.data[i*4]=k[0];d.data[i*4+1]=k[1];d.data[i*4+2]=k[2];d.data[i*4+3]=255}
  g.putImageData(d,0,0);return c}
 return {T,make};
})();
