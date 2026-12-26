/* TEXTOS DE LA HISTORIA. Aquí se cambian nombres, ritmo y frases; la lógica está en narrative.js.
   En las frases, {nene} {abuelo} {padre} {madre} se cambian por los nombres de abajo.

   Cada frase:
    id     único; no lo cambies después de publicarlo o volverá a salir
    phase  1 Curiosidad · 2 Recuerdos · 3 Inquietud · 4 Negación · 5 Revelación
    on     qué la despierta: 'evento', 'evento:detalle' o 'evento@N' (solo desde la partida N). Vale con uno
    text   lo que dice (hasta unas 60 letras). Si para el juego, puede ser una lista: ['una','otra'] y se pasa tocando
    stop   true = para el juego hasta que se toca la pantalla. Sin poner nada, sale mientras se juega y se va sola
    who    quién habla; sin poner nada, el niño
    pri    prioridad de 1 a 9; sin poner nada, 5
    after  frases que tienen que haberse visto antes
    world  solo se enseña en ese mundo: 0 Bosque, 1 Cripta, 2 Volcán, 3 Cumbre

   Eventos: run:start · run:lost · hero:see · hero:pick:<héroe> · hero:unlock:<héroe> · enemy:new:<tipo> · world:enter:<0-3>
    boss:appear:<jefe> · boss:down:<jefe> · relic:get:<reliquia> · heart:lost · grave:visit · castle:grow:<nivel>
   Las de jefes se dicen al acabar el combate, nunca en medio: escríbelas en pasado. */
