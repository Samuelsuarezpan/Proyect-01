/* TEXTOS DE LA HISTORIA «One More Game». Aquí se cambian nombres, ritmo y frases; la lógica está en narrative.js (frases),
   saga.js (capítulos y héroes) y scenes.js (escenas). {nene} {abuelo} {padre} {madre} se cambian por los nombres de abajo.

   HAY CUATRO TIPOS DE FRASE (`cat`):
    tutorial  Oliver descubre cómo se juega. Una vez cada una, y solo mientras aún se está aprendiendo
    reaction  bromas y sorpresas del momento. Se repiten con variantes y descansos
    memory    recuerdos de su vida. Una vez; esperan en cola a un momento tranquilo
    reveal    lo importante de la historia. Una vez; paran la partida

   Cada frase:
    id     único; no lo cambies después de publicarlo o volverá a salir
    cat    tipo; sin poner nada, memory (o reveal si lleva stop)
    act    fase: 1 Arthur · 2 tras la lápida del abuelo (Thomas) · 3 Eleanor · 4 tras las tres lápidas · 5 Oliver · 6 después del final
           Puede ser una lista: [1,2]. Sin poner nada, las de su categoría (`cats`)
    on     qué la despierta: 'evento', 'evento:detalle' o 'evento@N' (solo desde la partida N). Vale con uno
    text   lo que dice (hasta unas 62 letras). Si para el juego, puede ser una lista: ['una','otra'] y se pasa tocando
    who    quién habla, en los cuadros de dentro: nene, abuelo, padre o madre
    kind   'out' burbuja sobre la carcasa (sin poner nada) · 'in' cuadro dentro de la pantalla
    where  dónde vale: play, menu, end, splash, upgrade, relic, chest, path
    stop   true = para el juego hasta que se toca la pantalla
    pri    prioridad dentro de su tipo, de 1 a 9; sin poner nada, 5
    after  frases que tienen que haberse visto antes
    hero   solo con ese héroe: normal (Arthur), impact (Thomas), rapid (Eleanor), oliver
    world  solo en ese mundo: 0 Bosque, 1 Cripta, 2 Volcán, 3 Cumbre
    late   true = también vale en las fases siguientes (hasta la 3)
    now    true = sale en cuanto entra el jefe · must: true = imprescindible, vale en todas las fases y no cuenta para los límites
    novice true = solo en las primeras partidas · free: true = no espera al ritmo de su categoría · duel: true = vale durante un jefe
    rank   solo para saltarse el orden de su categoría (las victorias van por delante del tutorial)
    group  tema: no salen dos del mismo tema seguidas · calm: segundos de descanso del tema
    once / max / cool / rest   si se repite: una vez · veces como mucho · segundos y partidas de descanso
    fresh  segundos que un recuerdo espera su momento; después se olvida hasta la próxima vez que ocurra
    ms     segundos en pantalla; sin poner nada, según el largo

   Eventos: console:boot · screen:<home|heroes|shop|goals|book|graves|trophies|guide|album>[:detalle] · hero:pick:<héroe> · shop:buy:<mejora> · castle:grow:<nivel>
    lull (rato tranquilo) · run:start · run:again · run:lost · record:break · coach:show:<paso> · coach:complete:<paso> · shot · bounce:<1|3> · combo · danger · horde · door
    peg:see:<pieza> (la primera vez que sale) · peg:<pieza> · rune:lit · rune:all · gem:get · gold:get
    enemy:new:<FAMILIA> · enemy:act:<tipo> · enemy:big · world:enter:<0-3> · heart:lost · heart:gain · power:ready · power:cast:<héroe>
    level:up:<first|more> · upgrade:pick:<new|more|gold> · chest:open · power:evolve · relic:see · relic:get:<reliquia> · relic:both · path:see · path:pick:<safe|hard>
    event:start|done|fail:<sorpresa> · mission:complete · trophy:get
    boss:new:<jefe> (nunca vencido) · boss:enter:<jefe> · boss:weakness:<jefe> · boss:open · boss:turn · boss:beat:<jefe> */
