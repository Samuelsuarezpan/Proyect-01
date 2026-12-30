/* Lo que dice Oliver. Escucha los sucesos del juego (`emit`, que llaman los propios módulos cuando pasa algo de verdad) y
   mira cada 0,2 s lo que no tiene un sitio único (`watch`). Hay cuatro tipos de frase (cats de story-texts.js):
   - recuerdos y revelaciones esperan en una cola guardada hasta un momento tranquilo y salen una sola vez;
   - tutorial y reacciones son del momento: si no pueden salir enseguida, se olvidan. Cada tipo lleva su propio ritmo.
   Si coinciden manda el `rank`: revelación, tutorial, recuerdo, reacción. Nunca hay dos burbujas a la vez.
   Jugando, la burbuja va en la franja de encima de la pantalla, con tope de frases por partida (`spare`); en menús, abajo.
   No recibe toques. Las frases con `stop` paran la partida (state 'talk') hasta tocar.
   Los héroes del cartucho hablan dentro del LCD; Oliver, el jugador real, siempre en bocadillos externos. localStorage 'toy-attack-story-v1'. */
const Narrative=(()=>{
 const KEY='toy-attack-story-v1',T=StoryTexts;
 // Cada frase completa lo que no diga con lo de su categoría. `own`: fases propias; sin ellas valen las de la categoría.
 for(const l of T.lines){l.cat??=l.stop?'reveal':'memory';const c=T.cats[l.cat];l.own=l.act===undefined?null:[].concat(l.act);for(const k of ['where','once','wait','cool','rest','max'])l[k]??=c[k]}
 const byId=Object.fromEntries(T.lines.map(l=>[l.id,l])),rank=l=>l.rank??T.cats[l.cat]?.rank??0,live=l=>l.cat==='reaction'||l.cat==='tutorial';
 // Índice suceso → frases: los sucesos llegan a decenas por segundo y así casi todos se descartan sin buscar.
 const index=new Map();for(const l of T.lines)for(const k of l.on){const [ev,from]=k.split('@');index.has(ev)||index.set(ev,[]);index.get(ev).push([l,Number(from)||0])}
 let aim=null,on=true,runs=0,shown={},queue=[],box=null,now=null,breath=0,stops=0,clock=0,hot=null,next={},veil=null,snap=null,finger=null,ended=0,last={},at={},guided='',spoke=0,lulls=0,born={},said={},goal='';
 try{const m=JSON.parse(localStorage.getItem(KEY)||'{}')||{};on=m.on!==false;runs=Math.max(0,Math.floor(Number(m.runs)||0));for(const id in m.shown||{})if(byId[id])shown[id]=Math.max(1,Math.floor(Number(m.shown[id])||1));for(const id in m.last||{})if(byId[id])last[id]=Number(m.last[id])||0;queue=(Array.isArray(m.queue)?m.queue:[]).filter(id=>byId[id]&&!shown[id])}catch{}
 const save=()=>{try{localStorage.setItem(KEY,JSON.stringify({on,runs,shown,last,queue}))}catch{}};
 const say=t=>t.replace(/\{(\w+)\}/g,(m,k)=>T.names[k]??m),pri=l=>l.pri??5;
 // --- Actos y condiciones --- El acto lo marca saga.js: depende de los jefes vencidos y de los capítulos vistos.
 const act=()=>Saga.act();
 // Mientras se aprende: pocas partidas y nada avanzado. Quien ya sabe jugar no recibe explicaciones (y las variantes no las esperan).
 const novice=()=>runs<=T.pace.novice&&Learn.points<=2&&!Saga.done.arthur;
 const when=(l,p)=>l.must||(l.own?l.own.includes(p)||l.late&&Math.max(...l.own)<p&&p<=3:T.cats[l.cat].acts.includes(p));
 const fits=(l,p=act())=>!(l.once&&shown[l.id])&&when(l,p)&&(!l.novice||novice())&&(l.after||[]).every(id=>shown[id]||byId[id].novice&&!novice())&&(!l.hero||l.hero===starter);
 // Descansos de las que se repiten: por frase (segundos, partidas y veces) y por tema.
 const topic=l=>l.group||l.id,rested=l=>l.once||!shown[l.id]||shown[l.id]<l.max&&clock-(at[l.id]??-1e9)>=l.cool&&runs-(last[l.id]??-99)>=l.rest;
 const calmed=l=>!(clock-(at['#'+topic(l)]??-1e9)<(l.calm||0));
 // Tras una lápida, la partida siguiente va casi en silencio: sin bromas.
 const hush=()=>act()>3&&act()<5&&Saga.at>=0&&runs<=Saga.at+1;
 const seen=ids=>ids.every(id=>shown[id]),missing=ids=>ids.filter(id=>!shown[id]).map(id=>byId[id]),mark=id=>{shown[id]=(shown[id]||0)+1;last[id]=runs;queue=queue.filter(q=>q!==id);save()};
 // ¿Le toca hablar ya? Por ritmo, y porque en un duelo solo cuenta el duelo. La que no puede nunca le quita el turno a la que sí.
 const due=l=>spare(l)&&(l.free||clock>=(next[lane(l)]||0))&&(state!=='play'||l.duel||!bossNow())&&l.where.includes(place_());
 /* Tope de frases mientras se juega (pace.run): distraen. No cuentan las que paran la partida ni las que explican un paso
    de Coach, que sin ellas no se entiende. Entre dos frases hay además un silencio largo (pace.silence). */
 const kind=l=>l.cat==='memory'?'memory':l.on.some(k=>k.startsWith('boss:'))?'boss':l.cat;
 const spare=l=>{if(state!=='play'||l.stop||l.must||l.on.some(k=>k.startsWith('coach:show')))return true;const P=T.pace,k=kind(l),a=act(),parent=(a===2&&starter==='impact'||a===3&&starter==='rapid'||a===6&&['impact','rapid'].includes(starter));const R=a===5?P.runs.inside:parent?P.runs.parents:novice()?P.runs.first:P.runs.normal,silence=R.silence??P.silence;
  return (said.all||0)<R.all&&(said[k]||0)<(R[k]??R.all)&&(!said.all||clock-spoke>=(k==='boss'||k==='tutorial'?silence/3:silence))};
 const beats=(a,b)=>{const x=due(a),y=due(b);return x!==y?x:rank(a)!==rank(b)?rank(a)>rank(b):pri(a)>pri(b)};
 /* Un suceso puede dejar una frase de historia en la cola y, aparte, una del momento. De las posibles del momento sale la de
    más categoría y prioridad; entre iguales, la que menos se ha oído. */
 function emit(name,detail=''){if(!on||(Practice.on||Daily.on)&&state!=='menu'||state!=='play'&&Saga.fresh())return null;const near=index.get(name+':'+detail),wide=detail===''?null:index.get(name);if(!near&&!wide&&!index.has(name))return null;
  const p=act();let story=null,now_=null;
  for(const list of [detail===''?index.get(name):near,wide])for(const [l,from] of list||[]){if(runs<from||!fits(l,p))continue;
   if(!live(l)){if(!queue.includes(l.id)&&queue.length<T.pace.queue&&(!story||pri(l)>pri(story)))story=l;continue}
   if(!rested(l)||!calmed(l)||l.cat==='reaction'&&hush())continue;
   const b=now_;if(!b||beats(l,b)||!beats(b,l)&&(shown[l.id]||0)<(shown[b.id]||0))now_=l}
  if(story){queue.push(story.id);born[story.id]=clock;save()}
  if(now_&&(!hot||clock>hot.until||!beats(hot.l,now_)))hot={l:now_,until:clock+now_.wait};
  return now_?.id||story?.id||null}
 // Los menús avisan de cuál se abre; volver a pintarse no cuenta.
 let screen='';
 const visit=(id,detail='')=>{const k=id+':'+detail;if(k===screen)return;screen=k;emit('screen:'+id,detail)};
 // --- Observar el juego ---
 const bossNow=()=>enemies.find(e=>e.type==='boss'&&!e.dead&&!e.half&&!e.twin);
 const met=new Set();
 function watch(){
  if(state==='play'||state==='end')screen=screen&&state==='end'?screen:'';
  if((Practice.on||Daily.on)&&state!=='menu'){snap=null;return}
  const s=snap||(snap={state,time:Infinity,hero:starter,castle:Progress.castle});
  if(starter!==s.hero){s.hero=starter;emit('hero:pick',starter)}
  if(Progress.castle!==s.castle){if(Progress.castle>s.castle)emit('castle:grow',Progress.castle);s.castle=Progress.castle}
  if(state==='end'){if(s.state!=='end'){ended=performance.now();s.lost=true;emit('run:lost')}s.time=Infinity}
  else if(state==='menu'){if(s.state!=='menu')emit('menu');s.time=Infinity;const m=!!panel.querySelector('#go');if(m&&!s.home){aim=Saga.fresh()?null:Saga.aim(true);goal=aim?.text;breath=Math.min(breath,.7);next.memory=Math.min(next.memory||0,clock+.7)}if(!m&&aim){aim=null;if(now?.id==='_aim')close(true)}s.home=m}
  else if(state==='play'){
   if(time<s.time){if(now?.id==='_aim')close(true);runs++;stops=lulls=0;said={};spoke=clock;breath=.4;if(!hot?.l.where.includes('play'))hot=null;next={memory:clock+T.pace.first,reaction:clock+8,tutorial:clock};Object.assign(s,{types:new Set(),relics:new Set(),world:-1,boss:null,wounds:Wound.count,life,kills,hordes:0,doors:0,gold:0,shot:0,combo:0,big:0,near:0});save();if(s.lost){s.lost=false;emit('run:again')}emit('run:start');aim=Saga.aim();if(aim&&aim.text===goal)aim=null}
   s.time=time;
   if(roomIndex()!==s.world){s.world=roomIndex();emit('world:enter',s.world)}
   if(!s.shot&&balls.length){s.shot=1;emit('shot')}if(!s.combo&&comboFlash>0&&/^COMBO|PERFECT/i.test(comboText)){s.combo=1;emit('combo')}
   if(!s.big&&enemies.some(e=>!e.dead&&e.type!=='boss'&&!e.owner&&e.r>=21&&e.y+e.r<FLOOR)){s.big=1;emit('enemy:big')}
   for(const e of enemies)if(!e.dead&&e.type!=='boss'&&!e.owner&&e.y+e.r<FLOOR&&!(e.grave>0)){const f=Book.family(e.type);if(f&&!s.types.has(f)){s.types.add(f);emit('enemy:new',f)}}
   const b=bossNow();if(b&&!s.boss){s.boss=b.bossKind;if(s.boss!=='forgotten'&&(Saga.has(s.boss)||!emit('boss:new',s.boss)))emit('boss:enter',s.boss)}else if(!b)s.boss=null;
   // Lo que cambia en muchos sitios del juego se mira aquí.
   if(life>s.life&&life>1)emit('heart:gain');s.life=life;
   if(hordeCount>s.hordes){s.hordes=hordeCount;emit('horde')}if(doors.length&&!s.doors){s.doors=1;emit('door')}if(!s.gold&&crystals>0){s.gold=1;emit('gold:get')}
   if(kills-s.kills>=3)emit('kills','3');s.kills=kills;
   if(danger>.45&&!s.near)emit('danger');s.near=danger>.3;
   for(const q of Board.slots)if(!met.has(q.kind)){met.add(q.kind);emit('peg:see',q.kind)}
   for(const r of Relics.list)if(Relics.has(r.id)&&!s.relics.has(r.id)){s.relics.add(r.id);emit('relic:get',r.id)}
   if(Wound.count!==s.wounds){s.wounds=Wound.count;if(life>0)emit('heart:lost')}}
  s.state=state}
 // --- Momento tranquilo ---
 const blocked=()=>['upgrade','relic','chest'].includes(state)||state==='play'&&(Bosses.intro>0||!!bossNow());
 function calm(){
  if(document.hidden||(Practice.on||Daily.on)&&state!=='menu'||blocked()||!Pocket.on||Saga.ending)return false;
  if(state==='play')return !(Wound.on()||hordeAlert>0||Worlds.note>0||cast||Coach.now||Relics.pending||Loot.pending);
  if(state==='end')return performance.now()-ended>4500&&!overlay.classList.contains('hidden');
  return state==='menu'&&!panel.querySelector('#splash')}
 // Las que paran, solo sin enemigos cerca de la muralla.
 const room=l=>!l.stop||state!=='play'||danger<.3&&stops<(T.pace.stops[act()]||1);
 function story(){const p=act();queue=queue.filter(id=>{const l=byId[id];return !shown[id]&&when(l,p)&&!(l.fresh&&!(clock-(born[id]??-1e9)<l.fresh))});
  return queue.map(id=>byId[id]).filter(l=>fits(l,p)&&!l.now&&l.where.includes(state)&&(clock>=(next.memory||0)||l.free)&&room(l)&&spare(l)&&(l.world===undefined||state==='play'&&roomIndex()===l.world)).sort((a,b)=>rank(b)-rank(a)||pri(b)-pri(a))[0]}
 // ¿Puede salir ya una frase del momento? No pide calma, pero nunca tapa un golpe, una presentación ni un duelo.
 const place_=()=>panel.querySelector('#splash')?'splash':state;
 function ripe(l){const w=place_();if(document.hidden||!Pocket.on||Saga.ending||!l.where.includes(w)||!fits(l)||!spare(l))return false;
  if(w==='play'){const b=bossNow();if(Wound.on()||Bosses.intro>0||b&&(b.bossKind==='forgotten'||!l.duel))return false}
  if(w==='end'&&(performance.now()-ended<2800||overlay.classList.contains('hidden')))return false;
  return l.free||clock>=(next[lane(l)]||0)}
 // Cada carril lleva su cuenta: tutorial, reacciones del juego, comentarios de menú y recuerdos.
 const lane=l=>l.cat==='reveal'?'memory':l.cat==='reaction'&&!l.where.includes('play')?'menu':l.cat;
 function space(l){const k=lane(l),P=T.pace,[a,b]=k==='menu'?P.menu:T.cats[l.cat].gap,m=k==='reaction'?(P.mood[act()]||1)*(runs<=P.chatty.runs?P.chatty.k:1):1;next[k]=clock+rnd(a,b)*m;if(k==='memory')next.reaction=Math.max(next.reaction||0,clock+8)}
 // --- Burbuja ---
 /* Sobre la carcasa y la franja vacía de debajo del campo: grande, sin tapar el combate. Las que paran ocupan todo el ancho;
    las demás dejan libre el botón A. En los menús no se mete en la pantalla. */
 // Los héroes también hablan arriba: abajo taparían a los enemigos al jugar y los botones de la tumba al perder.
 function place(){if(!box||!now)return;const top_=now.up||now.in&&['play','end'].includes(now.at);box.classList.toggle('above',!!top_&&!(now.in&&now.stop));if(top_&&!now.stop)return above();if(now.in)return inside();box.classList.remove('lcd');const c=canvas.getBoundingClientRect(),g=game.getBoundingClientRect(),u=c.width/W,b=powerButton(),big=now.stop,strip=state==='play'||big;
  const x=c.left-g.left+(big?2:0),top=now.up?4:c.top-g.top+(FLOOR+(strip?5:49))*u,right=big?c.right-g.left-2:x+(b.x-b.r-18)*u,room=now.up?c.top-g.top+DANGER*u:g.height-top-(big?16:14);
  let f=big?clamp(g.width*.078,21,46):clamp(g.width*.062,17,36);box.style.left=x+'px';box.style.maxWidth=right-x+'px';box.style.width=big?right-x+'px':'';box.style.minHeight=big?Math.floor(Math.min(room,f*3.4))+'px':'';
  do{box.style.fontSize=f+'px';f-=.5}while((box.offsetHeight>room||box.scrollWidth>box.clientWidth+1)&&f>=11);
  box.style.top=Math.round(top+Math.max(0,(room-box.offsetHeight)*(now.up?0:big?.5:strip?0:.5)))+'px'}
 /* Jugando se habla en la franja de encima de la pantalla: ahí no llega el dedo ni tapa el juego. Dos líneas como mucho; la
    familia, con la letra de la consola. */
 function above(){box.classList.toggle('lcd',!!now.in);box.classList.remove('small');const c=canvas.getBoundingClientRect(),g=game.getBoundingClientRect(),room=c.top-g.top-6;
  Object.assign(box.style,{left:c.left-g.left+'px',width:c.width+'px',maxWidth:'none',minHeight:'',fontSize:''});
  if(!now.in){let f=clamp(room*.38,12,32);do{box.style.fontSize=f+'px';f-=.5}while(box.offsetHeight>room&&f>=8)}
  box.style.top=Math.round(Math.max(1,3+(room-box.offsetHeight)/2))+'px'}
 // Cuadro de dentro: abajo del LCD, con la letra y los tonos del juego.
 function inside(){box.classList.add('lcd');box.classList.remove('small');const s=overlay.style,c=canvas.getBoundingClientRect(),g=game.getBoundingClientRect(),lp=parseFloat(getComputedStyle(game).getPropertyValue('--lp'))||1;box.style.minHeight='';box.style.fontSize='';box.style.maxWidth='none';box.style.width=parseFloat(s.width)-lp*20+'px';box.style.left=parseFloat(s.left)+lp*10+'px';if(box.offsetHeight>c.height*.3)box.classList.add('small');box.style.top=Math.round(c.top-g.top+FLOOR*c.width/W-box.offsetHeight-lp*8)+'px'}
 // El texto se escribe letra a letra, con un pitido suave; un toque lo termina. El hueco se reserva entero desde el principio.
 let typed=0,typing=0,ink=null;
 const internal=who=>!!who&&who!=='nene';
 function route(who,kind){return kind==='in'&&internal(who)}
 function put(page){
  const who=Array.isArray(page)?page[0]:now.l?.who,t=Array.isArray(page)?say(page[1]):page;
  now.in=!now.scene&&route(who,Array.isArray(page)?'in':now.l?.kind);
  now.who=now.in?T.names[who]:'';
  now.up=!now.scene&&now.at==='play'&&!now.in;
  box.classList.toggle('lcd',now.in);box.classList.remove('above','small');
  box.textContent='';if(now.in&&now.who){const b=document.createElement('b');b.textContent=now.who;box.append(b)}
  const a=document.createElement('span'),b=document.createElement('u');box.append(a,b);b.textContent=t;ink=[a,b,t];typed=0;now.readAt=0;box.classList.remove('full');clearInterval(typing);place();
  if(calmMotion||document.hidden)return finish();
  const began=performance.now();typing=setInterval(()=>{if(!now||!ink)return clearInterval(typing);const n=StoryTiming.shown(t,(performance.now()-began)/1000,!!now.slow,now.stop);
   if(n===typed)return;typed=n;a.textContent=t.slice(0,typed);b.textContent=t.slice(typed);if(typed%3===1&&t[typed-1]!==' ')sound(now.in?300:560+typed%4*30,.012,.035);if(typed>=t.length)finish()},20)}
 // Devuelve true si aún quedaba texto por escribir.
 function finish(){clearInterval(typing);if(!ink)return false;const had=ink[1].textContent!=='';ink[0].textContent=ink[2];ink[1].textContent='';box.classList.add('full');if(now&&!now.readAt)now.readAt=performance.now();return had}
 const read=()=>!!now?.readAt;
 const settled=()=>read()&&(!now.slow||calmMotion||performance.now()-now.readAt>=750);
 function make(){if(!box){box=document.createElement('div');box.id='story';box.setAttribute('role','status');game.append(box)}}
 // Burbuja de las escenas (scenes.js): sin reloj ni cola.
 // `aside`: se dice sola, sin flecha de seguir.
 function bubble(t,slow=false,aside=false){make();if(t)box.classList.toggle('aside',aside);hot=null;if(now&&!now.scene&&now.real>.8)close(true);veil?.classList.remove('on');if(!t){if(now?.scene)now=null;clearInterval(typing);/* 'stop' se queda: si se quita ahora, encoge de golpe mientras se desvanece. */box.classList.remove('on');return}now={id:null,scene:true,stop:true,pages:[t],real:0,t:0,ms:9e9,at:state,slow};box.classList.add('stop','on');put(t)}
 function open(l,stop=!!l.stop){make();
  const pages=[].concat(l.text).map(q=>Array.isArray(q)?q:say(q)),t=pages[0],str=Array.isArray(t)?say(t[1]):t,step=l.on?.find(k=>k.startsWith('coach:show:'));
  const ms=Math.max(l.ms||clamp((live(l)?1.5:1.8)+str.length*.06,live(l)?2.2:2.8,6.5),StoryTiming.timeline(str,!!l.slow,stop).duration+1.4);
  now={id:l.id,l,t:0,ms:ms+(state==='play'?T.pace.stay:0),real:0,stop,pages,slow:!!l.slow,in:false,who:'',now:l.now,guide:step?.slice(11),at:state,up:state==='play'};if(state==='play'&&!stop&&l.id!=='_aim'&&!step&&!l.must){const k=kind(l);said.all=(said.all||0)+1;said[k]=(said[k]||0)+1}if(now.guide)guided=now.guide;
  box.classList.toggle('stop',now.stop);box.classList.add('on');put(t);if(now.stop)hold()}
 // Dice una frase en el acto (despedidas del jefe final). Para el juego solo la primera vez.
 function tell(id){const l=byId[id];if(!l||now&&!now.now&&!(now.l&&live(now.l))||state!=='play')return false;if(now)close(true);const first=!shown[id];if(!first&&!/^fin-/.test(id))return false;open(l,first);return true}
 // --- Frases que paran: velo sobre la pantalla y un toque para seguir ---
 function hold(){
  if(!veil){veil=document.createElement('button');veil.id='storyVeil';veil.type='button';veil.setAttribute('aria-label','Continuar');veil.innerHTML='<span><b>TOCA PARA SEGUIR</b></span>';game.append(veil);
   veil.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();tap()});veil.addEventListener('keydown',e=>{if(!e.repeat&&(e.key==='Enter'||e.key===' ')){e.preventDefault();tap()}})}
  const s=overlay.style,v=veil.firstChild.style;v.left=s.left;v.top=s.top;v.width=s.width;v.height=s.height;
  if(state==='play'){state='talk';dragging=false;dragId=null;if(!now.l?.must)stops++}
  now.at=state;Chip.soft(true);veil.classList.add('on');veil.focus({preventScroll:true})}
 // Un instante sin hacer caso al dedo, para no saltársela sin querer.
 function tap(){if(now?.scene){veil?.classList.remove('on');return Scene.tap()}if(!now?.stop||now.real<.6)return;if(finish()||!settled())return;now.pages.shift();if(now.pages.length){now.real=0;put(now.pages[0]);return}close(true)}
 function free(){Chip.soft(false);veil?.classList.remove('on');veil?.blur();if(state==='talk')state='play'}
 function close(done){const l=now;now=null;clearInterval(typing);ink=null;if(l?.stop)free();box?.classList.remove('on');if(!l)return;
  spoke=clock;breath=T.pace.breath;if(l.id==='_aim'){next.memory=Math.max(next.memory||0,clock+8);next.reaction=Math.max(next.reaction||0,clock+3);return}
  if(!byId[l.id])return;if(done){mark(l.id);at[l.id]=at['#'+topic(l.l)]=clock;space(l.l)}else if(!live(l.l))next.memory=clock+4;save()}
 // Con el dedo encima de la burbuja el tiempo de lectura espera (con un tope).
 const covered=()=>{if(!finger||!box)return false;const r=box.getBoundingClientRect();return finger.x>r.left-30&&finger.x<r.right+30&&finger.y>r.top-40&&finger.y<r.bottom+30};
 function step(dt){
  if(now?.scene||state==='scene'){hot=null;return}clock+=dt;watch();if(hot&&clock>hot.until)hot=null;
  if(now?.stop){now.real+=dt;if(state!==now.at)close(true);return}
  if(now){now.real+=dt;const w=place_();
   // Al cambiar de pantalla (sale un cofre, por ejemplo) sigue si también vale allí.
   if(w!==now.at){if(now.id==='_aim'||now.in||!now.l?.where.includes(w))return close(now.id==='_aim'||now.t>=now.ms*.4);now.at=w;place()}
   if(!on||document.hidden)return close(now.t>=now.ms*.5);
   if(now.l&&!live(now.l)&&!now.now&&!shown[now.id]&&blocked())return close(now.t>=now.ms*.5);
   // La del tutorial se queda mientras dure ese paso.
   if(now.guide&&Coach.now===now.guide)now.t=Math.min(now.t+dt,now.ms-2);else if(!covered()||now.real>now.ms*2)now.t+=dt;
   // Algo más importante releva a una frase ya leída.
   if(now.t>=now.ms||hot&&now.l&&ripe(hot.l)&&(now.real>(now.up?2.4:1.2)&&rank(hot.l)>rank(now.l)||now.real>(now.up?3.2:2)&&live(now.l)&&rank(hot.l)===rank(now.l)&&pri(hot.l)>=pri(now.l)+2))close(true);return}
  if(!on)return;
  // La presentación de un jefe nuevo, mientras entra: aún no hace nada.
  if(state==='play'&&Bosses.intro<=0){const b=bossNow(),l=b&&queue.map(id=>byId[id]).find(l=>l.now&&fits(l));if(l&&!b.arrived)return open(l);if(l&&b.arrived)queue=queue.filter(id=>id!==l.id)}
  breath=Math.max(0,breath-dt);
  // Si otra frase pisó la explicación del paso en curso, se dice después.
  if(!hot&&Coach.now&&state==='play'&&guided!==Coach.now)emit('coach:show',Coach.now);
  if(hot&&(breath<=0||hot.l.cat==='tutorial'&&breath<1)&&rank(hot.l)>=3&&ripe(hot.l))return say_();
  if(breath>0)return;
  // Un rato sin que pase nada: es cuando Oliver se acuerda de cosas.
  if(!hot&&state==='play'&&act()===5&&lulls<T.pace.lulls&&time>25&&clock-spoke>T.pace.lull&&clock>=(next.memory||0)&&calm()&&emit('lull'))lulls++;
  // Al acabar la partida no se distrae a nadie: ahí salen los recuerdos.
  if(!hot&&state==='end'&&!lulls&&!queue.some(id=>byId[id].where.includes('end'))&&calm()&&emit('lull'))lulls++;
  if(queue.length&&calm()){const l=story(),first=hot?.l.free&&ripe(hot.l)&&l&&rank(hot.l)>rank(l);if(l&&!first)return open(l)}
  // (la sorpresa del momento va antes que el recuerdo que despierta)
  if(hot&&ripe(hot.l))return say_();
  if(aim&&!hot&&clock>=(next.memory||0)&&calm()){const a=aim;aim=null;open({id:'_aim',ms:state==='menu'?9:4.5,...a})}}
 const say_=()=>{const l=hot.l;hot=null;open(l)};
 let tock=performance.now();setInterval(()=>{const t=performance.now(),dt=Math.min(.5,(t-tock)/1000);tock=t;try{step(dt)}catch(e){console.warn('Historia:',e)}},200);
 for(const k of ['pointerdown','pointermove'])window.addEventListener(k,e=>{if(k==='pointerdown'||finger)finger={x:e.clientX,y:e.clientY}},{passive:true,capture:true});
 for(const k of ['pointerup','pointercancel'])window.addEventListener(k,()=>finger=null,{passive:true,capture:true});
 window.addEventListener('resize',()=>setTimeout(()=>{place();if(now?.stop&&!now.scene)hold()},60));
 // --- Ajustes ---
 function toggle(){on=!on;if(!on){if(now)close(false);queue=[];hot=null}save();return on}
 function wipe(){runs=stops=breath=0;shown={};last={};at={};next={};hot=null;aim=null;screen='';met.clear();guided='';queue=[];snap=null;if(now){now=null;free();box.classList.remove('on')}save()}
 return {tap,emit,visit,guides:id=>on&&!Practice.on&&(index.get('coach:show:'+id)||[]).some(([l])=>fits(l)),toggle,wipe,step,say,act,calm,seen,missing,mark,bubble,finish,read,settled,tell,hero:id=>say(T.heroes[id]||''),label:()=>'Diálogos: '+(on?'sí':'no'),
  get on(){return on},get runs(){return runs},set runs(v){runs=v},get shown(){return shown},get queue(){return queue},get now(){return now?.id||null},get hot(){return hot?.l.id||null},get busy(){return !!now&&!now.scene},get clock(){return clock},get novice(){return novice()}};
})();
