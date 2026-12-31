/* Adaptador visual para el motor Pocket Siege V0.89. Nada cambia las reglas. */
(function(){
 const base=new URL('./siege-motion/',document.baseURI),manifest=window.SiegeMotionManifest,sel=window.PocketSiegeStateMotion,images=new Map;let lastWound=0,woundAt=-9;
 if(!manifest||!sel)return;
 // Láminas compactas (tools/siege-pack.py). Se descodifican fuera del dibujo y se quedan listas en memoria:
 // descodificarlas al pintar paraba el juego. Al pasar del tope se sueltan las que llevan más tiempo sin usarse.
 const packed=window.SiegeMotionPacked||{},LIMIT=72e6;let bytes=0,busy=0;const queue=[];
 function free(x){bytes-=x.size;x.size=0;if(x.bmp?.close)x.bmp.close();x.bmp=null}
 function trim(){for(const [k,x] of images){if(bytes<=LIMIT)return;if(!x.bmp||performance.now()-x.used<4000)continue;images.delete(k);free(x)}}
 function pump(){while(busy<2&&queue.length){const x=queue.shift(),im=new Image();busy++;im.src=new URL(x.file,base).href;
   im.decode().then(()=>window.createImageBitmap?createImageBitmap(im).catch(()=>im):im).then(b=>{x.bmp=b;x.used=performance.now();x.size=b.width*b.height*4;bytes+=x.size;trim()}).catch(()=>{x.failed=performance.now()}).finally(()=>{busy--;pump()})}}
 function image(file,now=true){let x=images.get(file);if(x&&x.failed&&performance.now()-x.failed>3000){images.delete(file);x=null}
  if(!x){x={file,bmp:null,size:0,used:0};images.set(file,x);now?queue.unshift(x):queue.push(x);pump()}
  else if(now){if(!x.bmp){const i=queue.indexOf(x);if(i>0){queue.splice(i,1);queue.unshift(x)}}images.delete(file);images.set(file,x)}
  if(now)x.used=performance.now();return x.bmp}
 // Prepara de antemano todas las posturas de una figura, para que ninguna se estrene a mitad de combate.
 function warm(id){const s=manifest.clips[id];if(s)for(const d of Object.values(s.states))image((packed[d.file]||[d.file])[0],false)}
 function draw(ctx,id,state,x,feet,px,scale=1,calm=false){const s=manifest.clips[id],d=s?.states[state?.name];if(!d)return false;const c=packed[d.file],im=image(c?c[0]:d.file);if(!im)return false;let n=sel.frame(state,d.frames,calm),N=s.cell,A=s.anchor,k=1.5*px/scale;ctx.imageSmoothingEnabled=false;if(c){const [,x0,y0,w,h,cols,order]=c,m=order[n];Character16.draw(ctx,im,m%cols*w,Math.floor(m/cols)*h,w,h,(Math.round(x*k)-A[0]+x0)/k,(Math.round(feet*k)-A[1]+y0)/k,w/k,h/k,id,state.name==='idle'||id==='split'&&state.name==='nest'||id==='tar'&&state.name==='brood');return true}Character16.draw(ctx,im,n%6*N,Math.floor(n/6)*N,N,N,(Math.round(x*k)-A[0])/k,(Math.round(feet*k)-A[1])/k,N/k,N/k,id,state.name==='idle');return true;}
 function env(id,e){let out={};try{out.hard=Duel.hard();out.zones=Duel.zones();if(id==='frost')out.jet=IceDragon.jet;if(id==='tar')out.kids=SlimeKing.kids(e).length;if(id==='breaker')out.axe=Minotaur.axe;if(id==='split')out.shots=SpiderQueen.shots;if(id==='tree'){out.roots=OldTree.roots;out.thorn=OldTree.thorn;out.fruits=OldTree.fruits}if(id==='lich')out.rite=LichKing.rite;if(id==='lava')out.fists=LavaGiant.fists;if(id==='yeti'){out.block=SnowYeti.block;out.gale=SnowYeti.gale}}catch(_){}return out}
 function boss(ctx,key,e,x,feet,px,t,calm){const id=e.bossKind||e.owner?.bossKind||(key.startsWith('b:')?key.slice(2):null);if(!manifest.clips[id]?.acts||!(e.type==='boss'||e.half||e.twin))return false;
 let state=sel.boss(e,t,env(id,e));if(!state)return false;
 if(e.type==='boss'&&!e.arrived)state={name:'arrival',progress:(t%1+1)%1};
 else if(e.type==='boss'&&e.grace>0)state={name:'phaseChange',progress:Math.max(0,1-e.grace/1.3)};
 else if(e.hit>.02&&state.name==='idle')state={name:'hit',progress:Math.max(0,1-e.hit/.28)};
 return draw(ctx,id,state,x,feet,px,e.half?.62:1,calm)||draw(ctx,id,{name:'idle',progress:(t%1+1)%1},x,feet,px,e.half?.62:1,calm)}
 function hero(ctx,id,o,x,feet,px){
  // Oliver lleva sus propias láminas (oliver.js), fuera del manifiesto.
  const kid=id==='oliver'&&!manifest.clips.oliver;try{let count=Wound.count;if(count!==lastWound){lastWound=count;woundAt=performance.now()/1000}let t=performance.now()/1000-woundAt;if(Wound.on()&&t>=0&&t<.35)o={...o,hurt:t/.35}}catch(_){}if(kid)return Oliver.draw(ctx,Oliver.pose(o),x,feet,px,1.5);return draw(ctx,id,sel.hero(id,o),x,feet,px,1,o.calm)||draw(ctx,id,{name:'idle',progress:0},x,feet,px)}
 function death(ctx,d,t,px,calm){if(!d.boss||calm)return false;const id=d.key.replace(/^(e:boss-|b:)/,'');let p=Math.max(0,Math.min(1,(t-d.born)/d.ttl));return draw(ctx,id,{name:'defeat',progress:p},d.x,d.y+d.r+2,px,1,calm)}
 function heroFall(ctx,id,x,y,px,p){if(id==='oliver'&&!manifest.clips.oliver)return Oliver.draw(ctx,'fall',x,y,px,1.5);return draw(ctx,id,{name:'defeat',progress:Math.max(0,Math.min(1,p))},x,y,px)}
 window.SiegeMotion={warm,boss,hero,death,heroFall};
})();
