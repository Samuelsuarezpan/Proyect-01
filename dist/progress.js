/* Progreso entre partidas: los cristales recogidos se guardan siempre (aunque se gasten en cambios) y
   compran mejoras permanentes en el Taller. Los trofeos se logran una vez y pagan cristales.
   Todo queda en este dispositivo: localStorage 'toy-attack-progress-v1'. */
const Progress=(()=>{
 const KEY='toy-attack-progress-v1',GROW=1.7;
 const items=[
  {id:'fuerza',icon:'damage',name:'Fuerza',text:'Daño +10%',max:5,cost:120},
  {id:'ritmo',icon:'rhythm',name:'Ritmo',text:'Disparo +6%',max:5,cost:140},
  {id:'muralla',icon:'wall',name:'Muralla',text:'+1 vida',max:2,cost:600,grow:2.5},
  {id:'ventaja',icon:'scroll',name:'Ventaja',text:'Mejora inicial',max:2,cost:400,grow:2.5},
  {id:'poder',icon:'staff',name:'Poder',text:'Carga +12%',max:4,cost:150},
  {id:'cazador',icon:'hunter',name:'Cazador',text:'A jefes +15%',max:4,cost:180},
  {id:'fortuna',icon:'luck',name:'Fortuna',text:'Gemas +10%',max:5,cost:160},
  {id:'cambio',icon:'dice',name:'Cambio',text:'1 gratis',max:3,cost:120}];
 // Casilla del jefe en la lámina, reducida a píxeles exactos.
 const beast=id=>{const e=window.cartoonArt?.index['e:boss-'+id];return e?'--k:'+e.k+';--p:calc(var(--lp)*'+-e.x/e.k+') calc(var(--lp)*'+-e.y/e.k+')':'--k:3;--p:0 0'};
 const trophies=[
  {id:'frost',toy:0,name:'Dragón',text:'Véncelo',pay:100},{id:'tar',toy:1,name:'Slime',text:'Véncelo',pay:150},
  {id:'breaker',toy:2,name:'Minotauro',text:'Véncelo',pay:200},{id:'split',toy:3,name:'Araña',text:'Véncela',pay:300},{id:'tree',toy:4,name:'Roble',text:'Véncelo',pay:150},{id:'lich',toy:5,name:'Lich',text:'Véncelo',pay:200},{id:'lava',toy:6,name:'Coloso',text:'Véncelo',pay:200},{id:'yeti',toy:7,name:'Yeti',text:'Véncelo',pay:250},
  {id:'t3',icon:'clock',name:'Vigía',text:'Aguanta 3:00',pay:80,time:180},{id:'t5',icon:'clock',name:'Guardián',text:'Aguanta 5:00',pay:200,time:300},
  {id:'t8',icon:'clock',name:'Leyenda',text:'Aguanta 8:00',pay:500,time:480},{id:'pleno',icon:'target',name:'Runas',text:'plenos',pay:200,count:25}];
 let bank=0,lv={},done={},plenos=0,saved=0,fresh=[];
 try{const m=JSON.parse(localStorage.getItem(KEY)||'{}'),n=v=>Math.max(0,Math.floor(Number(v)||0));bank=n(m.bank);plenos=n(m.plenos);for(const i of items)lv[i.id]=Math.min(i.max,n(m.lv?.[i.id]));for(const t of trophies)done[t.id]=!!m.done?.[t.id]}catch{for(const i of items)lv[i.id]=0}
 const save=()=>{try{localStorage.setItem(KEY,JSON.stringify({bank,lv,done,plenos}))}catch{}};
 const level=id=>lv[id]||0,price=i=>Math.round(i.cost*Math.pow(i.grow||GROW,level(i.id))/10)*10,can=i=>level(i.id)<i.max&&bank>=price(i);
 function award(id){if(done[id])return;const t=trophies.find(t=>t.id===id);done[id]=true;bank+=t.pay;fresh.push(t);save();if(state==='play'){combo('¡TROFEO: '+t.name.toUpperCase()+'!','trophy');sound(880,.05,.3)}}
 // Guarda lo recogido desde la última vez: también al salir de la app a mitad de partida.
 function deposit(){const total=earned();if(total>saved){bank+=total-saved;saved=total}for(const t of trophies)if(t.time&&time>=t.time)award(t.id);save()}
 const earned=()=>Math.round(crystalTotal*(1+.1*level('fortuna')));
 function begin(){overlay.classList.remove('menuPanel');saved=0;fresh=[];MAX_LIFE=2+level('muralla');freeRerolls=level('cambio')}
 // Tras preparar la partida: carga inicial del poder y mejoras de salida.
 function ready(){power=Math.min(100,15*level('poder'));if(level('ventaja')){xp=need;if(level('ventaja')>1)xp+=xpNeed(1)}}
 function buy(id){const i=items.find(i=>i.id===id);if(!can(i))return false;bank-=price(i);lv[id]=level(id)+1;save();return true}
 const pips=(n,max)=>'<span class="pips">'+Array.from({length:max},(_,k)=>'<i class="'+(k<n?'on':'')+'"></i>').join('')+'</span>';
 const purse=()=>'<div class="purse">'+tile('gem','Cristales')+'<b>'+bank+'</b></div>';
 function shop(back){state=state==='end'?'end':'menu';overlay.classList.remove('hidden');
  overlay.classList.remove('menuPanel');panel.innerHTML='<h2>Taller</h2>'+purse()+'<div class="shop">'+items.map(i=>{const n=level(i.id),full=n>=i.max;return '<button class="ware" data-ware="'+i.id+'" '+(can(i)?'':'disabled')+(full?' data-full':'')+' aria-label="'+i.name+': '+i.text+'. Nivel '+n+' de '+i.max+(full?', completo':', cuesta '+price(i)+' cristales')+'">'+tile(i.icon)+'<span><b>'+i.name+'</b>'+pips(n,i.max)+'</span><small>'+i.text+'</small><em>'+(full?'Máx':tile('gem')+price(i))+'</em></button>'}).join('')+'</div><button class="secondary" id="back">Volver</button>';
  panel.querySelector('#back').onclick=back;panel.querySelectorAll('[data-ware]').forEach(b=>b.onclick=()=>{if(buy(b.dataset.ware)){beginAudio();sound(740,.05,.12);sound(1110,.04,.2);shop(back);panel.querySelector('[data-ware="'+b.dataset.ware+'"]').classList.add('bought')}})}
 function hall(back){state='menu';const row=(pic,name,text,ok)=>'<div class="ware'+(ok?' won':'')+'">'+pic+'<span><b>'+name+'</b></span><small>'+text+'</small></div>';
  overlay.classList.remove('menuPanel');panel.innerHTML='<h2>Trofeos</h2><div class="beasts">'+trophies.filter(t=>'toy' in t).map(t=>'<div class="beast'+(done[t.id]?' won':'')+'"><i class="toy" style="'+beast(t.id)+'"></i><em>'+(done[t.id]?t.name:tile('gem')+t.pay)+'</em></div>').join('')+'</div><div class="shop hall">'+unlocks.map(u=>row(tile(totalKills>=u.at?'trophy':'skull'),u.name,totalKills>=u.at?'Conseguido':totalKills+'/'+u.at+' bajas',totalKills>=u.at)).join('')+trophies.filter(t=>t.icon).map(t=>row(t.icon?tile(done[t.id]?'trophy':t.icon):'<i class="toy" style="background-position:'+(t.toy/7*100)+'% '+(5/8*100)+'%"></i>',t.name,done[t.id]?'Conseguido':(t.count?Math.min(plenos,t.count)+'/'+t.count+' ':'')+t.text+'<em>'+tile('gem')+t.pay+'</em>',done[t.id])).join('')+'</div><button class="secondary" id="back">Volver</button>';panel.querySelector('#back').onclick=back}
 const affordable=()=>items.some(can);
 const button=()=>'<button class="secondary shopBtn" id="shopBtn">'+tile('metal')+'Taller '+tile('gem')+bank+(affordable()?'<span class="new">!</span>':'')+'</button>';
 let freeRerolls=0;
 return {items,trophies,begin,ready,deposit,buy,shop,hall,button,award,price,level,
  damage:()=>1+.1*level('fuerza'),rate:()=>1/(1+.06*level('ritmo')),charge:()=>1+.12*level('poder'),boss:()=>1+.15*level('cazador'),
  pleno(){plenos++;if(plenos>=25)award('pleno')},get bank(){return bank},get earned(){return earned()},get fresh(){return fresh},get free(){return freeRerolls},useFree(){freeRerolls--},
  get won(){return trophies.filter(t=>done[t.id]).length+unlocks.filter(u=>totalKills>=u.at).length},get total(){return trophies.length+unlocks.length}};
})();
