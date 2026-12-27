/* Dos puertas tras cada jefe: una tranquila y otra peligrosa con mejor premio. Lo elegido dura hasta el siguiente jefe. */
const Paths=(()=>{
 const list=[
  {id:'fuente',icon:'heal',name:'Fuente',text:'Recuperas un corazón',ok:()=>life<MAX_LIFE},
  {id:'atajo',icon:'hourglass',name:'Atajo',text:'Las tropas van más lentas'},
  {id:'feria',icon:'dice',name:'Feria',text:'El doble de sorpresas'},
  {id:'mina',hard:1,icon:'coin',name:'Mina',text:'Oro doble',risk:'Tropas duras'},
  {id:'nido',hard:1,icon:'gem',name:'Nido',text:'Subes más rápido',risk:'Más hordas'},
  {id:'guarida',hard:1,icon:'crown',name:'Guarida',text:'Dos reliquias',risk:'Jefe con 1 vida más',ok:()=>Learn.relics&&Relics.size<=3&&Divide.beaten>1}];
 let now=null,wait=0,offer=[],picked=-1,at=0;
 const reset=()=>{now=null;wait=0;offer=[];picked=-1};
 const open=()=>{if(Learn.points>=3)wait=4.2;now=null};
 function show(){const any=h=>{const p=list.filter(r=>!!r.hard===h&&(!r.ok||r.ok()));return p[Math.floor(Math.random()*p.length)]};offer=[any(false),any(true)];if(Math.random()<.5)offer.reverse();picked=-1;
  dragging=false;dragId=null;state='path';Narrative.emit('path:see');overlay.classList.remove('hidden');Chip.fx('door');
  panel.innerHTML='<h2>¡Elige!</h2><p>Hasta el próximo jefe</p><div class="altars">'+offer.map((r,i)=>'<button class="altar set gate" data-path="'+r.id+'">'+Moments.canvas('puerta',104,128,i+','+list.indexOf(r))+'<strong>'+r.name+'</strong><small>'+r.text+'</small><span class="risk">'+(r.risk?tile('skull','Peligro')+r.risk:'Tranquilo')+'</span></button>').join('')+'</div>';
  Moments.open('mReliquia');panel.querySelectorAll('[data-path]').forEach((b,i)=>b.onclick=()=>{if(picked>=0)return;picked=i;at=performance.now();panel.querySelector('.altars').classList.add('done');b.classList.add('won');sound(70,.12,.5);setTimeout(()=>pick(b.dataset.path),calmMotion?200:1000)});return true}
 function pick(id){const r=offer.find(r=>r.id===id);if(state!=='path'||!r)return false;Moments.close();offer=[];now=r.id;state='play';overlay.classList.add('hidden');if(id==='fuente'&&life<MAX_LIFE)life++;if(r.hard)Goals.add('puerta');Narrative.emit('path:pick',r.hard?'hard':'safe');delete comboSeen[r.name];combo(r.name,r.icon);return true}
 function update(dt){if(wait>0&&!Relics.pending&&!Loot.pending&&(wait-=dt)<=0)show()}
 // Arco de piedra: hiedra en la tranquila, pinchos y calavera en la otra. Al elegirla se abre.
 function draw(g,t,w,h,i,n){const r=list[n],T=['#102c20','#35603b','#8bac50','#c7d98b'],B=(c,x,y,a,b)=>{g.fillStyle=T[c];g.fillRect(Math.round(x),Math.round(y),Math.round(a),Math.round(b))},cx=w/2,f=h-8,L=picked===i?Math.min(1,(performance.now()-at)/650):0,half=(R,y0,y)=>y-y0>=R?R:Math.round(Math.sqrt(Math.max(0,R*R-(R-(y-y0))**2)));
  B(0,0,0,w,h);
  for(let y=14;y<f;y++){const a=half(44,14,y);B(0,cx-a-1,y,a*2+2,1);B(1,cx-a,y,a*2,1);B(3,cx-a,y,2,1);if(a>6)B(2,cx-a+2,y,4,1)}
  // Dovelas y sillares.
  for(let k=1;k<8;k++){const a=Math.PI*k/8,c=Math.cos(a),s=Math.sin(a);for(let q=33;q<44;q++)B(0,cx-c*q,58-s*q,1,1)}for(let y=66;y<f;y+=12){B(0,cx-44,y,11,1);B(0,cx+33,y,11,1)}
  for(let y=25;y<f;y++){const a=half(33,25,y);B(0,cx-a,y,a*2,1)}
  if(L>0)for(let y=28;y<f;y++){const a=half(30,28,y);B(3,cx-a,y,a*2,1)}
  // Hojas de la puerta, que se apartan.
  for(let y=28;y<f;y++){const a=half(30,28,y),q=Math.round(a*(1-L));if(q<1)continue;for(const s of [-1,1]){const x=s<0?cx-a:cx+a-q;B(r.hard?1:2,x,y,q,1);if(!r.hard&&y%9===0)B(1,x,y,q,1);if(r.hard&&(y%22<2))B(2,x,y,q,1)}if(L<.05)B(0,cx-1,y,2,1)}
  if(L<.05){B(0,cx-20,52,40,40);B(3,cx-19,53,38,38);B(0,cx-18,54,36,36);const art=window.cartoonArt;if(art?.frames)Pocket.mini(g,art,'i:'+r.icon,cx,72,1,36);for(const s of [-1,1])B(3,cx+s*6-1,100,3,3)}
  if(r.hard){for(let k=0;k<7;k++)for(let y=0;y<7;y++)B(3,cx-40+k*13-(y>>1),7+y+Math.abs(k-3)*2,1+(y>>1)*2,1);Pocket.bitmap(g,'t:skull',()=>Pocket.tiny.skull,cx,20,1)}
  else for(let k=0;k<15;k++){const a=Math.PI*(k+.5)/15,x=cx-Math.cos(a)*43,y=58-Math.sin(a)*43+(k%3);B(0,x-4,y-3,8,7);B(2,x-3,y-2,6,5);B(3,x-3,y-2,3,2)}
  for(const s of [-1,1]){const x=cx+s*48,z=calmMotion?0:Math.floor(t*6+s)%2;B(2,x-1,74,3,10);B(3,x-2,69,5,5);B(3,x-1+z,65,2,4)}
  B(2,2,f,w-4,2);B(1,2,f+2,w-4,4)}
 const is=(...a)=>a.includes(now);
 return {list,reset,open,show,pick,update,draw,get now(){return now},set now(v){now=v},get offer(){return offer},get pending(){return wait>0},set wait(v){wait=v},
  icon:()=>{const r=list.find(r=>r.id===now);return r&&now!=='fuente'?'<span class="relic">'+tile(r.icon,'Camino: '+r.name)+'</span>':''},
  get hp(){return is('mina')?1.2:1},get slow(){return is('atajo')?.85:1},get gold(){return is('mina')?2:1},get xp(){return is('nido')?1.5:1},get horde(){return is('nido')?.7:1},get calm(){return is('feria')?.45:1},get lives(){return is('guarida')?1:0},get twice(){return is('guarida')}};
})();
