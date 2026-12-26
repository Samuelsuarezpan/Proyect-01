/* Habilidades pensadas para combinarse: Ráfaga (wind), Marca (target), Almas (skull) y Trébol (luck), y los combos
   que comparten con las demás. Los identificadores son los de su icono. */
const Arcana=(()=>{
 const lv=id=>cannonLevels[id]||0,pair=(a,b)=>lv(a)>0&&lv(b)>0,evo=id=>Loot.evolved.has(id);
 const onField=e=>!e.dead&&!(e.grave>0)&&e.y-e.r<FLOOR,plain=e=>e.type!=='boss'&&!e.half&&!e.twin&&!e.owner;
 let souls=[],tally=0,ours=false;
 function reset(){souls=[];tally=0;ours=false}
 // Trébol: a veces el golpe hace mucho más daño. Con Rebote, los rebotes suben la suerte; con Marca, se dobla.
 const chance=(e,b)=>lv('luck')?Math.min(.6,(.08*lv('luck')+(pair('luck','rebound')?.04*Math.min(6,b.chainHits||0):0))*(e.mark>0?2:1)):0;
 function crit(e,b){if(Math.random()>=chance(e,b))return 1;addLabel(e.x,e.y-e.r-6,'','luck');if(pair('luck','heavy')&&plain(e))e.frozen=Math.max(e.frozen,1);return evo('jackpot')?3.6:2.25}
 // Marca: todo lo que recibe un enemigo marcado duele más.
 const weak=e=>e.mark>0?1+.1*lv('target'):1,doom=e=>e.mark>0&&pair('target','sniper')&&plain(e)&&e.hp<e.max*.2;
 const shock=e=>e.mark>0&&pair('target','electric')?1.6:1;
 // Ráfaga: el primer golpe de cada bola empuja hacia atrás a la tropa de alrededor. A cada uno, como mucho cada 1,6 s.
 function gust(e,b){if(!lv('wind')||b.child||b.blown)return;b.blown=true;
  const R=(48+12*lv('wind'))*(evo('typhoon')?1.8:1)+(pair('wind','heavy')?26:0),v=(38+18*lv('wind'))*(pair('wind','heavy')?1.35:1);rings.push({x:e.x,y:e.y,r:R,t:.34,max:.34,c:'#d9f2ff'});
  for(const a of enemies)if(onField(a)&&plain(a)&&Math.hypot(a.x-e.x,a.y-e.y)<R+a.r&&!(time-(a.gust??-9)<1.6)){a.gust=time;a.ky=Math.max(a.ky||0,v*Worlds.shove);if(pair('wind','frost'))a.frozen=Math.max(a.frozen,.9)}}
 function impact(e,b){gust(e,b);if(lv('target'))e.mark=Math.max(e.mark||0,3+lv('target'))}
 // Almas: de cada baja sale un alma que busca a otro enemigo. Las bajas de las almas no sueltan más,
 // y las almas añadidas por un combo golpean la mitad.
 function kill(e){if(!lv('skull')||ours||e.reinforcement&&++tally%2)return;const n=1+(pair('skull','shards')?1:0)+(evo('reaper')?1:0);for(let i=0;i<n&&souls.length<14;i++)souls.push({x:e.x,y:e.y,vx:(i-(n-1)/2)*150,vy:-60,t:0,to:null,k:i?.5:1})}
 function seek(s){let best=null,d=1e9;for(const e of enemies){if(!onField(e)||souls.some(o=>o!==s&&o.to===e))continue;const q=Math.hypot(e.x-s.x,e.y-s.y)*(pair('skull','target')&&e.mark>0?.4:1);if(q<d){d=q;best=e}}return best||enemies.find(onField)||null}
 function hit(s){const e=s.to;ours=true;if(pair('skull','target'))e.mark=Math.max(e.mark||0,4);if(pair('skull','venom'))poisonEnemy(e,{venom:lv('venom'),power:damage},.8);hurt(e,damage*(.3+.16*lv('skull'))*s.k,null,null,true);ours=false}
 function update(dt){for(const e of enemies)if(e.mark>0)e.mark=Math.max(0,e.mark-dt);
  for(const s of souls){s.t+=dt;if(!s.to||s.to.dead)s.to=seek(s);if(!s.to){s.y-=40*dt;continue}const dx=s.to.x-s.x,dy=s.to.y-s.y,d=Math.hypot(dx,dy)||1,v=120+260*Math.min(1,s.t);if(d<s.to.r*.6+v*dt){hit(s);s.t=99;continue}const k=Math.min(1,dt*7);s.vx+=(dx/d*v-s.vx)*k;s.vy+=(dy/d*v-s.vy)*k;s.x+=s.vx*dt;s.y+=s.vy*dt}
  souls=souls.filter(s=>s.t<3)}
 // Marca: cuatro esquinas quietas alrededor. Alma: llamita con dos ojos.
 const corners=r=>{const n=r*2+1;return Array.from({length:n},(_,y)=>Array.from({length:n},(_,x)=>{const a=Math.min(x,n-1-x),b=Math.min(y,n-1-y);return a<2&&b<6||b<2&&a<6?'0':a<3&&b<7||b<3&&a<7?'3':'.'}).join(''))};
 const wisp=['...00....','..0330...','..03330..','.033330..','.0303030.','.0333330.','.0333330.','..03330..','...000...'];
 function draw(){const k=canvas.width/W;
  if(lv('target')||souls.length)for(const e of enemies)if(e.mark>0&&onField(e)&&e.y>DANGER&&(e.mark>.6||calmMotion||e.mark%.2<.1)){const r=Math.round((e.r+9)*k);Pocket.bitmap(ctx,'mark:'+r,()=>corners(r),e.x,e.y+e.r-r/k+5,k)}
  for(const s of souls)Pocket.bitmap(ctx,'wisp',()=>wisp,s.x,s.y,k)}
 return {reset,update,draw,crit,chance,weak,doom,shock,impact,kill,pair,get souls(){return souls}};
})();
