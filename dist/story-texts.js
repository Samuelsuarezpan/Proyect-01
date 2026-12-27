/* TEXTOS DE LA HISTORIA «One More Game». Aquí se cambian nombres, ritmo y frases; la lógica está en narrative.js (frases),
   saga.js (capítulos y héroes) y scenes.js (escenas). {nene} {abuelo} {padre} {madre} se cambian por los nombres de abajo.

   Cada frase:
    id     único; no lo cambies después de publicarlo o volverá a salir
    act    1 Arthur · 2 tras la lápida del abuelo (Thomas) · 3 Eleanor · 4 tras las tres lápidas · 5 Oliver
    on     qué la despierta: 'evento', 'evento:detalle' o 'evento@N' (solo desde la partida N). Vale con uno
    text   lo que dice (hasta unas 62 letras). Si para el juego, puede ser una lista: ['una','otra'] y se pasa tocando
    kind   'out' burbuja sobre la carcasa (sin poner nada) · 'in' cuadro dentro de la pantalla
    who    quién habla en los cuadros de dentro: nene, abuelo, padre o madre
    stop   true = para el juego hasta que se toca la pantalla. Sin poner nada, sale mientras se juega y se va sola
    pri    prioridad de 1 a 9; sin poner nada, 5
    after  frases que tienen que haberse visto antes
    hero   solo con ese héroe: normal (Arthur), impact (Thomas), rapid (Eleanor), oliver
    world  solo en ese mundo: 0 Bosque, 1 Cripta, 2 Volcán, 3 Cumbre
    late   true = también vale en los actos siguientes (hasta el 3)
    now    true = sale en cuanto entra el jefe, sin esperar a que acabe el combate
    must   true = imprescindible: vale en todos los actos y no cuenta para los límites
    ms     segundos en pantalla; sin poner nada, según el largo

   Eventos: run:start · run:lost · shot · combo · hero:see · hero:pick:<héroe> · enemy:new:<tipo> · enemy:big · menu
    world:enter:<0-3> · boss:appear:<jefe> · boss:new:<jefe> (nunca vencido) · boss:down:<jefe> · relic:get:<reliquia> · heart:lost · castle:grow:<nivel> */
