/* La tumba enseña: si se cae ante un jefe que aún no se ha vencido, sale una pista del acto en el que se cayó. */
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
 function row(){const e=enemies.find(e=>e.type==='boss'&&!e.dead),k=e?.bossKind;if(!tips[k]||(k==='forgotten'?Saga.done.won:Saga.has(k)))return '';
  return '<div class="fNote fPrize fresh fClue">'+Fort.icon('scroll')+'<span><small>'+(k==='forgotten'?'The Forgotten':'Contra '+Practice.list.find(q=>q[0]===k)[1])+'</small><b>'+tips[k][Duel.act(e)-1]+'</b></span></div>'}
 return {tips,row};
})();
