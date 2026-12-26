/* Perder un corazón: se parte uno grande en pantalla, la consola da un golpe con el borde en rojo, todo va un instante
   a cámara lenta y la muralla se queda agrietada donde ha sido. Al recuperar la vida, la grieta se repara.
   Va con el reloj real, así también se ve en el último corazón, antes de la pantalla final. */
const Wound=(()=>{
 const T=['#102c20','#35603b','#8bac50','#c7d98b'],LONG=1.25,END=2.6,R=34;
 let from=-9,marks=[],run=0,left=0,rows=null,count=0;
 const age=()=>performance.now()/1000-from,last=()=>left<=0,long=()=>last()?END:LONG,on=()=>age()<long();
 function hit(x){count++;
  from=performance.now()/1000;left=Math.max(0,life);marks.push({x:clamp(x,30,390),s:marks.length*7+3});shake=Math.max(shake,.6);flash=0;
  for(let i=0;i<12;i++)chip(clamp(x,20,400)+rnd(-26,26),DANGER+4,rnd(.3,2.8),rnd(90,210),4);
  sound(58,.22,.55);sound(41,.2,.8);if(!calmMotion){slowmo=Math.max(slowmo,.5);try{navigator.vibrate?.([70,50,140])}catch{}}
  const g=document.querySelector('#game');g.classList.remove('ouch');void g.offsetWidth;g.classList.add('ouch')}
 // Lo que venga después (pantalla final) espera a que se vea el corazón partirse.
 function then(f){const id=run;if(!on()||calmMotion)return f();setTimeout(()=>{if(id===run&&state==='end')f()},Math.max(0,long()-age())*1000)}
 function reset(){run++;from=-9;marks=[];document.querySelector('#game')?.classList.remove('ouch','thud')}
 // Último corazón: el héroe da un salto y cae fuera de la pantalla.
 const fell=()=>last()&&state==='end'&&!calmMotion&&age()>.45&&age()<END+1;
 function hero(){const t=age()-.45,art=window.cartoonArt;if(!fell()||!art?.cast)return;const y=HERO_Y-t*330+t*t*640;if(y<FLOOR+90&&!window.SiegeMotion?.heroFall(ctx,starter,gunX+Math.sin(t*3)*8,y,canvas.width/W,t/.8))Pocket.sprite(ctx,art,'h:'+starter,0,gunX+Math.sin(t*3)*8,y,canvas.width/W)}
 // La luz se cierra en círculo sobre el hueco que deja.
 function iris(t){if(!last()||calmMotion||state!=='end'||t<1.25)return;const n=canvas.width/W,k=t-1.25,w=canvas.width,h=canvas.height,cx=gunX*n,cy=(HERO_Y-18)*n,far=Math.hypot(w,h),r=k<.6?far+(30-far)*(1-(1-k/.6)**2):k<.95?30:Math.max(0,30*(1-(k-.95)/.2));for(let y=0;y<h;y++){const d=y-cy,x=Math.abs(d)<r?Math.sqrt(r*r-d*d):0;if(!x){px(0,0,y,w,1);continue}const a=Math.round(cx-x),b=Math.round(cx+x);if(a>0)px(0,0,y,a,1);if(b<w)px(0,b,y,w-b,1)}}
 const jolt=()=>{const t=age();return t<.4&&!calmMotion?Math.round(Math.sin(t*46)*5*(1-t/.4)):0};
 // Corazón de 1 punto = 1 píxel: tramos por fila, partidos por una raja en zigzag.
 const zig=y=>[0,2,4,2,0,-2,-4,-2][((y>>1)%8+8)%8];
 function shape(){rows=[];for(let y=-R;y<=R;y++){let a=null,b=null;for(let x=-R-6;x<=R+6;x++){const u=x/R*1.22,v=-(y-3)/R*1.2,q=u*u+v*v-1;if(q*q*q-u*u*v*v*v<=0){if(a===null)a=x;b=x}}if(a!==null)rows.push([y,a,b])}}
 const px=(c,x,y,w,h)=>{ctx.fillStyle=T[c];ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))};
 function half(s,cx,cy,gap){const x=cx+s*gap;for(const [g,c] of [[3,3],[1,0]])for(const [y,a,b] of rows){const z=zig(y),l=s<0?a:z,r=s<0?z:b;if(r<=l)continue;px(c,x+l-g,cy+y-g,r-l+g*2,1+g*2)}
  for(const [y,a,b] of rows){const z=zig(y),l=s<0?a+1:z+1,r=s<0?z-1:b-1;if(r<=l)continue;px(3,x+l,cy+y,r-l,1);const d=Math.max(l,b-9);if(s>0&&r>d)px(2,x+d,cy+y,r-d,1);if(y>14)px(2,x+l,cy+y,r-l,1);if(s<0&&y>-20&&y<-8)px(0,x-20,cy+y,4,1)}}
 // Bocado en las almenas con dos fisuras que corren por las piedras.
 function crack(m,n){const x=Math.round(m.x*n),y=Math.round(HERO_Y*n)-3,end=Math.round((DANGER+15)*n)+4-y,W=[13,13,12,12,10,10,9,7,7,6,5,5,4,3,3,2];
  for(let i=0;i<end;i++){const w=W[Math.min(W.length-1,i)],d=(i+m.s>>1)%3-1;px(3,x-w+d-1,y+i,w*2+2,1)}for(let i=0;i<end;i++){const w=W[Math.min(W.length-1,i)],d=(i+m.s>>1)%3-1;px(0,x-w+d,y+i,w*2,1);if(i>3&&i<9)px(1,x-w+d+3,y+i,Math.max(0,w-5),1)}
  for(const s of [-1,1]){let a=x+s*8,b=y+8;for(let i=0;i<5;i++){const l=3+(i*m.s)%3;px(0,s>0?a:a-l,b,l,2);a+=s*l;b+=[2,-1,2,1,-2][(i+m.s)%5];px(0,a,Math.min(b,b-1),2,3)}}
  px(0,x-19,y+3,5,4);px(2,x-18,y+4,3,2);px(0,x+15,y+13,6,4);px(2,x+16,y+14,4,2)}
 // Las grietas, debajo del héroe.
 function wall(){const n=canvas.width/W,keep=Math.max(0,MAX_LIFE-Math.max(0,life));if(!marks.length||!keep)return;ctx.save();ctx.setTransform(1,0,0,1,0,0);for(const m of marks.slice(-keep))crack(m,n);ctx.restore()}
 function draw(){if(!on())return;if(!rows)shape();const t=age(),n=canvas.width/W,w=canvas.width,cx=w>>1,y0=Math.round(DANGER*n)+80,top=Math.round(DANGER*n)+12,bot=Math.round(FLOOR*n);ctx.save();ctx.setTransform(1,0,0,1,0,0);
  // Marco oscuro que aprieta desde los bordes y se va.
  const q=t<.1?t/.1:Math.max(0,1-(t-.1)/.75),e=calmMotion?6:Math.round(20*q);if(e>0){px(0,0,top,e,bot-top);px(0,w-e,top,e,bot-top);px(0,0,bot-e,w,e);for(let y=top;y<bot;y+=8){px(0,e,y,4*q,4);px(0,w-e-4*q,y+4,4*q,4)}}
  // Entero un instante, se raja y las dos mitades caen.
  if(t<LONG){  const c=calmMotion?.3:t,shakeX=c<.2?Math.round(Math.sin(c*70)*3):0,k=Math.max(0,c-.34),gap=c<.2?0:c<.34?3:3+k*46,fall=k*k*150-k*18;
  if(c<.2){half(-1,cx+shakeX,y0,0);half(1,cx+shakeX,y0,0)}else{half(-1,cx,y0+fall,gap);half(1,cx,y0+fall*1.15,gap)}
  if(c>.2&&c<.75)for(let i=0;i<8;i++){const a=i*.785+.4,d=14+(c-.2)*95;px(0,cx+Math.cos(a)*d-2,y0+Math.sin(a)*d-2,6,6);px(3,cx+Math.cos(a)*d-1,y0+Math.sin(a)*d-1,4,4)}
  // Los que quedan.
  const g=15,yy=y0+R+16;px(3,cx-MAX_LIFE*g/2-5,yy-9,MAX_LIFE*g+10,19);px(0,cx-MAX_LIFE*g/2-4,yy-8,MAX_LIFE*g+8,17);for(let i=0;i<MAX_LIFE;i++)Pocket.bitmap(ctx,'t:'+(i<left?'heart':'empty'),()=>Pocket.tiny[i<left?'heart':'empty'],Math.round(cx+(i-(MAX_LIFE-1)/2)*g),yy,1)}
  ctx.restore();hero();ctx.save();ctx.setTransform(1,0,0,1,0,0);iris(t);
  ctx.restore()}
 return {hit,then,reset,draw,wall,jolt,on,fell,get count(){return count},get marks(){return marks}};
})();

