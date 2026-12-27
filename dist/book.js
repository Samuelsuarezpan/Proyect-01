/* Libro de monstruos: cuatro páginas, una por mundo, con sus familias y sus dos jefes. Cada familia se descubre al
   derrotar a uno, y a las 60 bajas paga oro. Los jefes vencidos se pueden repetir desde aquí (practice.js).
   localStorage 'toy-attack-book-v1'. */
const Book=(()=>{
 const KEY='toy-attack-book-v1',GOAL=60,PAY=40,where=['Bosque','Cripta','Volcán','Cumbre'];
 let n={},page=0;
 try{const m=JSON.parse(localStorage.getItem(KEY)||'{}');for(const k in m)n[k]=Math.max(0,Math.floor(Number(m[k])||0))}catch{}
 const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(n))}catch{}};
 // Cada tropa cuenta para una sola familia: donde es la tropa principal y, si no, donde manda o ayuda.
 let home=null;const family=type=>{if(!home){home={};for(const k of ['t','L','s'])for(const q of Troops.squads)for(const e of q[k]||[])home[e]??=q.name}return home[type]};
 function kill(e){if(Practice.on||e.type==='boss')return;const f=family(e.type);if(!f)return;n[f]=(n[f]||0)+1;if(n[f]===GOAL){Progress.gift(PAY);delete comboSeen['¡LIBRO! +'+PAY+' ORO'];combo('¡LIBRO! +'+PAY+' ORO','scroll');save()}}
 let chosen='';
 // Se toca una criatura para leer su ficha; la de un jefe vencido deja repetir el combate.
 function show(p=page,turned=false){page=(p+4)%4;if(!turned)chosen='';state='menu';Bosses.intro=0;
  const own=Troops.squads.filter(q=>q.w===page),foes=Practice.list.filter(q=>q[2]===page&&(q[0]!=='forgotten'||Saga.done.end)),beat=id=>Progress.has(id)||id==='forgotten';
  if(!own.some(q=>'e'+q.name===chosen)&&!foes.some(q=>'b'+q[0]===chosen))chosen='';
  const cell=(id,fig,name,ok,o)=>'<button class="fCell'+(ok?'':' off')+(id===chosen?' pick':'')+'" data-beast="'+id+'" aria-label="'+(ok?name:'Sin descubrir')+'">'+figure(fig,{still:!ok,tone:0,flat:1,...o})+'<span>'+(ok?name:'???')+'</span></button>';
  const note=()=>{const e=own.find(q=>'e'+q.name===chosen),b=foes.find(q=>'b'+q[0]===chosen),k=e?n[e.name]||0:0;
   if(e)return '<span><b>'+(k?nice(e.name):'Sin descubrir')+'</b><small>'+(k?Learn.traits[e.name]:'Derrota a uno para verlo')+'</small>'+(k&&k<GOAL?Fort.bar(k/GOAL):'')+'</span><small>'+(k>=GOAL?k+' bajas':k?k+'/'+GOAL+'<br>+'+PAY+' oro':'')+'</small>';
   if(b)return '<span><b>'+(beat(b[0])?b[1]:'Jefe sin vencer')+'</b><small>'+(beat(b[0])?'Jefe vencido':'Véncelo para repetir el combate')+'</small></span>'+(beat(b[0])?'<button class="fBtn" data-duel="'+b[0]+'">Luchar</button>':'');
   return '<span><b>'+own.filter(q=>n[q.name]).length+'/'+own.length+' descubiertos</b><small>Toca una criatura para ver su ficha</small></span>'};
  Fort.open('book',{title:'BESTIARIO',back:Fort.archive,foot:false,html:'<div class="turn"><button class="fBtn" id="prev" aria-label="Mundo anterior">'+Fort.bit('left')+'</button><b>'+where[page]+'</b><button class="fBtn" id="next" aria-label="Mundo siguiente">'+Fort.bit('right')+'</button></div><div class="fGrid three">'+
   own.map(q=>cell('e'+q.name,'e:'+q.t[0],nice(q.name),!!n[q.name])).join('')+'</div><div class="fGrid two foes">'+foes.map(([id,name])=>cell('b'+id,'b:'+id,name,beat(id),{trim:8})).join('')+'</div><div class="fPinned"><div class="fNote" aria-live="polite">'+note()+'</div></div>'});
  if(p===page&&!turned)Narrative.visit('book');else if(turned!=='pick')Narrative.emit('book:page',own.some(q=>!n[q.name])?'new':'known');
  panel.querySelector('#prev').onclick=()=>{Fort.tick();show(page-1,true)};panel.querySelector('#next').onclick=()=>{Fort.tick();show(page+1,true)};
  panel.querySelectorAll('[data-beast]').forEach(b=>b.onclick=()=>{Fort.tick();chosen=b.dataset.beast;show(page,'pick')});panel.querySelectorAll('[data-duel]').forEach(b=>b.onclick=()=>Practice.fight(b.dataset.duel))}
 return {kill,show,save,family,GOAL,PAY,get seen(){return Troops.squads.filter(q=>n[q.name]).length},get total(){return Troops.squads.length},get count(){return n},wipe(){n={};page=0;try{localStorage.removeItem(KEY)}catch{}}};
})();
