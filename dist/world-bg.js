/* Suelo ilustrado: cada mundo se dibuja una vez con trazos (nítido en cualquier pantalla) y se
   repite sin costura mientras avanza. Encima van unas pocas piezas animadas. Solo es visual. */
window.WorldBG=(()=>{
 const W=402,T=804,TAU=Math.PI*2,tiles={};let dpr=0,noise=0;
 const seed=n=>{const v=Math.sin(n*127.1+noise)*43758.5453;return v-Math.floor(v)};
 const mix=(a,b,k)=>{const p=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),A=p(a),B=p(b);return '#'+A.map((v,i)=>Math.round(v+(B[i]-v)*k).toString(16).padStart(2,'0')).join('')};
 function canvas(w,h){const c=document.createElement('canvas');c.width=Math.ceil(w*dpr);c.height=Math.ceil(h*dpr);const g=c.getContext('2d');g.scale(c.width/w,c.height/h);g.lineJoin=g.lineCap='round';return [c,g]}
 const poly=(g,p)=>{g.beginPath();for(const [x,y] of p)g.lineTo(x,y);g.closePath()};
 // Forma con contorno, cara clara y canto oscuro abajo: el mismo acabado de los personajes.
 function solid(g,p,face,side,line,lip=4,width=2.4){
  poly(g,p);g.fillStyle=side;g.fill();g.save();poly(g,p);g.clip();g.translate(0,-lip);poly(g,p);g.fillStyle=face;g.fill();g.restore();poly(g,p);g.strokeStyle=line;g.lineWidth=width;g.stroke()}
 const wrap=(g,f)=>{for(const d of [-T,0,T]){g.save();g.translate(0,d);f();g.restore()}};
 const dot=(g,x,y,r,c,ry=r)=>{g.beginPath();g.ellipse(x,y,r,ry,0,0,TAU);g.fillStyle=c;g.fill()};
 const blob=(x,y,r,n,wob=.2,flat=1,k=9)=>Array.from({length:k},(_,i)=>{const a=i/k*TAU,q=r*(1-wob+2*wob*seed(n+i));return [x+Math.cos(a)*q,y+Math.sin(a)*q*flat]});
 function curve(g,p){g.beginPath();p.forEach((a,i)=>{const b=p[(i+1)%p.length],m=[(a[0]+b[0])/2,(a[1]+b[1])/2];if(!i){const z=p.at(-1);g.moveTo((z[0]+a[0])/2,(z[1]+a[1])/2)}g.quadraticCurveTo(a[0],a[1],m[0],m[1])});g.closePath()}
 const rock=(g,x,y,r,n,c)=>solid(g,blob(x,y,r,n,.16,.8,7),c[0],c[1],c[2],r*.45);
 // Placas irregulares (Voronoi que encaja arriba y abajo). Cada lado recuerda a su vecina.
 function plates(cols,rows,jit,gap){
  const s=[],cw=W/cols,ch=T/rows;for(let r=-2;r<rows+2;r++)for(let c=-1;c<=cols;c++){const m=(r+rows)%rows,id=m*50+c+1;s.push({id,r,x:(c+.5+(m%2?.25:-.25)+(seed(id)-.5)*jit)*cw,y:(r+.5+(seed(id+500)-.5)*jit)*ch})}
  return s.map(a=>{let p=[[a.x-300,a.y-300],[a.x+300,a.y-300],[a.x+300,a.y+300],[a.x-300,a.y+300]].map(q=>({q,to:null}));
   for(const b of s){if(a===b)continue;const dx=b.x-a.x,dy=b.y-a.y,l=Math.hypot(dx,dy);if(l>330)continue;const nx=dx/l,ny=dy/l,mx=(a.x+b.x)/2,my=(a.y+b.y)/2,off=l/2-gap(a,b,mx,my),out=[];
    for(let i=0;i<p.length;i++){const u=p[i],v=p[(i+1)%p.length],du=(u.q[0]-a.x)*nx+(u.q[1]-a.y)*ny-off,dv=(v.q[0]-a.x)*nx+(v.q[1]-a.y)*ny-off;if(du<=0)out.push(u);if(du*dv<0){const t=du/(du-dv),q=[u.q[0]+(v.q[0]-u.q[0])*t,u.q[1]+(v.q[1]-u.q[1])*t];out.push({q,to:du<=0?b:u.to})}}
    p=out;if(p.length<3)break}
   return {id:a.id,x:a.x,y:a.y,p:p.map(v=>v.q)}}).filter(a=>a.p.length>2&&a.y>-160&&a.y<T+160)}
 const chip=(p,n,q=.16)=>p.flatMap((b,i)=>{const a=p.at(i-1),c=p[(i+1)%p.length];return [[b[0]+(a[0]-b[0])*q,b[1]+(a[1]-b[1])*q],[b[0]+(c[0]-b[0])*q,b[1]+(c[1]-b[1])*q]]});
 const crack=(g,x,y,n,c)=>{g.strokeStyle=c;g.lineWidth=2.2;g.beginPath();g.moveTo(x,y);for(let i=0;i<3;i++)g.lineTo(x+=(seed(n+i)-.5)*22,y+=8+seed(n+i+5)*9);g.stroke()};
 const pathX=y=>201+78*Math.sin(y/T*TAU)+16*Math.sin(y/T*TAU*3);
 const paint=[
  g=>{ // Bosque: claros de hierba, camino con piedras, arbustos y setas en los bordes
   g.fillStyle='#4a7443';g.fillRect(0,0,W,T);
   wrap(g,()=>{for(let i=0;i<16;i++){curve(g,blob(seed(i)*W,seed(i+40)*T,46+seed(i+80)*46,i*20,.22,.62));g.fillStyle=i%2?'#52804a':'#436b3e';g.fill()}
    const way=(w,c,dy=0)=>{g.beginPath();for(let y=-60;y<=T+60;y+=12)g.lineTo(pathX(y),y+dy);g.lineWidth=w;g.strokeStyle=c;g.lineCap='butt';g.stroke();g.lineCap='round'};way(92,'#33502f');way(86,'#6f573f');way(80,'#8a6f4f',-3);way(50,'#947957',-3)});
   wrap(g,()=>{for(let i=0;i<30;i++){const y=i/30*T+seed(i)*14,x=pathX(y)+(seed(i+7)-.5)*62;if(i%4===0)rock(g,x,y,5+seed(i+3)*4,i*9,['#a08a6c','#77634c','#5a4736']);else dot(g,x,y,3+seed(i+11)*4,'#7d6447',2+seed(i+11)*2)}
    const bush=(x,y,k,n)=>{const p=blob(x,y,30*k,n,.14,.82,10);curve(g,p);g.fillStyle='#2c4c33';g.fill();g.save();curve(g,p);g.clip();dot(g,x-2*k,y-6*k,27*k,'#3a6440',22*k);dot(g,x-8*k,y-13*k,14*k,'#477a4a',9*k);g.restore();curve(g,p);g.strokeStyle='#213a2b';g.lineWidth=2.6;g.stroke()};
    [[8,70,1.1],[396,150,1.2],[386,206,.8],[4,318,.9],[398,420,1.1],[14,520,1.25],[56,560,.7],[392,640,1.2],[6,742,1]].forEach(([x,y,k],i)=>bush(x,y,k,i*31));
    [[52,96],[352,452],[66,528],[348,676]].forEach(([x,y],i)=>{g.fillStyle='#d9c7a2';g.strokeStyle='#33302e';g.lineWidth=2;g.beginPath();g.roundRect(x-3,y-2,6,10,2);g.fill();g.stroke();g.beginPath();g.arc(x,y,9,Math.PI,0);g.closePath();g.fillStyle=i%2?'#5f8f9c':'#a3524a';g.fill();g.stroke();dot(g,x-3,y-4,1.7,'#e6dcc2');dot(g,x+4,y-3,1.3,'#e6dcc2')});
    [[330,40],[76,200],[60,410],[340,330],[90,690]].forEach(([x,y],i)=>rock(g,x,y,11+i%3*3,i*13+4,['#7c8578','#5b6660','#34433c']))});
  },
  g=>{ // Cripta: losas desiguales con canto, grietas, musgo y un círculo de runas
   g.fillStyle='#2b2542';g.fillRect(0,0,W,T);const H=T/12;
   wrap(g,()=>{for(let r=0;r<12;r++){let x=-10-seed(r)*50,c=0;while(x<W){const n=r*17+c++,w=68+seed(n)*62,y=r*H,j=k=>(seed(n*7+k)-.5)*6,p=chip([[x+3+j(1),y+3+j(2)],[x+w-3+j(3),y+3+j(4)],[x+w-3+j(5),y+H-3+j(6)],[x+3+j(7),y+H-3+j(8)]],n,.12),t=seed(n+300);
     solid(g,p,mix('#544c74','#645b86',t),'#3d3658','#2b2542',5,2);g.strokeStyle='#756c97';g.lineWidth=2;g.beginPath();g.moveTo(x+14,y+8);g.lineTo(x+w*.45,y+8);g.stroke();
     if(t>.66)crack(g,x+w*.55,y+6,n+60,'#3d3658');if(t<.16){for(let k=0;k<5;k++)dot(g,x+10+k*7,y+H-8-seed(n+k)*5,5+seed(n+k+3)*3,'#4b6a5a');for(let k=0;k<3;k++)dot(g,x+13+k*8,y+H-12,3,'#5d7f69')}
     x+=w}}
    g.strokeStyle='#8478b0';g.globalAlpha=.55;g.lineWidth=4;g.beginPath();g.arc(201,402,92,0,TAU);g.stroke();g.lineWidth=2.6;g.beginPath();g.arc(201,402,76,0,TAU);g.stroke();for(const o of [0,Math.PI]){g.beginPath();for(let i=0;i<3;i++)g.lineTo(201+Math.sin(i/3*TAU+o)*76,402-Math.cos(i/3*TAU+o)*76);g.closePath();g.stroke()}g.globalAlpha=1;
    [[28,140,14],[378,300,16],[362,326,9],[22,560,15],[44,582,8],[380,700,13]].forEach(([x,y,r],i)=>rock(g,x,y,r,i*19,['#7a7198','#544c74','#2b2542']))});
  },
  g=>{ // Volcán: placas de roca; las grietas anchas quedan huecas y dejan ver la lava de debajo
   const hot=(x,y)=>Math.sin(y/T*TAU*2+x*.012)+Math.sin(x*.021-y/T*TAU)>.35,live=[];
   const P=plates(4,7,.75,(a,b,x,y)=>hot(x,((y%T)+T)%T)?3.7:1.5);
   g.fillStyle='#2b151b';g.fillRect(0,0,W,T);g.globalCompositeOperation='destination-out';
   for(const a of P)for(let i=0;i<a.p.length;i++){const u=a.p[i],v=a.p[(i+1)%a.p.length],mx=(u[0]+v[0])/2,my=(u[1]+v[1])/2;if(hot(mx,((my%T)+T)%T)){g.lineWidth=8.4;g.beginPath();g.moveTo(...u);g.lineTo(...v);g.stroke()}}
   g.globalCompositeOperation='source-over';
   for(const a of P){const n=a.id,t=seed(n+70),p=chip(a.p,n,.14);solid(g,p,mix('#573338','#673f42',t),'#3e2329','#2b151b',5,2.2);
    g.save();poly(g,p);g.clip();const q=blob(a.x+(seed(n)-.5)*30,a.y-14,30,n,.2,.55,7);poly(g,q);g.fillStyle=mix('#62393d','#74494a',t);g.fill();if(t>.55)crack(g,a.x+10,a.y+4,n+9,'#3e2329');if(t<.4){dot(g,a.x-16,a.y+18,5,'#472a30',3);dot(g,a.x+20,a.y+26,3.5,'#472a30',2.2)}g.restore()}
   wrap(g,()=>[[14,90,17],[390,250,18],[372,276,10],[10,470,16],[34,492,9],[392,610,17]].forEach(([x,y,r],i)=>rock(g,x,y,r,i*23,['#7b5050','#55343a','#2b151b'])));
  },
  g=>{ // Cumbre: hielo en facetas, grietas claras y montones de nieve en los bordes
   g.fillStyle='#8fbdd3';g.fillRect(0,0,W,T);
   for(const a of plates(3,5,.8,()=>1.3)){const n=a.id,t=seed(n+90);poly(g,a.p);g.fillStyle=mix('#4a7fa3','#5b91b2',t);g.fill();g.save();poly(g,a.p);g.clip();g.fillStyle=mix('#5489ab','#669dbc',t);poly(g,[[a.x-140,a.y-150],[a.x+60+t*40,a.y-150],[a.x-70,a.y+150],[a.x-190,a.y+150]]);g.fill();g.restore();
    if(t>.4){g.strokeStyle='#86b6cd';g.lineWidth=2;g.beginPath();g.moveTo(a.x-10,a.y-24);g.lineTo(a.x+6,a.y-4);g.lineTo(a.x-2,a.y+20);g.moveTo(a.x+6,a.y-4);g.lineTo(a.x+24,a.y+6);g.stroke()}}
   wrap(g,()=>{const snow=(x,y,k,n)=>{const p=blob(x,y,40*k,n,.13,.62,10);curve(g,p);g.fillStyle='#9dbccd';g.fill();g.save();curve(g,p);g.clip();g.translate(0,-7*k);curve(g,p);g.fillStyle='#c9dde6';g.fill();g.restore();curve(g,p);g.strokeStyle='#396684';g.lineWidth=2.4;g.stroke()};
    [[4,60,1.2],[398,170,1.3],[366,206,.6],[2,330,1],[400,440,1.1],[8,560,1.3],[58,592,.6],[396,700,1.2]].forEach(([x,y,k],i)=>snow(x,y,k,i*29));
    [[372,60,14],[34,250,12],[372,560,15],[30,730,12]].forEach(([x,y,r],i)=>rock(g,x,y,r,i*17,['#86a9bd','#5a7f97','#315870']));
    const flake=(x,y,q)=>{g.strokeStyle='#8dbbd0';g.lineWidth=q*.13;for(let k=0;k<6;k++){g.save();g.translate(x,y);g.rotate(k*Math.PI/3);g.beginPath();g.moveTo(0,0);g.lineTo(0,-q);g.moveTo(-q*.25,-q*.85);g.lineTo(0,-q*.58);g.lineTo(q*.25,-q*.85);g.stroke();g.restore()}};flake(140,150,24);flake(285,380,18);flake(120,640,20)});
  }];
 function tile(i){
  if(tiles[i])return tiles[i];const art=window.cartoonArt,wd=art?.worldsImage&&art.worlds?.heights;
  if(wd){ // Suelo pintado: misma proporción que la lámina, sin estirar.
   const sw=art.worlds.widths[i],sh=wd[i],tall=sh*W/sw,[c,g]=canvas(W,tall);g.imageSmoothingQuality='high';g.drawImage(art.worldsImage,i*art.worlds.cell,0,sw,sh,0,0,W,tall);
   g.fillStyle=['#16241c40','#150f2a40','#1a0c1226','#0f253f40'][i];g.fillRect(0,0,W,tall);c.tall=tall;c.painted=true;return tiles[i]=c}
  const [c,g]=canvas(W,T);noise=i*3.7;paint[i](g);
  // Un velo del color del mundo une los tonos y deja el protagonismo a los personajes.
  g.globalCompositeOperation='source-atop';g.fillStyle=['#16241c5c','#150f2a4d','#1a0c1240','#0f253f59'][i];g.fillRect(0,0,W,T);return tiles[i]=c}
 // Capas auxiliares: lava, sombra de copas, niebla y viñeta.
 function extra(name){
  if(tiles[name])return tiles[name];let c,g;noise=9.1;
  if(name==='lava'){[c,g]=canvas(W,W);g.fillStyle='#933719';g.fillRect(0,0,W,W);for(let i=0;i<34;i++){const p=blob(seed(i)*W,seed(i+50)*W,18+seed(i+90)*26,i*11,.25,.6);for(const dx of [-W,0,W])for(const dy of [-W,0,W]){curve(g,p.map(q=>[q[0]+dx,q[1]+dy]));g.fillStyle=i%3?'#b2501f':'#cc7730';g.fill()}}}
  else if(name==='shade'){[c,g]=canvas(W,T);g.fillStyle='#10231c';for(let i=0;i<9;i++){const x=seed(i)*W,y=(i+seed(i+20)*.6)/9*T,r=38+seed(i+60)*34;for(const dx of [-W,0,W])for(const dy of [-T,0,T]){curve(g,blob(x+dx,y+dy,r,i*37,.3,.8,11));g.fill()}}}
  else if(name==='mist'){[c,g]=canvas(W,T);g.fillStyle='#b5aede';for(let i=0;i<7;i++){const x=seed(i)*W,y=(i+.5)/7*T;for(const dx of [-W,0,W])for(let k=0;k<5;k++){g.beginPath();g.roundRect(x+dx+(k-2)*24-36,y+(seed(i*5+k)-.5)*22-7,72,14+seed(i+k)*6,10);g.fill()}}}
  else{[c,g]=canvas(W,100);for(const [x0,x1] of [[0,46],[W,W-46]]){const q=g.createLinearGradient(x0,0,x1,0);q.addColorStop(0,'#0c081466');q.addColorStop(1,'#0c081400');g.fillStyle=q;g.fillRect(0,0,W,100)}}
  return tiles[name]=c}
 // Solo las grietas encendidas del volcán, para que la lava lata.
 function glow(){
  if(tiles.glow)return tiles.glow;const {cartoonArt:{worldsImage:im,worlds:d}}=window,w=d.widths[2],h=d.heights[2],c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,2*d.cell,0,w,h,0,0,w,h);
  const p=g.getImageData(0,0,w,h),q=p.data;for(let k=0;k<q.length;k+=4)q[k+3]=q[k]>112&&q[k]-q[k+2]>72&&q[k+1]>42?Math.min(255,(q[k]-q[k+2]-72)*5):0;g.putImageData(p,0,0);return tiles.glow=c}
 function lay(ctx,c,w,h,x,y,H){x=((x%w)+w)%w;y=((y%h)+h)%h;for(let Y=y-h;Y<H;Y+=h)if(Y+h>0)for(let X=x-w;X<W;X+=w)if(X+w>0)ctx.drawImage(c,X,Y,w,h)}
 // Elementos que viajan con el suelo; f recibe la posición en pantalla.
 function each(list,scroll,H,f){for(let n=0;n<list.length;n++){const y=((list[n][1]-scroll)%T+T)%T;for(const Y of [y-T,y])if(Y>-60&&Y<H+60)f(list[n][0],Y,n)}}
 const tufts=Array.from({length:34},(_,i)=>{const y=i/34*T,s=i%2?1:-1,v=Math.abs(Math.sin(i*12.9))*70;return [Math.max(20,Math.min(382,pathX(y)+s*(62+v))),y]}),torches=[[17,120],[385,254],[17,388],[385,522],[17,656],[385,790]],bubbles=Array.from({length:9},(_,i)=>[30+(i*83)%345,i*89]);
 const flakes=Array.from({length:26},(_,i)=>[(i*67)%W,(i*131)%T,1.4+i%3*.7]);
 function world(ctx,i,o,t,a){
  const s=o.scroll,H=o.h;ctx.globalAlpha=a;
  if(i===2&&!tile(i).painted)lay(ctx,extra('lava'),W,W,Math.sin(t*.25)*26+t*5,-s+t*7,H);
  const ground=tile(i),painted=ground.painted;lay(ctx,ground,W,ground.tall||T,0,-s,H);
  if(painted&&i===2){ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=a*(.20+.16*Math.sin(t*1.6));lay(ctx,glow(),W,ground.tall,0,-s,H);ctx.restore()}
  if(i===0){
   ctx.lineWidth=2.6;ctx.lineCap='round';if(!painted)each(tufts,s,H,(x,y,n)=>{const b=Math.sin(t*1.7+n*.9+y*.012)*2.6;ctx.strokeStyle=n%3?'#5f8a4c':'#6d9853';ctx.beginPath();for(const [d,l] of [[-5,8],[0,12],[5,8]]){ctx.moveTo(x+d*.4,y);ctx.quadraticCurveTo(x+d*.7,y-l*.5,x+d+b,y-l)}ctx.stroke()});
   ctx.globalAlpha=a*.20;lay(ctx,extra('shade'),W,T,t*7+Math.sin(t*.6)*7,-s+Math.sin(t*.45)*9,H);
  }else if(i===1){
   if(!painted)each(torches,s,H,(x,y,n)=>{const f=1+.06*Math.sin(t*9+n*2)+.05*Math.sin(t*15+n);for(const [r,q] of [[78,.07],[54,.08],[31,.10]]){ctx.globalAlpha=a*q;dot(ctx,x,y,r*f,'#ffb35c')}
    ctx.globalAlpha=a*.85;ctx.fillStyle='#5a3b33';ctx.strokeStyle='#231c36';ctx.lineWidth=2;ctx.beginPath();ctx.roundRect(x-4,y+3,8,10,2);ctx.fill();ctx.stroke();const h=13*f,w=Math.sin(t*8+n)*2;for(const [k,c] of [[1,'#d9752f'],[.55,'#f3c266']]){ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(x-6*k,y+2);ctx.quadraticCurveTo(x-7*k,y-6*k,x+w*k,y+2-h*k*1.25);ctx.quadraticCurveTo(x+7*k,y-6*k,x+6*k,y+2);ctx.closePath();ctx.fill()}});
   ctx.globalAlpha=a*.09;lay(ctx,extra('mist'),W,T,t*9,-s*1.06,H);
  }else if(i===2){
   ctx.globalAlpha=a*(.07+.05*Math.sin(t*1.3));ctx.fillStyle='#ff7a2e';ctx.fillRect(0,0,W,H);
   each(bubbles,s,H,(x,y,n)=>{const k=(t*.22+n*.37)%1,e=k<.5?0:(k-.5)*2;if(!e)return;ctx.globalAlpha=a*(1-e)*.75;const yy=y-e*46;dot(ctx,x+Math.sin(e*5+n)*7,yy,2.4*(1-e*.4),'#f0913f')});
  }else{
   ctx.save();ctx.globalAlpha=a*.13;ctx.fillStyle='#e8f8ff';const x=(t*46)%(W*2.6)-240;for(const [d,w] of [[0,44],[62,14]]){ctx.beginPath();ctx.moveTo(x+d+H*.42,0);ctx.lineTo(x+d+w+H*.42,0);ctx.lineTo(x+d+w-H*.12,H);ctx.lineTo(x+d-H*.12,H);ctx.fill()}ctx.restore();
   ctx.globalAlpha=a*.55;for(const [fx,fy,r] of flakes){const X=((fx+t*(16+r*7)+Math.sin(t+fy)*7)%W+W)%W,Y=((fy-s*.8+t*(11+r*6))%T+T)%T;if(Y<H)dot(ctx,X,Y,r,'#dcecf4')}
  }
  ctx.globalAlpha=a}
 function draw(ctx,o){
  const q=Math.min(2.5,Math.max(1,Math.round(o.dpr*4)/4));if(q!==dpr){dpr=q;for(const k in tiles)delete tiles[k]}
  const t=o.calm?0:performance.now()/1000%7200;ctx.save();ctx.beginPath();ctx.rect(o.x,o.y,o.w,o.h);ctx.clip();ctx.translate(o.x,o.y);
  if(o.k<1)world(ctx,o.prev,o,t,1);world(ctx,o.i,o,t,o.k);ctx.globalAlpha=1;ctx.drawImage(extra('edge'),0,0,W,o.h);ctx.restore();
  // El siguiente mundo se prepara con antelación para no dar un tirón al cambiar.
  if(!tiles[(o.i+1)%4]&&!draw.wait){draw.wait=true;setTimeout(()=>{tile((o.i+1)%4);draw.wait=false},900)}
  return true}
 window.addEventListener('cartoon-art-ready',()=>{for(const k in tiles)delete tiles[k]});
 return {draw,info:()=>({dpr,tiles:Object.keys(tiles)})};
})();