const StoryTexts={
 names:{nene:'Oliver',abuelo:'Arthur',padre:'Thomas',madre:'Eleanor'},
 // Nombre que se lee en «Elige héroe». Vacío = no sale.
 heroes:{normal:'{abuelo}',impact:'{padre}',rapid:'{madre}'},
 console:{maker:'ECHO SYSTEMS',model:'MODEL PS-88',founded:1982,year:1988,motto:'Nothing is ever truly lost.'},
 pace:{gap:30,perRun:3,stops:1,first:6,queue:6},
 // gap: segundos entre frases · perRun: frases por partida · stops: cuántas de ellas pueden parar el juego · first: espera al empezar
 // Última fase abierta. Las siguientes ya tienen sitio, pero no salen hasta subir este número.
 lastPhase:2,
 // Qué hace falta para entrar en cada fase: partidas jugadas, frases vistas de la anterior y pistas concretas.
 phases:{2:{runs:5,seen:6,clues:['f1-abuelo','f1-martillo']},3:{runs:11,seen:7,clues:['f2-arreglar','f2-bosque','f2-dragones','f2-madre']},4:{runs:18,seen:5,clues:['f3-nombre']},5:{runs:25,seen:5,clues:['f4-apagar','f4-perdon']}},
 lines:[
  {id:'f1-chulo',phase:1,on:['run:start'],text:'¡Qué chulo!',pri:9},
  {id:'f1-abuelo',stop:true,phase:1,on:['hero:see','run:start@2'],text:'{abuelo}… ¡Se llama igual que mi abuelo!',pri:8,after:['f1-chulo']},
  {id:'f1-martillo',stop:true,phase:1,on:['hero:see','hero:pick:impact','hero:unlock:impact','run:start@3'],text:'Mi padre tenía un martillo como ese.',pri:7,after:['f1-abuelo']},
  {id:'f1-favorito',phase:1,on:['hero:pick'],text:'Creo que este es mi favorito.'},
  {id:'f1-nuevo',phase:1,on:['hero:unlock'],text:'¡Uno nuevo! Lo quiero probar ya.'},
  {id:'f1-arbol',phase:1,on:['boss:appear:tree','run:start@4'],text:'Ese árbol me suena.',pri:6},
  {id:'f1-enorme',phase:1,on:['boss:appear'],text:'¡Ese monstruo era enorme!'},
  {id:'f1-solo',phase:1,on:['boss:down'],text:'¡Toma! ¡Y lo he hecho yo solo!',pri:6},
  {id:'f1-lobos',phase:1,on:['enemy:new:wolf'],text:'¡Lobos! ¡Que vienen!',pri:4},
  {id:'f1-uf',phase:1,on:['heart:lost'],text:'¡Uf! Por poco.'},
  {id:'f1-otra',phase:1,on:['run:lost'],text:'Otra. Esta vez sí que puedo.'},
  {id:'f1-tesoro',phase:1,on:['relic:get'],text:'¡Un tesoro! Este me lo guardo.'},
  {id:'f1-oscuro',phase:1,on:['world:enter:1'],text:'Qué oscuro está esto…',world:1},
  {id:'f1-castillo',phase:1,on:['castle:grow'],text:'¡Hala! Mi castillo ha crecido.'},
  {id:'f1-tumbas',phase:1,on:['grave:visit'],text:'Esto da un poco de miedo.'},

  {id:'f2-regalo',stop:true,phase:2,on:['run:start'],text:['Esta consola me la regaló el abuelo.','Dijo que la cuidara mucho.'],pri:8},
  {id:'f2-dragones',phase:2,on:['boss:appear:frost','enemy:new:lizard','run:start@7'],text:'Mi abuelo me contaba historias sobre dragones.',pri:7,after:['f2-regalo']},
  {id:'f2-arreglar',stop:true,phase:2,on:['castle:grow','hero:pick:impact','run:start@6'],text:'Papá siempre decía que podía arreglar cualquier cosa.',pri:6},
  {id:'f2-bosque',phase:2,on:['world:enter:0'],text:'Me recuerda al bosque donde íbamos juntos.',pri:5,world:0,after:['f2-regalo']},
  {id:'f2-madre',stop:true,phase:2,on:['hero:see','hero:pick:rapid','run:start@8'],text:'{madre}… Así se llama mamá.',pri:7,after:['f2-regalo']},
  {id:'f2-colgante',stop:true,phase:2,on:['relic:get:talisman','relic:get@9'],text:'Mamá tenía un colgante igual.',pri:7},
  {id:'f2-setas',phase:2,on:['enemy:new:healer'],text:'El abuelo sabía qué setas se podían comer.',pri:3},
  {id:'f2-abejas',phase:2,on:['enemy:new:bee'],text:'A mamá no le daban miedo las abejas.',pri:3},
  {id:'f2-hondo',phase:2,on:['heart:lost'],text:'«Respira hondo y otra vez», decía mamá.'},
  {id:'f2-mano',phase:2,on:['world:enter:1'],text:'Aquí mamá me habría dado la mano.',world:1},
  {id:'f2-nieve',phase:2,on:['enemy:new:snowman'],text:'Papá y yo hicimos un muñeco como ese.',world:3},
  {id:'f2-flores',phase:2,on:['grave:visit'],text:'Nadie les ha traído flores.'},
  {id:'f2-tarde',phase:2,on:['run:lost'],text:'Una más. El abuelo me dejaría.'},
  {id:'f2-ojala',stop:true,phase:2,on:['boss:down','run:start@9'],text:'Ojalá estuvieran aquí para verlo.',pri:6,after:['f2-dragones','f2-arreglar']},

  // --- Preparadas, aún cerradas (lastPhase) ---
  {id:'f3-nombre',stop:true,phase:3,on:['run:start'],text:'¿Cómo sabe el juego mi nombre?',pri:8},
  {id:'f3-antes',phase:3,on:['world:enter:2','run:start@13'],text:'No recuerdo haber visto esto antes.'},
  {id:'f3-sonido',phase:3,on:['boss:down','run:start@14'],text:'Ese sonido me resulta familiar.'},
  {id:'f3-dia',stop:true,phase:3,on:['world:enter:3','run:start@16'],text:'Creo que estuvimos aquí aquel día.',after:['f3-nombre','f3-antes']},
  {id:'f3-sitio',phase:3,on:['grave:visit','run:start@17'],text:'No me gusta este sitio.'},
  {id:'f4-apagar',stop:true,phase:4,on:['run:start'],text:'No quiero apagar la consola.',pri:8},
  {id:'f4-antes',phase:4,on:['boss:down','run:start@20'],text:'Si gano, todo volverá a ser como antes.'},
  {id:'f4-perderos',stop:true,phase:4,on:['heart:lost'],text:'No puedo perderos otra vez.',after:['f4-antes']},
  {id:'f4-perdon',stop:true,phase:4,on:['relic:get:talisman','run:start@22'],text:'Perdóname, mamá.',after:['f4-antes']},
  {id:'f4-una',phase:4,on:['run:lost'],text:'Solo una partida más.'}
  // Fase 5: la cuarta lápida y la respuesta dentro de la pantalla se harán aparte (who:'madre' necesita su propio cuadro).
 ]
};
