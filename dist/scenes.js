/* Escenas de la historia: ocupan la pantalla entre partidas y avanzan tocando. El dibujo está en scenes-art.js y los
   pasos en story-texts.js. Mientras dura, `state` es 'scene': ni la partida ni los menús reciben toques. */
const Scene=(()=>{
 let shown=0,root=null,view,g,list=[],n=-1,step=null,born=0,artBorn=0,argBorn=0,art='negro',arg='',done=null,back='menu',raf=0,W=0,H=0,song=null,dark=0,on=false,forced=false,readAt=0;
 const now=()=>performance.now()/1000,say=t=>Narrative.say(t);
 function build(){if(root)return;view=document.createElement('canvas');view.id='sceneView';view.setAttribute('aria-hidden','true');g=view.getContext('2d',{willReadFrequently:true});overlay.after(view);
  root=document.createElement('button');root.id='sceneTap';root.type='button';root.setAttribute('aria-label','Continuar');game.append(root);
  root.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();beginAudio();tap()});root.addEventListener('keydown',e=>{if(!e.repeat&&(e.key==='Enter'||e.key===' ')){e.preventDefault();tap()}})}
 // Un punto del dibujo = un píxel de la pantalla.
 function fit(){const lp=parseFloat(getComputedStyle(game).getPropertyValue('--lp'))||1,s=overlay.style,w=Math.max(1,Math.round(parseFloat(s.width)/lp)),h=Math.max(1,Math.round(parseFloat(s.height)/lp));if(w!==W||h!==H){W=view.width=w;H=view.height=h}view.style.left=s.left;view.style.top=s.top;view.style.width=s.width;view.style.height=s.height}
 const lines=(t,max)=>{const o=[''];for(const w of t.split(' ')){const a=o.length-1;if(o[a]&&(o[a]+' '+w).length>max)o.push(w);else o[a]+=(o[a]?' ':'')+w}return o};
 function box(t,who){const L=lines(t,Math.floor((W-34)/16)),h=L.length*19+(who?28:16),y=H-h-10;g.fillStyle=Pix.T[3];g.fillRect(8,y-2,W-16,h+4);g.fillStyle=Pix.T[0];g.fillRect(10,y,W-20,h);if(who)Pocket.text(g,who.toUpperCase(),17,y+11,8,Pix.T[2],'left',1);L.forEach((q,i)=>Pocket.text(g,q.slice(0,Math.max(0,shown-(i?L.slice(0,i).join(' ').length+1:0))),17,y+(who?31:18)+i*19,32,Pix.T[3],'left',1));return y}
 function draw(){raf=0;if(!on)return;fit();const t=now(),q=t-born;g.imageSmoothingEnabled=false;g.clearRect(0,0,W,H);
  if(art==='reflejo'&&PS88.reflect(view,t-artBorn,SceneArt.SEEN,SceneArt.TEARS,calmMotion))g.clearRect(0,0,W,H);else{PS88.hide();if(art!=='nada'&&art!=='pantalla')SceneArt[art](g,W,H,t-artBorn,arg,t-argBorn)}
  // Cada ilustración entra por franjas, como el cambio de pantalla de una consola vieja.
  const k=(t-artBorn)*2.2;if(!calmMotion&&k<1&&art!=='nada'&&art!=='pantalla'&&!['marca','apaga','reflejo','cae','prologo'].includes(art)){g.fillStyle=Pix.T[0];for(let y=0;y<H;y+=8)g.fillRect(0,y,W,Math.ceil(8*(1-k)))}
  const internal=step.cap||step.who&&step.who!=='nene'&&step.say,script=internal?say(internal):'';
  shown=calmMotion||forced?999:script?StoryTiming.shown(script,q,!!step.slow,true):0;if(script&&shown>=script.length&&!readAt)readAt=t;
  if(step.cap)box(script);if(step.who&&step.who!=='nene'&&step.say)box(script,say('{'+step.who+'}'));
  if(step.title&&step.quiet&&q>.4)/* Aviso de la consola: centrado y grande. */step.title.forEach((v,i)=>Pocket.text(g,v,W/2,Math.round(H*.42)+i*20,32,Pix.T[3],'center',1));else if(step.title&&q>.4&&art!=='heroe'){const L=step.title.map(say).filter(Boolean);L.forEach((s,i)=>Pocket.text(g,s,W/2,(L.length>1?H*.13:H*.1)+i*(L.length>1?20:0)+(i===L.length-1&&i?10:0),i===L.length-1?32:8,Pix.T[3],'center',1,Pix.T[0]))}
  if(ready()&&settled()&&!step.wait&&(!step.hold||q>4)&&(calmMotion||Math.floor(t*1.6)%2))Pocket.bitmap(g,'scene-next',()=>['3333333','.33333.','..333..','...3...'],W-18,H-(step.cap||step.who?17:9),1);
  raf=requestAnimationFrame(draw)}
 const ready=()=>now()-born>=(step?.title?1.4:step?.slow&&!calmMotion?1.0:.6);
 const outside=()=>!!(step?.say&&(!step.who||step.who==='nene'));
 const settled=()=>outside()?Narrative.settled():!(step?.cap||step?.who&&step.say)||!!readAt&&(!step.slow||calmMotion||now()-readAt>=.75);
 function go(){step=list[++n];if(!step)return finish();born=now();forced=false;readAt=0;if(step.art){const [a,b='']=step.art.split(':');if(a!==art||!artBorn)artBorn=argBorn=born;else if(b!==arg)argBorn=born;art=a;arg=b}
  if(step.mute)song=null;
  if(step.title&&!step.quiet)Chip.fx('record');
  if(step.id)Narrative.mark(step.id);if(step.beat)Saga.tell(step.beat);
  if(outside())Narrative.bubble(say(step.say),!!step.slow);else Narrative.bubble(step.aside&&Narrative.on?say(step.aside):null,!!step.slow,!!step.aside);
  root.focus({preventScroll:true});if(!raf)draw();
  bells.forEach(clearTimeout);bells=[...(step.chime?[['ding',step.chime]]:[]),...(step.fx||[])].map(([name,s])=>setTimeout(()=>Chip.fx(name),s*1000*(calmMotion?.1:1)));
  clearTimeout(timer);if(step.wait&&!step.say)timer=setTimeout(go,step.wait*1000*(calmMotion?.6:1))}
 let timer=0,bells=[];
 function tap(){if(!on||!step)return;if(step.wait&&!step.say){/* Un toque mientras baja el rótulo no lo salta: da permiso al móvil para que suene al llegar. */if((step.skip||Saga.done.end)&&ready()&&(calmMotion||now()-born>=(step.chime||0)+.25))go();return}if(!ready())return;const t=step.cap||step.who&&step.who!=='nene'&&step.say;if(t&&shown<say(t).length){forced=true;readAt=now();return}if(outside()&&Narrative.finish())return;if(!settled())return;go()}
 function play(steps,end,o={}){build();if(on)return;SceneArt.warm();on=true;if(steps.some(s=>/^reflejo/.test(s.art||'')))PS88.warm();list=steps;n=-1;done=end;artBorn=0;art='negro';song=o.song??null;back=state;state='scene';if(back==='play')Chip.soft(true);view.classList.add('on');root.classList.add('on');go()}
 // El toque que cierra la escena no debe pulsar lo que aparece debajo.
 let closed=-9;window.addEventListener('click',e=>{if(e.detail&&now()-closed<.35){e.preventDefault();e.stopPropagation()}},true);
 function finish(){on=false;PS88.hide();closed=now();clearTimeout(timer);bells.forEach(clearTimeout);cancelAnimationFrame(raf);raf=0;Narrative.bubble(null);root.classList.remove('on');root.blur();view.classList.remove('on');dragging=false;dragId=null;state=['end','play'].includes(back)?back:'menu';Chip.soft(false);const f=done;done=null;step=null;f?.()}
 // Fundido a negro al acabar la partida final.
 function fade(then){play([{art:'cierra',wait:2.4}],then)}
 // Recuerdos: volver a ver lo descubierto.
 function album(back){state='menu';Narrative.visit('album');Fort.open('album',{title:'RECUERDOS',back,html:Saga.album().map(([id,name])=>'<button class="fRow" data-scene="'+id+'">'+Fort.icon(({intro:'home',arthur:'ghost',eleanor:'ghost',family:'ghost',end:'home'})[id])+'<b class="slim">'+name+'</b>'+Fort.bit('right',2)+'</button>').join('')});
  panel.querySelectorAll('[data-scene]').forEach(b=>b.onclick=()=>{const id=b.dataset.scene;const S=StoryTexts.scenes[id],h=S.findIndex(s=>/^heroe/.test(s.art||''));play(h<0?S:S.slice(0,h),()=>album(back),{song:Saga.songs[id]||null})})}
 // PROVISIONAL (TRY_END en index.html): ver las escenas nuevas sin jugar. No guarda nada.
 function preview(back){const S=StoryTexts.scenes,only=(...ids)=>ids.flatMap(id=>S[id]).map(({id,beat,...s})=>s),list=[['Prólogo','intro',()=>only('intro')],['Cae Arthur','arthur',()=>only('arthur')],['Cae Thomas','eleanor',()=>only('eleanor')],['Cae Eleanor','family',()=>only('family','oliver')],['Final','end',()=>[...Saga.steps('o8').map(({beat,...s})=>s),...StoryTexts.lines.filter(l=>/^rec-/.test(l.id)).map(l=>({art:'negro',say:l.text,slow:true})),...only('end')]],['Por el camino','me',()=>[...['a2','t3','t5','e5','e7'].flatMap(k=>Saga.steps(k).map(({beat,...s})=>({...s,art:s.art&&'negro'}))),...only('me')]]];
  state='menu';for(const h of ['normal','rapid','impact'])window.SiegeMotion?.warm(h);Fort.open('album',{title:'ESCENAS',back,html:list.map(([name],i)=>'<button class="fRow" data-scene="'+i+'">'+Fort.icon(i&&i<4?'ghost':'home')+'<b class="slim">'+name+'</b>'+Fort.bit('right',2)+'</button>').join('')+'<h3>Llega el Olvido</h3>'+[['normal','Con Arthur'],['impact','Con Thomas'],['rapid','Con Eleanor']].map(([id,name])=>'<button class="fRow" data-doom="'+id+'">'+Fort.icon('skull')+'<b class="slim">'+name+'</b>'+Fort.bit('right',2)+'</button>').join('')+'<h3>Minijefes</h3>'+Mini.kinds.map((q,i)=>'<button class="fRow" data-mini="'+i+'">'+Fort.icon('skull')+'<b class="slim">'+q.name+'</b>'+Fort.bit('right',2)+'</button>').join('')});
  panel.querySelectorAll('[data-mini]').forEach(b=>b.onclick=()=>{Fort.tick();Practice.small(+b.dataset.mini)});
  panel.querySelectorAll('[data-doom]').forEach(b=>b.onclick=()=>{Fort.tick();Practice.doom(b.dataset.doom)});
  panel.querySelectorAll('[data-scene]').forEach(b=>b.onclick=()=>{Fort.tick();const [,id,steps]=list[b.dataset.scene];play(steps(),()=>preview(back),{song:Saga.songs[id]||null})})}
 window.addEventListener('resize',()=>{if(on)setTimeout(()=>{if(on)fit()},60)});
 return {play,fade,album,preview,tap,lines,get on(){return on},get song(){return song},get within(){return on&&back==='play'},get art(){return art},get step(){return step},get size(){return [W,H]}};
})();
