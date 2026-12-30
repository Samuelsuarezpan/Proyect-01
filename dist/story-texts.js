/* TEXTOS DE LA HISTORIA «One More Game». Aquí se cambian nombres, ritmo y frases; la lógica está en narrative.js (frases),
   saga.js (capítulos y héroes) y scenes.js (escenas). {nene} {abuelo} {padre} {madre} se cambian por los nombres de abajo.

   HAY CUATRO TIPOS DE FRASE (`cat`):
    tutorial  Oliver recupera los controles de un juego que ya conocía. Una vez cada una, y solo mientras aún se está aprendiendo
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
    who    quién habla en el LCD: abuelo, padre o madre. Oliver (nene) habla siempre fuera.
    kind   'out' bocadillo sobre la carcasa (por defecto) · 'in' cuadro del LCD solo para los héroes
    where  dónde vale: play, menu, end, splash, upgrade, relic, chest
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
    ms     segundos en pantalla; sin poner nada, según el largo · slow: lectura emotiva con pausas

   Eventos: console:boot · screen:<home|heroes|shop|goals|book|graves|trophies|guide|album>[:detalle] · hero:pick:<héroe> · shop:buy:<mejora> · castle:grow:<nivel>
    lull (rato tranquilo) · run:start · run:again · run:lost · record:break · coach:show:<paso> · coach:complete:<paso> · shot · bounce:<1|3> · combo · danger · horde · door
    peg:see:<pieza> (la primera vez que sale) · peg:<pieza> · rune:lit · rune:all · gem:get · gold:get
    enemy:new:<FAMILIA> · enemy:act:<tipo> · enemy:big · world:enter:<0-3> · heart:lost · heart:gain · power:ready · power:cast:<héroe>
    level:up:<first|more> · upgrade:pick:<new|more|gold> · chest:open · power:evolve · relic:see · relic:get:<reliquia> · relic:both
    event:start|done|fail:<sorpresa> · mission:complete · trophy:get
    boss:new:<jefe> (nunca vencido) · boss:enter:<jefe> · boss:weakness:<jefe> · boss:open · boss:turn · boss:beat:<jefe> */
