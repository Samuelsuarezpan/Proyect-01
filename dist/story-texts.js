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
    ms     segundos en pantalla; sin poner nada, según el largo

   Eventos: run:start · run:lost · shot · combo · hero:see · hero:pick:<héroe> · enemy:new:<tipo> · enemy:big · menu
    world:enter:<0-3> · boss:appear:<jefe> · boss:down:<jefe> · relic:get:<reliquia> · heart:lost · castle:grow:<nivel> */
const StoryTexts={
 title:'One More Game',
 names:{nene:'Oliver',abuelo:'Arthur',padre:'Thomas',madre:'Eleanor'},
 // Nombre que se lee en «Elige héroe». Vacío = no sale.
 heroes:{normal:'{abuelo}',impact:'{padre}',rapid:'{madre}',oliver:'9 años'},
 console:{maker:'ECHO SYSTEMS',model:'MODEL PS-88',founded:1982,year:1988,motto:'Nothing is ever truly lost.'},
 // gap: segundos entre frases · perRun: frases por partida · stops: cuántas pueden parar el juego (por acto) · first: espera al empezar
 pace:{gap:30,perRun:3,stops:{1:1,2:1,3:2,4:2,5:2},first:6,queue:6},
 // Frases que hay que haber visto antes de cada capítulo. Si falta alguna, se cuenta justo antes.
 clues:{end:['fin-abuelo','fin-padre','fin-madre'],arthur:['a1-arthur','a1-parecido'],family:['a3-eleanor','a3-f1','a3-f2','a3-f3','a3-f4','a3-f5','a3-f6']},
 lines:[
  // ---- 1. La infancia y las primeras coincidencias. Nada de muertes, accidente ni ECHO Systems. ----
  {id:'a1-fin',act:1,on:['run:start'],text:'¡Por fin puedo jugar!',pri:9},
  {id:'a1-toma',act:1,on:['shot'],text:'¡Toma!',pri:4,after:['a1-fin']},
  {id:'a1-combo',act:1,on:['combo'],text:'¡Eso ha sido increíble!'},
  {id:'a1-grande',act:1,on:['enemy:big'],text:'¿Cómo voy a matar a ese?'},
  {id:'a1-jo',act:1,on:['run:lost'],text:'¡Jo! Otra vez.'},
  {id:'a1-enorme',act:1,on:['boss:appear'],text:'¡Es enorme!',pri:8,now:true},
  {id:'a1-logre',act:1,on:['boss:down'],text:'¡Lo conseguí!',pri:7},
  {id:'a1-sombrero',act:1,on:['hero:see','run:start@2'],text:'Me gusta su sombrero.',pri:6},
  {id:'a1-arthur',act:1,stop:true,on:['hero:see','run:start@2'],text:'{abuelo}… Se llama como mi abuelo.',pri:8,after:['a1-fin']},
  {id:'a1-una',act:1,on:['run:start@3'],text:'Una partida más.',pri:6},
  {id:'a1-arbol',act:1,on:['world:enter:0@3'],text:'Ese árbol me suena.',pri:7,world:0,after:['a1-arthur']},
  {id:'a1-parecido',act:1,stop:true,on:['run:start@4','boss:appear:tree'],text:'Mi abuelo y yo íbamos a uno parecido.',pri:8,after:['a1-arbol']},
  {id:'a1-ramas',act:1,stop:true,on:['run:start@5','boss:down:tree'],text:'Me contaba historias debajo de sus ramas.',pri:7,after:['a1-parecido']},
  {id:'a1-historias',act:1,stop:true,on:['run:start@6'],text:'El abuelo me dijo que siempre estaría dentro de sus historias.',pri:7,after:['a1-ramas'],hero:'normal'},
  {id:'a1-dragon',act:1,on:['boss:appear:frost'],text:'¡Es el dragón de las historias del abuelo!',pri:9,now:true,late:true,after:['a1-arthur']},
  {id:'a1-memoria',act:1,on:['boss:down:frost','run:start'],text:'Me sabía esa historia de memoria.',pri:6,late:true,after:['a1-dragon']},
  {id:'a1-reliquia',act:1,on:['relic:get@3'],text:'Creo que tenemos algo parecido.',late:true},
  {id:'a1-casa',act:1,on:['castle:grow'],text:'Me recuerda a nuestra casa.',late:true},

  // ---- 2. El refugio: el abuelo ha muerto y Oliver juega para tenerlo cerca. Llega Thomas. ----
  {id:'a2-hola',act:2,on:['run:start'],text:'Hola, abuelo.',pri:8,hero:'normal'},
  {id:'a2-ganar',act:2,on:['world:enter:1','run:start'],text:'Hoy vamos a ganar.',hero:'normal',after:['a2-hola']},
  {id:'a2-vuelto',act:2,on:['run:start'],text:'He vuelto.',pri:7,hero:'normal',after:['a2-ganar']},
  {id:'a2-vayas',act:2,on:['heart:lost'],text:'No te vayas todavía.',pri:6,hero:'normal',after:['a2-hola']},
  {id:'a2-cuento',act:2,on:['run:start','boss:down'],text:'¿Me cuentas otra historia?',hero:'normal',after:['a2-hola']},
  {id:'a2-thomas',act:2,stop:true,on:['hero:see','hero:pick:impact','run:start'],text:'¡Se llama como mi padre!',pri:9,hero:'impact'},
  {id:'a2-martillo',act:2,stop:true,on:['run:start','boss:down'],text:'Papá también tiene un martillo enorme.',pri:7,after:['a2-thomas']},
  {id:'a2-arreglar',act:2,on:['castle:grow','world:enter:1','run:start'],text:'Siempre está arreglando cosas.',pri:6,after:['a2-martillo']},
  {id:'a2-hacer',act:2,on:['heart:lost','run:start'],text:'Papá siempre sabía qué hacer.',hero:'impact',after:['a2-arreglar']},
  {id:'a2-parece',act:2,on:['castle:grow'],text:'Cada vez se parece más a nuestra casa.',late:true,after:['a1-casa']},
  {id:'a2-cuarto',act:2,on:['boss:down'],text:'Voy a construir una habitación para ti, abuelo.',pri:6},
  {id:'a2-nevaba',act:2,stop:true,on:['world:enter:3'],text:'Aquel día también nevaba.',pri:8,world:3,late:true},
  {id:'a2-fuego',act:2,on:['world:enter:2'],text:'No me gusta el fuego.',pri:7,world:2,late:true},
  {id:'a2-perderos',act:2,on:['run:lost'],text:'No quiero perderos.',late:true},
  {id:'a2-solo',act:2,on:['run:start'],text:'Solo una más.',pri:4,late:true,after:['a2-martillo']},

  // ---- 3. Eleanor y los últimos recuerdos: el viaje, la nieve y el ruido. ----
  {id:'a3-eleanor',act:3,stop:true,on:['hero:see','hero:pick:rapid','run:start'],text:'{madre}… Como mamá.',pri:9,hero:'rapid'},
  {id:'a3-colgante',act:3,stop:true,on:['run:start','relic:get','world:enter:1'],text:'Hasta tiene su colgante.',pri:8,hero:'rapid',after:['a3-eleanor']},
  {id:'a3-raro',act:3,on:['run:start','boss:down'],text:'Qué raro.',pri:7,after:['a3-colgante']},
  {id:'a3-tarde',act:3,on:['run:start','heart:lost'],text:'Mamá nunca me dejaba jugar tan tarde.',hero:'rapid',after:['a3-eleanor']},
  {id:'a3-juntos',act:3,on:['menu'],text:'Aquí estamos todos juntos.',after:['a3-eleanor']},
  {id:'a3-f1',act:3,stop:true,on:['run:start','world:enter','boss:down'],text:'Mamá me dijo que mirase por la ventana.',pri:7,hero:'rapid',after:['a3-colgante']},
  {id:'a3-f2',act:3,stop:true,on:['run:start','world:enter','boss:down'],text:'Estaba nevando mucho.',pri:7,hero:'rapid',after:['a3-f1']},
  {id:'a3-f3',act:3,stop:true,on:['run:start','world:enter','boss:down'],text:'Yo estaba jugando.',pri:7,hero:'rapid',after:['a3-f2']},
  {id:'a3-f4',act:3,stop:true,on:['run:start','world:enter','boss:down'],text:'No quería apagar la consola.',pri:7,hero:'rapid',after:['a3-f3']},
  {id:'a3-f5',act:3,stop:true,on:['run:start','world:enter','boss:down'],text:'Recuerdo un ruido muy fuerte.',pri:7,hero:'rapid',after:['a3-f4']},
  {id:'a3-f6',act:3,stop:true,on:['run:start','world:enter','boss:down'],text:'Después todo se quedó en silencio.',pri:7,hero:'rapid',after:['a3-f5']},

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
  arthur:[{art:'lapidas:1',wait:4.5},{say:'Abuelo…'},{say:'Esa es tu lápida.'},{say:'La misma que está en el cementerio.'},{say:'Te echo mucho de menos.'},{wait:1.6},{art:'heroe:impact',title:['NEW HERO','UNLOCKED','{padre}']}],
  photo:[{art:'foto',title:['','','RECUERDO'],wait:2.2},{say:'Fue nuestra última Navidad todos juntos.'}],
  eleanor:[{art:'heroe:rapid',title:['NEW HERO','UNLOCKED','{madre}']}],
  family:[{art:'lapidas:3',wait:9},{say:'No…'},{say:'No quiero volver a recordar ese día.'},{say:'Por favor.'},{say:'Podemos seguir jugando, ¿verdad?'}],
  oliver:[{art:'nada',wait:1.2},{say:'¿Hay otro personaje?'},{say:'No lo había visto antes.'},{light:true,wait:1.6},{say:'Espera…'},{say:'Ese soy yo.'},{art:'heroe:oliver',title:['NEW HERO','UNLOCKED','{nene}']}],
  me:[{art:'nada',say:'Ahora me toca a mí.'},{art:'entra',wait:3.4}],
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
