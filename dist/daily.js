/* Reto del día. La fecha decide el mundo de salida, los tableros, los jefes y una regla especial: son los mismos para
   todos. Se juega con el héroe que se tenga, con todas las cartas y sin las mejoras del Taller, para que sea justo.
   No cuenta para la historia, el récord ni las tumbas; el oro sí se queda, y la primera partida del día paga PAY.
   localStorage 'toy-attack-daily-v1': {day, best, tries, streak, paid}. */
const Daily=(()=>{
 const KEY='toy-attack-daily-v1',PAY=60,HEARTS=3,NAMES=['Bosque','Cripta','Volcán','Cumbre'];
 const twists=[
  {id:'oro',icon:'coin',name:'Lluvia dorada',text:'Salen muchas bolas doradas'},
  {id:'gigante',icon:'caliber',name:'Bolas gigantes',text:'Empiezas con bolas enormes'},
  {id:'poder',icon:'staff',name:'Poder sin fin',text:'Tu poder se carga el doble'},
  {id:'noche',icon:'electric',name:'Noche cerrada',text:'Mal tiempo desde el principio'},
  {id:'rebote',icon:'rebound',name:'Suelo de goma',text:'Todo rebota mucho más'}];
 const today=(d=new Date())=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
 const before=day=>{const [y,m,d]=day.split('-').map(Number);return today(new Date(y,m-1,d-1))};
 const hash=t=>{let h=2166136261;for(let i=0;i<t.length;i++)h=Math.imul(h^t.charCodeAt(i),16777619);h^=h>>>15;h=Math.imul(h,2246822507);return (h^h>>>13)>>>0};
 const dice=s=>()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
 let mark={day:'',best:0,tries:0,streak:0,paid:''},on=false,arming=false,day='',count={};
 try{const m=JSON.parse(localStorage.getItem(KEY)||'{}')||{};mark={day:String(m.day||''),best:Math.max(0,Number(m.best)||0),tries:Math.max(0,Math.floor(Number(m.tries)||0)),streak:Math.max(0,Math.floor(Number(m.streak)||0)),paid:String(m.paid||'')}}catch{}
 const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(mark))}catch{}};
 const plan=(d=today())=>({day:d,room:hash(d+'mundo')%4,twist:twists[hash(d+'regla')%twists.length]});
 // Lo que se sortea aquí dentro sale igual para todos: cada asunto lleva su propia cuenta y no depende de cómo se juegue.
 function same(tag,f){if(!on)return f();const n=count[tag]=(count[tag]||0)+1,old=Math.random;Math.random=dice(hash(day+tag+n));try{return f()}finally{Math.random=old}}
 // Los huecos se reparten como si todas las pantallas fueran igual de altas que la más baja: así salen las mismas piezas en todos los móviles.
 const LOW=440;function level(f){if(!on)return f();const old=FLOOR;FLOOR=DANGER+LOW;try{return f()}finally{FLOOR=old}}
 const has=id=>on&&plan(day).twist.id===id;
 // Lo llama start(): true si ya se ha ocupado de todo.
 function begin(){if(!on||arming)return false;const p=plan(day);count={};Learn.guest(true);Layout.guest(true);Depart.force(p.room);arming=true;try{same('salida',start)}finally{arming=false}
  if(state!=='play')return true;MAX_LIFE=life=HEARTS;if(p.twist.id==='gigante')for(let i=0;i<3;i++)grantCannon('caliber');
  if(mark.day!==day){mark.streak=mark.day===before(day)?mark.streak+1:1;mark.day=day;mark.best=mark.tries=0}mark.tries++;save();return true}
 function go(){if(Practice.on)Practice.home();stop();on=true;day=today();start()}
 // Al volver al menú o empezar otra cosa.
 function stop(){if(!on)return;on=false;Learn.guest(false);Layout.guest(false)}
 // Lo llama finish(): apunta la marca. Devuelve si es la mejor de hoy.
 function over(t){const best=t>mark.best;if(best)mark.best=t;if(mark.paid!==day){mark.paid=day;Progress.gift(PAY)}save();return best}
 const open=()=>Learn.points>=1&&!Saga.fresh();
 const best=()=>mark.day===today()?mark.best:0,streak=()=>mark.day===today()||mark.day===before(today())?mark.streak:0;
 const button=()=>'<button class="fBtn wide" id="daily" aria-label="Reto de hoy'+(best()?'. Tu marca: '+clock(best()):'')+'">'+Fort.icon('target',{small:true})+'Reto de hoy'+(mark.paid===today()?'':'<u class="fBang" aria-label="Sin jugar">!</u>')+'</button>';
 function show(){state='menu';const p=plan(),me=starters.find(s=>s.id===starter),b=best(),stat=(ic,n,v)=>'<div class="fCell fStat">'+Fort.icon(ic,{small:true})+'<span><small>'+n+'</small><b>'+v+'</b></span></div>';
  Fort.open('daily',{title:'RETO DE HOY',back:showBoards,html:'<p class="fTip">El mismo tablero para todos, solo hoy.</p><button class="fGo" id="go">Jugar el reto</button><div class="fNote dDay">'+Fort.icon(p.twist.icon)+'<span><small>Regla de hoy</small><b>'+p.twist.name+'</b><small>'+p.twist.text+'</small></span></div><div class="fNote dDay">'+Fort.icon('flag')+'<span><small>Sales en</small><b>'+NAMES[p.room]+'</b><small>'+HEARTS+' corazones, todas las cartas y sin Taller</small></span></div><div class="fNote dDay dMe">'+Fort.face(starter,36)+'<span><small>Juegas con</small><b>'+me.name+'</b></span></div><div class="fGrid two">'+stat('clock','Tu marca',b?clock(b):'--')+stat('trophy','Días seguidos',streak())+'</div>'+(mark.paid===today()?'':'<div class="fNote fPrize">'+Fort.icon('coin',{small:true})+'<b>Primera partida del día: +'+PAY+' de oro</b></div>'),foot:false});panel.querySelector('#go').onclick=go}
 return {twists,plan,same,level,has,begin,go,stop,over,open,button,show,PAY,get on(){return on},get best(){return best()},get night(){return has('noche')},get mark(){return mark},today,streak,
  wipe(){stop();mark={day:'',best:0,tries:0,streak:0,paid:''};try{localStorage.removeItem(KEY)}catch{}}};
})();