const StoryTexts={
 title:'One More Game',
 names:{nene:'Oliver',abuelo:'Arthur',padre:'Thomas',madre:'Eleanor'},
 // Nombre que se lee en «Elige héroe». Vacío = no sale.
 heroes:{normal:'{abuelo}',impact:'{padre}',rapid:'{madre}',oliver:'9 años'},
 console:{maker:'ECHO SYSTEMS',model:'MODEL PS-88',founded:1982,year:1988,motto:'Nothing is ever truly lost.'},
 /* CATEGORÍAS. Lo que una frase no diga lo toma de aquí.
    rank   quién manda si coinciden: 4 revelación, 3 tutorial, 2 recuerdo, 1 reacción
    gap    segundos entre dos frases de la misma categoría (al azar entre los dos)
    acts   fases en las que vale si la frase no pone `act`
    where  dónde puede salir · once: una sola vez para siempre · wait: segundos que espera su momento antes de olvidarse */
 cats:{
  reveal:{rank:4,gap:[20,30],acts:[1,2,3,4,5],where:['play','menu','end'],once:true},
  tutorial:{rank:3,gap:[5,10],acts:[1,2,3,4,5,6],where:['play'],once:true,wait:3},
  memory:{rank:2,gap:[40,60],acts:[1],where:['play','menu','end'],once:true},
  reaction:{rank:1,gap:[60,90],acts:[1,2,3,6],where:['play'],wait:2.5,cool:90,rest:3,max:6}},
 // stops: cuántas revelaciones pueden parar una partida (por fase) · first: silencio al empezar · breath: pausa tras cualquier frase
 // menu: espera entre comentarios de menú · mood: cuánto se espacian las reacciones en cada fase (más alto = más silencio)
 // lulls: recuerdos de rato tranquilo por partida con Oliver (en las demás fases salen al acabar la partida) · lull: segundos de silencio que hacen falta antes de uno
 // runs: frases como mucho mientras se juega, en total y por tipo: al aprender, normal y con Oliver · silence: segundos callado entre dos
 // chatty: en las primeras `runs` partidas habla más · novice: hasta qué partida se explican las cosas básicas
 pace:{stops:{1:2,2:2,3:2,4:3,5:3},first:3,breath:1.6,menu:[5,8],mood:{1:1,2:1.6,3:2.3,4:3,5:1.3,6:2.2},lulls:3,lull:30,silence:30,
  runs:{first:{all:5,tutorial:3,memory:1,reaction:2,boss:1},normal:{all:3,tutorial:1,memory:1,reaction:1,boss:1},inside:{all:5,memory:3,reaction:1,boss:1}},chatty:{runs:3,k:.65},novice:5,queue:8},
 /* RECUERDOS: el hilo de la historia. Ocho monstruos han robado los recuerdos del castillo y cada jefe vencido devuelve uno.
    m1-m8: la primera vez que cae cada jefe, con quien sea · e1-e8: los que se vencen después con Eleanor · o1-o8: con Oliver.
    Salen siempre, en orden, en cuanto acaba el combate. art: dibujo (scenes-art.js) · text: lo que dice Oliver, tocando para
    pasar; [quién, frase] = cuadro dentro de la pantalla. */
 beats:{
  m1:{art:'recuerdo:arbol',text:['¡Mira! El monstruo ha soltado un recuerdo.','¡Yo he estado en ese árbol!','Iba con mi abuelo, los domingos.','Me contaba historias debajo de sus ramas.']},
  m2:{art:'recuerdo:mago',text:['¡Otro recuerdo!','¡Es el mago! {abuelo}, igual que mi abuelo.','Él hacía de mago en todos los cuentos.','Me dijo que siempre estaría dentro de sus historias.']},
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
  {id:'a1-memoria',act:1,on:['boss:beat:frost','run:start'],text:'Me sabía esa historia de memoria.',pri:6,late:true,after:['b-frost']},
  {id:'a1-reliquia',act:1,on:['relic:get@3'],text:'Creo que tenemos algo parecido.',late:true},
  {id:'a1-casa',act:1,on:['castle:grow'],text:'Me recuerda a nuestra casa.',late:true},

  // ---- Jefes: la primera vez que sale cada uno, Oliver lo presenta y da lo que recuerda del cuento. El truco lo descubre luego, en el combate (boss:weakness). ----
  {id:'b-tar',act:1,stop:true,must:true,now:true,on:['boss:new:tar'],text:['¡Qué gelatina más grande!','En el cuento, el abuelo se la comía con cuchara.'],pri:9},
  {id:'b-tree',act:1,stop:true,must:true,now:true,on:['boss:new:tree'],text:['Ese árbol me suena.','¡Pero el de verdad no tenía cara!'],pri:9},
  {id:'b-split',act:1,stop:true,must:true,now:true,on:['boss:new:split'],text:['¡Qué asco!','Papá las saca con un vaso. ¡Esta no cabe!'],pri:9},
  {id:'b-lich',act:1,stop:true,must:true,now:true,on:['boss:new:lich'],text:['¡Un esqueleto mago!','El abuelo le ponía una voz… Yo me tapaba con la manta.'],pri:9},
  {id:'b-breaker',act:1,stop:true,must:true,now:true,on:['boss:new:breaker'],text:['¡Qué cuernos!','No pienso llevar nada rojo.'],pri:9},
  {id:'b-lava',act:1,stop:true,must:true,now:true,on:['boss:new:lava'],text:['¡Está ardiendo!','¡Es una montaña que anda!'],pri:9},
  {id:'b-frost',act:1,stop:true,must:true,now:true,on:['boss:new:frost'],text:['¡Como el de las historias del abuelo!','¡Es él! ¡Es el dragón!'],pri:9},
  {id:'b-yeti',act:1,stop:true,must:true,now:true,on:['boss:new:yeti'],text:['¡Un monstruo de nieve!','Y yo sin guantes.'],pri:9},

  // ---- 2. El refugio: el abuelo ha muerto y Oliver juega para tenerlo cerca. Llega Thomas. ----
  {id:'a2-hola',act:2,on:['run:start'],text:'Hola, abuelo.',pri:8,hero:'normal'},
  {id:'a2-ganar',act:2,on:['world:enter:1','run:start'],text:'Hoy vamos a ganar.',hero:'normal',after:['a2-hola']},
  {id:'a2-vuelto',act:2,on:['run:start'],text:'He vuelto.',pri:7,hero:'normal',after:['a2-ganar']},
  {id:'a2-vayas',act:2,on:['heart:lost'],text:'No te vayas todavía.',pri:6,hero:'normal',after:['a2-hola']},
  {id:'a2-cuento',act:2,on:['run:start','boss:beat'],text:'¿Me cuentas otra historia?',hero:'normal',after:['a2-hola']},
  {id:'a2-hacer',act:2,on:['heart:lost','run:start'],text:'Papá siempre sabía qué hacer.',hero:'impact'},
  {id:'a2-parece',act:2,on:['castle:grow'],text:'Cada vez se parece más a nuestra casa.',late:true,after:['a1-casa']},
  {id:'a2-cuarto',act:2,on:['boss:beat'],text:'Voy a construir una habitación para ti, abuelo.',pri:6},
  {id:'a2-nevaba',act:2,stop:true,on:['world:enter:3'],text:'Aquel día también nevaba.',pri:8,world:3,late:true},
  {id:'a2-fuego',act:2,on:['world:enter:2'],text:'No me gusta el fuego.',pri:7,world:2,late:true},
  {id:'a2-perderos',act:2,on:['run:lost'],text:'No quiero perderos.',late:true},
  {id:'a2-solo',act:2,on:['run:start'],text:'Solo una más.',pri:4,late:true},

  // ---- 3. Eleanor y los últimos recuerdos: el viaje, la nieve y el ruido. ----
  {id:'a3-tarde',act:3,on:['run:start','heart:lost'],text:'Mamá nunca me dejaba jugar tan tarde.',hero:'rapid'},
  {id:'a3-juntos',act:3,on:['menu'],text:'Aquí estamos todos juntos.'},

  // ---- 4. Lo sabemos todo menos cómo termina. ----
  {id:'a4-pase',act:4,stop:true,on:['run:start'],text:'Hoy no voy a dejar que os pase nada.',pri:9},
  {id:'a4-casa',act:4,on:['world:enter','boss:beat','run:start'],text:'Voy a proteger nuestra casa.',pri:6,after:['a4-pase']},
  {id:'a4-juntos',act:4,stop:true,on:['boss:beat','run:start'],text:'Si sigo jugando, podemos estar juntos.',pri:7,after:['a4-pase']},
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

/* FRASES DE LA PARTIDA. Cada bloque reparte lo común (tipo, tema, fase…) entre sus filas: [id, evento, texto, lo que cambie].
   La primera fila de cada evento es la que sale antes; las siguientes son variantes. */
(()=>{
 const pack=(base,rows)=>StoryTexts.lines.push(...rows.map(([id,on,text,more])=>({...base,id,on:[].concat(on),text,...more})));

 // ---- TUTORIAL: Oliver aprende con quien juega. Las `coach:show` acompañan a la flecha de coach.js. ----
 pack({cat:'tutorial',novice:true},[
  ['t-boot','console:boot','¡Por fin puedo estrenar mi consola!',{where:['splash'],free:true,wait:9,ms:7}],
  ['t-menu','screen:home','A ver qué hay aquí dentro.',{where:['menu'],free:true,wait:5,pri:9}],
  ['a1-fin','run:start','¡Tengo que defender un castillo!',{free:true,pri:9}],
  ['t-solo','coach:complete:move','¡Dispara él solo!',{free:true,wait:5,pri:8}],
  ['t-rebote','bounce:1','¡Las bolas rebotan!',{after:['t-solo']}],
  ['t-tres','bounce:3','¡He golpeado a tres de una vez!',{after:['t-rebote']}],
  ['t-carta','level:up:first','Mmm… ¿Cuál elijo?',{where:['upgrade'],free:true,wait:6}],
  ['t-runa','rune:lit','¡Se ha encendido!',{after:['t-rebote']}],
  ['t-pleno','rune:all','¡Las he encendido todas!',{free:true,pri:7}],
  ['t-poder','power:cast','¡Hala! ¡Menuda explosión!',{duel:true,free:true,pri:8}],
  ['t-ay','heart:lost','¡Ay! Tengo que tener más cuidado.',{free:true,pri:9,wait:4,duel:true}],
  ['t-cura','heart:gain','¡Justo lo que necesitaba!',{duel:true,free:true}],
  ['t-casi','run:lost','¡Jo! ¡Casi lo tenía!',{where:['end'],free:true,wait:12,pri:9}],
  ['t-otra','run:again','Ahora sé cómo hacerlo.',{free:true,pri:8}],
  ['t-oro','gold:get','¡Una moneda! Me la guardo.'],
  ['t-horda','horde','¡Hala, cuántos vienen!',{free:true}],
  ['t-puerta','door','¡Eh! ¡También entran por los lados!',{free:true}]]);
 pack({cat:'tutorial',novice:false,once:false,rest:0,cool:0,max:99,free:true,duel:true,wait:14,pri:7},[
  ['t-mover','coach:show:move','¡Ah! Si deslizo el dedo puedo moverlo.'],
  ['t-apuntar','coach:show:aim','Tengo que ponerme encima de los monstruos.'],
  ['t-muro','coach:show:side','¡Por aquí no pasan las bolas! Voy al otro lado.'],
  ['t-gemas','coach:show:gems','Tengo que recogerlas para hacerme más fuerte.'],
  ['t-cadena','coach:show:chain','Cuantos más botes, más duele.'],
  ['t-runas','coach:show:rune','A ver si enciendo todas las runas.'],
  ['t-boton','coach:show:power','¡El botón está lleno! Voy a pulsarlo.',{pri:9}],
  ['t-muralla','coach:show:wall','¡No puedo dejar que lleguen al castillo!',{pri:8}]]);

 // ---- MENÚS ----
 pack({cat:'reaction',where:['menu'],group:'menu',calm:4,cool:60,rest:0,max:4,wait:5},[
  ['m-boot','console:boot','¡Enciéndete, enciéndete!',{where:['splash'],act:1,after:['t-boot'],wait:9,free:true}],
  ['m-boot2','console:boot','Me encanta cuando suena la música.',{where:['splash'],act:[1,2],after:['t-boot'],wait:9,free:true}],
  ['m-otros','screen:heroes','¿Quiénes serán los otros dos?',{act:1,max:2,pri:8}],
  ['a1-sombrero',['hero:pick:normal','screen:heroes@2'],'¡Mira qué sombrero!',{act:1,max:2,pri:6}],
  ['m-ganas','screen:heroes','¡Tengo ganas de probar ese!',{act:[1,2],max:2,pri:4}],
  ['m-favorito','hero:pick','Creo que este es mi favorito.',{act:[1,2,3,6],max:3,pri:4}],
  ['m-martillo','hero:pick:impact','¡Yo no podría ni levantar ese martillo!',{act:[2,3,6],max:2}],
  ['m-arco','hero:pick:rapid','Mamá nunca falla. Bueno, casi nunca.',{act:[3,6],max:2}],
  ['m-castillo','screen:shop','¿Puedo mejorar mi castillo?',{act:[1,2]}],
  ['m-ahorrar','screen:shop:poor','Voy a ahorrar para comprar esto.',{after:['m-castillo']}],
  ['m-entren','shop:buy','¡Ahora será más difícil que entren!',{where:['menu','end']}],
  ['m-gastar','shop:buy','Ya me he quedado sin paga.',{where:['menu','end'],max:2}],
  ['m-grande','castle:grow','Cada vez es más grande.',{where:['menu','end'],free:true,pri:6}],
  ['m-torre','castle:grow','¡Ya tenemos otra torre!',{where:['menu','end'],free:true,pri:7,max:2}],
  ['m-mision','screen:goals','¡Tengo una misión!'],
  ['m-facil','screen:goals','Esta parece fácil.'],
  ['m-casi','screen:goals:near','¡Ya casi está!',{pri:6}],
  ['m-logre','screen:goals:done','¡Lo conseguí!',{pri:8}],
  ['m-todos','screen:book','Quiero descubrirlos todos.'],
  ['m-cuantos','screen:book','¿Cuántos monstruos habrá?'],
  ['m-nuevo','book:page:new','Este todavía no lo he visto.',{max:3}],
  ['m-ese','book:page:known','¡Me acuerdo de ese!',{max:3}],
  ['m-triste','screen:graves:some','Qué sitio más triste.',{max:2}],
  ['m-perdidos','screen:graves:some','Aquí están los que he perdido.',{act:[1,2],max:2}],
  ['m-aguantar','screen:graves:some','Esta vez intentaré aguantar más.'],
  ['m-vacio','screen:graves:none','Aquí no hay nadie. Mejor.',{max:2}],
  ['m-premios','screen:trophies','Voy a conseguir todos.'],
  ['m-costado','screen:trophies:some','¡Este me ha costado mucho!',{after:['m-premios']}],
  ['m-guia','screen:guide','Las instrucciones son para los mayores.',{act:1,max:1}]]);
 pack({cat:'memory',where:['menu']},[
  ['m-arthur',['hero:pick:normal','screen:heroes'],'{abuelo}… Se llama como mi abuelo.',{act:1,pri:9,after:['m-otros'],free:true}],
  ['m-album','screen:album','Estos recuerdos son míos. No se tocan.',{act:[1,2,3,6],free:true}]]);

 // ---- PIEZAS DEL TABLERO ----
 pack({cat:'reaction',group:'peg',calm:35,cool:240,rest:3,pri:3,max:4},[
  ['p-tambor','peg:bumper','¡Vaya rebote!'],['p-tambor2','peg:bumper','¡Boing!'],
  ['p-portal','peg:teleport','¿Dónde ha ido mi bola?',{pri:5}],['p-portal2','peg:teleport','¡Ha salido por el otro lado!',{pri:5}],
  ['p-bomba','peg:see:blastpeg','A ver qué pasa si le doy…',{pri:7,max:1,wait:12}],['p-bomba2','peg:blastpeg','¡Pum! ¡Otra vez, otra vez!',{pri:5}],
  ['p-iman','peg:magnet','¡Las bolas van hacia ahí!'],
  ['p-divisor','peg:divider','¡Ahora tengo dos!',{pri:5}],
  ['p-traga','peg:multiball','¡Devuélveme mis bolas!',{pri:5}],['p-traga2','peg:multiball:full','¡Me las ha devuelto todas a la vez!',{pri:6}],
  ['p-runa','rune:lit','¡Otra encendida!',{after:['t-runa']}],
  ['p-cristal','peg:crystal','¡Más oro!',{pri:5}],
  ['p-hielo','peg:icepeg','¡Se han quedado congelados!',{pri:6}],
  ['p-aspas','peg:spinner','Esto parece un molino.'],
  ['p-barril','peg:fragile','Seguro que hay algo dentro.'],['p-barril2','peg:fragile:broken','¡Pero si estaba vacío!',{pri:5,max:2,after:['p-barril']}],
  ['p-rampa','peg:triangle','¡Por ahí puedo desviarla!'],
  ['p-diana','peg:target','¡He acertado!',{pri:4}],['p-diana2','peg:target:full','¡Tres de tres! ¡Como en la feria!',{pri:6}],
  ['p-muelle','peg:elastic','¡Qué salto!'],
  ['p-turbo','peg:boost','¡Mucho más rápido!'],
  ['p-doblon','peg:multiplier','¡Esa moneda le da fuerza a la bola!',{max:2}],
  ['p-elemento','peg:elemental','¡Mi bola tiene superpoderes!'],
  ['p-guante','peg:bankpeg','¡Un guante de boxeo! ¡Toma!'],
  ['p-flecha','peg:deflect','¡La flecha la ha mandado para allá!']]);

 // ---- ENEMIGOS: por familia al llegar, y por lo que hacen ----
 pack({cat:'reaction',group:'enemy',calm:40,cool:300,rest:3,max:4},[
  ['e-slime','enemy:new:SLIMES','¡Parece una gelatina!'],['e-slime2','enemy:new:SLIMES','¿De qué sabor será el verde?'],
  ['e-goblin','enemy:new:GOBLINS','¡Es rapidísimo!'],['e-goblin2','enemy:new:GOBLINS','¡Eh, sin correr por los pasillos!'],
  ['e-lobo','enemy:new:LOBOS','¡Vienen todos juntos!'],['e-lobo2','enemy:new:LOBOS','Perrito bueno… ¡Vale, no!'],
  ['e-abeja','enemy:new:ABEJAS','¡Que no me pique!'],['e-abeja2','enemy:new:ABEJAS','¡Bzzz tú también!'],
  ['e-seta2','enemy:new:SETAS','Esas setas no son de las que se comen.'],['e-seta','enemy:act:healer','¿Está curando a los demás?',{pri:6}],
  ['e-hueso','enemy:new:HUESOS','¿Cómo puede caminar sin músculos?'],['e-hueso2','enemy:new:HUESOS','¡Se le oyen los huesos!'],
  ['e-murci','enemy:new:MURCIÉLAGOS','¡Deja de moverte!'],['e-murci2','enemy:new:MURCIÉLAGOS','¡Que me mareas!'],
  ['e-arana','enemy:new:ARAÑAS','Puaj, odio las arañas.'],['e-arana2','enemy:new:ARAÑAS','¡Demasiadas patas!'],
  ['e-momia2','enemy:new:MOMIAS','¡Ha gastado todo el papel del baño!'],['e-momia','enemy:act:mummy','¡Pero si ya te había matado!',{pri:7}],
  ['e-ojo','enemy:new:OJOS','¡No me mires así!'],['e-ojo2','enemy:new:OJOS','Seguro que ese gana a no parpadear.'],
  ['e-fantasma2','enemy:new:FANTASMAS','No me dan miedo. Bueno, este sí.',{act:1}],['e-fantasma','enemy:act:ghost','¡Ha desaparecido!',{pri:7}],
  ['e-diablo','enemy:new:DIABLILLOS','¡Cuidado, que explota!'],['e-diablo2','enemy:new:DIABLILLOS','¡Qué mal genio tienen!'],
  ['e-orco','enemy:new:ORCOS','¡Ese sí que es grande!'],['e-orco2','enemy:new:ORCOS','Ese desayuna piedras.'],
  ['e-golem','enemy:new:GÓLEMS','¿Cuántas veces tengo que darle?'],['e-golem2','enemy:new:GÓLEMS','¡Está hecho de pared!'],
  ['e-tortuga2','enemy:new:TORTUGAS','Esa no tiene ninguna prisa.'],['e-tortuga','enemy:act:turtle','¡Sal de tu caparazón!',{pri:7}],
  ['e-salama2','enemy:new:SALAMANDRAS','¡Una lagartija de fuego!'],['e-salama','enemy:act:lizard','¡Está quemándolo todo!',{pri:7}],
  ['e-pingu','enemy:new:PINGÜINOS','¡Qué mono!'],['e-pingu2','enemy:act:penguin','¡Eh! ¡No tan mono!',{pri:8,calm:3,after:['e-pingu']}],
  ['e-nieve2','enemy:new:MUÑECOS','Al mío le puse la bufanda de papá.'],['e-nieve','enemy:act:snowman','¡Está creciendo!',{pri:7}],
  ['e-caballo2','enemy:new:CABALLEROS','¿Cómo ve algo con ese casco?'],['e-caballo','enemy:act:shield','¡No puedo atravesar su escudo!',{pri:7}],
  ['e-mago','enemy:new:MAGOS','¡Yo también tengo magia!'],['e-mago2','enemy:act:artillery','¡Eso es trampa!',{pri:6}],
  ['a1-grande','enemy:big','¿Cómo voy a matar a ese?',{act:1,max:2}],
  ['e-ladron','enemy:act:thief','¡Eh! ¡Esa gema era mía!',{pri:6}],
  ['e-sabot','enemy:act:saboteur','¡Me ha estropeado una pieza!',{pri:6}],
  ['e-cerca','danger','¡Fuera de mi castillo!',{pri:7,after:['t-muralla']}],
  ['e-cerca2','danger','¡Que llegan, que llegan!',{pri:7,after:['t-muralla']}],
  ['a1-toma','kills:3','¡Toma!',{pri:4}],['e-tres','kills:3','¡Tres de golpe!',{pri:4}],
  ['a1-combo','combo','¡Eso ha sido increíble!',{pri:4}]]);

 // ---- SORPRESAS (events.js) ----
 pack({cat:'reaction',group:'event',calm:6,cool:120,rest:2,max:5,pri:7,free:true,wait:5},[
  ['s-duende','event:start:duende','¡Eh! ¡Devuélveme ese oro!'],['s-duende2','event:start:duende','¡Otro! Esta vez no te escapas.'],
  ['s-pille','event:done:duende','¡Te pillé!'],['s-atrapar','event:fail:duende','¡La próxima vez te atraparé!'],
  ['s-tienda','event:start:mercader','¿Una tienda en mitad de la batalla?'],['s-trato','event:done:mercader','¡Trato hecho!'],['s-espera','event:fail:mercader','¡Espera, que me lo estaba pensando!',{max:3}],
  ['s-lluvia','event:start:lluvia','¡Está lloviendo dinero!'],['s-lluvia2','event:start:lluvia','¡Rápido, un cubo!'],['s-bolsillo','event:done:lluvia','Ya no me cabe en los bolsillos.',{max:3}],
  ['s-tormenta','event:start:tormenta','¡Espero que no me caiga un rayo!'],['s-rayo','event:fail:tormenta','¡Ay! ¡Me ha dado!'],['s-librado','event:done:tormenta','¡No me ha tocado ninguno!'],
  ['s-cofre','event:start:cofre','¿Qué tendrá dentro?'],['s-tesoro','event:done:cofre','¡Un tesoro de verdad!'],['s-tarde','event:fail:cofre','¡Pero si casi lo tenía!'],
  ['s-hada','event:start:hada','¡Mira, un hada de verdad!'],['s-gracias','event:done:hada','¡Gracias, hada!'],['s-hada2','event:fail:hada','¡No te vayas!',{act:[1,6],max:3}],
  ['s-estampida','event:start:estampida','¡Que se aparten!'],['s-paso','event:done:estampida','Uf… ¿Ya han pasado todos?'],
  ['s-fiebre','event:start:fiebre','¡Voy a ser rico!'],['s-fiebre2','event:start:fiebre','¡Me voy a comprar todas las chuches!'],['s-rico','event:done:fiebre','¿Cuánto he ganado? ¿Cuánto?',{max:3}]]);

 // ---- PREMIOS Y PROGRESO ----
 pack({cat:'reaction',group:'prize',calm:12,cool:60,rest:1,max:5,free:true,wait:5,pri:7},[
  ['r-nivel','level:up:more','¡Cada vez soy más fuerte!',{where:['upgrade'],calm:80}],['r-nivel2','level:up:more','Esta vez elijo sin mirar. Es broma.',{where:['upgrade'],calm:80,max:1}],
  ['r-pinta','upgrade:pick:more','Esta tiene buena pinta.',{calm:80}],['r-probar','upgrade:pick:new','¡Quiero probarlo!',{calm:60}],
  ['r-mejor','upgrade:pick:more','¡Eso está mucho mejor!',{calm:60}],['r-bote','upgrade:pick:gold','¡A la hucha!',{calm:60}],
  ['r-evo','power:evolve','¡No sabía que podía hacer eso!',{group:'loot',calm:4,where:['chest'],pri:9}],
  ['r-cofre','chest:open','¡Algo bueno, por favor!',{group:'loot',calm:4,where:['chest'],pri:6}],['r-cofre2','chest:open','¡Me encanta cómo suena!',{group:'loot',calm:4,where:['chest'],pri:6}],
  ['r-altar','relic:see','¡Que salga algo chulo!',{group:'loot',calm:4,where:['relic'],pri:6}],['r-quedar','relic:get','Me la voy a quedar.',{group:'loot',calm:4,pri:6}],['r-dos','relic:both','¡Dos! ¡Qué suerte!',{group:'loot',calm:4,where:['relic','play'],pri:9}],
  ['r-puertas','path:see','¿Por cuál vamos?',{where:['path'],pri:6}],['r-segura','path:pick:safe','Mejor voy por aquí.',{where:['path','play']}],['r-miedo','path:pick:hard','No tengo miedo… Bueno, un poquito.',{where:['path','play'],pri:7}],
  ['r-mision','mission:complete','¡Una menos!',{group:'loot',calm:4,pri:6,wait:4}],
  ['r-trofeo','trophy:get','¡Me han dado un premio!',{group:'loot',calm:4,pri:6,wait:8,where:['play','menu','end','chest']}],
  ['r-brilla','power:ready','¡Ya brilla otra vez!',{group:'power',calm:70,after:['t-poder'],wait:2}]]);
 pack({cat:'reaction',group:'power',calm:50,cool:120,rest:1,max:5,pri:7,wait:4,after:['t-poder'],duel:true,free:true},[
  ['r-bum','power:cast:normal','¡Lluvia de estrellas!'],['r-martillo','power:cast:impact','¡Menudo martillazo!'],['r-flechas','power:cast:rapid','¡Dales, dales, dales!'],
  ['r-pleno','rune:all','¡Toma! ¡Todas encendidas!',{group:'peg',after:['t-pleno'],duel:false,pri:6}]]);
 pack({cat:'reaction',group:'heart',calm:20,cool:60,rest:1,max:6,duel:true,free:true,wait:4,pri:7},[
  ['r-duele','heart:lost','¡Eh, eso duele!',{act:1,after:['t-ay']}],['r-vale','heart:lost','¡No me lo esperaba!',{after:['t-ay']}],['r-cura','heart:gain','¡Uf! Mucho mejor.',{after:['t-cura']}]]);
 pack({cat:'reaction',group:'end',where:['end'],calm:0,cool:20,rest:2,max:6,free:true,wait:12},[
  ['r-record','record:break','¡Sabía que podía hacerlo!',{pri:9,rest:1}],
  ['a1-jo','run:lost','¡Jo! Otra vez.',{act:1,after:['t-casi']}],['a1-una','run:lost','Una partida más.',{act:[1,2],after:['a1-jo']}],['r-listo','run:lost','Ya sé en qué he fallado.',{after:['t-casi']}]]);

 // ---- JEFES: llegada, truco (cuando pasa de verdad en el combate) y victoria ----
 pack({cat:'reaction',group:'boss',calm:0,cool:40,rest:2,max:5,duel:true,free:true,wait:8,pri:8},[
  ['b-tar2','boss:weakness:tar','¡Tengo que eliminar a sus crías!'],['b-tree2','boss:weakness:tree','¡Tengo que darle a las runas!'],
  ['b-split2','boss:weakness:split','¡Primero los huevos!'],['b-lich2','boss:weakness:lich','¿Cuál será el verdadero?'],
  ['b-breaker2','boss:weakness:breaker','¡Tengo que apartarme!'],['b-lava2','boss:weakness:lava','¡Su armadura se está rompiendo!'],
  ['b-frost2','boss:weakness:frost','¡Tengo que darle en la boca!'],['b-yeti2','boss:weakness:yeti','¡Tengo que romper su bola!'],
  ['a1-enorme','boss:enter','¡Es enorme!',{pri:5}],['b-otra','boss:enter','¡Otra vez tú!',{pri:5}],['b-listo','boss:enter','Este ya me lo sé.',{pri:5}],
  ['b-ahora','boss:open','¡Ahora, ahora!',{calm:35,pri:5}],['b-dale','boss:open','¡Dale fuerte!',{calm:35,pri:5}],
  ['b-segunda','boss:turn','¡Pero si ya le había ganado!',{calm:10}],['b-queda','boss:turn','¿Todavía le queda más?',{calm:10}]]);
 pack({cat:'reaction',group:'beat',calm:0,cool:0,rest:0,max:4,duel:true,free:true,wait:8,rank:3.5,pri:9,where:['play','relic','chest','upgrade','path']},[
  ['b-tar3','boss:beat:tar','¡Le he convertido en puré!'],['b-tree3','boss:beat:tree','Adiós, señor árbol.'],['b-split3','boss:beat:split','Espero que no tenga más hijos.'],
  ['b-lich3','boss:beat:lich','¡Ya no puedes esconderte!'],['b-breaker3','boss:beat:breaker','¡Menudo cabezazo!'],['b-lava3','boss:beat:lava','Uf… Qué calor.'],
  ['b-frost3','boss:beat:frost','¡Abuelo, lo he conseguido!'],['b-yeti3','boss:beat:yeti','¡Guerra de bolas de nieve!']]);

 // ---- 5. Oliver dentro: ahora le contesta su familia, siempre en el LCD. (Propuestas.) ----
 pack({cat:'reaction',act:5,kind:'in',group:'kin',calm:14,cool:200,rest:1,max:3},[
  ['k-listo','run:start','¿Listo, {nene}? Tú delante.',{who:'abuelo',free:true,after:['a5-bosque']}],
  ['k-casa','run:start','Aquí también huele a casa.',{who:'nene',after:['a5-bosque']}],
  ['k-cuidado','heart:lost','¡Cuidado, cariño!',{who:'madre',duel:true,free:true,wait:4,pri:8}],
  ['k-arriba','heart:lost','Arriba, campeón. No pasa nada.',{who:'padre',duel:true,free:true,wait:4,pri:7}],
  ['k-mejor','heart:gain','Así me gusta.',{who:'madre'}],
  ['k-lista','power:ready','¿Estáis preparados?',{who:'nene'}],
  ['k-juntos','power:cast','¡Ahora, todos a la vez!',{who:'padre',free:true,duel:true,pri:7}],
  ['k-siempre','power:cast','Contigo, siempre.',{who:'madre',free:true,duel:true,pri:7}],
  ['k-cuento','boss:enter','Este cuento ya te lo sabes.',{who:'abuelo',free:true,duel:true,pri:7}],
  ['k-detras','boss:enter','¡Quédate detrás de mí! Bueno, delante.',{who:'padre',free:true,duel:true,pri:7}],
  ['k-miedo','boss:enter','Ya no me da miedo.',{who:'nene',free:true,duel:true,pri:7}],
  ['k-chico','boss:beat','¡Ese es mi chico!',{who:'padre',free:true,duel:true,wait:5,pri:9,calm:0}],
  ['k-igual','boss:beat','¡Igual que en el cuento!',{who:'abuelo',free:true,duel:true,wait:5,pri:9,calm:0}],
  ['k-solo','boss:beat','¡Lo has hecho tú solo!',{who:'madre',free:true,duel:true,wait:5,pri:9,calm:0}],
  ['k-arana','enemy:new:ARAÑAS','A mí tampoco me gustan las arañas.',{who:'padre'}],
  ['k-abeja','enemy:new:ABEJAS','Tú quieto, y no te picará.',{who:'madre'}],
  ['k-seta','enemy:new:SETAS','Esas setas, ni tocarlas.',{who:'abuelo'}],
  ['k-pingu','enemy:new:PINGÜINOS','¡Ay, qué monos!',{who:'madre'}],
  ['k-nieve','enemy:new:MUÑECOS','¿Te acuerdas del nuestro?',{who:'padre'}],
  ['k-hada','event:start:hada','¿Ves? Te dije que existían.',{who:'abuelo',free:true}],
  ['k-oro','event:start:lluvia','¡Coge, coge, que es gratis!',{who:'padre',free:true}],
  ['k-duende','event:start:duende','¡Ese es mío!',{who:'nene',free:true}],
  ['k-runas','rune:all','¡Las has encendido todas!',{who:'abuelo'}],
  ['k-punto','bounce:3','¡Vaya puntería, hijo!',{who:'padre'}]]);


 /* ---- RECUERDOS PEQUEÑOS: la familia contada por Oliver, antes de saber qué pasó. Los de `lull` salen en los ratos
    tranquilos, de arriba abajo y como mucho `pace.lulls` por partida; los demás, si viene a cuento (`fresh`).
    Lo que se siembra en las fases 1-3 lo contesta su familia en la 5 (`w5-`, con `after`). Propuestas. ---- */
 const calmly=(act,rows,more={})=>pack({cat:'memory',act,where:act===5?['play']:['end'],...more},rows.map(([id,from,text,m],i)=>[id,'lull'+(from>1?'@'+from:''),text,{pri:4-i*.01,...m}]));
 calmly(1,[
  ['w1-cuentos',1,'Mi abuelo se sabe todos los cuentos. Todos.'],
  ['w1-voces',1,'Cuando cuenta uno, pone una voz a cada monstruo.'],
  ['w1-nueve',1,'Tengo nueve años. Bueno, casi diez.'],
  ['w1-gafas',2,'Al abuelo se le caen las gafas cuando hace de dragón.'],
  ['w1-silbar',2,'Mamá silba cuando cocina. No sabe que la oigo.',{late:true}],
  ['w1-silla',2,'Papá arregló la silla del abuelo. Ahora cojea más.'],
  ['w1-pilas',2,'Que no se acaben las pilas, que no se acaben…'],
  ['w1-pared',3,'Una vez dibujé un castillo en la pared del pasillo.',{late:true}],
  ['w1-bandera',3,'Mamá no se enfadó. Dijo que le faltaba una bandera.',{late:true,after:['w1-pared']}],
  ['w1-truco',3,'El abuelo dice que todos los monstruos tienen un truco.'],
  ['w1-cama',3,'Ya debería estar en la cama. Un ratito más.'],
  ['w1-ensenar',4,'Cuando gane, se lo enseño a todos.']]);
 pack({cat:'memory',act:1,where:['play'],fresh:14,pri:5},[
  ['w1-abeja','enemy:new:ABEJAS','A papá le picó una abeja en la nariz. ¡Qué risa!',{late:true}],
  ['w1-perro','enemy:new:LOBOS@2','Yo quiero un perro. Papá siempre dice «ya veremos».'],
  ['w1-bufanda','enemy:new:PINGÜINOS','Mamá me hizo una bufanda con pingüinos.',{late:true}],
  ['w1-hadas','event:start:hada','Mamá deja la luz del pasillo encendida, por las hadas.'],
  ['w1-oscuro','world:enter:1','Con el abuelo no me da miedo la oscuridad.',{world:1}],
  ['w1-tostadas','world:enter:2','Aquí huele como cuando papá hace tostadas.',{world:2}],
  ['w1-nieve','world:enter:3','¡Nieve! ¡Ojalá nevara siempre!',{world:3}]]);
 // 2. Falta el abuelo. Oliver juega para tenerlo cerca.
 calmly(2,[
  ['w2-menta',1,'Siempre llevaba caramelos de menta en el bolsillo.'],
  ['w2-ves',1,'Abuelo, ¿me ves desde ahí?',{hero:'normal'}],
  ['w2-bici',1,'Papá me enseñó a montar en bici. Me soltó sin avisar.',{hero:'impact',late:true}],
  ['w2-silla',1,'Su silla sigue donde siempre.'],
  ['w2-valiente',1,'Papá dice que los valientes también tienen miedo.',{hero:'impact'}],
  ['w2-voz',1,'He intentado contar un cuento con su voz. No me sale.'],
  ['w2-final',1,'Había un cuento que nunca terminó de contarme.',{late:true}],
  ['w2-dos',1,'Papá y yo hacemos buen equipo.',{hero:'impact'}]]);
 pack({cat:'memory',act:2,where:['play'],fresh:14,pri:5},[
  ['w2-dedico','boss:beat','Este va por ti, abuelo.',{hero:'normal',fresh:30}],
  ['w2-deseo','event:start:hada','Si pido un deseo… No, que no se cumple.'],
  ['w2-manos','combo','¡Mira, papá! ¡Sin manos!',{hero:'impact'}],
  ['w2-muneco','enemy:new:MUÑECOS','El nuestro llevaba el sombrero del abuelo.'],
  ['w2-otra','run:lost','No pasa nada. Aquí siempre se puede volver a empezar.',{where:['end','play'],fresh:60}]]);
 // 3. Con mamá van volviendo trozos del viaje. Cada vez menos bromas.
 calmly(3,[
  ['w3-cancion',1,'Mamá cantaba siempre la misma canción en el coche.',{hero:'rapid'}],
  ['w3-falta',1,'«¿Falta mucho?» Se lo pregunté mil veces.',{hero:'rapid'}],
  ['w3-dormido',1,'El abuelo se durmió con la boca abierta.',{hero:'rapid'}],
  ['w3-galletas',1,'Llevábamos las galletas que sobraron.',{hero:'rapid'}],
  ['w3-radio',1,'En la radio decían que iba a nevar más.',{hero:'rapid'}],
  ['w3-colonia',1,'Por un momento me ha olido a su colonia.',{hero:'rapid'}],
  ['w3-despacio',1,'Si voy despacio, tardaré más en llegar al final.'],
  ['w3-deprisa',1,'No quiero acordarme tan deprisa.']]);
 pack({cat:'memory',act:3,where:['play'],fresh:20,pri:5},[
  ['w3-mira','boss:beat','¿Has visto, mamá? ¿Lo has visto?',{hero:'rapid',fresh:30}],
  ['w3-ventana','world:enter:3','Los copos parecían estrellas.',{world:3,hero:'rapid'}],
  ['w3-frio','enemy:new:MUÑECOS','Ya no me gusta tanto la nieve.']]);
 // 4. Casi no habla.
 calmly(4,[
  ['w4-quedaos',1,'Quedaos un poco más.'],
  ['w4-apagar',1,'No voy a apagarla.'],
  ['w4-cansado',1,'No tengo sueño. De verdad que no.']],{after:['a4-pase']});
 // 5. Las respuestas: solo si se oyó la frase que contestan.
 calmly(5,[
  ['w5-silbar',1,'Silbaba porque sabía que me oías.',{who:'madre',after:['w1-silbar']}],
  ['w5-bici',1,'Te solté porque ya sabías ir solo.',{who:'padre',after:['w2-bici']}],
  ['w5-menta',1,'Mira en el bolsillo. Te guardé un caramelo.',{who:'abuelo',after:['w2-menta']}],
  ['w5-bandera',1,'Al castillo del pasillo le puse la bandera.',{who:'madre',after:['w1-bandera']}],
  ['w5-silla',1,'Vale, la silla cojea. Lo reconozco.',{who:'padre',after:['w1-silla']}],
  ['w5-final',1,'Aquel cuento no lo terminé para que siguieras tú.',{who:'abuelo',after:['w2-final']}],
  ['w5-perro',1,'Lo del perro iba a ser que sí.',{who:'padre',after:['w1-perro']}],
  ['w5-dosveces',1,'Me pedías cada cuento dos veces.',{who:'abuelo'}],
  ['w5-aqui',1,'Aquí se está bien.',{who:'nene'}]],{kind:'in'});
 // 6. Sin decir qué fue de él.
 calmly(6,[
  ['w6-final',1,'Ya me sé el final. Me gusta igual.'],
  ['w6-contar',1,'Esta parte la cuento yo.'],
  ['w6-silbar',1,'Se me ha pegado la canción de mamá.',{after:['w3-cancion']}]]);

 // ---- 6. Después del final. ----
 pack({cat:'memory',act:6},[
  ['z-hola','run:start','Hola otra vez.',{where:['play']}],
  ['z-contar','boss:beat','Así lo contaba el abuelo.',{where:['play']}],
  ['z-juntos','menu','Hoy jugamos un ratito. Los cuatro.',{where:['menu']}]]);
})();
