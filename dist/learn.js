/* Aprender poco a poco. Se empieza con lo básico y cada jefe vencido abre UNA novedad, que queda para siempre
   (localStorage 'toy-attack-learn-v1'). Una partida sin jefe también abre una, para que nadie se quede atascado.
   El orden alterna campos y cosas que usar. Lo que no está abierto simplemente no sale. */
const Learn=(()=>{
 const KEY='toy-attack-learn-v1';
 const path=[
  {icon:'wall',name:'Campo: Muro',text:'El tiro no cruza: cambia de lado',field:'muro'},
  {icon:'amulet',name:'Reliquias',text:'Cada jefe te da una tirada',relics:1},
  {icon:'wall',name:'Campo: Rampas',text:'Y también Zigzag',field:'rampas',more:['zigzag']},
  {icon:'electric',name:'3 cartas nuevas',text:'Rayo, Veneno y Esquirlas',cards:['electric','venom','shards']},
  {icon:'wall',name:'Campo: Placas',text:'Y también Embudo',field:'placas',more:['embudo']},
  {icon:'gemMagnet',name:'Objetos',text:'Imán y bomba por el suelo',items:['iman','bomba']},
  {icon:'wind',name:'2 cartas nuevas',text:'Ráfaga y Trébol',cards:['wind','luck']},
  {icon:'wall',name:'Campo: Setos',text:'Y también Arco',field:'setos',more:['arco']},
  {icon:'wind',name:'Mundos vivos',text:'Cada mundo tiene su propia regla',rules:1},
  {icon:'skull',name:'2 cartas nuevas',text:'Marca y Almas',cards:['target','skull']},
  {icon:'wall',name:'Campo: Ruinas',text:'Y también Compuerta',field:'ruinas',more:['puerta']},
  {icon:'gem',name:'2 cartas de gemas',text:'Tesorero y Gema Ígnea',cards:['collector','gemBlast']},
  {icon:'wall',name:'Campo: Pasillos',text:'Tres calles enteras',field:'pasillos'},
  {icon:'target',name:'Piezas mágicas',text:'Portales, aspas y mortero',pieces:'psuo'},
  {icon:'wall',name:'Campo: Aspas',text:'Y también Péndulo',field:'aspas',more:['pendulo']},
  {icon:'wave',name:'Carta maestra: Nova',text:'Daño en todo el tablero',cards:['wave']},
  {icon:'clock',name:'Todo abierto',text:'Más piezas, reloj y doble tiro',items:['reloj','double'],pieces:'txikfgvelra'}];
 const base={cards:['speed','caliber','impact','spread','explosive','frost','split','rebound','bolt','trap','rage','seek','bell','gate'],items:['heal'],pieces:'nbdmch',fields:['claro','islas']};
 // Mejoras del Taller que se van enseñando: desde qué punto.
 const ware={fortuna:3,saber:3,poder:5,ventaja:5,cazador:7,cambio:7};
 // Primera vez que llega cada familia: qué hace.
 const traits={SLIMES:'avanzan a saltos',GOBLINS:'rápidos y en zigzag',LOBOS:'cargan en manada',ABEJAS:'vuelan de lado a lado',SETAS:'curan a los suyos',HUESOS:'salen de la tierra','MURCIÉLAGOS':'se lanzan en picado','ARAÑAS':'caminan de lado',MOMIAS:'se levantan una vez',OJOS:'esquivan las bolas',FANTASMAS:'se desvanecen',DIABLILLOS:'explotan al caer',ORCOS:'lentos y duros',SALAMANDRAS:'encienden piezas',TORTUGAS:'se esconden al golpe','GÓLEMS':'dejan cristales','PINGÜINOS':'patinan de lado','MUÑECOS':'crecen con el tiempo',CABALLEROS:'llevan escudo',MAGOS:'lanzan hechizos'};
 let points=0,mine=null,met={},fresh=null,won=false,open=null,queue=[];
 try{const m=JSON.parse(localStorage.getItem(KEY)||'{}');points=Math.max(0,Math.floor(Number(m.points)||0));if(!m.v)points+=(points>=8)+(points>=6);/* dos pasos nuevos intercalados en V0.94 y otros dos en V1.11 */if(!(m.v>=3))points+=(points>=14)+(points>=8);if(!(m.v>=4))points-=(points>=16)+(points>=9);/* en V1.14 esos dos pasos se quitan: sus cartas salen desde el principio */met=m.met||{}}catch{}
 const save=()=>{try{localStorage.setItem(KEY,JSON.stringify({points:mine??points,met,v:4}))}catch{}};
 function build(){open={cards:new Set(base.cards),items:new Set(base.items),pieces:new Set(base.pieces),fields:[...base.fields],relics:false,rules:false};for(const s of path.slice(0,points)){for(const c of s.cards||[])open.cards.add(c);for(const c of s.items||[])open.items.add(c);for(const c of s.pieces||'')open.pieces.add(c);if(s.field)open.fields.push(s.field,...(s.more||[]));if(s.relics)open.relics=true;if(s.rules)open.rules=true}}
 build();
 // Prestado: en el reto del día está todo abierto y nada de esto se guarda (daily.js).
 function guest(v){if(v&&mine===null){mine=points;points=path.length;build()}else if(!v&&mine!==null){points=mine;mine=null;build()}}
 function step(){if(mine!==null)return;fresh=path[points]||null;if(!fresh)return;points++;build();save()}
 function begin(){fresh=null;won=false;queue=[]}
 function win(){won=true;step()}
 function lose(){if(mine!==null)return;if(!won&&Depart.played>25){won=true;step()}else fresh=null}
 const row=()=>fresh?'<div class="fNote fPrize fresh">'+Fort.icon(fresh.icon)+'<span><b>¡Nuevo! '+fresh.name+'</b><small>'+fresh.text+'</small></span></div>':'';
 // Tropas: dos familias por mundo al principio; cabecillas y apoyos llegan después.
 const squads=()=>2+Math.floor(points/3);
 // El aviso espera a que no haya otro rótulo, jefe ni primeros consejos.
 function meet(q){if(!Practice.on&&!met[q.name]&&traits[q.name]&&!queue.includes(q.name))queue.push(q.name)}
 function tick(){if(!queue.length||comboFlash>0||Bosses.duel()||Worlds.note>0||hordeAlert>0||Bosses.intro>0||time<4||!Coach.done.move||!Coach.done.aim)return;const n=queue.shift();met[n]=1;save();combo(n+': '+traits[n],'skull');comboFlash=2.8}
 function wipe(){points=0;mine=null;met={};fresh=null;build();try{localStorage.removeItem(KEY)}catch{}}
 return {path,traits,guest,resume(w){won=w},get won(){return won},begin,win,lose,row,meet,tick,squads,wipe,card:id=>open.cards.has(id),item:k=>open.items.has(k),piece:c=>open.pieces.has(c),ware:id=>points>=(ware[id]||0),
  get fields(){return open.fields},get relics(){return open.relics},get rules(){return open.rules},get fresh(){return fresh},get points(){return points},set points(v){points=v;build()},get leaders(){return points>=1},get helpers(){return points>=4}};
})();