const StoryTexts={
 title:'One More Game',
 names:{nene:'Oliver',abuelo:'Arthur',padre:'Thomas',madre:'Eleanor'},
 // Nombre que se lee en «Elige héroe». Vacío = no sale.
 heroes:{normal:'{abuelo}',impact:'{padre}',rapid:'{madre}',oliver:'escudero'},
 console:{maker:'ECHO SYSTEMS',model:'MODEL PS-88',founded:1982,year:1988,motto:'Nothing is ever truly lost.'},
 /* CATEGORÍAS. Lo que una frase no diga lo toma de aquí.
    rank   quién manda si coinciden: 4 revelación, 3 tutorial, 2 recuerdo, 1 reacción
    gap    segundos entre dos frases de la misma categoría (al azar entre los dos)
    acts   fases en las que vale si la frase no pone `act`
    where  dónde puede salir · once: una sola vez para siempre · wait: segundos que espera su momento antes de olvidarse */
 cats:{
  reveal:{rank:4,gap:[20,30],acts:[1,2,3,4,5],where:['play','menu','end'],once:true},
  tutorial:{rank:3,gap:[5,10],acts:[1,2,3,4,5,6],where:['play'],once:true,wait:3},
  memory:{rank:2,gap:[25,40],acts:[1],where:['play','menu','end'],once:true},
  reaction:{rank:1,gap:[50,75],acts:[1,2,3,5,6],where:['play'],wait:2.5,cool:90,rest:3,max:6}},
 // stops: cuántas revelaciones pueden parar una partida (por fase) · first: silencio al empezar · breath: pausa tras cualquier frase
 // menu: espera entre comentarios de menú · mood: cuánto se espacian las reacciones en cada fase (más alto = más silencio)
 // lulls: frases de rato tranquilo por partida con Oliver (en las demás fases salen al acabar la partida) · lull: segundos de silencio que hacen falta antes de uno
 // stay: segundos de más que se queda cada burbuja mientras se juega
 // runs: frases como mucho mientras se juega, en total y por tipo: al aprender, normal y con Oliver · silence: segundos callado entre dos
 // chatty: en las primeras `runs` partidas habla más · novice: hasta qué partida se explican las cosas básicas
 pace:{stay:1.3,stops:{1:2,2:2,3:2,4:3,5:3},first:3,breath:1.6,menu:[5,8],mood:{1:1,2:1.45,3:2,4:3,5:1.3,6:2},lulls:3,lull:30,silence:30,
  runs:{first:{all:6,tutorial:3,memory:2,reaction:2,boss:1},normal:{all:4,tutorial:1,memory:2,reaction:1,boss:1},parents:{all:6,tutorial:1,memory:2,reaction:3,boss:2,silence:22},inside:{all:5,memory:3,reaction:2,boss:1}},chatty:{runs:3,k:.65},novice:5,queue:8},
 /* LA LEYENDA DEL CARTUCHO: El Olvido separó a una familia una noche de nieve y se lleva a quien nadie recuerda. Los mayores guardan
    la puerta con una luz encendida hasta que vuelva el más pequeño, que resulta ser el escudero. Es un reflejo de lo que le pasó a
    Oliver: el cartucho solo iba de un mago y una muralla, lo demás lo pone él. Hasta el final nadie lo dice.
    POR QUÉ JUGAR LE AYUDA: es la partida que dejó a medias el día del accidente. La muralla es él, que no deja entrar los recuerdos;
    los héroes caen porque solo resisten; Oliver vence a El Olvido porque recuerda. Al final abre la puerta, termina y se despide.
    DOS MUNDOS. El real solo existe en las burbujas de Oliver, fuera de la pantalla. Dentro del LCD todo es fantasía medieval:
    ni coches, ni fotos, ni habitaciones, ni consolas, ni imágenes del accidente. Oliver vuelve a jugar tras el accidente en el que murieron sus padres y Arthur. ANTES DE LAS TRES LÁPIDAS: nostalgia lúdica sin duelo explícito; la primera lápida inquieta, pero no explica la fecha. Ante las tres tumbas Oliver lo niega: la fecha tiene que ser un error. Lo que pasó solo se dice en el final (escena end); hasta ahí, ninguna frase lo confirma. El juego es fantasía, no una resurrección.
    ESCENAS TRAS UN JEFE: a1-a3: Arthur · t1-t5: Thomas · e1-e8: Eleanor · o1-o8: Oliver. Solo las necesarias.
    art: dibujo (scenes-art.js) · text: lo que dice Oliver, tocando para pasar; [quién, frase] = cuadro dentro de la pantalla. */
 beats:{
  a1:{art:'pantalla',text:[['abuelo','¡Más viejo que estas piedras y aún doy guerra!'],'Ese chiste es muy del abuelo.']},
  a2:{art:'pantalla',text:[['abuelo','Hasta los valientes tiemblan. Pero la luz sigue encendida.'],'¿A quién estará esperando?']},
  t1:{art:'pantalla',text:[['padre','¡Muralla de hierro! Bueno… de piedra.'],'Ese chiste es muy de papá.']},
  t3:{art:'pantalla',text:[['padre','Mi pequeño sigue ahí fuera. Esta puerta no caerá.'],'Hasta aquí nunca había llegado…']},
  t5:{art:'pantalla',text:[['padre','Dejad la luz encendida, por si vuelve de noche.'],'Papá también me dejaba la luz del pasillo.']},
  e1:{art:'pantalla',text:[['madre','Respira. Poco a poco, las cosas salen mejor.'],'Esa frase es muy de mamá.']},
  e2:{art:'amuleto',text:['Ese colgante se parece al de mamá.']},
  e5:{art:'pantalla',text:[['madre','Mientras quede una luz, sabrá volver a casa.'],'Aquí todos esperan a alguien…']},
  e7:{art:'pantalla',text:[['madre','No tengas prisa, cariño. Te esperamos.'],'«Espera un poco»… Eso le decía yo a mamá.']},
  o3:{art:'pantalla',text:[['padre','¡Bien parado, escudero!'],'Eso es justo lo que diría papá.']},
  o6:{art:'pantalla',text:[['madre','El escudero ya sabe defender la muralla.'],'No quiero que se acabe.']},
  o8:{art:'olvido',text:['Nunca había llegado tan lejos… ¿Qué es eso?',['abuelo','Es El Olvido. Resistir no basta, escudero. ¡Acuérdate!','olvido:mira'],'Esos escudos… los reconozco.']}
 },
 // Frases que se dicen justo antes del capítulo si no habían salido.
 clues:{arthur:['m-arthur'],end:['fin-abuelo','fin-padre','fin-madre']},
 // Lo que toca hacer. Lo dice el niño en el menú y al empezar cada partida, si no tiene nada nuevo que contar.
 // c: recuerdos del castillo · r: los de Eleanor · n: monstruos que le faltan a Oliver
 aims:{
  start:'A ver si consigo llegar al primer jefe.',
  1:'Llevo {c} de 8 jefes. A ver hasta dónde llego.',
  2:'Llevo {c} de 8 jefes. A ver hasta dónde llego.',
  all:'Ya los he vencido a todos. ¿Qué habrá más allá?',
  mom:'Voy a probar con {madre}.',
  3:'Con {madre} llevo {r} de 8.',
  4:'{r} de 8. Una más.',
  5:'Me quedan {n}. Puedo hacerlo.',
  shadow:'Ese monstruo no estaba antes… ¿verdad?',
  6:'¿Jugamos una?'},
 lines:[
  // ---- 1. Un niño que vuelve a encender su consola. De su familia, solo quién se la regaló y tres parecidos sueltos. ----
  {id:'w1-regalo',act:1,on:['screen:home@1'],text:'Esta consola me la regaló el abuelo.',where:['menu'],free:true,pri:9,late:true},

  // ---- Jefes: lo que dice la primera vez que ve a cada uno, mientras entra. No para el juego. ----
  {id:'b-tar',act:1,must:true,now:true,on:['boss:new:tar'],text:'¡Ah, la gelatina gigante! Me acuerdo.',pri:9},
  {id:'b-tree',act:1,must:true,now:true,on:['boss:new:tree'],text:'Ese árbol me suena.',pri:9},
  {id:'b-split',act:1,must:true,now:true,on:['boss:new:split'],text:'¿Siempre fue tan grande?',pri:9},
  {id:'b-lich',act:1,must:true,now:true,on:['boss:new:lich'],text:'¿Ese esqueleto estaba en el juego antes?',pri:9},
  {id:'b-breaker',act:1,must:true,now:true,on:['boss:new:breaker'],text:'¡Qué cuernos!',pri:9},
  {id:'b-lava',act:1,must:true,now:true,on:['boss:new:lava'],text:'¡Es una montaña que anda!',pri:9},
  {id:'b-frost',act:1,must:true,now:true,on:['boss:new:frost'],text:'¡Un dragón! Me recuerda a una historia.',pri:9},
  {id:'b-yeti',act:1,must:true,now:true,on:['boss:new:yeti'],text:'No recordaba ese monstruo de nieve.',pri:9},

  // Las promesas se oyen al desbloquear al héroe; run:start es el respaldo para partidas guardadas anteriores.
  {id:'thomas-arrival',cat:'reaction',act:[2,6],hero:'impact',kind:'in',who:'padre',on:['run:start'],text:'El pequeño aún no ha vuelto. Yo guardaré la puerta.',once:true,free:true,rank:3.8,pri:9,wait:18},
  {id:'eleanor-arrival',cat:'reaction',act:[3,6],hero:'rapid',kind:'in',who:'madre',on:['run:start'],text:'Cuidaré la luz hasta que vuelva. No me rendiré.',once:true,free:true,rank:3.8,pri:9,wait:18},

  // ---- 2. Thomas, ya sin Arthur. Vuelven las bromas. «Hola, abuelo» es de después del final, al volver a elegirlo. ----
  {id:'a2-hola',act:6,on:['run:start'],text:'Hola, abuelo.',pri:8,hero:'normal'},
  {id:'a2-papa',act:2,on:['power:cast:impact','boss:beat'],text:'Ese martillo se parece al de papá.',pri:8,hero:'impact',after:['a2-fuerte'],late:true},
  {id:'a2-solo',act:2,on:['run:lost'],text:'Solo una más.',pri:4,where:['end'],late:true},

  // ---- DESPUÉS DEL GIRO: recuerdos del viaje, solo durante el acto 5. ----
  {id:'a2-nevaba',act:5,stop:true,on:['world:enter:3'],text:'Aquel día… también nevaba.',slow:true,pri:8,world:3,hero:'oliver'},
  {id:'a3-detras',act:5,on:['boss:beat','run:start'],text:'Me gustaba mirar por la ventanilla del coche.',pri:7,hero:'oliver',where:['play'],after:['a2-nevaba']},
  {id:'a3-jugar',act:5,on:['run:start','run:lost'],text:'Siempre pedía una partida más.',pri:6,hero:'oliver',where:['play','end'],after:['a3-detras']},

  // ---- Tras las tres lápidas: lo niega. Nada confirma aún lo que pasó. ----
  {id:'a4-perder',act:5,on:['heart:lost'],text:'No. Otra vez no.',pri:5,where:['play']},
  {id:'w4-quedaos',act:5,on:['run:lost'],text:'Un poco más.',pri:6,where:['end']},

  // ---- 5. El escudero es el avatar; Oliver sigue hablando fuera del LCD. ----
  {id:'a5-bosque',act:5,kind:'in',who:'abuelo',on:['world:enter:0','run:start'],text:'Tú delante, escudero.',world:0,pri:7},
  {id:'a5-cripta',act:5,kind:'in',who:'padre',on:['world:enter:1'],text:'Está oscuro, pero vamos contigo.',world:1,pri:7},
  {id:'a5-volcan',act:5,kind:'in',who:'madre',on:['world:enter:2'],text:'Cuidado, cariño. Quema.',world:2,pri:7},
  {id:'a5-cumbre',act:5,kind:'out',on:['world:enter:3'],text:'Otra vez la nieve.',world:3,pri:7},
  {id:'a5-olvidar',act:5,kind:'out',stop:true,slow:true,on:[],text:'Esta vez no la voy a dejar a medias.'},
  // Durante el combate contra El Olvido.
  // Cada escudo que Oliver recupera le devuelve un recuerdo, y el recuerdo le da fuerza (boss-forgotten.js). En el orden de los escudos.
  {id:'rec-abuelo',act:5,kind:'out',stop:true,on:[],slow:true,text:'El abuelo siempre me dejaba ganar.'},
  {id:'rec-padre',act:5,kind:'out',stop:true,on:[],slow:true,text:'Papá ponía voz de guerrero para hacerme reír.'},
  {id:'rec-madre',act:5,kind:'out',stop:true,on:[],slow:true,text:'Mamá decía: «Cinco minutos más y a cenar».'},
  {id:'fin-abuelo',act:5,kind:'in',who:'abuelo',stop:true,on:[],slow:true,text:'Los valientes también tienen miedo.'},
  {id:'fin-padre',act:5,kind:'in',who:'padre',stop:true,on:[],slow:true,text:'Si te caes, puedes volver a levantarte.'},
  {id:'fin-madre',act:5,kind:'in',who:'madre',stop:true,on:[],slow:true,text:[['madre','No tienes que salvar a todos para ser valiente.'],['nene','Pero… no quiero olvidaros.'],['madre','Los recuerdos también dan fuerza.']]}
 ],
 /* CAPÍTULOS: pasos en orden. art: ilustración (scenes-art.js), se queda hasta la siguiente · wait: segundos en silencio
    say: burbuja de Oliver fuera de la pantalla · who+say: cuadro dentro · cap: texto narrado · title: rótulo grande */
 scenes:{
  // Al encender: boot (la compañía) → splash → menú. La intro sale la primera vez que se pulsa JUGAR.
  boot:[{art:'marca',wait:4.1,chime:2.6,skip:true}],
  // La primera vez que enciende la consola: lo dice mientras baja el logo, sin esperar toque.
  boot1:[{art:'marca',wait:5.2,chime:2.6,skip:true,aside:'A ver si todavía funciona…',slow:true,id:'t-boot'}],
  intro:[{art:'negro',wait:1.2},{say:'Esta consola me la regaló el abuelo.',id:'w1-regalo',slow:true},{say:'Hacía mucho que no la encendía.',slow:true},{title:['Partida','a medias'],quiet:true,wait:3},{say:'¿La dejé a medias? Ya no sé ni cómo iba.',slow:true},
   // Prólogo del cartucho: no explica aún la pérdida real.
   {art:'prologo:paz',cap:'En este castillo vivía una familia.'},{art:'prologo:sombra',cap:'Una noche de nieve, El Olvido los separó.'},{cap:'A quien se lleva, nadie lo recuerda.'},{art:'prologo:ocho',cap:'Con él llegaron ocho monstruos.'},{art:'prologo:mago',cap:'Un viejo mago guarda la puerta.'},{cap:'Tiene una luz encendida: el más pequeño aún no ha vuelto.'},{cap:'Vence a los ocho. ¡Que no entren!'}],
  // Los personajes caen en la ficción; las lápidas despiertan recuerdos reales en Oliver.
  arthur:[{art:'caida:normal',who:'abuelo',say:'De esta puerta no pasarás.'},{art:'cae:normal',wait:4.6,fx:[['golpe',.5],['traga',1.9]]},{art:'negro',wait:1.5},{say:'No…',slow:true},{art:'lapidas:1',wait:3.2},{say:'No… Esto no puede estar pasando…',slow:true},{wait:1.8},{say:'¿26 de diciembre? Qué raro…',slow:true},{wait:1.3},{say:'Esa fecha…',slow:true},{wait:3},{art:'heroe:impact',title:['Nuevo héroe','desbloqueado','{padre}']},{who:'padre',say:'El pequeño aún no ha vuelto. Yo guardaré la puerta.',id:'thomas-arrival'},{say:'Ese nombre… También es el de papá.',slow:true}],
  eleanor:[{art:'caida:impact',who:'padre',say:'¡Devuélveme al viejo mago!'},{who:'padre',say:'No pienso dejarlo atrás.'},{art:'cae:impact',wait:4.6,fx:[['golpe',.5],['traga',1.9]]},{art:'negro',wait:1.6},{say:'¡No! También se lo ha llevado…',slow:true},{wait:2},{art:'heroe:rapid',title:['Nuevo héroe','desbloqueado','{madre}']},{who:'madre',say:'Cuidaré la luz hasta que vuelva. No me rendiré.',id:'eleanor-arrival'},{say:'{madre}…',slow:true},{say:'¿Por qué también está el nombre de mamá?',slow:true}],
  family:[{art:'caida:rapid',who:'madre',say:'Aún queda una luz en el castillo.'},{who:'madre',say:'Y no te dejaré entrar.'},{art:'cae:rapid',wait:4.6,fx:[['golpe',.5],['traga',1.9]]},{art:'negro',wait:2},{say:'¿También ella…?',slow:true},{say:'He jugado lo mejor que sabía…',slow:true},{art:'lapidas:3',wait:7.2},{say:'Arthur… Thomas… Eleanor…',slow:true},{wait:1.6},{say:'Las tres tienen la misma fecha.',slow:true},{wait:2},{say:'No… No puede ser esa fecha.',slow:true},{wait:1.6},{say:'Ese día… yo estaba jugando a esto.',slow:true},{wait:1.6},{say:'Esto no puede estar pasando…',slow:true},{wait:2},{say:'Tiene que ser un error.',slow:true},{wait:3}],
  oliver:[{art:'heroe:oliver',title:['Nuevo héroe','desbloqueado','{nene}']},{say:'¿Por qué sale un personaje con mi nombre?',slow:true},{say:'Este no lo había visto nunca…',slow:true},{say:'¿Qué está pasando?',slow:true}],
  me:[{art:'nada',say:'Voy a intentarlo con el escudero.'},{art:'entra',wait:3.4},{art:'llega',who:'abuelo',say:'¡Por fin! Te estábamos esperando, escudero.'},{say:'Es extraño… Casi parece que los oigo.',slow:true},{who:'abuelo',say:'La luz seguía encendida por ti.'}],
  // El accidente y la aceptación se cuentan desde la carcasa; nunca se representan dentro del castillo.
  end:[
   // Vencido El Olvido, ya no hay que defender la puerta: se abre.
   {art:'entra',wait:3},{who:'abuelo',say:'Ya no hay que defenderla, escudero. Ábrela.'},{say:'Llevo mucho tiempo sin abrirla.',slow:true},
   // El farol en la noche: lo que pasó.
   {art:'arbol:noche',wait:3},{say:'Aquella Navidad nos fuimos todos de viaje.',slow:true},{say:'Yo iba jugando a esto.',slow:true},{say:'Nevaba. «Mira qué bonito», me dijo mamá.',slow:true},{say:'Y yo le dije: «Espera un poco».',slow:true},{say:'Quería terminar la partida.',slow:true},{wait:2.8},{say:'Entonces… ocurrió el accidente.',slow:true},{wait:2.5},{say:'Perdí a papá, a mamá y al abuelo.',slow:true},{wait:3},{say:'La partida se quedó a medias.',slow:true},{say:'Y no quise volver a encenderla.',slow:true},{wait:1.6},{say:'Si hubiera dejado de jugar…',slow:true},{wait:2},
   // Los cuatro al amanecer.
   {art:'arbol:alba',wait:3.2},{who:'madre',say:'Solo eras un niño jugando.',slow:true},{wait:2.2},{say:'No fue culpa mía.',slow:true},{wait:1.8},
   {who:'padre',say:'Ya has hecho suficiente, campeón.'},{who:'abuelo',say:'Ya estás en casa. Ya podemos descansar.'},{wait:1.6},
   {say:'Sé que no estáis aquí de verdad.',slow:true},{say:'El juego solo iba de un mago y una muralla.',slow:true},{say:'Lo demás… lo puse yo.',slow:true},{wait:2},
   {say:'Me daba miedo recordaros. Y más miedo, olvidaros.',slow:true},{say:'Pero sigo acordándome de todo.',slow:true},{wait:1.8},
   {who:'abuelo',say:'¿Una última partida?'},{say:'Hoy no, abuelo.',slow:true},{wait:1.4},{who:'madre',say:'Mira qué bonito, cariño.',slow:true},{wait:2},{say:'Ya miro. Ya he terminado, mamá.',slow:true},{art:'arbol:adios',wait:6.5},
   {art:'negro',wait:1.4},{title:['Partida','terminada'],quiet:true,wait:3.6},
   {art:'fin',wait:6.5},
   // Se apaga la consola: queda el cristal negro, caen las lágrimas y después aparece el reflejo.
   {art:'apaga',mute:true,wait:1.7,fx:[['off',.02]]},{art:'reflejo',wait:15.2,fx:[['tear',1.2],['tear',3],['tear',4.4],['tear',5.3]]},{art:'reflejo',hold:true}]
 }
};

