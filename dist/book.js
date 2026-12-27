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
 function show(p=page,turned=false){page=(p+4)%4;state='menu';Moments.reset();Bosses.intro=0;overlay.classList.remove('hidden','menuPanel');
  panel.innerHTML='<h2>Libro</h2><div class="turn"><button class="secondary" id="prev" aria-label="Página anterior">&lt;</button><b>'+where[page]+'</b><button class="secondary" id="next" aria-label="Página siguiente">&gt;</button></div><div class="pageGrid">'+
   Troops.squads.filter(q=>q.w===page).map(q=>{const k=n[q.name]||0;return '<div class="beast entry'+(k?' won':'')+'">'+figure('e:'+q.t[0],{still:!k,flat:1})+'<span><b>'+(k?nice(q.name):'???')+'</b><small>'+(k?Learn.traits[q.name]:'Aún no lo has vencido')+'</small><em>'+(k>=GOAL?k+' bajas':k?k+'/'+GOAL+tile('coin')+PAY:'')+'</em></span></div>'}).join('')+'</div><div class="beasts duels">'+
   Practice.list.filter(q=>q[2]===page&&(q[0]!=='forgotten'||Saga.done.end)).map(([id,name])=>{const ok=Progress.has(id)||id==='forgotten';return '<button class="beast'+(ok?' won':'')+'" data-duel="'+id+'"'+(ok?'':' disabled')+' aria-label="'+(ok?'Repetir el combate contra '+name:name+': véncelo para poder repetirlo')+'">'+figure('b:'+id,{still:!ok,trim:8,flat:1})+'<em>'+(ok?name:'Véncelo antes')+'</em></button>'}).join('')+'</div><button class="secondary" id="back">Volver</button>';
  if(p===page&&!turned)Narrative.visit('book');else Narrative.emit('book:page',Troops.squads.some(q=>q.w===page&&!n[q.name])?'new':'known');
  panel.querySelector('#prev').onclick=()=>show(page-1,true);panel.querySelector('#next').onclick=()=>show(page+1,true);panel.querySelector('#back').onclick=showBoards;panel.querySelectorAll('[data-duel]').forEach(b=>b.onclick=()=>Practice.fight(b.dataset.duel))}
 return {kill,show,save,family,GOAL,PAY,get seen(){return Object.keys(n).length},get count(){return n},wipe(){n={};page=0;try{localStorage.removeItem(KEY)}catch{}}};
})();
