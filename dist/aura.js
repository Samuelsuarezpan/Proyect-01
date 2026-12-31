/* La carga del poder va pegada al héroe, para no tener que mirar el botón: una columna a su espalda que se llena con cada
   baja. Llena, parpadea y asoma encima la «A» del botón; mientras usa el poder, se vacía. Pasa al otro lado si no cabe. */
const Aura=(()=>{
 const T=Pocket.tones,TALL=42,OUT=37;let shown=0,side=-1;
 // x, feet: centro y pies del héroe en unidades del tablero; k: puntos por unidad.
 function draw(ctx,x,feet,k,o){
  let v=o.charge;if(!o.now){shown+=(v-shown)*(o.calm?1:.2);if(Math.abs(v-shown)<.005||v<shown-.5)shown=v;v=shown}
  if(x<66)side=1;else if(x>96||o.now)side=-1;
  const px=(c,X,Y,w,h)=>{ctx.fillStyle=c===2?GameplayColor.C.gold:T[c];ctx.fillRect(X,Y,w,h)},h=Math.max(24,Math.round((o.tall||TALL)*k)),X=Math.round((x+side*OUT*(o.now?1.1:1))*k)-4,Y=Math.round((feet-7)*k)-h,on=o.ready&&(o.calm||Math.floor(o.t*5)%2===0),n=Math.round((h-4)*Math.min(1,v));
  ctx.save();ctx.setTransform(1,0,0,1,0,0);
  px(0,X-1,Y,10,h);px(0,X,Y-1,8,h+2);px(3,X,Y+1,8,h-2);px(3,X+1,Y,6,h);px(0,X+1,Y+1,6,h-2);
  if(n>0){px(o.ready&&!on?3:2,X+2,Y+h-2-n,4,n);px(3,X+2,Y+h-2-n,1,n);px(3,X+2,Y+h-2-n,4,1)}
  for(let i=1;i<4;i++)px(0,X+2,Y+Math.round(h*i/4),4,1);
  if(o.ready){const cy=Y-9-(o.calm||!on?0:1),cx=X+4;for(const [r,c] of [[8,0],[7,3],[6,on?0:1]])for(let j=-r;j<=r;j++){const w=Math.round(Math.sqrt((r+.4)*(r+.4)-j*j));px(c,cx-w,cy+j,w*2,1)}
   ['.33.','3..3','3333','3..3','3..3'].forEach((r,j)=>[...r].forEach((t,i)=>{if(t==='3')px(3,cx-4+i*2,cy-5+j*2,2,2)}))}
  ctx.restore()}
 return {draw};
})();
