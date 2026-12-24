/* Recupera los píxeles originales de las láminas Pocket. La rejilla de las láminas no es del todo
   regular, así que se buscan los cortes que mejor siguen los bordes del dibujo y cada casilla toma
   su tono dominante. Así no se pierden contornos, ojos ni símbolos al reducir. */
const sharp=require('sharp'),fs=require('fs'),path=require('path');
const art=path.join(__dirname,'..','arte','pocket'),order=JSON.parse(fs.readFileSync(path.join(__dirname,'..','arte','orden.json'))).laminas;
const tone=(r,g,b)=>{if(r>145&&b>130&&g<r*.55)return -1;const y=(r*54+g*183+b*19)/256;return y<62?0:y<122?1:y<184?2:3};
const keyOf=a=>({hero:'h:',boss:'e:boss-',enemy:'e:',peg:'p:'}[a.tipo]||'i:')+a.id;
function cuts(edge,n,p){ // programación dinámica: pasos de 2 a 6 píxeles, cerca de p, sobre los bordes
 const best=new Float64Array(n+1).fill(-1e9),from=new Int32Array(n+1),mean=edge.reduce((a,b)=>a+b,0)/n||1;best[0]=0;for(let s=1;s<4;s++)best[s]=0,from[s]=-1;from[0]=-1;
 for(let x=2;x<=n;x++)for(let d=2;d<=6&&d<=x;d++){const v=best[x-d]+(edge[x]||0)/mean-1.1*(d-p)**2;if(v>best[x]){best[x]=v;from[x]=x-d}}
 const r=[];let x=n;for(let e=n-3;e<=n;e++)if(best[e]>best[x])x=e;for(;x>=0;x=from[x]){r.unshift(x);if(from[x]<0)break}if(r[0]>0)r.unshift(0);if(r[r.length-1]<n)r.push(n);return r}
async function sheet(name,p,cols,rows,ids){
 const {data,info:{width:W,height:H}}=await sharp(path.join(art,name+'.webp')).removeAlpha().raw().toBuffer({resolveWithObject:true}),out={};
 ids.forEach((id,i)=>{
  const X=Math.round(W*(i%cols)/cols)+1,Y=Math.round(H*Math.floor(i/cols)/rows)+1,cw=Math.floor(W/cols)-2,ch=Math.floor(H/rows)-2,t=new Int8Array(cw*ch);
  for(let y=0;y<ch;y++)for(let x=0;x<cw;x++){const k=((Y+y)*W+X+x)*3;t[y*cw+x]=tone(data[k],data[k+1],data[k+2])}
  // Fuera lo que asoma de la casilla vecina: islas pequeñas pegadas al borde.
  const seen=new Uint8Array(cw*ch),parts=[];for(let s=0;s<t.length;s++){if(seen[s]||t[s]<0)continue;const q=[s];seen[s]=1;let edge=false;for(let f=0;f<q.length;f++){const x=q[f]%cw,y=q[f]/cw|0;if(x<3||y<3||x>cw-4||y>ch-4)edge=true;for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const u=x+a,v=y+b,k=v*cw+u;if(u>=0&&v>=0&&u<cw&&v<ch&&!seen[k]&&t[k]>=0){seen[k]=1;q.push(k)}}}parts.push({q,edge})}
  const big=Math.max(...parts.map(q=>q.q.length));for(const q of parts)if(q.q.length<14||q.edge&&q.q.length<big*.05)for(const k of q.q)t[k]=-1;
  let x0=cw,x1=0,y0=ch,y1=0;for(let y=0;y<ch;y++)for(let x=0;x<cw;x++)if(t[y*cw+x]>=0){x0=Math.min(x0,x);x1=Math.max(x1,x+1);y0=Math.min(y0,y);y1=Math.max(y1,y+1)}
  const w=x1-x0,h=y1-y0,at=(x,y)=>t[(y0+y)*cw+x0+x],ex=new Float64Array(w+1),ey=new Float64Array(h+1);
  for(let y=0;y<h;y++)for(let x=1;x<w;x++)if(at(x,y)!==at(x-1,y))ex[x]++;for(let y=1;y<h;y++)for(let x=0;x<w;x++)if(at(x,y)!==at(x,y-1))ey[y]++;
  const cx=cuts(ex,w,p),cy=cuts(ey,h,p),nw=cx.length-1,nh=cy.length-1,px=new Int8Array(nw*nh);
  for(let j=0;j<nh;j++)for(let k=0;k<nw;k++){const n=[0,0,0,0,0];for(let y=cy[j];y<cy[j+1];y++)for(let x=cx[k];x<cx[k+1];x++)n[at(x,y)+1]+=1;n[1]*=1.25;px[j*nw+k]=n.indexOf(Math.max(...n))-1}
  out[id]={w:nw,h:nh,px}});
 return out}
module.exports=async()=>{const all={};for(const [n,p] of [['01-heroes-jefes',3.2],['02-slimes-goblins',3.5],['03-murcielagos-huesos-orcos',3.4],['04-caballeros-magos',3.4],['05-piezas',4],['06-iconos',4]]){const o=order[n];Object.assign(all,await sheet(n,p,o.columnas,o.filas,o.orden.map(keyOf)))}return all};
