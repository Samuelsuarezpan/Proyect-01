/* Cementerio: las seis mejores partidas quedan como tumbas, con el héroe, el tiempo y quién acabó con ella.
   localStorage 'toy-attack-graves-v1': [{t, hero, by}]; `by` es la figura del culpable. */
const Graves=(()=>{
 const KEY='toy-attack-graves-v1',MAX=6,CW=118,CH=92,TOP_=42,T=['#102c20','#35603b','#8bac50','#c7d98b'];
 let list=[],by='',last=null;
 try{const m=JSON.parse(localStorage.getItem(KEY)||'[]');if(Array.isArray(m))list=m.filter(g=>g&&Number(g.t)>0).map(g=>({t:Number(g.t),hero:starters_ok(g.hero),by:String(g.by||'')})).slice(0,MAX)}catch{}
 function starters_ok(h){return ['normal','rapid','impact','oliver'].includes(h)?h:'normal'}
 const blame=id=>by=id;
 function add(t){last={t,hero:starter,by};list.push(last);list.sort((a,b)=>b.t-a.t);list=list.slice(0,MAX);try{localStorage.setItem(KEY,JSON.stringify(list))}catch{}}
 function show(back){state='menu';Narrative.visit('graves',list.length?'some':'none');overlay.classList.remove('menuPanel');const rows=Math.max(1,Math.ceil(list.length/2));
  panel.innerHTML='<h2>Cementerio</h2>'+(list.length?Moments.canvas('cementerio',CW*2,CH*rows+TOP_):'<p>Aquí quedarán tus mejores partidas.</p>')+(Saga.done.arthur?'<button class="secondary" id="kin">'+tile('ghost')+'Lápidas antiguas</button>':'')+'<button class="secondary" id="back">Volver</button>';Moments.open('mMuerte');overlay.classList.add('now');panel.querySelector('#back').onclick=()=>{Moments.reset();back()};const kin=panel.querySelector('#kin');if(kin)kin.onclick=()=>{Moments.reset();Scene.play([{art:Saga.done.family?'lapidas:3':'lapidas:1',hold:true}],()=>show(back))};
  panel.querySelector('.stage')?.setAttribute('aria-label',list.map(g=>clock(g.t)).join(', '))}
 const box=(g,c,x,y,w,h)=>{g.fillStyle=T[c];g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))};
 const slab=(g,c,x,y,w,h,R)=>{for(let i=0;i<h;i++){const s=i<R?Math.round(R-Math.sqrt(R*R-(R-i)**2)):0;box(g,c,x+s,y+i,w-s*2,1)}};
 const big=document.createElement('canvas');big.width=big.height=150;
 function draw(g,t){const w=g.canvas.width,h=g.canvas.height,art=window.cartoonArt;box(g,0,0,0,w,h);
  for(let i=0;i<16;i++)if(calmMotion||Math.sin(t*1.2+i*2)>-.7)box(g,i%3?1:2,6+i*61%(w-12),4+i*37%(h-20),1+(i%5<1),1+(i%5<1));
  // Un jefe asoma como una sombra detrás de su tumba.
  if(art?.cast)list.forEach((q,i)=>{if(!q.by.startsWith('b:'))return;const c=big.getContext('2d');c.globalCompositeOperation='source-over';c.clearRect(0,0,150,150);Pocket.sprite(c,art,'e:boss-'+q.by.slice(2),0,75,140,1);c.globalCompositeOperation='source-in';c.fillStyle=T[1];c.fillRect(0,0,150,150);g.drawImage(big,clamp(i%2*CW-25,-13,w-137),(i>>1)*CH+TOP_+CH-142)});
  list.forEach((q,i)=>{const x=i%2*CW,y=(i>>1)*CH+TOP_,floor=y+CH-6,cx=x+50,boss=q.by.startsWith('b:');
   for(let k=0;k<CW;k+=2)box(g,1,x+k,floor-3+Math.round(((k-CW/2)/CW)**2*8),2,8);
   slab(g,0,cx-46,floor-64,92,66,20);slab(g,3,cx-44,floor-62,88,62,18);slab(g,2,cx-42,floor-60,86,60,17);box(g,1,cx+40,floor-42,4,42);
   Pocket.mini(g,art,'i:face-'+q.hero,cx,floor-47,1,18);if(i===0)for(const s of [-1,1])Pocket.bitmap(g,'t:crown9',()=>['3...3...3','33.333.33','333333333','333333333','333333333'].map(r=>r.replace(/3/g,'0')),cx+s*20,floor-46,1);
   const s=clock(q.t);Pocket.text(g,s,cx+1,floor-23,32,T[3],'center',1);Pocket.text(g,s,cx,floor-24,32,T[0],'center',1);
   for(let k=3;k<CW;k+=8){box(g,2,x+k,floor-3,1,4);box(g,2,x+k+2,floor-5,1,6)}
   if(q.by&&!boss&&art?.cast)Pocket.sprite(g,art,q.by,calmMotion?0:Math.floor((t*.7+i*.2)*24)%24,x+CW-20,floor+3,1);
   if(q===last)box(g,3,cx-20,floor+3,40,1)})}
 return {add,blame,show,draw,get list(){return list},get by(){return by},wipe(){list=[];last=null;try{localStorage.removeItem(KEY)}catch{}}};
})();
