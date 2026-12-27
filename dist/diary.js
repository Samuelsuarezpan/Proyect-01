/* Diario: las últimas 40 partidas, para ver dónde se cae y ajustar la dificultad con datos de verdad.
   localStorage 'toy-attack-diary-v1': [{t, hero, by, w, lvl, boss, shop, learn, from}]. No sale del móvil: el informe solo se
   copia si se pulsa el botón. Las tumbas de versiones anteriores sirven de primeras entradas. */
const Diary=(()=>{
 const KEY='toy-attack-diary-v1',MAX=40,CUT=[60,120,180,300,480,1e9],NAME=['0-1','1-2','2-3','3-5','5-8','8+'];let list=[],old=false;
 const n=v=>Math.max(0,Number(v)||0);
 try{const m=JSON.parse(localStorage.getItem(KEY)||'[]');if(Array.isArray(m))list=m.filter(q=>q&&n(q.t)).map(q=>({t:n(q.t),hero:String(q.hero||'normal'),by:String(q.by||''),w:n(q.w),lvl:n(q.lvl),boss:n(q.boss),shop:n(q.shop),learn:n(q.learn),from:n(q.from)})).slice(-MAX)}catch{}
 function add(){list.push({t:Math.round(Depart.played),from:Depart.room,hero:starter,by:Graves.by,w:stage()+1,lvl:upgradeCount+1,boss:Divide.beaten,shop:Progress.items.reduce((a,i)=>a+Progress.level(i.id),0),learn:Learn.points});list=list.slice(-MAX);try{localStorage.setItem(KEY,JSON.stringify(list))}catch{}}
 const all=()=>{old=!list.length;return old?Graves.list:list},mid=a=>{const s=[...a].sort((x,y)=>x-y);return s.length?s[s.length>>1]:0};
 const hero=id=>starters.find(s=>s.id===id)?.name||id;
 function report(){const L=all();return 'POCKET SIEGE '+VERSION+' - '+(old?'tumbas':'diario')+'\n'+L.map(q=>[clock(q.t),hero(q.hero),Graves.killer(q)||'-',...(old?[]:[...(q.from?['sale en mundo '+(q.from+1)]:[]),'mundo '+q.w,'nivel '+q.lvl,'jefes '+q.boss,'taller '+q.shop,'aprendido '+q.learn])].join(' | ')).join('\n')}
 // Copiar: si el navegador no deja, se enseña el texto ya marcado.
 async function copy(done){const t=report();try{await navigator.clipboard.writeText(t);done(true)}catch{const a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;opacity:0';document.body.append(a);a.select();let ok=false;try{ok=document.execCommand('copy')}catch{}a.remove();done(ok)}}
 function show(back){state='menu';const every=all(),walk=every.filter(q=>!q.from),L=walk.length?walk:every,num=CUT.map((c,i)=>L.filter(q=>q.t<c&&q.t>=(CUT[i-1]||0)).length),top=Math.max(1,...num),by={};for(const q of every){const k=Graves.killer(q);if(k)by[k]=(by[k]||0)+1}
  const worst=Object.entries(by).sort((a,b)=>b[1]-a[1])[0],who=starters.filter(s=>L.some(q=>q.hero===s.id));
  Fort.open('diary',{title:'PARTIDAS',back,html:!L.length?Fort.icon('clock',{cls:'mid'})+'<p class="fTip">Aquí verás en qué minuto sueles caer.</p>':
   '<div class="dTop"><small>'+(old?'De tus mejores partidas':'De tus últimas '+L.length+' partidas')+'</small><b>'+clock(mid(L.map(q=>q.t)))+'</b><small>es lo que sueles durar</small></div><h3>En qué minuto caes</h3>'+NAME.map((s,i)=>'<div class="dRow"><small>'+s+'</small>'+Fort.bar(num[i]/top)+'<small>'+num[i]+'</small></div>').join('')+
   '<h3>Por héroe</h3>'+who.map(s=>'<div class="dRow"><small>'+s.name+'</small><small>'+clock(mid(L.filter(q=>q.hero===s.id).map(q=>q.t)))+'</small></div>').join('')+(worst?'<p class="fTip">Quien más te gana: '+worst[0]+'</p>':'')+
   '<button class="fBtn wide" id="copyRuns">Copiar informe</button><textarea class="dText" id="runText" readonly hidden aria-label="Informe de partidas"></textarea>'});
  const b=panel.querySelector('#copyRuns');if(b)b.onclick=()=>copy(ok=>{b.textContent=ok?'Copiado':'Mantén pulsado y copia';if(!ok){const a=panel.querySelector('#runText');a.hidden=false;a.value=report();a.focus({preventScroll:true});a.select();a.scrollIntoView({block:'nearest'})}else Fort.tick()})}
 return {add,show,report,get list(){return list},wipe(){list=[];try{localStorage.removeItem(KEY)}catch{}}};
})();
