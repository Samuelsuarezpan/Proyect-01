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
 const level=id=>lv[id]||0,use=id=>Daily.on?0:level(id),price=i=>Math.round(i.cost*Math.pow(i.grow||GROW,level(i.id))/10)*10,can=i=>level(i.id)<i.max&&bank>=price(i);
 function gift(n){bank+=n;save()}
 // El castillo crece con lo comprado en el Taller: ocho aspectos, de 0 a 7.
 const steps=[1,4,8,13,19,26,34],castle=()=>{const n=items.reduce((a,i)=>a+level(i.id),0);return steps.filter(s=>n>=s).length};
 function award(id){if(done[id]||Practice.on)return;const t=trophies.find(t=>t.id===id);if(!t)return;done[id]=true;Narrative.emit('trophy:get');bank+=t.pay;fresh.push(t);save();if(state==='play'){combo('¡TROFEO: '+t.name.toUpperCase()+'!','trophy');Chip.fx('buy')}}
 // Guarda lo recogido desde la última vez: también al salir de la app a mitad de partida.
 function deposit(){if(Practice.on)return;const total=earned();if(total>saved){bank+=total-saved;saved=total}for(const t of trophies)if(t.time&&Depart.played>=t.time)award(t.id);save()}
 const earned=()=>Math.round(crystalTotal*(1+.1*use('fortuna')));
 function begin(){overlay.classList.remove('menuPanel');saved=0;fresh=[];MAX_LIFE=2+use('muralla');freeRerolls=use('cambio')}
 // Tras preparar la partida: carga inicial del poder y mejoras de salida.
 function ready(){power=Math.min(100,15*use('poder'));if(use('ventaja')){xp=need;if(use('ventaja')>1)xp+=xpNeed(1)}}
 function buy(id){const i=items.find(i=>i.id===id);if(!can(i))return false;bank-=price(i);lv[id]=level(id)+1;save();Narrative.emit('shop:buy',id);return true}
 // Devolver: recupera entero lo gastado en el Taller, para probar otro reparto.
 const spent=()=>items.reduce((n,i)=>{for(let k=0;k<level(i.id);k++)n+=Math.round(i.cost*Math.pow(i.grow||GROW,k)/10)*10;return n},0);
 function refund(){const n=spent();bank+=n;for(const i of items)lv[i.id]=0;save();return n}
 // Solo se ven las que ya tocan, y las que tengan algún nivel.
 const shown=()=>items.filter(i=>Learn.ware(i.id)||level(i.id)>0);
 function wipe(){bank=plenos=saved=0;done={};fresh=[];for(const i of items)lv[i.id]=0;try{localStorage.removeItem(KEY)}catch{}}
 /* Primera compra guiada: la primera vez que llega el oro, el botón del Taller llama la atención; dentro se señala qué
    comprar, y al hacerlo se explica qué ha cambiado. No vuelve a salir, ni a quien ya había comprado algo. */
 let bought1=false;
 // Al caer por primera vez se completa el oro que falte: la lección siempre acaba en una compra.
 function welcome(){if(Coach.done.shop||spent()>0||Practice.on||Daily.on)return 0;const miss=Math.max(0,Math.min(...shown().map(price))-bank);if(miss)gift(miss);return miss}
 const teach=()=>!Coach.done.shop&&spent()===0&&affordable(),first=()=>shown().find(can)?.id;
 const sign=(icon,b,s)=>'<div class="fNote fPrize fresh fTeach'+(icon==='coin'?' pick':'')+'">'+Fort.icon(icon)+'<span><b>'+b+'</b><small>'+s+'</small></span></div>';
 function shop(back){const after=state==='end',cue=teach()?first():'',just=bought1;bought1=false;if(!after)state='menu';
  const wares=shown().map(i=>{const n=level(i.id),full=n>=i.max;return '<button class="fRow ware'+(i.id===cue?' cue':'')+'" data-ware="'+i.id+'" '+(can(i)?'':'disabled')+(full?' data-full':'')+' aria-label="'+i.name+': '+i.text+'. Nivel '+n+' de '+i.max+(full?', completo':', cuesta '+price(i)+' monedas')+'">'+Fort.icon(i.icon)+'<span><b>'+i.name+'</b><small>'+i.text+'</small>'+Fort.pips(n,i.max)+'</span><em>'+(i.id===cue?Fort.bit('right',0):'')+(full?'MÁX':Fort.bit('coin',can(i)&&(!cue||i.id===cue)?0:can(i)?3:2)+price(i))+'</em></button>'}).join('');
  // Tras una partida se vuelve a la lápida; desde el menú manda la navegación de abajo.
  const body=Fort.open('shop',{title:back.grew?'¡CRECE!':'TALLER',tab:after?null:'shop',back:after?()=>{back.grew=false;Moments.reset();back()}:null,gold:true,html:Fort.art('castillo',62)+(just?sign('wall','¡Tu castillo crece!','Lo notarás en la próxima partida.'):cue?sign('coin','Gasta aquí tu oro','Cada mejora dura para siempre.'):spent()?'':'<p class="fTip">Consigue oro jugando y mejora tu castillo.</p>')+wares+(just?'<button class="fGo" id="go">Jugar'+Fort.bit('right',0)+'</button>':'')+'<button class="fBtn wide" id="refund" aria-label="Devolver todo: recuperas '+spent()+' monedas"'+(spent()&&!just?'':' hidden')+'>Devolver todo · '+Fort.bit('coin')+spent()+'</button>'});
  if(just)panel.querySelector('#go').onclick=()=>{back.grew=false;Fort.tick();Moments.reset();start()};
  Narrative.visit('shop',affordable()?'':'poor');
  panel.querySelector('#refund').onclick=()=>Fort.ask({icon:'coin',title:'¿Devolver?',text:'Recuperas '+spent()+' monedas y todas las mejoras del Taller vuelven a cero.',no:'No, volver',yes:'Sí, devolver todo'},()=>{back.grew=false;refund();Chip.fx('buy');shop(back)});
  panel.querySelectorAll('[data-ware]').forEach(b=>b.onclick=()=>{const was=castle(),lesson=!Coach.done.shop;if(buy(b.dataset.ware)){if(lesson){Coach.learn('shop');bought1=spent()>0&&items.reduce((n,i)=>n+level(i.id),0)===1}back.grew=castle()>was;beginAudio();Chip.fx(back.grew?'record':'buy');shop(back);if(back.grew)panel.querySelector('.fBody').scrollTo({top:0,behavior:calmMotion?'auto':'smooth'});panel.querySelector('[data-ware="'+b.dataset.ware+'"]').classList.add('bought')}})}
 function hall(back){state='menu';Narrative.visit('trophies',trophies.some(t=>done[t.id])?'some':'');const mark=ok=>'<span class="fTag">'+Fort.bit(ok?'check':'lock',ok?3:2)+'</span>',pay=(t,tone=2)=>'<em>'+Fort.bit('coin',tone)+t.pay+'</em>';
  const feat=(ic,name,text,ok,k,end='')=>'<div class="fCell feat'+(ok?'':' off')+'">'+Fort.icon(ok?'trophy':ic)+'<span><b>'+name+'</b><small>'+(ok?'Conseguido':text)+'</small>'+(ok||k===undefined?'':Fort.bar(k))+'</span>'+(ok?Fort.bit('check'):end||Fort.bit('lock',2))+'</div>';
  Fort.open('trophies',{title:'TROFEOS',back,extra:'<span class="fGold">'+Fort.icon('trophy',{small:true})+'<b>'+Progress.won+'/'+Progress.total+'</b></span>',html:'<div class="fGrid two">'+trophies.filter(t=>'toy' in t).map(t=>'<div class="fCell'+(done[t.id]?'':' off')+'">'+figure('b:'+t.id,{still:!done[t.id],tone:0,trim:8,flat:1})+mark(done[t.id])+(done[t.id]?'<span>'+t.name+'</span>':pay(t,0))+'</div>').join('')+'</div><h3>Desafíos</h3>'+
   unlocks.map(u=>{const ok=!!Saga.done[u.id==='impact'?'arthur':'eleanor'],n=u.id==='impact'?Saga.LAST.normal:Saga.LAST.impact;return feat('skull',u.name,'Vence al jefe del mundo '+n,ok)}).join('')+trophies.filter(t=>t.icon).map(t=>feat(t.icon,t.name,(t.count?Math.min(plenos,t.count)+'/'+t.count+' ':'')+t.text,done[t.id],t.count?plenos/t.count:undefined,pay(t))).join('')})}
 // La mejora más barata de las que quedan: cuánto cuesta y cuánto falta.
 function nearest(){const i=shown().filter(i=>level(i.id)<i.max).sort((a,b)=>price(a)-price(b))[0];return i?{item:i,price:price(i),left:Math.max(0,price(i)-bank)}:null}
 const affordable=()=>shown().some(can);
 const button=()=>'<button class="fBtn wide'+(teach()?' cue':'')+'" id="shopBtn">'+Fort.icon('metal',{small:true,dark:teach()})+'Taller'+(teach()?Fort.bit('right',0):affordable()?'<u class="fBang" aria-label="Puedes mejorar algo">!</u>':'')+'</button>';
 let freeRerolls=0;
 return {items,trophies,gift,has:id=>!!done[id],get castle(){return castle()},steps,begin,ready,deposit,buy,refund,wipe,spent,shop,hall,nearest,affordable,teach,welcome,button,award,price,level,use,
  damage:()=>1+.1*use('fuerza'),rate:()=>1/(1+.06*use('ritmo')),charge:()=>(1+.12*use('poder'))*(Daily.has('poder')?2:1),boss:()=>1+.15*use('cazador'),
  pleno(){plenos++;if(plenos>=25)award('pleno')},get bank(){return bank},get earned(){return earned()},get fresh(){return fresh},get free(){return freeRerolls},get saved(){return saved},resume(s,f){saved=s;freeRerolls=f},useFree(){freeRerolls--},
  get won(){return trophies.filter(t=>done[t.id]).length+unlocks.filter(u=>Saga.done[u.id==='impact'?'arthur':'eleanor']).length},get total(){return trophies.length+unlocks.length}};
})();
