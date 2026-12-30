/* La tumba enseña: quién acabó con la partida (y, si es un jefe sin vencer, una pista del acto en el que se cayó) y
   cuánto oro falta para la siguiente mejora. */
const Hints=(()=>{
 const tips={
  tar:['Acaba con sus crías: lo protegen','Huye de su sombra y dale al caer','Tumba las dos mitades seguidas'],
  tree:['Dale a sus tres runas','Revienta las frutas antes de que suban','Busca el hueco y dale al tronco'],
  split:['Rompe sus tres huevos','Corta su hilo a bolazos','No te pares: teje donde estás'],
  lich:['Sigue la vela con la mirada','Espéralo en el portal lleno','Memoriza el orden de los sitios a salvo'],
  breaker:['Llévalo al escudo de hierro y apártate','Quédate detrás del hacha','Cruza justo detrás de cada golpe'],
  lava:['No pares de darle: su coraza se enfría','Dale al puño que carga hasta tirarlo','Cambia de casilla: estallan por turnos'],
  frost:['Dale en la boca cuando coja aire','Derríbalo mientras vuela','Dale en la boca para romper el hielo'],
  yeti:['Rompe su bola antes de que la lance','Empuja el hielo contra él a bolazos','Ve contra el viento, lejos de los pinchos'],
  forgotten:['Recupera los tres escudos a golpes','Métete en el hueco y sigue disparando','No dejes de darle: así retrocede']};
 // Pista del acto en el que se cayó, si ese jefe aún no se ha vencido.
 function tip(){const e=enemies.find(e=>e.type==='boss'&&!e.dead),k=e?.bossKind;return !tips[k]||(k==='forgotten'?Saga.done.won:Saga.has(k))?'':tips[k][Duel.act(e)-1]}
 // Resumen: quién acabó con la partida, cómo ganarle y cuánto oro falta para la mejora más barata del Taller.
 function recap(){
  const by=Graves.by,who=Graves.killer({by}),boss=by.startsWith('b:'),fam=boss?'':Book.family(by.slice(2)),how=boss?tip():Learn.traits[fam]||'',near=Progress.nearest(),n=near?.item;
  return (who?'<div class="fNote fEnd'+(boss&&how?' fPrize fresh fClue':'')+'"><i class="fWho'+(boss?' boss':'')+'">'+figure(by,{flat:1})+'</i><span><small>Te venció</small><b>'+who+'</b>'+(how?'<small>'+(boss?how:how[0].toUpperCase()+how.slice(1))+'</small>':'')+'</span></div>':'')+
   (n?'<div class="fNote fAim">'+Fort.icon(n.icon,{small:true})+'<span>'+(near.left?'Te faltan '+Fort.bit('coin')+near.left+' para ':'Ya puedes comprar ')+(Progress.teach()?'una mejora en el Taller':n.name)+'</span>'+(near.left?Fort.bar(1-near.left/near.price):'')+'</div>':'')}
 return {tips,tip,recap};
})();
