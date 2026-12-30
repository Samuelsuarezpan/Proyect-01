/* Consola ECHO PS-88: la carcasa, el botón A y el deslizador ilustrados (arte/ps88), y el cristal apagado del final con el
   reflejo de Oliver. Todas las láminas comparten lienzo (933 × 1686). La carcasa se arma por franjas para cualquier pantalla:
   las esquinas, los rótulos y los mandos guardan su proporción y solo se alargan las zonas lisas. */
const PS88=(()=>{
 const AW=933,AH=1686,L=44,R=887,TOP=136,END=1460,CUT=[1484,1488,1512],load=n=>{const i=new Image();i.decoding='async';i.src='./ps88-'+n+'.webp';return i};
 const shell=load('carcasa'),cap=load('boton-a'),slide=load('deslizador'),ok=i=>i.complete&&i.naturalWidth>0;let late=false;
 // Hasta que llega la lámina no se enseña ninguna carcasa; si falla o tarda, sale la dibujada de siempre.
 const all=[shell,cap,slide],ready=()=>all.every(ok),waiting=()=>!late&&!ready();
 const again=()=>{if(typeof resize==='function')resize()};
 for(const i of all){i.onload=()=>{if(ready())again()};i.onerror=()=>{late=true;again()}}setTimeout(()=>{if(!ready()){late=true;again()}},5000);
 // Alto de los mandos: escala vertical (≈ 1) y paso de coordenadas de la lámina a la página.
 const sy=m=>{const s=m.G/AW,need=(m.T-m.end)/s,fixed=AH-CUT[2]+CUT[1]-END;return s*Math.min(1,need/fixed)};
 const X=(m,x)=>x<L?x*m.side/L:x>R?m.G-(AW-x)*m.side/(AW-R):m.side+(x-L)*m.css/(R-L),Y=(m,y)=>m.T-(AH-y)*sy(m);
 const button=m=>({X:X(m,801.5),Y:Y(m,1580.5),r:57*m.G/AW}),track=m=>({x0:X(m,103),x1:X(m,643),cy:Y(m,1569.5)});
 function body(g,m){const s=m.G/AW,v=sy(m),rim=Math.min((TOP-92)*s,m.top*.42);
  const cols=[[0,L,0,m.side],[L,R,m.side,m.side+m.css],[R,AW,m.side+m.css,m.G]],rows=[[0,92,0,m.top-rim],[92,TOP,m.top-rim,m.top],[TOP,END,m.top,m.end],[END,CUT[1],m.end,m.end+(CUT[1]-END)*v],[CUT[1],CUT[2],m.end+(CUT[1]-END)*v,Y(m,CUT[2])],[CUT[2],AH,Y(m,CUT[2]),m.T]];
  g.clearRect(0,0,m.G,m.T);g.imageSmoothingQuality='high';const snap=n=>Math.round(n*m.q)/m.q;
  for(const [a,b,y0,y1] of rows){const Y0=snap(y0),Y1=snap(y1);if(Y1<=Y0)continue;for(const [c,d,x0,x1] of cols){const X0=snap(x0),X1=snap(x1);g.drawImage(shell,c,a,d-c,b-a,X0,Y0,X1-X0,Y1-Y0)}}
  g.fillStyle='#0a120d';g.fillRect(m.side-1,m.top-1,m.css+2,m.end-m.top+2)}
 function controls(g,m,o,k){const s=m.G/AW,v=sy(m),put=(i,x,y,w,h,cx,cy,z,drop)=>{g.save();g.shadowColor='#000a';g.shadowBlur=drop*2*m.q;g.shadowOffsetY=drop*m.q;g.imageSmoothingQuality='high';g.drawImage(i,x,y,w,h,cx-w*s*z/2,cy-h*v*z/2,w*s*z,h*v*z);g.restore()};
  put(slide,318,1529,110,81,k,m.cy,1,o.down?1:2.5);
  put(cap,745,1523,113,115,m.X,m.Y+(o.press?1.5:0),o.press?.95:1,o.press?0:1.5)}
 // ---- Cristal apagado ----
 let glass=null,face=null,drops=null,view=null;
 function warm(){if(glass)return;glass=load('cristal-apagado');face=load('reflejo-oliver');drops=[load('lagrima-izquierda'),load('lagrima-derecha')]}
 const mirror=()=>!!glass&&[glass,face,...drops].every(ok);
 const ease=k=>{k=Math.max(0,Math.min(1,k));return k*k*(3-2*k)};
 // Gota de agua sobre el cristal: borde oscuro, luz arriba y brillo abajo.
 function bead(g,x,y,r,tail){g.save();g.beginPath();if(tail){g.moveTo(x,y-r*2.1);g.bezierCurveTo(x+r*.35,y-r*1.1,x+r,y-r*.6,x+r,y+r*.1);g.arc(x,y+r*.1,r,0,Math.PI);g.bezierCurveTo(x-r,y-r*.6,x-r*.35,y-r*1.1,x,y-r*2.1)}else g.ellipse(x,y,r*1.08,r*.94,0,0,7);
  const f=g.createLinearGradient(0,y-r*1.4,0,y+r);f.addColorStop(0,'#05090799');f.addColorStop(.55,'#2c3a3173');f.addColorStop(1,'#b9c8b48c');g.shadowColor='#000c';g.shadowBlur=r*.5;g.shadowOffsetY=r*.18;g.fillStyle=f;g.fill();g.shadowColor='transparent';g.strokeStyle='#cfdccb3d';g.lineWidth=Math.max(1,r*.07);g.stroke();
  g.fillStyle='#f2f7eee0';g.beginPath();g.ellipse(x-r*.38,y-r*.36,r*.2,r*.13,-.6,0,7);g.fill();g.fillStyle='#dfe9d970';g.beginPath();g.ellipse(x+r*.2,y+r*.58,r*.42,r*.12,-.15,0,7);g.fill();g.restore()}
 // Dibuja el momento t. seen: cuándo empieza a verse la cara; falls: [segundo, x, y, tamaño]. Devuelve false si faltan láminas.
 function reflect(under,t,seen,falls,calm){if(!mirror())return false;
  if(!view){view=document.createElement('canvas');view.id='ps88View';view.setAttribute('aria-hidden','true');under.after(view)}
  const st=under.style,d=Math.min(2,devicePixelRatio||1),w=Math.round(parseFloat(st.width)*d),h=Math.round(parseFloat(st.height)*d);if(!w||!h)return false;if(view.width!==w||view.height!==h){view.width=w;view.height=h}
  for(const k of ['left','top','width','height'])view.style[k]=st[k];view.classList.add('on');
  const g=view.getContext('2d'),HW=R-L,HH=END-TOP,z=Math.max(w/HW,h/HH),ox=(w-HW*z)*.52-L*z,oy=(h-HH*z)*.6-TOP*z,lay=i=>g.drawImage(i,ox,oy,AW*z,AH*z);
  g.globalAlpha=1;g.fillStyle='#050a07';g.fillRect(0,0,w,h);g.imageSmoothingQuality='high';lay(glass);
  const k=calm?1:ease((t-seen)/3.4);if(k>0){g.globalAlpha=k;lay(face);
   // Las lágrimas se descubren de arriba abajo sin moverlas de la cara.
   drops.forEach((i,n)=>{const [a,b]=n?[704,836]:[721,823],q=calm?1:Math.max(0,Math.min(1,(t-seen-[5.4,3.6][n])/2.6));if(q<=0)return;const y=a+(b-a)*(q*q*.55+q*.45),x=n?495:380,W=74,soft=14;
    g.globalAlpha=k*Math.min(1,q*4);g.save();g.beginPath();g.rect(ox+x*z,oy+a*z,W*z,(y-a)*z);g.clip();lay(i);g.restore();
    for(let j=0;j<soft&&q<1;j+=2){g.globalAlpha=k*Math.min(1,q*4)*(1-j/soft);g.drawImage(i,x,y+j,W,2,ox+x*z,oy+(y+j)*z,W*z,2*z)}});g.globalAlpha=1}
  falls.forEach(([at,x,y,r])=>{const q=calm?9:t-at;if(q<0)return;r=r*w/430;x*=w;y*=h;
   if(q<.4){g.strokeStyle='#d5e2d0';g.fillStyle='#d5e2d0';g.globalAlpha=1-q/.4;for(let i=0;i<9;i++){const a=i*.698+.3,D=r+q*w*.12*(i%2?1:.7);g.beginPath();g.arc(x+Math.cos(a)*D,y+Math.sin(a)*D*.85,Math.max(1,r*.13),0,7);g.fill()}g.globalAlpha=1}
   const s=calm?0:Math.max(0,q-1.5),down=Math.min(s*s*h*.013,h*1.3),X=x+Math.sin((y+down)/h*22)*w*.004;if(y+down-r*3>h+w*.2)return;
   if(down>r){const l=Math.min(down,h*.12),f=g.createLinearGradient(0,y+down-l,0,y+down);f.addColorStop(0,'#c9d6c400');f.addColorStop(1,'#c9d6c42e');g.strokeStyle=f;g.lineWidth=r*.5;g.lineCap='round';g.beginPath();for(let j=0;j<=12;j++){const yy=y+down-l+l*j/12;g.lineTo(x+Math.sin(yy/h*22)*w*.004,yy)}g.stroke()}
   bead(g,X,y+down,q<.09&&!calm?r*1.25:r,down>r*.4)});return true}
 function hide(){view?.classList.remove('on')}
 return {ready,waiting,body,controls,button,track,warm,reflect,hide,get mirror(){return mirror()}};
})();
