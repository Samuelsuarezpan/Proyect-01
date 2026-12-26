/* Adaptador visual para el motor Pocket Siege V0.89. Nada cambia las reglas. */
(function(){
 const base=new URL('./',document.currentScript.src),manifest=window.SiegeMotionManifest,sel=window.PocketSiegeStateMotion,images=new Map;let lastWound=0,woundAt=-9;
 if(!manifest||!sel)return;
 function image(file){let x=images.get(file);if(x){images.delete(file);images.set(file,x);return x}x=new Image();x.decoding='async';x.src=new URL(file,base).href;images.set(file,x);while(images.size>18)images.delete(images.keys().next().value);return x}
 function draw(ctx,id,state,x,feet,px,scale=1,calm=false){const s=manifest.clips[id],d=s?.states[state?.name];if(!d)return false;const im=image(d.file);if(!im.complete||!im.naturalWidth)return false;let n=sel.frame(state,d.frames,calm),N=s.cell,A=s.anchor,k=1.5*px/scale;ctx.imageSmoothingEnabled=false;ctx.drawImage(im,n%6*N,Math.floor(n/6)*N,N,N,(Math.round(x*k)-A[0])/k,(Math.round(feet*k)-A[1])/k,N/k,N/k);return true;}
 function env(id,e){let out={};try{out.hard=Duel.hard();out.zones=Duel.zones();if(id==='frost')out.jet=IceDragon.jet;if(id==='tar')out.kids=SlimeKing.kids(e).length;if(id==='breaker')out.axe=Minotaur.axe;if(id==='split')out.shots=SpiderQueen.shots;if(id==='tree'){out.roots=OldTree.roots;out.thorn=OldTree.thorn;out.fruits=OldTree.fruits}if(id==='lich')out.rite=LichKing.rite;if(id==='lava')out.fists=LavaGiant.fists;if(id==='yeti'){out.block=SnowYeti.block;out.gale=SnowYeti.gale}}catch(_){}return out}
 function boss(ctx,key,e,x,feet,px,t,calm){const id=e.bossKind||e.owner?.bossKind||(key.startsWith('b:')?key.slice(2):null);if(!manifest.clips[id]?.acts||!(e.type==='boss'||e.half||e.twin))return false;
 let state=sel.boss(e,t,env(id,e));if(!state)return false;
 if(e.type==='boss'&&!e.arrived)state={name:'arrival',progress:(t%1+1)%1};
 else if(e.type==='boss'&&e.grace>0)state={name:'phaseChange',progress:Math.max(0,1-e.grace/1.3)};
 else if(e.hit>.02&&state.name==='idle')state={name:'hit',progress:Math.max(0,1-e.hit/.28)};
 return draw(ctx,id,state,x,feet,px,e.half?.62:1,calm)||draw(ctx,id,{name:'idle',progress:(t%1+1)%1},x,feet,px,e.half?.62:1,calm)}
 function hero(ctx,id,o,x,feet,px){try{let count=Wound.count;if(count!==lastWound){lastWound=count;woundAt=performance.now()/1000}let t=performance.now()/1000-woundAt;if(Wound.on()&&t>=0&&t<.35)o={...o,hurt:t/.35}}catch(_){}return draw(ctx,id,sel.hero(id,o),x,feet,px,1,o.calm)||draw(ctx,id,{name:'idle',progress:0},x,feet,px)}
 function death(ctx,d,t,px,calm){if(!d.boss)return false;let id=d.key.startsWith('b:')?d.key.slice(2):null;if(!id)return false;let p=Math.max(0,Math.min(1,(t-d.born)/d.ttl));return draw(ctx,id,{name:'defeat',progress:p},d.x,d.y+d.r+2,px,1,calm)}
 function heroFall(ctx,id,x,y,px,p){return draw(ctx,id,{name:'defeat',progress:Math.max(0,Math.min(1,p))},x,y,px)}
 window.SiegeMotion={boss,hero,death,heroFall};
})();
