/* Muro central: parte el campo en dos, izquierda y derecha. Las bolas no lo cruzan, así que hay que moverse para
   defender cada lado. Los grupos se turnan de lado y las hordas llegan por los dos. Con un jefe, el muro se
   recoge hacia abajo y el campo queda entero. */
const Divide=(()=>{
 const X=210,HALF=17,TOPY=136;let up=1,last=1,warn=0;
 const chief=()=>enemies.some(e=>e.type==='boss'&&!e.dead);
 const top=()=>TOPY+(1-up)*(FLOOR-TOPY+30),solid=()=>up>.02;
 function reset(){up=1;last=Math.random()<.5?0:1;warn=0}
 function update(dt){up=clamp(up+(chief()?-1.7:.9)*dt,0,1);const s=other();warn=s?Math.min(1,warn+dt*3):0}
 // Las bolas rebotan en los costados y en la punta redonda.
 // b.side recuerda en qué lado estaba: aunque algo la empuje dentro del muro, sale por donde entró.
 function ball(b){const y=top(),r=HALF+b.r;if(!solid()||b.y<y-b.r||b.y>FLOOR+20){b.side=0;return}
  if(b.y<y+HALF){b.side=0;const dx=b.x-X||rnd(-1,1),dy=b.y-(y+HALF),d=Math.hypot(dx,dy)||1;if(d>=r)return;const nx=dx/d,ny=dy/d,v=b.vx*nx+b.vy*ny;b.x=X+nx*r;b.y=y+HALF+ny*r;if(v<0){b.vx-=1.7*v*nx;b.vy-=1.7*v*ny}if(Math.abs(b.vx)<70)b.vx=70*Math.sign(dx);return}
  const s=b.x<X?-1:1;if(Math.abs(b.x-X)>=r){b.side=s;return}
  const k=b.side||s;b.side=k;b.x=X+k*r;b.vx=k*Math.abs(b.vx)*.85*Worlds.wall}
 // Hasta dónde puede moverse un enemigo: solo su lado.
 function lo(e){return solid()&&e.type!=='boss'&&e.homeX>=X?X+HALF+e.r-3:LEFT+e.r}
 function hi(e){return solid()&&e.type!=='boss'&&e.homeX<X?X-HALF-e.r+3:RIGHT-e.r}
 // Carriles del siguiente grupo: tres de un lado, alternando.
 function next(){last=1-last;return last*3}
 // Formaciones de cuatro o cinco columnas, encogidas a tres.
 const squeeze=shape=>{const n=shape[0].length;if(n<=3)return shape;return shape.map(r=>{const o=['.','.','.'];[...r].forEach((k,c)=>{if(k==='.')return;const i=Math.floor(c*3/n);if(o[i]==='.'||k==='L')o[i]=k});return o.join('')})};
 // Lado sin defender: el enemigo más adelantado si está al otro lado del héroe. -1 izquierda, 1 derecha, 0 nada.
 function other(){if(!solid())return 0;let e=null;for(const a of enemies)if(!a.dead&&a.type!=='boss'&&a.y<FLOOR-20&&(!e||a.y<e.y))e=a;return e&&(e.x<X)!==(gunX<X)?(e.x<X?-1:1):0}
 // Dibujo: el mismo muro de la muralla, en píxeles LCD.
 function draw(){if(!solid()||!Pocket.on)return;const n=canvas.width/W,cx=Math.round(X*n),h=Math.round(HALF*n),y0=Math.round(top()*n),y1=Math.ceil(FLOOR*n);if(y0>=y1)return;const D='#102c20',M='#35603b',G='#8bac50',L='#c7d98b';
  ctx.save();ctx.setTransform(1,0,0,1,0,0);const f=(c,x,y,w,q)=>{q=Math.min(q,y1-y);if(q>0){ctx.fillStyle=c;ctx.fillRect(x,y,w,q)}};
  f(G,cx+h,y0+h,3,y1);f(D,cx-h,y0+h,h*2,y1);f(M,cx-h+4,y0+h,h*2-8,y1);
  // Almenas a los dos lados.
  for(let y=y0+h+3;y<y1;y+=10){f(L,cx-h+1,y,3,6);f(G,cx-h+1,y+5,3,1);f(L,cx+h-4,y,3,6);f(G,cx+h-4,y+5,3,1)}
  // Losas del paso.
  for(let y=y0+h+4,i=0;y<y1;y+=7,i++){f(D,cx-h+5,y,h*2-10,1);f(D,cx+(i%2?-3:2),y+1,1,6)}
  // Torre de la punta.
  for(let j=-h;j<=h;j++){const w=Math.floor(Math.sqrt((h+.4)**2-j*j));f(D,cx-w,y0+h+j,w*2,1);if(w>2&&Math.abs(j)<h-1)f(Math.abs(j)>h-4?L:M,cx-w+1,y0+h+j,w*2-2,1);if(w>5&&Math.abs(j)<=h-4){f(L,cx-w+1,y0+h+j,2,1);f(L,cx+w-3,y0+h+j,2,1)}}
  // Señal: hacia el lado que nadie defiende.
  const s=other();if(s&&(calmMotion||Math.floor(time*4)%3))for(let i=0;i<5;i++)f(L,s>0?cx-2+i:cx+1-i,y0+h-4+i,1,9-i*2);
  ctx.restore()}
 return {X,HALF,reset,update,ball,lo,hi,next,squeeze,draw,other,get up(){return up},get last(){return last}};
})();
