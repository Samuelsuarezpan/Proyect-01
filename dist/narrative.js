/* La historia de quien juega. Mira la partida sin tocarla: cada 0,2 s compara el estado con el anterior, lo traduce a
   sucesos (emit) y, si alguna frase de story-texts.js lo esperaba, la pone en cola. Sale en un momento tranquilo, en una
   burbuja sobre los mandos de la carcasa, que no recibe toques. Las frases con `stop` paran la partida (state 'talk') y
   esperan a que se toque la pantalla. Las de `kind:'in'` salen en un cuadro dentro del LCD. localStorage 'toy-attack-story-v1'. */
const Narrative=(()=>{
 const KEY='toy-attack-story-v1',T=StoryTexts,byId=Object.fromEntries(T.lines.map(l=>[l.id,l]));
 let aim=null,on=true,runs=0,shown={},queue=[],box=null,now=null,quiet=0,perRun=0,stops=0,veil=null,snap=null,finger=null,ended=0;
 try{const m=JSON.parse(localStorage.getItem(KEY)||'{}')||{};on=m.on!==false;runs=Math.max(0,Math.floor(Number(m.runs)||0));for(const id in m.shown||{})if(byId[id])shown[id]=1;queue=(Array.isArray(m.queue)?m.queue:[]).filter(id=>byId[id]&&!shown[id])}catch{}
 const save=()=>{try{localStorage.setItem(KEY,JSON.stringify({on,runs,shown,queue}))}catch{}};
 const say=t=>t.replace(/\{(\w+)\}/g,(m,k)=>T.names[k]??m),pri=l=>l.pri??5;
 // --- Actos y condiciones --- El acto lo marca saga.js: depende de los jefes vencidos y de los capítulos vistos.
 const act=()=>Saga.act();
 const fits=(l,p=act())=>!shown[l.id]&&(l.must||l.act===p||l.late&&l.act<p&&p<=3)&&(l.after||[]).every(id=>shown[id])&&(!l.hero||l.hero===starter);
 const seen=ids=>ids.every(id=>shown[id]),missing=ids=>ids.filter(id=>!shown[id]).map(id=>byId[id]),mark=id=>{shown[id]=1;queue=queue.filter(q=>q!==id);save()};
 const wakes=(l,name,detail)=>l.on.some(k=>{const [ev,from]=k.split('@');return runs>=(from||0)&&(ev===name||ev===name+':'+detail)});
 // Cada suceso despierta como mucho una frase: la más importante.
 function emit(name,detail=''){if(!on||queue.length>=T.pace.queue)return null;const p=act(),l=T.lines.filter(l=>!queue.includes(l.id)&&fits(l,p)&&wakes(l,name,String(detail))).sort((a,b)=>pri(b)-pri(a)||b.act-a.act)[0];if(l){queue.push(l.id);save()}return l?.id||null}
 // --- Observar el juego ---
 const bossNow=()=>enemies.find(e=>e.type==='boss'&&!e.dead&&!e.half&&!e.twin);
 function watch(){
  if(Practice.on){snap=null;return}
  const s=snap||(snap={state,time:Infinity,hero:starter,castle:Progress.castle,screen:''});
  const screen=state!=='menu'?'':panel.querySelector('[data-starter]')?'heroes':'';
  if(screen!==s.screen){s.screen=screen;if(screen==='heroes')emit('hero:see')}
  if(starter!==s.hero){s.hero=starter;emit('hero:pick',starter)}
  if(Progress.castle!==s.castle){if(Progress.castle>s.castle)emit('castle:grow',Progress.castle);s.castle=Progress.castle}
  if(state==='end'){if(s.state!=='end'){ended=performance.now();emit('run:lost')}s.time=Infinity}
  else if(state==='menu'){if(s.state!=='menu'){emit('menu');quiet=.7}s.time=Infinity;const m=!!panel.querySelector('#go');if(m&&!s.home){aim=Saga.aim(true);quiet=Math.min(quiet,.7)}if(!m&&aim){aim=null;if(now?.id==='_aim')close(true)}s.home=m}
  else if(state==='play'){
   if(time<s.time){if(now?.id==='_aim')close(true);runs++;perRun=stops=0;quiet=T.pace.first;Object.assign(s,{types:new Set(),relics:new Set(),world:-1,boss:null,wounds:Wound.count,shot:0,combo:0,big:0});save();emit('run:start');aim=Saga.aim()}
   s.time=time;
   if(roomIndex()!==s.world){s.world=roomIndex();emit('world:enter',s.world)}
   if(!s.shot&&balls.length){s.shot=1;emit('shot')}if(!s.combo&&comboFlash>0&&/^COMBO|PERFECT/i.test(comboText)){s.combo=1;emit('combo')}
   if(!s.big&&enemies.some(e=>!e.dead&&e.type!=='boss'&&!e.owner&&e.r>=21&&e.y+e.r<FLOOR)){s.big=1;emit('enemy:big')}
   for(const e of enemies)if(!e.dead&&e.type!=='boss'&&!e.owner&&!s.types.has(e.type)&&e.y+e.r<FLOOR&&!(e.grave>0)){s.types.add(e.type);emit('enemy:new',e.type)}
   const b=bossNow();if(b&&!s.boss){s.boss=b.bossKind;if(!Saga.has(s.boss))emit('boss:new',s.boss);emit('boss:appear',s.boss)}else if(!b&&s.boss&&life>0){emit('boss:down',s.boss);s.boss=null}
   for(const r of Relics.list)if(Relics.has(r.id)&&!s.relics.has(r.id)){s.relics.add(r.id);emit('relic:get',r.id)}
   if(Wound.count!==s.wounds){s.wounds=Wound.count;if(life>0)emit('heart:lost')}}
  s.state=state}
 // --- Momento tranquilo ---
 const blocked=()=>['upgrade','relic','chest','path'].includes(state)||state==='play'&&(Bosses.intro>0||!!bossNow());
 function calm(){
  if(document.hidden||Practice.on||blocked()||!Pocket.on||Saga.ending)return false;
  if(state==='play')return !(Wound.on()||hordeAlert>0||Worlds.note>0||cast||Coach.now||Relics.pending||Loot.pending||Paths.pending);
  if(state==='end')return performance.now()-ended>4500&&!overlay.classList.contains('hidden');
  return state==='menu'&&!panel.querySelector('#splash')}
 const room=l=>!l.stop||state!=='play'||stops<(T.pace.stops[act()]||1);
 function next(){const p=act();queue=queue.filter(id=>!shown[id]&&(byId[id].must||byId[id].act===p||byId[id].late));
  return queue.map(id=>byId[id]).filter(l=>fits(l,p)&&!l.now&&room(l)&&(l.world===undefined||state==='play'&&roomIndex()===l.world)).sort((a,b)=>pri(b)-pri(a))[0]}
 // --- Burbuja ---
 /* Sobre la carcasa y la franja vacía de debajo del campo: grande, sin tapar el combate. Las que paran ocupan todo el ancho;
    las demás dejan libre el botón rojo. En los menús no se mete en la pantalla. */
 function place(){if(!box||!now)return;if(now.in)return inside();box.classList.remove('lcd');const c=canvas.getBoundingClientRect(),g=game.getBoundingClientRect(),u=c.width/W,b=powerButton(),big=now.stop,strip=state==='play'||big;
  const x=c.left-g.left+(big?2:0),top=c.top-g.top+(FLOOR+(strip?5:49))*u,right=big?c.right-g.left-2:x+(b.x-b.r-18)*u,room=g.height-top-(big?16:14);
  let f=big?clamp(g.width*.078,21,46):clamp(g.width*.062,17,36);box.style.left=x+'px';box.style.maxWidth=right-x+'px';box.style.width=big?right-x+'px':'';box.style.minHeight=big?Math.floor(Math.min(room-2,f*3.4))+'px':'';
  do{box.style.fontSize=f+'px';f-=.5}while((box.offsetHeight>room||box.scrollWidth>box.clientWidth+1)&&f>=11);
  box.style.top=Math.round(top+Math.max(0,(room-box.offsetHeight)*(big?.5:strip?0:.5)))+'px'}
 // Cuadro de dentro: abajo del LCD, con la letra y los tonos del juego.
 function inside(){box.classList.add('lcd');box.classList.remove('small');const s=overlay.style,c=canvas.getBoundingClientRect(),g=game.getBoundingClientRect(),lp=parseFloat(getComputedStyle(game).getPropertyValue('--lp'))||1;box.style.minHeight='';box.style.fontSize='';box.style.maxWidth='none';box.style.width=parseFloat(s.width)-lp*20+'px';box.style.left=parseFloat(s.left)+lp*10+'px';if(box.offsetHeight>c.height*.3)box.classList.add('small');box.style.top=Math.round(c.top-g.top+FLOOR*c.width/W-box.offsetHeight-lp*8)+'px'}
 // El texto se escribe letra a letra, con un pitido suave; un toque lo termina. El hueco se reserva entero desde el principio.
 let typed=0,typing=0,ink=null;
 function put(t){if(Array.isArray(t)){now.who=T.names[t[0]];t=say(t[1])}box.textContent='';if(now.in&&now.who){const b=document.createElement('b');b.textContent=now.who;box.append(b)}
  const a=document.createElement('span'),b=document.createElement('u');box.append(a,b);b.textContent=t;ink=[a,b,t];typed=0;box.classList.remove('full');clearInterval(typing);place();
  if(calmMotion||document.hidden)return finish();typing=setInterval(()=>{typed+=1;const e=typed>=t.length;a.textContent=t.slice(0,typed);b.textContent=t.slice(typed);if(typed%3===1&&t[typed-1]!==' ')sound(now?.in?300:560+typed%4*30,.012,.035);if(e)finish()},now.stop?28:18)}
 // Devuelve true si aún quedaba texto por escribir.
 function finish(){clearInterval(typing);if(!ink)return false;const had=ink[1].textContent!=='';ink[0].textContent=ink[2];ink[1].textContent='';box.classList.add('full');return had}
 function make(){if(!box){box=document.createElement('div');box.id='story';box.setAttribute('role','status');game.append(box)}}
 // Burbuja de las escenas (scenes.js): sin reloj ni cola.
 function bubble(t){make();if(!t){if(now?.scene)now=null;clearInterval(typing);box.classList.remove('on','stop');return}now={id:null,scene:true,stop:true,pages:[t],real:0,t:0,ms:9e9,at:state};box.classList.add('stop','on');put(t)}
 function open(l,stop=!!l.stop){make();
  const pages=[].concat(l.text).map(q=>Array.isArray(q)?q:say(q)),t=pages[0];now={id:l.id,t:0,ms:l.ms||clamp(1.8+t.length*.06,2.8,6.5),real:0,stop,pages,in:l.kind==='in',who:l.kind==='in'&&l.who?T.names[l.who]:'',now:l.now};
  box.classList.toggle('stop',now.stop);box.classList.add('on');put(t);if(now.stop)hold()}
 // Dice una frase en el acto (despedidas del jefe final). Para el juego solo la primera vez.
 function tell(id){const l=byId[id];if(!l||now&&!now.now||state!=='play')return false;if(now)close(true);const first=!shown[id];if(!first&&!/^fin-/.test(id))return false;open(l,first);return true}
 // --- Frases que paran: velo sobre la pantalla y un toque para seguir ---
 function hold(){
  if(!veil){veil=document.createElement('button');veil.id='storyVeil';veil.type='button';veil.setAttribute('aria-label','Continuar');veil.innerHTML='<span><b>TOCA PARA SEGUIR</b></span>';game.append(veil);
   veil.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();tap()});veil.addEventListener('keydown',e=>{if(!e.repeat&&(e.key==='Enter'||e.key===' ')){e.preventDefault();tap()}})}
  const s=overlay.style,v=veil.firstChild.style;v.left=s.left;v.top=s.top;v.width=s.width;v.height=s.height;
  if(state==='play'){state='talk';dragging=false;dragId=null;stops++}
  now.at=state;veil.classList.add('on');veil.focus({preventScroll:true})}
 // Un instante sin hacer caso al dedo, para no saltársela sin querer.
 function tap(){if(!now?.stop||now.real<.6)return;if(finish())return;now.pages.shift();if(now.pages.length){now.real=0;put(now.pages[0]);return}close(true)}
 function free(){veil?.classList.remove('on');veil?.blur();if(state==='talk')state='play'}
 function close(done){const l=now;now=null;if(l?.stop)free();box?.classList.remove('on');if(!l)return;
  if(l.id==='_aim'){quiet=T.pace.gap/2;return}if(done){shown[l.id]=1;queue=queue.filter(id=>id!==l.id);if(state==='play')perRun++;quiet=T.pace.gap}else quiet=4;save()}
 // Con el dedo encima de la burbuja el tiempo de lectura espera (con un tope).
 const covered=()=>{if(!finger||!box)return false;const r=box.getBoundingClientRect();return finger.x>r.left-30&&finger.x<r.right+30&&finger.y>r.top-40&&finger.y<r.bottom+30};
 function step(dt){
  if(now?.scene||state==='scene')return;watch();
  if(now?.stop){now.real+=dt;if(state!==now.at)close(true);return}
  if(now){now.real+=dt;if(!covered()||now.real>now.ms*2)now.t+=dt;if(now.t>=now.ms)close(true);else if((blocked()&&!(state==='play'&&(now.now||now.in&&shown[now.id])))||document.hidden)close(now.t>=now.ms*.5);return}
  if(!on)return;
  // Las que exclaman al ver entrar al jefe salen al momento: no paran ni tapan nada.
  if(state==='play'&&Bosses.intro<=0){const b=bossNow(),l=b&&queue.map(id=>byId[id]).find(l=>l.now&&fits(l));if(l&&!b.arrived)return open(l);if(l&&b.arrived)queue=queue.filter(id=>id!==l.id)}
  quiet=Math.max(0,quiet-dt);if(quiet>0||!queue.length&&!aim||!calm())return;
  const l=state==='play'&&perRun>=T.pace.perRun?null:next();if(l)return open(l);if(aim){const a=aim;aim=null;open({id:'_aim',ms:state==='menu'?9:4.5,...a})}}
 let last=performance.now();setInterval(()=>{const t=performance.now(),dt=Math.min(.5,(t-last)/1000);last=t;try{step(dt)}catch(e){console.warn('Historia:',e)}},200);
 for(const k of ['pointerdown','pointermove'])window.addEventListener(k,e=>{if(k==='pointerdown'||finger)finger={x:e.clientX,y:e.clientY}},{passive:true,capture:true});
 for(const k of ['pointerup','pointercancel'])window.addEventListener(k,()=>finger=null,{passive:true,capture:true});
 window.addEventListener('resize',()=>setTimeout(()=>{place();if(now?.stop)hold()},60));
 // --- Ajustes ---
 function toggle(){on=!on;if(!on){if(now)close(false);queue=[]}save();return on}
 function wipe(){runs=perRun=stops=quiet=0;shown={};queue=[];snap=null;if(now){now=null;free();box.classList.remove('on')}save()}
 return {tap,emit,toggle,wipe,step,say,act,calm,seen,missing,mark,bubble,finish,tell,hero:id=>say(T.heroes[id]||''),label:()=>'Diálogos: '+(on?'sí':'no'),
  get on(){return on},get runs(){return runs},set runs(v){runs=v},get shown(){return shown},get queue(){return queue},get now(){return now?.id||null},get perRun(){return perRun}};
})();
