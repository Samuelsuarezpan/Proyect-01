/* Jefes: lo común a los ocho (llegada, vidas, guardia, premio y presentación). Cada duelo vive en su módulo:
   boss-slime, boss-tree, boss-spider, boss-lich, boss-bull, boss-lava, boss-dragon y boss-yeti, sobre la base de duel.js.
   El poder del héroe rompe cualquier guardia unos segundos. */
const Bosses=(()=>{
 const R=50,INTRO=3.7,ART={frost:0,tar:1,breaker:2,split:3,tree:4,lich:5,lava:6,yeti:7},HOME=[['tar','tree'],['split','lich'],['breaker','lava'],['frost','yeti']];
 const info={frost:['Golpea la boca','cuando la abra'],tar:['Cuidado con su sombra','y pégale al caer'],breaker:['Que se estrelle','contra el escudo'],split:['Rompe sus huevos','y no te enredes'],tree:['Acierta sus runas','y huye de las raíces'],lich:['No pierdas de vista','al verdadero'],lava:['Golpes seguidos','para partir su coraza'],yeti:['Rompe la bola','antes de que la lance'],forgotten:['Quiere que lo olvides','todo']};
 const api={intro:0,who:null,lift:e=>lift(e)};
 const solo={tar:SlimeKing,tree:OldTree,split:SpiderQueen,lich:LichKing,breaker:Minotaur,lava:LavaGiant,frost:IceDragon,yeti:SnowYeti,forgotten:Forgotten},own=e=>e.doom?Doom:solo[e.bossKind];
 const minions=e=>enemies.filter(a=>!a.dead&&a.owner===e);
 const isOpen=e=>own(e).open(e);
 function setup(e){Object.assign(e,{r:R,open:0,step:2.6,mode:'walk',low:1,gulp:0,back:0,rise:0,clink:0,grace:0,lives:3,armorSegments:0});own(e).setup(e);hurt0=Wound.count;api.intro=INTRO;api.who=e;beats=0;dragging=false;dragId=null}
 let seen=[],beats=0,hurt0=0;
 // Cada mundo tiene sus dos jefes: no repite hasta haber visto ambos.
 function next(){const own=HOME[roomIndex()],left=own.filter(k=>!seen.includes(k)),need=Daily.on?[]:(left.length?left:own).filter(Saga.wanted),pool=need.length?need:left.length?left:own,k=Daily.same('jefe',()=>pool[Math.floor(Math.random()*pool.length)]);if(!left.length)seen=seen.filter(q=>!own.includes(q));seen.push(k);return k}
 function rune(p){for(const e of enemies)if(e.type==='boss'&&!e.dead)own(e)?.rune?.(e,p)}
 // Multiplicador de daño según la guardia.
 function guard(e,b,direct){if(!e.arrived)return .05;const n=own(e).guard(e,direct);if(b&&n<.5)e.clang=(e.clang||0)+1;if(n<.5&&n>0&&time-(e.clink||0)>.3){e.clink=time;sound(1500,.02,.05)}return n}
 function struck(e,n){own(e).struck(e,n)}
 // Los duelos tienen tres actos: una vida de más (puerta «Guarida») repite el primero desde cero.
 function again(e){const {lives,max}=e;for(const a of enemies)if(a.owner===e)a.dead=true;own(e).setup(e);Object.assign(e,{lives,max,hp:max});return '¡LE QUEDAN '+lives+' VIDAS!'}
 // Cada vida es una barra entera. Al perder una se rehace, cierra la guardia, llama a los suyos y pelea más deprisa.
 function revive(e){if(!(e.lives>1))return false;e.lives--;Object.assign(e,{hp:e.max,low:1.2,open:0,gulp:0,marks:0,grace:1.3,bossWind:0,bossPhase:e.bossPhase+1,phased:false,mode:'walk',step:2,back:42});
  for(const a of minions(e))a.dead=true;for(const lane of [1,4])Troops.fit(laneEnemy(Troops.door(),Math.min(FLOOR-16,e.y+62),lane,true));for(let i=-1;i<2;i++)dropCrystal(clamp(e.x+i*30,30,390),e.y-10,2);
  shake=.45;rings.push({x:e.x,y:e.y,r:150,t:.7,max:.7,c:'#ffe08a'});announce=e.lives>2?again(e):own(e).turn(e);Narrative.emit('boss:turn');hordeAlert=2.1;sound(135,.06,.25);sound(66,.1,.5);return true}
 // El poder del héroe abre la guardia.
 function crack(e){own(e).crack(e)}
 function minion(e,dt){const o=e.owner;if(e.half||e.fruit){if(o.dead)e.dead=true;return}if(o.dead){e.dead=true;particle(e.x,e.y,'#d8f0a0',8);return}
  e.age+=dt;const slow=e.frozen>0?.4:1;if(e.age<.8){e.x=clamp(e.x+e.side*105*dt*slow,24,396);e.y=Math.max(DANGER+30,e.y-85*dt*slow);return}
  const dx=o.x-e.x,dy=o.y-e.y,d=Math.hypot(dx,dy)||1;e.x+=dx/d*24*dt*slow;e.y+=dy/d*24*dt*slow;
  if(d<o.r+4){e.dead=true;o.hp=Math.min(o.max,o.hp+o.max*.04);particle(e.x,e.y,'#b7e778',10);addLabel(o.x,o.y-o.r-14,'','heal');sound(240,.05,.2)}}
 const first=e=>Duel.act(e)===1,shut=e=>first(e)&&e.clang>2&&!isOpen(e);
 const clue={tar:shut,tree:shut,split:shut,lich:e=>e.m==='mix'||e.m==='pick',breaker:e=>e.m==='aim',lava:e=>e.heat>=4,frost:e=>e.m==='gulp',yeti:e=>e.m==='hold'};
 function motion(e,dt){
  if(!e.mode)setup(e);const stop=bossStopY();e.grace=Math.max(0,(e.grace||0)-dt);
  // Aplasta los pivotes que pisa: nada queda escondido detrás.
  for(const p of pegs)if(p.fixed&&!p.broken&&p.y<FLOOR&&Math.hypot(p.x-e.x,p.y-e.y)<e.r+p.r)breakPeg(p);
  // Entra a pisotones: tiembla la máquina y las tropas se apartan.
  if(!e.arrived){e.y=Math.max(stop,e.y-70*dt);e.stomp=(e.stomp||0)-dt;if(e.stomp<=0){e.stomp=.42;shake=.2;sound(62,.12,.22);for(const d of [-1,1])smoke(e.x+d*34,e.y+e.r,13)}if(e.y<=stop+.01){e.arrived=true;shake=.55;sound(48,.16,.6);Feel.buzz(45);rings.push({x:e.x,y:e.y,r:190,t:.6,max:.6,c:'#ffe08a'});for(const a of enemies)if(a!==e&&!a.dead&&!a.owner&&Math.hypot(a.x-e.x,a.y-e.y)<150)a.ky=(a.ky||0)+130;}return}
  if(Second.boss(e,dt))return;own(e).motion(e,dt);if(state!=='play'||e.dead)return;
  // Oliver cae en la cuenta del truco cuando lo ve, no antes; y se anima cuando se abre.
  if(!e.hint&&clue[e.bossKind]?.(e)){e.hint=1;Narrative.emit('boss:weakness',e.bossKind)}
  const o=isOpen(e);if(o&&!e.wasOpen&&e.hint)Narrative.emit('boss:open');e.wasOpen=o}
 // Premio: cristales y, si falta, una vida.
 function reward(e){Chip.fx('win');if(Practice.on)return Practice.beat(e.bossKind);if(e.bossKind==='forgotten')return Saga.win();Saga.record(e.bossKind);Narrative.emit('boss:beat',e.bossKind);Learn.win();if(Learn.relics)Relics.drop(e.bossKind);Goals.add('jefe');if(Wound.count===hurt0)Goals.add('limpio');if(!Daily.on)Progress.award(e.bossKind);for(let i=-2;i<3;i++)dropCrystal(clamp(e.x+i*26,30,390),e.y-10,3);if(life<MAX_LIFE){life++;addLabel(e.x,e.y-30,'+1','heart')}}
 const INK='#102c20',ink=c=>Pocket.on?c:null;
 function under(){for(const e of enemies)if(e.type==='boss'&&!e.dead)own(e).under(e)}
 // Los jefes altos llevan sus marcas más arriba, para no taparles la cara. Alto de la lámina, en sus píxeles.
 const TALL={lich:190,tree:186,lava:184},lift=e=>window.SiegeMotion&&Pocket.on&&TALL[e.bossKind]?Math.max(0,TALL[e.bossKind]/1.5/(canvas.width/W)-e.r*2-13):0;
 // Encima: guardia cerrada (anillo roto y escudo) o punto débil (flechas).
 function over(e){if(e.type!=='boss'||e.dead||!e.arrived)return;const lo=ink('#c7d98b')||'#ffffff',dk=ink(INK)||'#3b2050',t=calmMotion?0:time;if(own(e).hidden(e))return;const up=lift(e);
  if(isOpen(e)){const y=e.y-e.r-up-(Pocket.on?34:46)+Math.abs(Math.sin(t*7))*8;for(const [w,c] of [[9,lo],[4.5,dk]]){ctx.strokeStyle=c;ctx.lineWidth=w;for(const d of [0,11]){ctx.beginPath();ctx.moveTo(e.x-13,y+d-6);ctx.lineTo(e.x,y+d+5);ctx.lineTo(e.x+13,y+d-6);ctx.stroke()}}
   if(e.open>0)for(let i=0;i<3;i++){const a=t*4+i*2.1,x=e.x+Math.cos(a)*36,Y=e.y-e.r-up+Math.sin(a)*9;circle(x,Y,5,dk);circle(x,Y,3,lo)}}
  else{ctx.lineCap='butt';for(const [w,c] of [[7,lo],[3.5,dk]]){ctx.strokeStyle=c;ctx.lineWidth=w;for(let i=0;i<6;i++){const a=t*.7+i*Math.PI/3;ctx.beginPath();ctx.arc(e.x,e.y-up*.6,e.r+14+up*.5,a+(w>5?-.03:0),a+.62+(w>5?.03:0));ctx.stroke()}}
   const y=e.y-e.r-up-(Pocket.on?27:40);for(const [g,c] of [[3,lo],[0,dk]]){ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(e.x-11-g,y-11-g);ctx.lineTo(e.x+11+g,y-11-g);ctx.lineTo(e.x+11+g,y+2);ctx.lineTo(e.x,y+13+g*1.4);ctx.lineTo(e.x-11-g,y+2);ctx.fill()}ctx.fillStyle=lo;ctx.fillRect(e.x-2,y-7,4,13);ctx.fillRect(e.x-6,y-3,12,4)}}
 // Llegada: alarma, la ilustración cae de golpe con su nombre y la pista. El juego espera; un toque la salta.
 function skip(){if(api.intro>.25&&api.intro<INTRO-1.5)api.intro=.25}
 function card(){const e=api.who;if(api.intro<=0||!e)return;const k=INTRO-api.intro,n=canvas.width/W,px=1/n,dk='#1c192e',lo='#f6d79a',mi='#a79bbf',de='#534766',top=DANGER,H0=FLOOR-DANGER,cx=210;
  const box=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)},beat=(t,f)=>{if(k>=t&&beats<=t){beats=t+.001;f()}};
  for(const t of [0,.3,.6])beat(t,()=>{sound(t===.3?330:440,.07,.22);sound(70,.1,.25)});beat(.95,()=>{sound(48,.18,.7);sound(96,.12,.5);sound(1400,.03,.12)});
  const shut=calmMotion?1:Math.min(1,k*5,api.intro*5),half=H0/2*shut;box(9,top,402,half,dk);box(9,FLOOR+1-half,402,half,dk);if(shut<1)return;box(9,top,402,H0+1,dk);
  // Bandas de peligro que corren arriba y abajo.
  ctx.save();ctx.beginPath();ctx.rect(9,top,402,H0+1);ctx.clip();const run=calmMotion?0:k*60%32;for(const [y,s] of [[top+4,1],[FLOOR-20,-1]]){box(9,y,402,16,lo);ctx.fillStyle=dk;for(let x=-32+(s>0?run:32-run);x<430;x+=32){ctx.beginPath();ctx.moveTo(x,y+16);ctx.lineTo(x+16,y);ctx.lineTo(x+32,y);ctx.lineTo(x+16,y+16);ctx.fill()}}
  if(k<.95){if(calmMotion||Math.floor(k*6.5)%2===0){txt('¡Peligro!',cx,top+H0/2-14,30,lo,'center',900);txt('Llega un jefe',cx,top+H0/2+20,14,mi,'center',900)}ctx.restore();return}
  const art=ART[e.bossKind]===undefined?null:window.cartoonArt?.bosses,w=272,h=232,q=k-.95,room=H0-44-92*Math.max(1,px),fall=calmMotion?0:Math.max(0,1-q*8),jolt=calmMotion||q>.45?0:Math.sin(q*70)*(1-q/.45)*7,X=Math.round((cx+jolt)*n-w/2)/n,Y=Math.round((top+26+Math.max(0,(room-h*px)/2)-fall*340)*n)/n;
  box(X-5*px,Y-5*px,(w+10)*px,(h+10)*px,lo);box(X-3*px,Y-3*px,(w+6)*px,(h+6)*px,dk);
  if(art){const row=ART[e.bossKind]*236,z=calmMotion?1:Math.min(1,Math.max(0,(q-.1)/.42)),up=z>=1?0:Math.round(236*(1-(1+2.2*Math.pow(z-1,3)+1.2*Math.pow(z-1,2))));ctx.imageSmoothingEnabled=false;Color16.draw(ctx,art,0,row,w,h,X,Y,w*px,h*px,e.bossKind);
   // El jefe salta desde abajo, se pasa un poco y se queda respirando.
   ctx.save();ctx.beginPath();ctx.rect(X,Y,w*px,h*px);ctx.clip();Character16.draw(ctx,art,w+(calmMotion?0:Math.floor(q*13)%12)*236,row,236,236,X+18*px,Y+(up-2)*px,236*px,236*px,e.bossKind,true,true);ctx.restore()}else{box(X,Y,w*px,h*px,mi);if(e.bossKind==='forgotten'){ctx.save();ctx.beginPath();ctx.rect(X,Y,w*px,h*px);ctx.clip();Forgotten.body(ctx,cx,Y+h*px*.56,calmMotion?0:k,1.25*px/(2/3),{});ctx.restore()}else spriteEnemy({...e,x:cx,y:Y+h*px/2,hit:0,bossWind:0,open:0,phased:false})}
  if(q>.12&&q<.2&&!calmMotion)box(X,Y,w*px,h*px,lo);
  const y=Y+(h+14)*px,slide=calmMotion?0:Math.max(0,1-(q-.25)*7)*420;
  if(q>.25||calmMotion){box(9-slide,y,402,34,lo);txt(bossSpecs[e.bossKind].name.toLowerCase().replace(/(^| )./g,c=>c.toUpperCase()).replace(' De ',' de '),cx-slide,y+17,24,dk,'center',900)}
  if(q>.6||calmMotion)(e.doom?['Nadie ha podido','nunca con él']:info[e.bossKind]).forEach((t,i)=>txt(t,cx,y+50+i*19*Math.max(1,px*.9),13,lo,'center',800));
  ctx.restore()}
 // Bordes de la arena marcados mientras dura el combate.
 function arena(){if(!enemies.some(e=>e.type==='boss'&&!e.dead))return;const a=calmMotion?0:time*14%24;ctx.save();ctx.beginPath();ctx.rect(LEFT-3,DANGER,10,FLOOR-DANGER);ctx.rect(RIGHT-7,DANGER,10,FLOOR-DANGER);ctx.clip();ctx.fillStyle=Pocket.on?'#35603b':'#c8283c';for(let y=DANGER-24+a;y<FLOOR+24;y+=24)for(const x of [LEFT-3,RIGHT-7]){ctx.beginPath();ctx.moveTo(x,y+10);ctx.lineTo(x+10,y);ctx.lineTo(x+10,y+11);ctx.lineTo(x,y+21);ctx.fill()}ctx.restore()}
 const chief=()=>enemies.find(e=>e.type==='boss'&&!e.dead&&own(e)),top=()=>{const e=chief();if(!e)return;own(e).top(e);if(Second.cast&&!own(e).draws)Duel.drawStrikes()},danger=()=>{const e=chief();if(!e)return [];return Second.cast?Duel.zones():own(e).danger(e)},aims=()=>{const e=chief();return e?(own(e).aims?.(e)||[]):[]};
 return Object.assign(api,{next,top,danger,aims,duel:()=>chief(),rune,skip,reset(){seen=[]},ART,setup,guard,struck,revive,crack,minion,motion,reward,under,over,card,arena,isOpen,hides:e=>!!own(e).hidden(e),minions});
})();