/* FRASES DE LA PARTIDA. Cada bloque reparte lo común (tipo, tema, fase…) entre sus filas: [id, evento, texto, lo que cambie].
   La primera fila de cada evento es la que sale antes; las siguientes son variantes. */
(()=>{
 const pack=(base,rows)=>StoryTexts.lines.push(...rows.map(([id,on,text,more])=>({...base,id,on:[].concat(on),text,...more})));

 // ---- TUTORIAL: Oliver aprende con quien juega. Las `coach:show` acompañan a la flecha de coach.js. ----
 pack({cat:'tutorial',novice:true},[
  ['t-boot','console:boot','A ver si todavía funciona…',{where:['splash'],free:true,wait:9,ms:7}],
  ['t-menu','screen:home','A ver… ¿seguirá todo igual?',{where:['menu'],free:true,wait:5,pri:9}],
  ['a1-fin','run:start','Ya me acuerdo. Había que defender la puerta.',{free:true,pri:9}],
  ['t-solo','coach:complete:move','¡Ah, sí! Disparaba él solo.',{free:true,wait:5,pri:8}],
  ['t-rebote','bounce:1','Había olvidado cómo rebotaban las bolas.',{after:['t-solo']}],
  ['t-tres','bounce:3','¡Eso! Así hacía las carambolas.',{after:['t-rebote']}],
  ['t-carta','level:up:first','Mmm… ¿Cuál elijo?',{where:['upgrade'],free:true,wait:6}],
  ['t-runa','rune:lit','¡Se ha encendido!',{after:['t-rebote']}],
  ['t-pleno','rune:all','¡Las he encendido todas!',{free:true,pri:7}],
  ['t-poder','power:cast','¡Ahora recuerdo ese ataque!',{duel:true,free:true,pri:8}],
  ['t-ay','heart:lost','¡Ay! Tengo que tener más cuidado.',{free:true,pri:9,wait:4,duel:true}],
  ['t-cura','heart:gain','¡Justo lo que necesitaba!',{duel:true,free:true}],
  ['t-casi','run:lost','¡Jo! ¡Casi!',{where:['end'],free:true,wait:12,pri:9}],
  ['t-otra','run:again','Ahora sé cómo hacerlo.',{free:true,pri:8}],
  ['t-oro','gold:get','Me acuerdo de las monedas.'],
  ['t-horda','horde','¿Siempre salían tantos juntos?',{free:true}],
  ['t-puerta','door','¡Eh! ¡También entran por los lados!',{free:true}]]);
 pack({cat:'tutorial',novice:false,once:false,rest:0,cool:0,max:99,free:true,duel:true,wait:14,pri:7},[
  ['t-mover','coach:show:move','Ah, sí… se movía así.'],
  ['t-apuntar','coach:show:aim','Recuerdo que había que ponerse encima de ellos.'],
  ['t-muro','coach:show:side','¡Por aquí no pasan las bolas! Voy al otro lado.'],
  ['t-gemas','coach:show:gems','Tengo que recoger esas gemas.'],
  ['t-cadena','coach:show:chain','Cuantos más botes, más duele.'],
  ['t-runas','coach:show:rune','A ver si enciendo todas las runas.'],
  ['t-boton','coach:show:power','Voy a probar ese botón.',{pri:9}],
  ['t-muralla','coach:show:wall','¡No puedo dejar que lleguen arriba!',{pri:8}]]);

 // ---- MENÚS ----
 pack({cat:'reaction',where:['menu'],group:'menu',calm:4,cool:60,rest:0,max:4,wait:5},[
  ['m-boot','console:boot','Qué raro volver a oír ese sonido…',{where:['splash'],act:1,after:['t-boot'],wait:9,free:true}],
  ['m-boot2','console:boot','No recordaba que la música fuera tan buena.',{where:['splash'],act:[1,2],after:['t-boot'],wait:9,free:true}],
  ['m-otros','screen:heroes','¿Siempre había tres personajes?',{act:1,max:2,pri:8}],
  ['a1-sombrero',['hero:pick:normal','screen:heroes@2'],'Me acuerdo de ese sombrero.',{act:1,max:2,pri:6}],
  ['m-ganas','screen:heroes','¡Tengo ganas de probar ese!',{act:[1,2],max:2,pri:4}],
  ['m-favorito','hero:pick','Creo que este es mi favorito.',{act:[1,2,3,6],max:3,pri:4}],
  ['m-martillo','hero:pick:impact','Ese martillo me resulta familiar.',{act:[2,3,6],max:2}],
  ['m-arco','hero:pick:rapid','Me acuerdo de las flechas.',{act:[3,6],max:2}],
  ['m-castillo','screen:shop','¿Esto de mejorar el castillo estaba antes?',{act:[1,2]}],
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
  ['m-cuantos','screen:book','¿Habrá monstruos que no recuerdo?'],
  ['m-nuevo','book:page:new','Este todavía no lo he visto.',{max:3}],
  ['m-ese','book:page:known','¡Me acuerdo de ese!',{max:3}],
  ['m-triste','screen:graves:some','Qué sitio más triste.',{max:2}],
  ['m-perdidos','screen:graves:some','Qué raro que guarde las lápidas de las partidas.',{act:[1,2],max:2}],
  ['m-aguantar','screen:graves:some','Esta vez intentaré aguantar más.'],
  ['m-vacio','screen:graves:none','Aquí no hay nadie. Mejor.',{max:2}],
  ['m-premios','screen:trophies','Voy a conseguir todos.'],
  ['m-costado','screen:trophies:some','¡Este me ha costado mucho!',{after:['m-premios']}],
  ['m-guia','screen:guide','El abuelo me enseñó a jugar sin instrucciones.',{act:1,max:1}]]);
 pack({cat:'memory',where:['menu']},[
  ['m-arthur',['hero:pick:normal','screen:heroes','screen:home@3'],'{abuelo}… Se llama como mi abuelo.',{act:1,pri:8,after:['w1-regalo'],free:true}],
  ]);

 // ---- PIEZAS DEL TABLERO ----
 pack({cat:'reaction',group:'peg',calm:35,cool:240,rest:3,pri:3,max:4},[
  ['p-tambor','peg:bumper','¡Vaya rebote!'],['p-tambor2','peg:bumper','¡Boing!'],
  ['p-portal','peg:teleport','¿Dónde ha ido mi bola?',{pri:5}],['p-portal2','peg:teleport','¡Ha salido por el otro lado!',{pri:5}],
  ['p-bomba','peg:see:blastpeg','A ver qué pasa si le doy…',{pri:7,max:1,wait:12}],['p-bomba2','peg:blastpeg','¡Ah! Me acuerdo de esa explosión.',{pri:5}],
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
  ['p-guante','peg:bankpeg','¡Toma puñetazo!'],
  ['p-flecha','peg:deflect','¡La flecha la ha mandado para allá!']]);

 // ---- ENEMIGOS: por familia al llegar, y por lo que hacen ----
 pack({cat:'reaction',group:'enemy',calm:40,cool:300,rest:3,max:4},[
  ['e-slime','enemy:new:SLIMES','Siempre me hacía gracia esa gelatina.'],['e-slime2','enemy:new:SLIMES','¿De qué sabor será el verde?'],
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
  ['e-orco','enemy:new:ORCOS','¡Qué grande!'],['e-orco2','enemy:new:ORCOS','Ese desayuna piedras.'],
  ['e-golem','enemy:new:GÓLEMS','¿Cuántas veces tengo que darle?'],['e-golem2','enemy:new:GÓLEMS','¡Está hecho de pared!'],
  ['e-tortuga2','enemy:new:TORTUGAS','Esa no tiene ninguna prisa.'],['e-tortuga','enemy:act:turtle','¡Sal de tu caparazón!',{pri:7}],
  ['e-salama2','enemy:new:SALAMANDRAS','¡Una lagartija de fuego!'],['e-salama','enemy:act:lizard','¡Está quemándolo todo!',{pri:7}],
  ['e-pingu','enemy:new:PINGÜINOS','¡Qué mono!'],['e-pingu2','enemy:act:penguin','¡Eh! ¡No tan mono!',{pri:8,calm:3,after:['e-pingu']}],
  ['e-nieve2','enemy:new:MUÑECOS','¿Quién le ha puesto esa nariz?'],['e-nieve','enemy:act:snowman','¡Está creciendo!',{pri:7}],
  ['e-caballo2','enemy:new:CABALLEROS','¿Cómo ve algo con ese casco?'],['e-caballo','enemy:act:shield','¡No puedo atravesar su escudo!',{pri:7}],
  ['e-mago','enemy:new:MAGOS','¡Yo también tengo magia!'],['e-mago2','enemy:act:artillery','¡Eso no vale!',{pri:6}],
  ['a1-grande','enemy:big','¿Cómo voy a matar a ese?',{act:1,max:2}],
  ['e-ladron','enemy:act:thief','¡Eh! ¡Esa gema era mía!',{pri:6}],
  ['e-sabot','enemy:act:saboteur','¡Me ha estropeado una pieza!',{pri:6}],
  ['e-cerca','danger','¡Fuera de mi castillo!',{pri:7,after:['t-muralla']}],
  ['e-cerca2','danger','¡Que llegan, que llegan!',{pri:7,after:['t-muralla']}],
  ['a1-toma','kills:3','¡Toma!',{pri:4}],['e-tres','kills:3','¡Tres de golpe!',{pri:4}],
  ['a1-combo','combo','¡Eso ha sido una buena carambola!',{pri:4}]]);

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
  ['r-evo','power:evolve','¿Esto se podía hacer antes?',{group:'loot',calm:4,where:['chest'],pri:9}],
  ['r-cofre','chest:open','¡Algo bueno, por favor!',{group:'loot',calm:4,where:['chest'],pri:6}],['r-cofre2','chest:open','Me había olvidado de ese sonido.',{group:'loot',calm:4,where:['chest'],pri:6}],
  ['r-altar','relic:see','¡Que salga algo chulo!',{group:'loot',calm:4,where:['relic'],pri:6}],['r-quedar','relic:get','Me la voy a quedar.',{group:'loot',calm:4,pri:6}],['r-dos','relic:both','¡Dos! ¡Qué suerte!',{group:'loot',calm:4,where:['relic','play'],pri:9}],
  ['r-mision','mission:complete','¡Una menos!',{group:'loot',calm:4,pri:6,wait:4}],
  ['r-trofeo','trophy:get','¡Me han dado un premio!',{group:'loot',calm:4,pri:6,wait:8,where:['play','menu','end','chest']}],
  ['r-brilla','power:ready','¡Ya brilla otra vez!',{group:'power',calm:70,after:['t-poder'],wait:2}]]);
 pack({cat:'reaction',group:'power',calm:50,cool:120,rest:1,max:5,pri:7,wait:4,after:['t-poder'],duel:true,free:true},[
  ['r-bum','power:cast:normal','El abuelo me enseñó ese ataque.'],['r-martillo','power:cast:impact','¡Menudo martillazo!'],['r-flechas','power:cast:rapid','Hay que apuntar con calma.'],
  ['r-pleno','rune:all','¡Toma! ¡Todas encendidas!',{group:'peg',after:['t-pleno'],duel:false,pri:6}]]);
 pack({cat:'reaction',group:'heart',calm:20,cool:60,rest:1,max:6,duel:true,free:true,wait:4,pri:7},[
  ['r-duele','heart:lost','¡Eh, eso duele!',{act:1,after:['t-ay']}],['r-vale','heart:lost','No recordaba que hiciera eso.',{after:['t-ay']}],['r-cura','heart:gain','¡Uf! Mucho mejor.',{after:['t-cura']}]]);
 pack({cat:'reaction',group:'end',where:['end'],calm:0,cool:20,rest:2,max:6,free:true,wait:12},[
  ['r-record','record:break','¡Un nuevo récord! ¿Dónde se guarda?',{pri:9,rest:1}],
  ['a1-jo','run:lost','Uf… Antes no me rendía tan rápido.',{act:1,after:['t-casi']}],['a1-una','run:lost','Una más.',{act:[1,2],after:['a1-jo']}],['r-listo','run:lost','Creo que estoy mejorando.',{after:['t-casi']}]]);

 // ---- JEFES: llegada, truco (cuando pasa de verdad en el combate) y victoria ----
 pack({cat:'reaction',group:'boss',calm:0,cool:40,rest:2,max:5,duel:true,free:true,wait:8,pri:8},[
  ['b-tar2','boss:weakness:tar','¡Tengo que eliminar a sus crías!'],['b-tree2','boss:weakness:tree','¡Tengo que darle a las runas!'],
  ['b-split2','boss:weakness:split','¡Primero los huevos!'],['b-lich2','boss:weakness:lich','¿Cuál será el verdadero?'],
  ['b-breaker2','boss:weakness:breaker','¡Tengo que apartarme!'],['b-lava2','boss:weakness:lava','¡Su armadura se está rompiendo!'],
  ['b-frost2','boss:weakness:frost','¡Tengo que darle en la boca!'],['b-yeti2','boss:weakness:yeti','¡Tengo que romper su bola!'],
  ['a1-enorme','boss:enter','¿Siempre era así de grande?',{pri:5}],['b-otra','boss:enter','¡Otra vez tú!',{pri:5}],['b-listo','boss:enter','Este ya me lo sé.',{pri:5}],
  ['b-ahora','boss:open','¡Ahora, ahora!',{calm:35,pri:5}],['b-dale','boss:open','¡Dale fuerte!',{calm:35,pri:5}],
  ['b-segunda','boss:turn','No recordaba que tuviera otra fase.',{calm:10}],['b-queda','boss:turn','¿Todavía le queda más?',{calm:10}]]);
 pack({cat:'reaction',group:'beat',calm:0,cool:0,rest:0,max:4,duel:true,free:true,wait:8,rank:3.5,pri:9,where:['play','relic','chest','upgrade']},[
  ['b-tar3','boss:beat:tar','¡Le he convertido en puré!'],['b-tree3','boss:beat:tree','Adiós, señor árbol.'],['b-split3','boss:beat:split','Espero que no tenga más hijos.'],
  ['b-lich3','boss:beat:lich','¡Ya no puedes esconderte!'],['b-breaker3','boss:beat:breaker','¡Menudo cabezazo!'],['b-lava3','boss:beat:lava','Uf… Qué calor.'],
  ['b-frost3','boss:beat:frost','¡He ganado a un dragón!'],['b-yeti3','boss:beat:yeti','¡Guerra de bolas de nieve!']]);

 // ---- Thomas y Eleanor: voces propias dentro del mundo fantástico, también al rejugar después del final. ----
 // Reacciones cortas, ligadas a lo que acaba de suceder; no bloquean los controles.
 pack({cat:'reaction',act:[2,6],hero:'impact',kind:'in',who:'padre',group:'voice-thomas',calm:12,cool:110,rest:1,max:4,free:true,wait:7,rank:1.8,pri:7,duel:true},[
  ['th-v-ready','run:start','¡El castillo sigue en pie! Vamos al lío.'],
  ['th-v-start2','run:again','¡Otra ronda! Esta vez no pasarán.'],
  ['th-v-horde','horde','¡Que vengan! Mi martillo no sabe rendirse.'],
  ['th-v-door','door','¡Por aquí no pasa ni una mosca!'],
  ['th-v-small','enemy:big','¡Grande, sí! Pero no más que mi martillo.'],
  ['th-v-rough','danger','¡Atrás! Esta muralla es mi responsabilidad.',{pri:9}],
  ['th-v-readyhammer','power:ready','Mi viejo martillo pide conversación.'],
  ['th-v-hammer','power:cast:impact','¡Esto es lo que yo llamo llamar a la puerta!',{pri:9}],
  ['th-v-combo','combo','¡Ja! Todavía tengo buen brazo.'],
  ['th-v-kills','kills:3','¡Tres de un golpe! Ahí queda eso.'],
  ['th-v-hurt','heart:lost','¡Bah! Apenas me ha despeinado la barba.',{pri:9}],
  ['th-v-heal','heart:gain','¡Como nuevo! Bueno, casi.'],
  ['th-v-boss','boss:enter','Menuda bestia. Le falta un buen martillazo.'],
  ['th-v-bossnew','boss:new','¡Tú y yo vamos a hablar de cerca!'],
  ['th-v-opening','boss:open','¡Ahora sí! Al hierro mientras está caliente.',{pri:9}],
  ['th-v-win','boss:beat','¡La muralla aguanta! Y mis rodillas también.',{pri:9,rank:3.6}],
  ['th-v-crypt','world:enter:1','¿Quién ha apagado todas las antorchas?'],
  ['th-v-lava','world:enter:2','¡Uf! Aquí hasta el martillo suda.'],
  ['th-v-snow','world:enter:3','¡Se me está congelando la barba!'],
  ['th-v-lose','run:lost','Caerse no es rendirse. Volveré.',{where:['end'],wait:12,pri:9}]
 ]);
 pack({cat:'reaction',act:[3,6],hero:'rapid',kind:'in',who:'madre',group:'voice-eleanor',calm:12,cool:110,rest:1,max:4,free:true,wait:7,rank:1.8,pri:7,duel:true},[
  ['el-v-ready','run:start','Arco listo. Que nadie se quede atrás.'],
  ['el-v-start2','run:again','Respira. Siempre se puede empezar de nuevo.'],
  ['el-v-horde','horde','Uno cada vez. La calma es nuestra aliada.'],
  ['el-v-door','door','¡Ojo a los flancos! No dejemos pasar a nadie.'],
  ['el-v-big','enemy:big','Cuanto más grande, más fácil acertar.'],
  ['el-v-danger','danger','La puerta resistirá. No cederé terreno.',{pri:9}],
  ['el-v-readybow','power:ready','Una flecha, un respiro. Ahora.'],
  ['el-v-arrows','power:cast:rapid','¡Que llueva sobre ellos!',{pri:9}],
  ['el-v-combo','combo','Así me gusta. Cada flecha tiene su destino.'],
  ['el-v-kills','kills:3','Tres aciertos. La paciencia da fruto.'],
  ['el-v-hurt','heart:lost','Duele, sí. Pero todavía puedo tensar el arco.',{pri:9}],
  ['el-v-heal','heart:gain','Qué alivio. Sigamos adelante.'],
  ['el-v-boss','boss:enter','Todo enemigo tiene un punto débil.'],
  ['el-v-bossnew','boss:new','No importa lo grande que seas. No pasarás.'],
  ['el-v-opening','boss:open','Es el momento. Sin prisas, sin miedo.',{pri:9}],
  ['el-v-win','boss:beat','Una amenaza menos. El castillo sigue a salvo.',{pri:9,rank:3.6}],
  ['el-v-crypt','world:enter:1','La oscuridad no decide nuestro camino.'],
  ['el-v-lava','world:enter:2','Con cuidado. Hasta las piedras arden.'],
  ['el-v-snow','world:enter:3','Qué silencio… Hasta el viento parece esperar.'],
  ['el-v-lose','run:lost','Descansa un momento. Aún queda esperanza.',{where:['end'],wait:12,pri:9}]
 ]);

 // ---- 5. Los héroes hablan en el LCD; el niño comenta desde fuera. ----
 pack({cat:'reaction',act:5,kind:'in',group:'kin',calm:14,cool:200,rest:1,max:3},[
  ['k-listo','run:start','¿Listo, {nene}?',{who:'abuelo',free:true,after:['a5-bosque']}],
  
  ['k-cuidado','heart:lost','¡Cuidado, cariño!',{who:'madre',duel:true,free:true,wait:4,pri:8}],
  ['k-arriba','heart:lost','Arriba, campeón. No pasa nada.',{who:'padre',duel:true,free:true,wait:4,pri:7}],
  ['k-mejor','heart:gain','Así me gusta.',{who:'madre'}],
  ['k-lista','power:ready','¿Estáis preparados?',{kind:'out',who:'nene'}],
  ['k-juntos','power:cast','¡Ahora, todos a la vez!',{who:'padre',free:true,duel:true,pri:7}],
  
  ['k-cuento','boss:enter','Este ya te lo sabes.',{who:'abuelo',free:true,duel:true,pri:7}],
  ['k-detras','boss:enter','¡Quédate detrás de mí! Bueno, delante.',{who:'padre',free:true,duel:true,pri:7}],
  ['k-miedo','boss:enter','Ya no me da miedo.',{kind:'out',who:'nene',free:true,duel:true,pri:7}],
  ['k-chico','boss:beat','¡Así se hace!',{who:'padre',free:true,duel:true,wait:5,pri:9,calm:0}],
  
  ['k-solo','boss:beat','¡Lo has hecho tú solo!',{who:'madre',free:true,duel:true,wait:5,pri:9,calm:0}],
  ['k-arana','enemy:new:ARAÑAS','A mí tampoco me gustan las arañas.',{who:'padre'}],
  ['k-abeja','enemy:new:ABEJAS','Tú quieto, y no te picará.',{who:'madre'}],
  ['k-seta','enemy:new:SETAS','Esas setas, ni tocarlas.',{who:'abuelo'}],
  ['k-pingu','enemy:new:PINGÜINOS','¡Ay, qué monos!',{who:'madre'}],
  
  
  ['k-oro','event:start:lluvia','¡Coge, coge, que es gratis!',{who:'padre',free:true}],
  ['k-duende','event:start:duende','¡Ese es mío!',{kind:'out',who:'nene',free:true}],
  ['k-runas','rune:all','¡Las has encendido todas!',{who:'abuelo'}],
  ['k-punto','bounce:3','¡Vaya puntería, hijo!',{who:'padre'}]]);


 // ---- Cosas suyas, al acabar la partida (suceso `lull`), de una en una. Nada de su familia. ----
 const calmly=(act,rows,more={})=>pack({cat:'memory',act,where:act===5?['play']:['end'],...more},rows.map(([id,from,text,m],i)=>[id,'lull'+(from>1?'@'+from:''),text,{pri:4-i*.01,...m}]));
 calmly(1,[
  ['w1-nueve',2,'Tengo nueve años. Bueno, casi diez.',{late:true}],
  ['w1-pilas',3,'Que no se acaben las pilas, que no se acaben…',{late:true}],
  ['w1-cama',4,'Antes me dejaban una partida más antes de dormir.',{late:true}],
  ['w1-ensenar',5,'¡Voy a intentar superar mi récord!']]);
 calmly(5,[['w5-aqui',2,'Aquí se está bien.']],{kind:'out'});
 // ---- Thomas: la primera vez que juega con él. ----
 pack({cat:'reaction',act:[2,3],hero:'impact',once:true,free:true,wait:12,pri:9},[
  ['a2-fuerte',['bounce:3','kills:3'],'Este es mucho más fuerte.'],
  ['a2-gusta',['combo','boss:beat'],'¡Creo que se me da mejor este personaje!',{after:['a2-fuerte']}]]);
 // ---- Lo suyo de siempre: frases de jugar. ----
 pack({cat:'reaction',group:'enemy',calm:40,cool:300,rest:2,max:5,pri:3},[
  ['e-bien','kills:3','¡Todavía me acuerdo de ese truco!'],['e-yaesta','combo','Antes me reía mucho con esto.'],['e-otra','bounce:3','No se me ha olvidado del todo.',{after:['t-tres']}]]);

 // ---- Recuerdos y dudas del jugador real: se despiertan por lo que ve y oye. ----
 pack({cat:'memory',kind:'out',where:['play'],once:true,pri:8,fresh:100},[
  ['mem-melodia','run:start','Hacía mucho que no tarareaba esta canción.',{act:1,after:['w1-regalo'],pri:9}],
  ['mem-vuelta','run:again','Antes podía pasarme horas con este juego.',{act:1}],
  ['mem-tablero',['peg:see:teleport','peg:see:magnet'],'¿Esto estaba en el juego antes?',{act:[1,2,3,5],pri:9}],
  ['mem-castle','world:enter:0','Creo que el castillo era así… sí.',{act:1}],
  ['mem-crypt','world:enter:1','Esta parte me daba miedo de pequeño.',{act:[1,2]}],
  ['mem-abuelo','power:cast:normal','El abuelo me enseñó a ir despacio.',{act:1}],
  ['mem-abuelo-win','boss:beat','¡Ya me acuerdo de cómo se vencía a este jefe!',{act:1}],
  ['mem-arthur-2','run:again','A ver si ahora consigo llegar más lejos.',{act:2}],
  ['mem-padre-start','run:start','Este guerrero me hace gracia.',{act:2,hero:'impact'}],
  ['mem-padre-hurt','heart:lost','Papá me enseñó que perder también es aprender.',{act:2,hero:'impact'}],
  ['mem-padre-joke','combo','Ese golpe suena como un trueno.',{act:2,hero:'impact'}],
  ['mem-padre-win','boss:beat','¡Nunca había vencido a tantos jefes!',{act:2,hero:'impact'}],
  ['mem-lava','world:enter:2','No recuerdo haber visto este sitio antes.',{act:[1,2,3],pri:9}],
  ['mem-madre-start','run:start','¿El arco siempre funcionaba así?',{act:3,hero:'rapid'}],
  ['mem-madre-power','power:cast:rapid','Con este personaje hay que tener más paciencia.',{act:3,hero:'rapid'}],
  ['mem-madre-hurt','heart:lost','Respirar… y volver a apuntar.',{act:3,hero:'rapid'}],
  ['mem-madre-win','boss:beat','¡Ya voy pillándole el truco al arco!',{act:3,hero:'rapid'}],
  ['mem-sounds','power:ready','Ese sonido… me trae tantos recuerdos.',{act:[2,3,5]}],
  ['mem-oliver-win','boss:beat','Antes solo quería ganar. Ahora no sé…',{act:5}],
  ['mem-last','run:again','Esta vez quiero terminarlo, aunque me dé miedo.',{act:5}],
  ['mem-after','run:start','Ahora puedo recordarles y disfrutar del juego.',{act:6}]
 ]);

 // ---- 6. Después del final. ----
 pack({cat:'memory',act:6},[
  ['z-hola','run:start','Qué bien volver a jugar sin miedo.',{where:['play']}],
  
  ]);
})();





/* El mismo reloj de escritura para el LCD y los bocadillos. Puntuación y silencios no dependen de la tasa de FPS. */
const StoryTiming=(()=>{
 const cache=new Map();
 function timeline(t,slow=false,stop=false){
  const key=JSON.stringify([t,slow,stop]);if(cache.has(key))return cache.get(key);
  let at=0;const marks=[];for(let i=0;i<t.length;i++){at+=slow?.055:stop?.029:.018;marks.push(at);const c=t[i];
   if(c==='…')at+=slow?.66:.24;else if(c==='.'&&t[i+1]!==' ')at+=0;else if('.!?'.includes(c))at+=slow?.36:.12;else if(',;:'.includes(c))at+=slow?.18:.06;}
  const result={marks,duration:at};if(cache.size>512)cache.clear();cache.set(key,result);return result
 }
 function shown(t,elapsed,slow=false,stop=false){const {marks}=timeline(t,slow,stop);let lo=0,hi=marks.length;while(lo<hi){const m=(lo+hi)>>1;if(marks[m]<=elapsed)lo=m+1;else hi=m}return lo}
 return {timeline,shown};
})();

