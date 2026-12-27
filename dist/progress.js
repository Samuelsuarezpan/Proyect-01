/* Progreso entre partidas: las monedas recogidas se guardan siempre (aunque se gasten en cambios) y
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
  {id:'fortuna',icon:'luck',name:'Fortuna',text:'Oro +10%',max:5,cost:160},
  {id:'saber',icon:'gem',name:'Saber',text:'Experiencia +6%',max:5,cost:150},
  {id:'iman',icon:'gemMagnet',name:'Imán',text:'Alcance +25%',max:3,cost:140},
  {id:'cambio',icon:'dice',name:'Cambio',text:'1 gratis',max:3,cost:120}];
 const trophies=[
  {id:'frost',toy:0,name:'Dragón',text:'Véncelo',pay:100},{id:'tar',toy:1,name:'Slime',text:'Véncelo',pay:150},
  {id:'breaker',toy:2,name:'Minotauro',text:'Véncelo',pay:200},{id:'split',toy:3,name:'Araña',text:'Véncela',pay:300},{id:'tree',toy:4,name:'Roble',text:'Véncelo',pay:150},{id:'lich',toy:5,name:'Lich',text:'Véncelo',pay:200},{id:'lava',toy:6,name:'Coloso',text:'Véncelo',pay:200},{id:'yeti',toy:7,name:'Yeti',text:'Véncelo',pay:250},
  {id:'t3',icon:'clock',name:'Vigía',text:'Aguanta 3:00',pay:80,time:180},{id:'t5',icon:'clock',name:'Guardián',text:'Aguanta 5:00',pay:200,time:300},
  {id:'t8',icon:'clock',name:'Leyenda',text:'Aguanta 8:00',pay:500,time:480},{id:'pleno',icon:'target',name:'Runas',text:'plenos',pay:200,count:25}];
 let bank=0,lv={},done={},plenos=0,saved=0,fresh=[];
 try{const m=JSON.parse(localStorage.getItem(KEY)||'{}'),n=v=>Math.max(0,Math.floor(Number(v)||0));bank=n(m.bank);plenos=n(m.plenos);for(const i of items)lv[i.id]=Math.min(i.max,n(m.lv?.[i.id]));for(const t of trophies)done[t.id]=!!m.done?.[t.id]}catch{for(const i of items)lv[i.id]=0}
 const save=()=>{try{localStorage.setItem(KEY,JSON.stringify({bank,lv,done,plenos}))}catch{}};
 const level=id=>lv[id]||0,price=i=>Math.round(i.cost*Math.pow(i.grow||GROW,level(i.id))/10)*10,can=i=>level(i.id)<i.max&&bank>=price(i);
 function gift(n){bank+=n;save()}
 // El castillo crece con lo comprado en el Taller: ocho aspectos, de 0 a 7.
 const steps=[1,4,8,13,19,26,34],castle=()=>{const n=items.reduce((a,i)=>a+level(i.id),0);return steps.filter(s=>n>=s).length};
 function award(id){if(done[id]||Practice.on)return;const t=trophies.find(t=>t.id===id);if(!t)return;done[id]=true;Narrative.emit('trophy:get');bank+=t.pay;fresh.push(t);save();if(state==='play'){combo('¡TROFEO: '+t.name.toUpperCase()+'!','trophy');Chip.fx('buy')}}
 // Guarda lo recogido desde la última vez: también al salir de la app a mitad de partida.
 function deposit(){if(Practice.on)return;const total=earned();if(total>saved){bank+=total-saved;saved=total}for(const t of trophies)if(t.time&&time>=t.time)award(t.id);save()}
 const earned=()=>Math.round(crystalTotal*(1+.1*level('fortuna')));
 function begin(){overlay.classList.remove('menuPanel');saved=0;fresh=[];MAX_LIFE=2+level('muralla');freeRerolls=level('cambio')}
 // Tras preparar la partida: carga inicial del poder y mejoras de salida.
 function ready(){power=Math.min(100,15*level('poder'));if(level('ventaja')){xp=need;if(level('ventaja')>1)xp+=xpNeed(1)}}
 function buy(id){const i=items.find(i=>i.id===id);if(!can(i))return false;bank-=price(i);lv[id]=level(id)+1;save();Narrative.emit('shop:buy',id);return true}
 // Devolver: recupera entero lo gastado en el Taller, para probar otro reparto.
 const spent=()=>items.reduce((n,i)=>{for(let k=0;k<level(i.id);k++)n+=Math.round(i.cost*Math.pow(i.grow||GROW,k)/10)*10;return n},0);
 function refund(){const n=spent();bank+=n;for(const i of items)lv[i.id]=0;save();return n}
 // Solo se ven las que ya tocan, y las que tengan algún nivel.
 const shown=()=>items.filter(i=>Learn.ware(i.id)||level(i.id)>0);
 function wipe(){bank=plenos=saved=0;done={};fresh=[];for(const i of items)lv[i.id]=0;try{localStorage.removeItem(KEY)}catch{}}
 const pips=(n,max)=>'<span class="pips">'+Array.from({length:max},(_,k)=>'<i class="'+(k<n?'on':'')+'"></i>').join('')+'</span>';
 const purse=()=>'<div class="purse">'+tile('coin','Oro')+'<b>'+bank+'</b></div>';
 function shop(back){state=state==='end'?'end':'menu';overlay.classList.remove('hidden');
  overlay.classList.remove('menuPanel');panel.innerHTML='<h2>'+(back.grew?'¡Tu castillo crece!':'Taller')+'</h2>'+Moments.canvas('castillo',236,74)+purse()+'<div class="shop">'+shown().map(i=>{const n=level(i.id),full=n>=i.max;return '<button class="ware" data-ware="'+i.id+'" '+(can(i)?'':'disabled')+(full?' data-full':'')+' aria-label="'+i.name+': '+i.text+'. Nivel '+n+' de '+i.max+(full?', completo':', cuesta '+price(i)+' monedas')+'">'+tile(i.icon)+'<span><b>'+i.name+'</b>'+pips(n,i.max)+'</span><small>'+i.text+'</small><em>'+(full?'Máx':tile('coin')+price(i))+'</em></button>'}).join('')+'</div><div class="btnRow turn2"><button class="secondary" id="refund" aria-label="Devolver todo: recuperas '+spent()+' monedas"'+(spent()?'':' disabled')+'>'+(back.sure?'¿Seguro?':'Devolver')+'</button><button class="secondary" id="back">Volver</button></div>';
  Narrative.visit('shop',affordable()?'':'poor');Moments.open('mTaller');if(panel.scrollHeight>panel.clientHeight+1){overlay.classList.add('tight');const c=panel.querySelector('.stage');c.height=54;c.style.setProperty('--h',54)}
  panel.querySelector('#refund').onclick=()=>{if(!back.sure){back.sure=true;return shop(back)}back.sure=back.grew=false;refund();Chip.fx('buy');shop(back)};
  panel.querySelector('#back').onclick=()=>{back.sure=back.grew=false;Moments.reset();back()};panel.querySelectorAll('[data-ware]').forEach(b=>b.onclick=()=>{back.sure=false;const was=castle();if(buy(b.dataset.ware)){back.grew=castle()>was;beginAudio();Chip.fx(back.grew?'record':'buy');shop(back);panel.querySelector('[data-ware="'+b.dataset.ware+'"]').classList.add('bought')}})}
 function hall(back){state='menu';Narrative.visit('trophies',trophies.some(t=>done[t.id])?'some':'');const row=(pic,name,text,ok)=>'<div class="ware'+(ok?' won':'')+'">'+pic+'<span><b>'+name+'</b></span><small>'+text+'</small></div>';
  overlay.classList.remove('menuPanel');panel.innerHTML='<h2>Trofeos</h2><div class="beasts">'+trophies.filter(t=>'toy' in t).map(t=>'<div class="beast'+(done[t.id]?' won':'')+'">'+figure('b:'+t.id,{still:!done[t.id],trim:8,flat:1})+'<em>'+(done[t.id]?t.name:tile('coin')+t.pay)+'</em></div>').join('')+'</div><div class="shop hall">'+unlocks.map(u=>{const ok=!!Saga.done[u.id==='impact'?'arthur':'eleanor'];return row(tile(ok?'trophy':'skull'),u.name,ok?'Conseguido':Math.min(Saga.count(),Saga.NEED[u.id])+'/'+Saga.NEED[u.id]+' jefes',ok)}).join('')+trophies.filter(t=>t.icon).map(t=>row(t.icon?tile(done[t.id]?'trophy':t.icon):'<i class="toy" style="background-position:'+(t.toy/7*100)+'% '+(5/8*100)+'%"></i>',t.name,done[t.id]?'Conseguido':(t.count?Math.min(plenos,t.count)+'/'+t.count+' ':'')+t.text+'<em>'+tile('coin')+t.pay+'</em>',done[t.id])).join('')+'</div><button class="secondary" id="back">Volver</button>';panel.querySelector('#back').onclick=back}
 const affordable=()=>shown().some(can);
 const button=()=>'<button class="secondary shopBtn" id="shopBtn">'+tile('metal')+'Taller '+tile('coin')+bank+(affordable()?'<span class="new">!</span>':'')+'</button>';
 let freeRerolls=0;
 return {items,trophies,gift,has:id=>!!done[id],get castle(){return castle()},steps,begin,ready,deposit,buy,refund,wipe,spent,shop,hall,button,award,price,level,
  damage:()=>1+.1*level('fuerza'),rate:()=>1/(1+.06*level('ritmo')),charge:()=>1+.12*level('poder'),boss:()=>1+.15*level('cazador'),
  pleno(){plenos++;if(plenos>=25)award('pleno')},get bank(){return bank},get earned(){return earned()},get fresh(){return fresh},get free(){return freeRerolls},useFree(){freeRerolls--},
  get won(){return trophies.filter(t=>done[t.id]).length+unlocks.filter(u=>Saga.done[u.id==='impact'?'arthur':'eleanor']).length},get total(){return trophies.length+unlocks.length}};
})();
