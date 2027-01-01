/* V1.57: visual language for the board. No gameplay, physics or hitbox changes.
   Background < props < enemies < projectiles < danger. Colour is reinforced by shape. */
window.GameplayColor=(()=>{
 const C={ink:'#191b32',edge:'#313447',paper:'#fff8e4',muted:'#a8b2c3',danger:'#ff6e84',warning:'#ffc078',aim:'#98edff',gold:'#ffd36d',health:'#e2efc4',empty:'#48374e'};
 const P={
  normal:['#21283e','#4c5369','#818da3','#b2bfd1'],
  ready:['#29243b','#9c643f','#e9b44c','#ffedac'],
  metal:['#24263c','#535b7b','#9daed0','#e8f4ff'],
  magic:['#2c2342','#6b4c91','#b98ae0','#f4e2ff'],
  push:['#2b3043','#386f93','#73c3e3','#e1faff'],
  gold:['#30243a','#91603d','#e3b45e','#fff0ad'],
  wood:['#32243b','#80513f','#c99462','#f3d9a1'],
  loot:['#183345','#2f7b88','#65dbd7','#d6fff1'],
  frost:['#25334f','#476d9f','#8fe0f6','#efffff'],
  fire:['#3b203a','#a54c46','#ff9860','#fff0b0'],
  venom:['#253441','#46774f','#a6d75f','#edffb6'],
  electric:['#30293f','#8b6a36','#f6d14e','#fff9c9'],
  disabled:['#25283d','#414759','#687180','#a5acb8'],
  ball:['#191b32','#c38a43','#ffe39b','#fffaf0'],
  iron:['#191b32','#7283a5','#c6d9ee','#fffaf0'],
  split:['#27223e','#8f5fb6','#dec1ff','#fffaf0'],
  oliver:['#191b32','#514866','#9087b9','#fffaf0']
 };
 // Semantic palettes are intentionally not snapped to the illustration palette.
 const pegRoles={normal:'normal',bumper:'gold',multiball:'magic',boost:'push',fragile:'wood',egg:'wood',crystal:'loot',multiplier:'gold',elastic:'metal',divider:'magic',magnet:'push',teleport:'magic',blastpeg:'fire',icepeg:'frost',bankpeg:'metal',deflect:'push',cannon:'metal',lever:'gold',triangle:'metal',spinner:'metal',target:'gold'};
 const elemental=e=>({explosive:'fire',frost:'frost',venom:'venom',electric:'electric'})[e]||'magic';
 const peg=p=>P[p.disabled>0?'disabled':p.kind==='normal'&&p.lamp?'ready':p.kind==='elemental'?elemental(p.element):pegRoles[p.kind]||'metal'];
 // La pieza, hecha con la piedra de su mundo: el color propio queda para el centro, que es lo que dice qué hace.
 const mix=(a,b,k)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-k)+parseInt(b.slice(i,i+2),16)*k).toString(16).padStart(2,'0')).join(''),made=new Map();
 const decor=[['#2b5a3c','#4b8850','#8fbf5a'],['#322d59','#565090','#8a82bd'],['#46273f','#7a464c','#ea6c57'],['#5f8bb0','#a9cadd','#eef6fb']];
 function pegIn(p,i){const q=peg(p),pale=p.kind==='divider'||p.kind==='fragile',k=q.join()+i+pale;let o=made.get(k);if(o)return o;const s=Color16.stones[i]||['#211d36','#3a3655','#8d8ba3','#bdb8c4','#5f5c70'],K='#211d36',stone=q===P.normal||q===P.metal;
  // Material del mundo, pero siempre más claro que su suelo; los colores propios se mantienen vivos.
  const metal=q===P.metal,a=stone?mix(q[1],s[2],.24):mix(q[1],q[2],.26),b=stone?mix(q[2],s[3],.14):q[2],c=stone?mix(q[3],s[3],.18):q[3];
  o=[K,a,b,c,Color16.shades[i]||K,mix(b,c,.45),mix(K,a,.62),...(decor[i]||[K,K,K])];made.set(k,o);return o}
 const ball=b=>P[b.explosive?'fire':b.frost?'frost':b.venom?'venom':b.electric?'electric':b.child||b.split?'split':b.style==='impact'||b.metal?'iron':b.style==='oliver'?'oliver':'ball'];
 // Tight luminance range on the floor only; preserve distinct biome hue and the original hand-placed textures.
 const limits=[{base:[47,77,64],earth:[89,71,51],sat:.58},{base:[55,58,79],earth:[65,68,85],sat:.52},{base:[66,47,63],earth:[87,57,51],sat:.54},{base:[54,75,95],earth:[83,99,112],sat:.46}];
 // Original texture detail, shallow value range, and two readable materials per biome.
 function ground(r,g,b,world=0){const style=limits[world]||limits[0],y=.2126*r+.7152*g+.0722*b,t=Math.max(-17,Math.min(23,(y-113)*.24)),warm=world===0?Math.max(0,Math.min(1,(r-g+15)/44)):world===2?Math.max(0,Math.min(.75,(r-b)/63)):world===3?Math.max(0,Math.min(.65,(y-115)/88)):0;
  return [r,g,b].map((v,i)=>Math.max(26,Math.min(112,Math.round(style.base[i]*(1-warm)+style.earth[i]*warm+t+(v-y)*style.sat*.24))))}
 function groundPixels(a,width=0,cell=0){const memo=new Map();for(let i=0;i<a.length;i+=4){const w=width&&cell?Math.min(3,Math.floor(((i/4)%width)/cell)):0,key=w*16777216+(a[i]<<16)+(a[i+1]<<8)+a[i+2];let v=memo.get(key);if(!v){v=ground(a[i],a[i+1],a[i+2],w);memo.set(key,v)}a[i]=v[0];a[i+1]=v[1];a[i+2]=v[2]}return a}
 function health(g,x,y,w,h,ratio){const p=Math.max(0,Math.min(1,ratio||0)),u=Math.max(.7,h/6);g.fillStyle=C.ink;g.fillRect(x-u,y-u,w+2*u,h+2*u);g.fillStyle=C.muted;g.fillRect(x,y,w,h);g.fillStyle=C.empty;g.fillRect(x+u,y+u,w-2*u,h-2*u);const a=Math.max(0,w-2*u)*p;g.fillStyle=p<=.4?C.warning:C.health;if(a>0)g.fillRect(x+u,y+u,a,h-2*u);if(p>0&&p<=.4&&a>3*u){g.fillStyle=C.ink;g.fillRect(x+u+a-u,y+u,u,h-2*u)}}
 function dangerLine(g,x,y,w,size=1){g.save();g.fillStyle=C.ink;g.fillRect(x,y-2*size,w,4*size);g.fillStyle=C.danger;for(let i=0;i<w;i+=16*size)g.fillRect(x+i,y-size,Math.min(9*size,w-i),2*size);g.restore()}
 function sight(g,x,y,r=2){g.fillStyle=C.ink;g.fillRect(x-r-1,y-r-1,2*r+2,2*r+2);g.fillStyle=C.aim;g.fillRect(x-r,y-r,2*r,2*r)}
 const symbols={frost:['..1..','..1..','11111','..1..','..1..'],explosive:['..1..','.111.','.111.','11111','.111.'],venom:['.1.1.','.1.1.','..1..','.....','..1..'],electric:['..11.','.11..','11111','..11.','.11..'],split:['..1..','.1.1.','1...1','.....','.....']};
 function ballSign(g,b,k,D){const id=b.frost?'frost':b.explosive?'explosive':b.venom?'venom':b.electric?'electric':b.split||b.child?'split':'';if(!id||D<11)return;const x=Math.round(b.x*k)-2,y=Math.round(b.y*k)-2;g.fillStyle=C.ink;symbols[id].forEach((row,j)=>[...row].forEach((v,i)=>{if(v==='1')g.fillRect((x+i)/k,(y+j)/k,1/k,1/k)}))}
 function disabled(g,x,y,r){g.save();g.strokeStyle=C.ink;g.lineWidth=5;g.beginPath();g.moveTo(x-r*.5,y-r*.5);g.lineTo(x+r*.5,y+r*.5);g.moveTo(x+r*.5,y-r*.5);g.lineTo(x-r*.5,y+r*.5);g.stroke();g.strokeStyle=C.paper;g.lineWidth=2;g.stroke();g.restore()}
 // Hostile shots use diamonds with a dark rim and a coral core, never the friendly orb silhouette.
 function threatMarker(g,x,y,r){g.save();for(const [w,c] of [[4,C.ink],[2,C.danger]]){g.lineWidth=w;g.strokeStyle=c;g.beginPath();for(const sx of [-1,1])for(const sy of [-1,1]){const a=x+sx*(r+5),b=y+sy*(r+5);g.moveTo(a-sx*5,b);g.lineTo(a,b);g.lineTo(a,b-sy*5)}g.stroke()}g.restore()}
 function hostile(g,x,y,r,vx=0,vy=0){g.save();g.lineWidth=4;g.strokeStyle=C.danger;g.beginPath();g.moveTo(x-vx*.10,y-vy*.10);g.lineTo(x,y);g.stroke();const diamond=(d,c)=>{g.fillStyle=c;g.beginPath();g.moveTo(x,y-d);g.lineTo(x+d,y);g.lineTo(x,y+d);g.lineTo(x-d,y);g.closePath();g.fill()};diamond(r+2,C.ink);diamond(r,C.danger);diamond(r*.48,C.paper);g.restore()}
 return {pegIn,C,P,peg,ball,ballSign,ground,groundPixels,health,dangerLine,sight,disabled,hostile,threatMarker};
})();