const StoryTexts={
 title:'One More Game',
 names:{nene:'Oliver',abuelo:'Arthur',padre:'Thomas',madre:'Eleanor'},
 // Nombre que se lee en «Elige héroe». Vacío = no sale.
 heroes:{normal:'{abuelo}',impact:'{padre}',rapid:'{madre}',oliver:'9 años'},
 console:{maker:'ECHO SYSTEMS',model:'MODEL PS-88',founded:1982,year:1988,motto:'Nothing is ever truly lost.'},
 // gap: segundos entre frases · perRun: frases sueltas por partida · stops: cuántas pueden parar el juego (por acto) · first: espera al empezar
 pace:{gap:16,perRun:7,stops:{1:2,2:2,3:2,4:3,5:3},first:3,queue:8},
 /* RECUERDOS: el hilo de la historia. Ocho monstruos han robado los recuerdos del castillo y cada jefe vencido devuelve uno.
    m1-m8: la primera vez que cae cada jefe, con quien sea · e1-e8: los que se vencen después con Eleanor · o1-o8: con Oliver.
    Salen siempre, en orden, en cuanto acaba el combate. art: dibujo (scenes-art.js) · text: lo que dice Oliver, tocando para
    pasar; [quién, frase] = cuadro dentro de la pantalla. */
 beats:{
  m1:{art:'recuerdo:arbol',text:['¡Mira! El monstruo ha soltado un recuerdo.','Ese árbol me suena.','Mi abuelo y yo íbamos a uno parecido.','Me contaba historias debajo de sus ramas.']},
  m2:{art:'recuerdo:mago',text:['¡Otro recuerdo!','Un mago que se llama {abuelo}… ¡Como mi abuelo!','Él hacía de mago en todos los cuentos.','Me dijo que siempre estaría dentro de sus historias.']},
  m3:{art:'recuerdo:nieve',text:['Este recuerdo es distinto.','Hay nieve… y una piedra con un nombre.','No me gusta. ¿Lo miramos luego?']},
  m4:{art:'recuerdo:martillo',text:['¡Este es de papá!','Papá también tiene un martillo enorme.','Siempre está arreglando cosas.','Mamá dice que las cosas no se arreglan a golpes.']},
  m5:{art:'recuerdo:galletas',text:['Huele a galletas.','Es nuestra casa, en Navidad.','Creo que hay una foto de ese día.']},
  m6:{art:'recuerdo:maleta',text:['Mamá está haciendo una maleta.','¿Adónde íbamos?']},
  m7:{art:'recuerdo:ventana',text:['Es la ventana del coche.','El abuelo iba sentado a mi lado.','No me acuerdo de nada más.']},
  m8:{art:'recuerdo:colgante',text:['¡El último! Ya están los ocho.','Un colgante…','Yo conozco ese colgante.']},
  e1:{art:'recuerdo:maleta',text:['Con mamá recuerdo más cosas.','Era el día después de Navidad.','Íbamos de viaje, los cuatro juntos.']},
  e2:{art:'recuerdo:ventana',text:['Mamá me dijo que mirase por la ventana.']},
  e3:{art:'recuerdo:nevada',text:['Estaba nevando mucho.','Papá iba muy despacio.']},
  e4:{art:'recuerdo:consola',text:['Yo estaba jugando.','A esto. A Pocket Siege.']},
  e5:{art:'recuerdo:consola',text:['No quería apagar la consola.','«Una partida más», le dije.']},
  e6:{art:'recuerdo:ruido',text:['Recuerdo un ruido muy fuerte.']},
  e7:{art:'recuerdo:nada',text:['Después todo se quedó en silencio.']},
  e8:{art:'recuerdo:nada',text:['Ya los tengo todos.','Ahora ya sé cómo termina.','No quiero verlo.']},
  o1:{art:'pantalla',text:[['abuelo','¡Has entrado en el cuento, {nene}!'],['nene','Quiero quedarme aquí con vosotros.']]},
  o2:{art:'pantalla',text:[['padre','¡Bien parado, campeón! ¿Y ese escudo?'],['nene','Es la tapa de la olla.'],['madre','¡Con que estaba ahí!']]},
  o3:{art:'pantalla',text:[['nene','¿Estáis enfadados conmigo?'],['madre','¿Por qué íbamos a estarlo?']]},
  o4:{art:'pantalla',text:[['nene','Porque no miré por la ventana.'],['madre','Tenías nueve años, cariño. Estabas jugando.']]},
  o5:{art:'pantalla',text:[['nene','Si hubiera apagado la consola…'],['padre','No fue culpa tuya. Solo nevaba mucho.']]},
  o6:{art:'pantalla',text:[['nene','¿Y si me olvido de vuestra voz?'],['abuelo','Entonces cuenta tú la historia.']]},
  o7:{art:'pantalla',text:[['nene','Si gano, ¿se acaba?'],['abuelo','Se acaba la partida. Nosotros, no.']]},
  o8:{art:'pantalla',text:[['nene','Ya no quedan monstruos.'],['abuelo','Queda el que los mandó a robar recuerdos.'],['nene','¿Quién es?'],['abuelo','Lo que llega cuando nadie cuenta las historias.']]}
 },
 // Recuerdos que tienen que haberse visto antes de cada capítulo. Los que falten se cuentan justo antes.
 needs:{arthur:['m1','m2','m3'],photo:['m4','m5'],eleanor:['m4','m5','m6','m7','m8'],family:['e1','e2','e3','e4','e5','e6','e7','e8']},
 // Frases que se cuentan antes del capítulo si el combate acabó sin que salieran.
 clues:{end:['fin-abuelo','fin-padre','fin-madre']},
 // Lo que toca hacer. Lo dice el niño en el menú y al empezar cada partida, si no tiene nada nuevo que contar.
 // c: recuerdos del castillo · r: los de Eleanor · n: monstruos que le faltan a Oliver
 aims:{
  start:'¡A por el primer recuerdo! Lo tiene un jefe.',
  1:'Llevamos {c} de 8 recuerdos. ¡A por otro!',
  2:'Llevamos {c} de 8 recuerdos. ¡Papá nos ayuda!',
  mom:'Elige a mamá. Con ella recuerdo mejor.',
  3:'Mamá ha recordado {r} de 8. Hay que seguir.',
  4:'Solo una más.',
  5:'Me quedan {n} monstruos. Ahora voy yo.',
  shadow:'Solo queda la sombra.',
  6:'¿Jugamos una? Por jugar.'},
 lines:[
  // ---- 1. La infancia y las primeras coincidencias. Nada de muertes, accidente ni ECHO Systems. ----
  {id:'a1-fin',act:1,on:['run:start'],text:'¡Por fin puedo jugar!',pri:9},
  {id:'a1-toma',act:1,on:['shot'],text:'¡Toma!',pri:4,after:['a1-fin']},
  {id:'a1-combo',act:1,on:['combo'],text:'¡Eso ha sido increíble!'},
  {id:'a1-grande',act:1,on:['enemy:big'],text:'¿Cómo voy a matar a ese?'},
  {id:'a1-jo',act:1,on:['run:lost'],text:'¡Jo! Otra vez.'},
  {id:'a1-enorme',act:1,on:['boss:appear'],text:'¡Es enorme!',pri:8,now:true},
  {id:'a1-sombrero',act:1,on:['hero:see','run:start@2'],text:'Me gusta su sombrero.',pri:6},
  {id:'a1-una',act:1,on:['run:start@3'],text:'Una partida más.',pri:6},
  {id:'a1-memoria',act:1,on:['boss:down:frost','run:start'],text:'Me sabía esa historia de memoria.',pri:6,late:true,after:['b-frost']},
  {id:'a1-reliquia',act:1,on:['relic:get@3'],text:'Creo que tenemos algo parecido.',late:true},
  {id:'a1-casa',act:1,on:['castle:grow'],text:'Me recuerda a nuestra casa.',late:true},

  // ---- Jefes: la primera vez que sale cada uno, Oliver lo presenta y da la pista del cuento del abuelo. ----
  {id:'b-tar',act:1,stop:true,must:true,now:true,on:['boss:new:tar'],text:['¡El Rey Slime! Sale en los cuentos del abuelo.','Cuidado con su sombra. ¡Pégale cuando caiga!'],pri:9},
  {id:'b-tree',act:1,stop:true,must:true,now:true,on:['boss:new:tree'],text:['¡Un árbol enfadado! En el cuento daba mucho miedo.','Dale en las runas. ¡Y huye de las raíces!'],pri:9},
  {id:'b-split',act:1,stop:true,must:true,now:true,on:['boss:new:split'],text:['¡Puaj! ¡Una araña gigante!','Rompe sus huevos antes de que se abran.'],pri:9},
  {id:'b-lich',act:1,stop:true,must:true,now:true,on:['boss:new:lich'],text:['El abuelo ponía voz de miedo con este.','Hace copias. ¡No pierdas de vista al de verdad!'],pri:9},
  {id:'b-breaker',act:1,stop:true,must:true,now:true,on:['boss:new:breaker'],text:['¡Un toro! El abuelo lo engañaba con un escudo.','Haz que se estrelle contra él.'],pri:9},
  {id:'b-lava',act:1,stop:true,must:true,now:true,on:['boss:new:lava'],text:['¡Es una montaña que anda!','Muchos golpes seguidos. Así se rompe la coraza.'],pri:9},
  {id:'b-frost',act:1,stop:true,must:true,now:true,on:['boss:new:frost'],text:['¡Es el dragón de las historias del abuelo!','Dale en la boca cuando la abra.'],pri:9},
  {id:'b-yeti',act:1,stop:true,must:true,now:true,on:['boss:new:yeti'],text:['¡El yeti! Este era mi favorito.','Rompe la bola antes de que la lance.'],pri:9},

  // ---- 2. El refugio: el abuelo ha muerto y Oliver juega para tenerlo cerca. Llega Thomas. ----
  {id:'a2-hola',act:2,on:['run:start'],text:'Hola, abuelo.',pri:8,hero:'normal'},
  {id:'a2-ganar',act:2,on:['world:enter:1','run:start'],text:'Hoy vamos a ganar.',hero:'normal',after:['a2-hola']},
  {id:'a2-vuelto',act:2,on:['run:start'],text:'He vuelto.',pri:7,hero:'normal',after:['a2-ganar']},
  {id:'a2-vayas',act:2,on:['heart:lost'],text:'No te vayas todavía.',pri:6,hero:'normal',after:['a2-hola']},
  {id:'a2-cuento',act:2,on:['run:start','boss:down'],text:'¿Me cuentas otra historia?',hero:'normal',after:['a2-hola']},
  {id:'a2-hacer',act:2,on:['heart:lost','run:start'],text:'Papá siempre sabía qué hacer.',hero:'impact'},
  {id:'a2-parece',act:2,on:['castle:grow'],text:'Cada vez se parece más a nuestra casa.',late:true,after:['a1-casa']},
  {id:'a2-cuarto',act:2,on:['boss:down'],text:'Voy a construir una habitación para ti, abuelo.',pri:6},
  {id:'a2-nevaba',act:2,stop:true,on:['world:enter:3'],text:'Aquel día también nevaba.',pri:8,world:3,late:true},
  {id:'a2-fuego',act:2,on:['world:enter:2'],text:'No me gusta el fuego.',pri:7,world:2,late:true},
  {id:'a2-perderos',act:2,on:['run:lost'],text:'No quiero perderos.',late:true},
  {id:'a2-solo',act:2,on:['run:start'],text:'Solo una más.',pri:4,late:true},

  // ---- 3. Eleanor y los últimos recuerdos: el viaje, la nieve y el ruido. ----
  {id:'a3-tarde',act:3,on:['run:start','heart:lost'],text:'Mamá nunca me dejaba jugar tan tarde.',hero:'rapid'},
  {id:'a3-juntos',act:3,on:['menu'],text:'Aquí estamos todos juntos.'},

  // ---- 4. Lo sabemos todo menos cómo termina. ----
  {id:'a4-pase',act:4,stop:true,on:['run:start'],text:'Hoy no voy a dejar que os pase nada.',pri:9},
  {id:'a4-casa',act:4,on:['world:enter','boss:down','run:start'],text:'Voy a proteger nuestra casa.',pri:6,after:['a4-pase']},
  {id:'a4-juntos',act:4,stop:true,on:['boss:down','run:start'],text:'Si sigo jugando, podemos estar juntos.',pri:7,after:['a4-pase']},
  {id:'a4-perder',act:4,on:['heart:lost','run:start'],text:'Esta vez no voy a perder.',pri:5,after:['a4-pase']},

  // ---- 5. Oliver dentro del juego: todo se oye dentro de la pantalla. (Estas frases no venían en el guion: son propuestas.) ----
  {id:'a5-bosque',act:5,kind:'in',who:'abuelo',on:['world:enter:0','run:start'],text:'Aquí empezaban todas nuestras historias.',world:0,pri:7},
  {id:'a5-cripta',act:5,kind:'in',who:'padre',on:['world:enter:1'],text:'Está oscuro, pero vamos contigo.',world:1,pri:7},
  {id:'a5-volcan',act:5,kind:'in',who:'madre',on:['world:enter:2'],text:'Ya pasó, cariño. Ya pasó.',world:2,pri:7},
  {id:'a5-cumbre',act:5,kind:'in',who:'nene',on:['world:enter:3'],text:'Nieva como aquel día.',world:3,pri:7},
  {id:'a5-olvidar',act:5,kind:'in',who:'nene',stop:true,on:[],text:'No quiero olvidaros.'},
  // Despedidas durante el combate contra The Forgotten.
  {id:'fin-abuelo',act:5,kind:'in',who:'abuelo',stop:true,on:[],text:'Las historias nunca desaparecen del todo.'},
  {id:'fin-padre',act:5,kind:'in',who:'padre',stop:true,on:[],text:'No tienes que ser fuerte siempre.'},
  {id:'fin-madre',act:5,kind:'in',who:'madre',stop:true,on:[],text:'No tienes que seguir jugando para recordarnos.'}
 ],
 /* CAPÍTULOS: pasos en orden. art: ilustración (scenes-art.js), se queda hasta la siguiente · wait: segundos en silencio
    say: burbuja de Oliver fuera de la pantalla · who+say: cuadro dentro · cap: texto narrado · title: rótulo grande */
 scenes:{
  intro:[{art:'regalo',say:'¡Hola! Soy {nene}.'},{say:'Mira lo que me ha regalado mi abuelo.'},{say:'Dice que dentro viven todas sus historias.'},{art:'castillo',say:'Este es el castillo de los cuentos.'},{say:'Ocho monstruos le han robado los recuerdos.'},{say:'Si los vencemos, los recuerdos vuelven.'},{say:'¿Me ayudas?'}],
  arthur:[{art:'lapidas:1',wait:4.5},{say:'Abuelo…'},{say:'Esa es tu lápida.'},{say:'La misma que está en el cementerio.'},{say:'Te echo mucho de menos.'},{wait:1.6},{say:'Pero aquí dentro sigues contando cuentos.'},{say:'Voy a recuperar los recuerdos que faltan.'},{art:'heroe:impact',title:['NEW HERO','UNLOCKED','{padre}']},{say:'¡{padre}! ¡Se llama como mi padre!'},{say:'Ha venido a ayudarnos.'}],
  photo:[{art:'foto',title:['','','RECUERDO'],wait:2.2},{say:'Fue nuestra última Navidad todos juntos.'}],
  eleanor:[{art:'recuerdo:colgante',say:'Tenemos los ocho recuerdos.'},{say:'Pero les falta el final.'},{art:'heroe:rapid',title:['NEW HERO','UNLOCKED','{madre}']},{say:'{madre}… Como mamá.'},{say:'¡El colgante es suyo!'},{say:'Seguro que ella se acuerda del resto.'},{say:'Hay que volver a vencerlos con mamá.'}],
  family:[{art:'lapidas:3',wait:9},{say:'No…'},{say:'No quiero volver a recordar ese día.'},{say:'Por favor.'},{say:'Podemos seguir jugando, ¿verdad?'},{say:'Mientras juguemos, siguen aquí.'}],
  oliver:[{art:'nada',wait:1.2},{say:'¿Hay otro personaje?'},{say:'No lo había visto antes.'},{light:true,wait:1.6},{say:'Espera…'},{say:'Ese soy yo.'},{art:'heroe:oliver',title:['NEW HERO','UNLOCKED','{nene}']}],
  me:[{art:'nada',say:'Ahora me toca a mí.'},{art:'entra',wait:3.4},{who:'abuelo',say:'Te estábamos esperando.'}],
  end:[
   {art:'navidad',wait:3.6},
   {art:'regalo',cap:'El abuelo me regaló Pocket Siege en Navidad.'},
   {art:'coche',cap:'Al día siguiente salimos todos juntos de viaje.'},
   {art:'asiento',cap:'Mamá me pidió que dejara de jugar y mirara por la ventana.'},{cap:'Le dije que esperara un poco.'},{cap:'Quería terminar la partida.'},
   {art:'negro',wait:2.2},
   {art:'cuarto',cap:'Después, ya no pude volver a hablar con ellos.'},{cap:'Durante mucho tiempo pensé que, si conseguía ganar, todo volvería a ser como antes.'},{cap:'Ahora sé que no puedo cambiar lo que pasó.'},{cap:'Pero tampoco tengo que olvidarlos.'},
   {art:'arbol',wait:3},{who:'abuelo',say:'¿Una última partida?'},{art:'arbol:1',wait:1.8},{who:'nene',say:'Hoy no, abuelo.'},{wait:4.5},
   {art:'negro',wait:1.8},{art:'fin',wait:3},{art:'fin',hold:true}]
 }
};
