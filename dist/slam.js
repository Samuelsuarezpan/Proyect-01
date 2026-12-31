/* Martillazo: un martillo enorme cae sobre el tablero, lo agrieta y una ola de roca lo recorre levantando a los enemigos. */
const Slam=(()=>{
 let w=null,scars=[];const TIME=.62;
 // share: parte de la vida que quita · stun: segundos aturdidos (los jefes, menos).
 function hit(x,share,stun,bossStun){w={x,share,stun,bossStun,t:0,done:new Set()};scars=[{x,t:time,s:Math.round(x)}];shake=.75;flash=.3;if(!calmMotion)slowmo=Math.max(slowmo,.16);sound(48,.17,.6);sound(95,.12,.3);sound(30,.14,.9);Feel.buzz(45,.1)}
 const front=()=>DANGER+(w.t/TIME)*(FLOOR-DANGER+30);
 function update(dt){if(!w)return;w.t+=dt;const y=front();for(const e of [...enemies])if(!w.done.has(e)&&onBoard(e)&&e.y<y){w.done.add(e);powerHit(e,w.share);e.hopAt=time;if(!e.dead){e.stun=e.type==='boss'?w.bossStun:w.stun;e.frozen=Math.max(e.frozen,e.stun)}}if(w.t>=TIME)w=null}
 // Salto de cada enemigo al pasarle la ola. Solo es dibujo.
 const hop=e=>{const k=(time-(e.hopAt??-9))/.42;return calmMotion||k<0||k>=1||e.type==='boss'?0:Math.sin(k*Math.PI)*26};
 const rnd1=n=>{const v=Math.sin(n*91.7+3.1)*43758.5;return v-Math.floor(v)};
 function box(x,y,a,b,t){const k=canvas.width/W;ctx.fillStyle=Pocket.tones[t]||t;ctx.fillRect(Math.round(x*k)/k,Math.round(y*k)/k,a/k,b/k)}
 // Grietas: salen del golpe y crecen con la ola; luego se cierran.
 function under(){scars=scars.filter(s=>time>=s.t&&time-s.t<2.4);for(const s of scars){const age=time-s.t,grow=Math.min(1,age/.5),fade=age>1.7?(age-1.7)/.7:0,y0=DANGER+62;
  for(let i=0;i<7;i++){const a=.25+i*(Math.PI-.5)/6,n=Math.round((34+rnd1(s.s+i)*30)*grow);
   for(let j=Math.floor(n*fade);j<n;j++){const q=j*5.2,x=s.x+Math.cos(a)*q+(rnd1(s.s+i*17+Math.floor(j/3))-.5)*16,y=y0+Math.sin(a)*q;if(x<LEFT+4||x>RIGHT-8||y>FLOOR-4)break;
    const z=j<n*.35?4:j<n*.7?3:2;box(x-2,y,z+2,z+1,0);if(age<1.3)box(x-1,y+1,z,Math.max(1,z-1),age<.35?'#ffe08e':age<.8?'#f8b840':'#b4582f');else if(j<n*.5)box(x-1,y+4,z,1,1)}}}}
 const HEAD=(()=>{const w=78,h=44,o=[];for(let y=0;y<h;y++){let r='';for(let x=0;x<w;x++){const u=Math.min(x,w-1-x),v=Math.min(y,h-1-y),end=u<17,top=end?0:5,cut=end&&u+v<4;
   if(v<top||cut){r+='.';continue}const q=v-top,edge=q<2||u<2||end&&u+v<6;
   if(edge){r+='0';continue}if(u===16||u===17||u===11){r+='0';continue}
   if(end){r+=y<9?'3':y>h-11?'1':u<5?'3':'2';continue}
   const a=Math.abs(x+.5-w/2),b=Math.abs(y+.5-h/2);if(a+b<10){r+=a+b>7.6?'0':a+b>4?'3':'1';continue}
   if(u>19&&u<23&&(y===11||y===12||y===h-13||y===h-12)){r+='3';continue}
   r+=y<11?'3':y>h-14?'0':(x+y)%7===0&&y>h/2?'0':'1'}o.push(r)}return o})(),STICK=Array.from({length:54},(_,y)=>{const n=(y+0)%8;return y<5?(y?'.0333333210.':'..00000000..'):'..0'+(n<2?'000000':n<4?'322211':'332211')+'0..'}).map(r=>r.padEnd(12,'.').slice(0,12));
 function hammer(x,y){const k=canvas.width/W;Pocket.bitmap(ctx,'slam:stick',()=>STICK,x,y-(17+27)/k,k);Pocket.bitmap(ctx,'slam:head',()=>HEAD,x,y,k)}
 function draw(){
  // El martillo cae con el héroe, se queda clavado y se va parpadeando.
  const c=cast?.id==='impact'?cast:null;if(c){const land=DANGER+58,t=c.t;if(t<.28){const k=t/.28;hammer(gunX,land-(1-k*k)*(land+60))}else if(t<.85||Math.floor(t*24)%2)hammer(scars[0]?.x??gunX,land+(calmMotion?0:Math.max(0,5-(t-.28)*30)))}
  if(!w)return;const y=front(),k=canvas.width/W,q=w.t/TIME;
  // La ola: polvo claro, cresta de rocas y sombra.
  for(let i=0;i<19;i++){const x=LEFT+12+i*21,h=calmMotion?8:13+rnd1(i+w.x)*20*(1-q*.45),Y=y-Math.abs(x-w.x)*.1+rnd1(i*3)*8;if(Y>FLOOR-2||Y<DANGER)continue;const n=Math.round(h*k);
   Pocket.bitmap(ctx,'slam:r'+n,()=>Array.from({length:n},(_,a)=>{const m=n+2,z=Math.min(m/2,(a+1.5)*.62);return Array.from({length:m},(_,b)=>{const d=Math.abs(b+.5-m/2);return d>z?'.':d>z-1.4||a===n-1?0:b<m/2?3:1}).join('')}),x,Y-h/2,k,['#211d36',...Color16.stones[Math.max(0,Pocket.place)].slice(1,4)]);
   if(!calmMotion&&i%2){const s=2+Math.floor(rnd1(i*7)*3);box(x+6,Y-h-14*Math.sin(((w.t*3+rnd1(i))%1)*Math.PI),s,s,i%4===1?'#f8b840':Color16.stones[Math.max(0,Pocket.place)][3])}}
  for(let i=0;i<3;i++)for(let x=LEFT+4+i*7;x<RIGHT-6;x+=24){const Y=y-14-i*11-Math.abs(x-w.x)*.1;if(Y>DANGER&&Y<FLOOR-3)box(x,Y,9-i*2,2,Color16.stones[Math.max(0,Pocket.place)][3-i])}}
 return {hit,update,hop,under,draw,reset(){w=null;scars=[]},get on(){return !!w}};
})();
