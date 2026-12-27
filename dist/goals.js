/* Misiones: siempre hay tres. Pagan oro al cumplirse y la siguiente partida trae otra en su lugar.
   Las de `run` cuentan dentro de una sola partida. localStorage 'toy-attack-goals-v1'. */
const Goals=(()=>{
 const KEY='toy-attack-goals-v1';
 const list=[
  {id:'bajas',on:'baja',n:150,pay:60,icon:'skull',text:'Derrota a 150 enemigos'},
  {id:'racha',on:'baja',n:70,run:1,pay:60,icon:'skull',text:'Derrota a 70 en una partida'},
  {id:'min2',on:'segundo',n:120,run:1,pay:50,icon:'clock',text:'Aguanta 2 minutos'},
  {id:'min4',on:'segundo',n:240,run:1,pay:100,icon:'clock',text:'Aguanta 4 minutos',at:2},
  {id:'jefe',on:'jefe',n:1,pay:80,icon:'horn',text:'Vence a un jefe'},
  {id:'jefes',on:'jefe',n:4,pay:180,icon:'horn',text:'Vence a 4 jefes',at:3},
  {id:'limpio',on:'limpio',n:1,pay:150,icon:'crown',text:'Vence a un jefe sin que te quite corazones',at:2},
  {id:'gemas',on:'gema',n:200,pay:60,icon:'gem',text:'Recoge 200 gemas'},
  {id:'nivel',on:'nivel',n:6,run:1,pay:70,icon:'play',text:'Sube 6 niveles en una partida'},
  {id:'poder',on:'poder',n:5,pay:60,icon:'staff',text:'Usa tu poder 5 veces'},
  {id:'sorpresas',on:'sorpresa',n:4,pay:80,icon:'dice',text:'Vive 4 sorpresas hasta el final',at:1},
  {id:'duende',on:'duende',n:1,pay:90,icon:'coin',text:'Atrapa al duende del oro',at:1},
  {id:'cofre',on:'cofre',n:1,pay:80,icon:'lock',text:'Rompe un cofre del campo',at:1},
  {id:'hada',on:'hada',n:1,pay:70,icon:'heal',text:'Dale a un hada',at:1},
  {id:'compra',on:'mercader',n:1,pay:60,icon:'coin',text:'Compra algo al mercader',at:1},
  {id:'puertas',on:'puerta',n:2,pay:140,icon:'skull',text:'Elige 2 veces la puerta peligrosa',at:3}];
 let now=[],past=[],won=[],sec=0;
 const def=q=>list.find(d=>d.id===q.id);
 try{const m=JSON.parse(localStorage.getItem(KEY)||'{}');now=(m.now||[]).filter((q,i,a)=>def(q)&&a.findIndex(o=>o.id===q.id)===i).slice(0,3).map(q=>({id:q.id,n:Math.max(0,Number(q.n)||0),ok:!!q.ok}));past=(m.past||[]).filter(id=>list.some(d=>d.id===id))}catch{}
 const save=()=>{try{localStorage.setItem(KEY,JSON.stringify({now,past}))}catch{}};
 // Cambia las cumplidas. No repite ninguna de las últimas ni dos que cuenten lo mismo.
 function fill(){let changed=now.some(q=>q.ok);now=now.filter(q=>!q.ok);while(now.length<3){const can=list.filter(d=>!(d.at>Learn.points)&&!now.some(q=>def(q).on===d.on)),pool=can.filter(d=>!past.includes(d.id)),d=(pool.length?pool:can)[Math.floor(Math.random()*(pool.length||can.length))];now.push({id:d.id,n:0,ok:false});changed=true}if(changed)save()}
 function begin(){fill();won=[];sec=0;for(const q of now)if(def(q).run)q.n=0}
 function add(on,k=1){if(Practice.on||state==='menu')return;for(const q of now){const d=def(q);if(q.ok||d.on!==on)continue;q.n=Math.min(d.n,q.n+k);if(q.n>=d.n){q.ok=true;past=[d.id,...past].slice(0,6);won.push(d);Narrative.emit('mission:complete');Progress.gift(d.pay);save();Chip.fx('buy');delete comboSeen['¡MISIÓN! +'+d.pay+' ORO'];combo('¡MISIÓN! +'+d.pay+' ORO','scroll');comboFlash=2.4}}}
 function update(dt){sec+=dt;if(sec>=1){sec-=1;add('segundo')}}
 function show(back){fill();state='menu';overlay.classList.remove('menuPanel');
  panel.innerHTML='<h2>Misiones</h2><div class="goals">'+now.map(q=>{const d=def(q),run=d.run&&!q.ok?0:q.n;return '<div class="ware goal">'+tile(d.icon)+'<span><b>'+d.text+'</b><i class="goalBar"><i style="width:'+Math.round(run/d.n*100)+'%"></i></i></span><small>'+(d.run?'En una partida':Math.floor(run)+' de '+d.n)+'</small><em>'+tile('coin')+d.pay+'</em></div>'}).join('')+'</div><p>Cada vez que cumplas una, llega otra nueva.</p><button class="secondary" id="back">Volver</button>';panel.querySelector('#back').onclick=back;Narrative.visit('goals',won.length?'done':now.some(q=>!def(q).run&&q.n/def(q).n>=.7)?'near':'')}
 function wipe(){now=[];past=[];won=[];try{localStorage.removeItem(KEY)}catch{}}
 return {list,begin,add,update,show,save,fill,wipe,get now(){return now},set now(v){now=v},get won(){return won}};
})();
