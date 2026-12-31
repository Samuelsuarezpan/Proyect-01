# Pocket Siege — V1.62 (color)

Prototipo de supervivencia Plinko de Samuel Suárez Pan. Copia del proyecto de ChatGPT Sites (versión guardada 24, 22/12/2026).

La importación inicial se etiquetó V0.12, pero el juego ya mostraba V0.35; se continúa la numeración del juego.

## V1.62 · Historia a color y más efectos

- **Ilustraciones de la historia a color**: prólogo, castillo, árbol, tumbas, familia, puerta y ruinas, sin cambiar el dibujo ni las caras. `tools/color-escenas.py` parte de las láminas monocromas (`tools/escenas-mono`) y reparte materiales por zonas; el juego conserva el color al ajustarlas a la pantalla.
- **Efectos nuevos** (`effects.js`, `hue.js`): luz de fuego, runas y bolas especiales; destello al tocar un pivote; fogonazo al disparar; chispas y restos del color de cada enemigo; pavesas en las explosiones; confeti dorado al caer un jefe. El enemigo golpeado se aclara en sus colores en vez de quedar en blanco. Con «menos movimiento» se quitan las chispas y restos.
- Martillazo con grietas al rojo y rocas del suelo de cada mundo; hojas, viento, copos y polvo con color propio.
- Lápida, castillo del menú, corazón roto, escudos del Olvido, vela del Lich e iconos del Taller con su color.
- La bola morada (cuña divisora) pasa a lila claro con la flecha oscura y el cajón, a madera clara: eran las dos piezas con menos contraste.

## V1.61 · Pivotes que se ven

- La V1.60 los fundía con el suelo. Siguen siendo de la piedra de su mundo, con sombra y hierba al pie, pero el cuerpo es siempre más claro que el suelo, tiene el borde iluminado y los colores propios (oro, rojo, morado, turquesa) vuelven a ser vivos. Ya no hay cuerpos negros: se rellenan.
- En la cripta las piezas asoman en la oscuridad.

## V1.60 · Pivotes hechos en cada mundo

- Los pivotes pierden el borde claro y la sombra clara de la pantalla monocroma, que los hacía parecer pegatinas. Cuerpo tallado en la piedra del mundo, con luz arriba a la izquierda y sombra en el suelo; el color propio queda en el centro, que es lo que dice qué hace cada uno.
- A los pies: hierba en el bosque, cascotes en la cripta, brasas en el volcán y nieve en la cumbre. Los muros también dan sombra.
- Forma, tamaño y choque no cambian (`dist/pocket-pegs.js`, `GameplayColor.pegIn`).
- Falta probarlo en móvil real.

## V1.59 · Luz y color por mundo

- Cada mundo manda con un color: suelo y castillo usan la misma familia de tonos (`Color16.stones`) y los colores vivos quedan para héroes, enemigos y piezas. En los menús la piedra sigue gris.
- `dist/ambient.js`: una sola luz por mundo baña castillo, suelo y personajes (sol en el bosque, ventanales en la cripta, resplandor desde abajo en la lava, luz fría en la nieve). Se pinta una vez por mundo y la mezcla el navegador; el blanco de los textos y los contornos no cambian.
- La muralla echa sombra sobre el campo y las sombras de los personajes toman el color de su suelo (`Color16.shades`).
- Falta probarlo en móvil real.

## V1.58 · Una sola paleta

- Integra los gráficos V1.55-V1.57 (`art/16bit-gameplay-v4`) y pasa todo por una paleta maestra común (`tools/paleta/paleta.json`): héroes, enemigos, jefes, suelos, castillo, piezas e iconos comparten sombra (`#211d36`) y luz (`#fff2cf`).
- Los personajes pierden los puntos sueltos de color; los suelos pasan a pocos tonos planos, con contraste comprobado para textos y mira.
- Héroes y jefes usan un solo estilo de dibujo en todas sus poses: ya no cambian al disparar o atacar. Las ilustraciones nuevas quedan en retratos y en la presentación del jefe.
- Regenerar: `python3 tools/paleta/unifica.py` (originales en `arte/v157/`).
- Falta probarlo en móvil real.

## V1.54 · Héroes y portada a varios colores

- Mago, Guerrero, Arquera y Oliver tienen piel, pelo, ropa y armas de colores distintos en todas sus animaciones, retratos y caras pequeñas. El dibujo, la silueta y el tamaño del píxel no cambian.
- Portada pintada por materiales: héroes con sus colores, castillo de piedra, monte, nubes, polvo y slimes. En pantallas algo más anchas que el dibujo ya no sale un segundo martillo reflejado a la derecha.
- Los originales de cuatro tonos están en `arte/heroes-mono/`; los colores se regeneran con `tools/heroes-color/` (`python3 propaga.py && python3 bake.py`).
- Comprobado en navegador a 320×568, 393×659 y 430×932 (falta en móvil real).

## V1.53 · Prueba en color de 16 bits

- Estudio de color de `art/color16-snes-study` (ver `COLOR16.md`): paleta propia por héroe, enemigo, pieza y mundo. No cambia reglas ni partidas guardadas.
- Completado lo que seguía en verde o sin color: muros y péndulos según su material, lápidas, tarjetas de presentación de los jefes, reliquias, guía, misiones, antorchas y la escena de El Olvido.
- Esta versión vive en `proyecto-color`; la de cuatro verdes queda intacta en `proyecto-monocromo`.

## V1.52 · Del prólogo a jugar y bolas que no se encajan

- **La primera vez** no hay menú: título, prólogo y partida.
- **Tras la primera derrota** el botón principal es «Mejora tu castillo»; si falta oro para la primera mejora, se regala.
- **Bolas encajadas:** el hueco entre piezas depende del tamaño de la bola del héroe (`layout.js`) y, si aun así una no sale de su sitio, se cuela (`Style.free`). Con el Guerrero, del 6-15 % de bolas atascadas más de 1,5 s a menos del 1 %.
- Fuera el botón «Ver escenas» y el código provisional que colgaba de él.

## V1.51 · Aprender a mejorar el castillo

- **Primera compra guiada:** cuando el oro alcanza por primera vez, late el botón del Taller (en la lápida y en el menú); dentro se señala qué comprar y, al hacerlo, se explica qué ha cambiado. Sale una sola vez y no obliga (`teach` en `progress.js`).
- Página «Castillo» en «Cómo jugar».

## V1.50 · Historia de la V1.47

- Se retiran la leyenda de la luz (V1.48) y la partida a medias (V1.49): no convencieron. Siguen en el historial.
- Del final se conserva solo el recorte: tres láminas en vez de seis, con los textos de siempre.

## V1.47 · Segunda vuelta, reto de hoy y 24 cartas

- **Mundos 5 a 8 distintos** (`second.js`): Bosque de noche (pararrayos), Cripta con niebla (fuegos que parten la bola), Volcán en erupción (géiseres) y Cumbre con ventisca (bola de nieve). Cada jefe trae allí un ataque más.
- **Reto de hoy** (`daily.js`): mundo, tableros, jefes y regla especial salen de la fecha, iguales para todos y en cualquier móvil. Sin Taller, con todas las cartas. No toca la historia, el récord ni la partida guardada. Lo que se sortea dentro del reto debe pasar por `Daily.same(asunto, función)`.
- **Bola dorada** (vale doble) y **rampa** que devuelve la bola arriba (`pinball.js`).
- **Resumen al perder** (`hints.js`): quién te venció, cómo ganarle y cuánto oro falta para la siguiente mejora.
- **De 32 cartas a 24**: Rompeescudos, Eco Arcano, Martillo, Pluma, Ojo de Halcón, Imán, Minero y Gema Gemela se juntan con sus parecidas (`FUSED` y `HEIR` en `index.html`). Las partidas a medias se convierten solas.
- **Arte antiguo borrado** (unos 3 MB que el juego no pedía). `toy-atlas.png` se queda: es la reserva si falla la red.

## V1.46 · Consola PS-88 ilustrada

- La carcasa, el botón A y el deslizador son ahora las láminas de `arte/ps88` (copiadas en `dist/ps88-*.webp`, módulo `ps88.js`). Se arman por franjas para cualquier pantalla. Si no cargan, sale la consola dibujada de antes.
- Final: con la consola apagada caen las lágrimas sobre el cristal, aparece el reflejo de Oliver y se le descubren las dos lágrimas de la cara (`PS88.reflect`).
- El botón ya no lleva icono ni pilotos. La carga del poder va en una columna pegada al héroe (`aura.js`), que al llenarse enseña la «A».

## V1.45 · Jefes a la altura del héroe

- La vida de los jefes se calcula al salir según lo fuerte que llegue el héroe (`might` en `index.html`: nivel, cartas, evoluciones, reliquias y Taller). Cada vida aguanta unos segundos de ese daño (`GRIT.hold`), con un ajuste por héroe y por jefe. Nunca baja de la de antes, y lo que se consigue durante la pelea cuenta entero.
- Las tropas tienen un 20 %, 35 % y 50 % más de vida desde los mundos 2, 3 y 4 (`GRIT.troop`). El primer mundo no cambia. A los minijefes no les afecta.

## V1.44 · Minijefes, casillas y paletas

- Cada mundo tiene un minijefe a los 55 s y su jefe llega a los 105 (antes, a los 78). Justo antes del jefe entra una horda. Los 27 s de más por mundo no cuentan para la dificultad (`respite` en `index.html`).
- `mini.js`: Lobo alfa (corre de lado a lado y llama a su manada), Momia real (hay que rematarla en el suelo; a la tercera no se levanta), Tortuga de roca (solo le duelen las bolas que ya han rebotado) y Caballero de hielo (su escudo sigue al héroe: se le da por los lados). No paran la partida. Si llegan a la muralla quitan un corazón y se van; si caen, dejan dos premios y se coge uno poniéndose encima. La figura es una vez y media la normal, con los puntos del mismo tamaño.
- `pinball.js`: cinco casillas en el fondo; la encendida da oro, gemas, energía o tiro doble a la bola que cae dentro. Cada cuatro premios salen 12 s las paletas, que devuelven las bolas hacia arriba. Aparecen desde la segunda partida y se recogen con los jefes.
- El Guerrero también puede salir desde el último mundo al que haya llegado (`depart.js`).
- Provisional, en Ver escenas: un botón por minijefe. No guarda nada.

## V1.43 · Primera partida guiada

- La primera vez, cinco pasos en el propio tablero (`lesson.js`): deslizar, ponerse encima, coger la gema, defender y botón rojo. Cada uno espera a que se haga y no quita corazones. Después la partida empieza de cero, con la carta elegida en la práctica.
- Se repite en **Cómo jugar › Practicar** (sin partida a medias) y se quita en la pausa con «Quitar consejos».
- Los consejos posteriores muestran siempre su texto. Antes se quedaban en un icono cuando hablaba Oliver.

## V1.42 · El Olvido llega jugando

- Tras vencer al jefe del mundo 4 con Arthur, del 6 con Thomas y del 8 con Eleanor, el tablero se vacía y llega The Forgotten (`doom.js`). Nada le hace daño y el hueco de cada oleada se estrecha hasta desaparecer. Al perder el último corazón sigue la escena de la caída.
- Sustituye a la regla anterior (3 y 8 jefes en total, en una escena entre partidas). Las partidas guardadas conservan a los héroes ya desbloqueados. Si se cierra el juego a mitad, al volver llega otra vez; si ya había caído, sale la escena.
- **Ver escenas › Llega el Olvido** (provisional): probarlo con cada héroe sin guardar nada.
- El toque que cierra una escena ya no pulsa el botón que aparece debajo.

## V1.41 · Repaso de coherencia

- Oliver tenía la consola de antes: el viaje fue «aquella Navidad», no el día después del regalo. Así encaja con todo lo que recuerda del juego.
- Fuera frases repetidas antes del jefe secreto.
- Sin parpadeo al pasar diálogos: fuera el destello táctil de Safari y el salto del bocadillo al cerrarse.
- Con conexión muy lenta el prólogo ya no se pierde: sale en la partida siguiente.

## V1.40 · Oliver se desbloquea tras las tumbas

- Al caer Eleanor: tres tumbas, «Nuevo héroe desbloqueado: Oliver» y el desconcierto del niño. Sustituye a la silueta del selector.

## V1.39 · Oliver lo niega hasta el final

- «A ver si todavía funciona…» sale la primera vez que se enciende la consola, mientras baja el logo (`boot1`).
- El prólogo termina en «¡Que no crucen!» y empieza la partida.
- Ante las tres tumbas Oliver niega la fecha. Lo que pasó solo se cuenta en la escena final; la prueba de textos lo vigila.

## V1.38 · Un juego que Oliver ya conocía

- Oliver vuelve a encender una consola que hacía mucho que no tocaba. Antes de las tres lápidas solo hay nostalgia y detalles raros; ahí se entiende la pérdida, y el accidente se cuenta al final.
- Oliver habla siempre en bocadillos fuera de la pantalla; dentro solo hablan los héroes. Jugando, los héroes hablan en la franja de encima, sin tapar la partida.
- Las frases emotivas (`slow`) se escriben despacio, con pausas en la puntuación, y no se pueden saltar por accidente.
- 22 recuerdos nuevos (`mem-*`). Tope normal: 4 frases por partida.
- Las placas de las lápidas suben para que el bocadillo no tape la fecha.
- El álbum acaba cada caída antes de presentar al héroe siguiente.
- Prueba de textos: `node tools/test-story-dialogue.cjs`.

## V1.37 · El reflejo de Oliver

- Lámina nueva para el reflejo final (`arte/family-final/reflejo.webp`): Oliver, con ropa normal. Las lágrimas de la cara nacen bajo sus ojos. `tools/reflejo.py` ahora solo copia la lámina.

## V1.36 · Las voces de Thomas y Eleanor

- Historia de la rama `story/voices-thomas-eleanor`: cada uno hace una promesa al desbloquearse y tiene 20 frases propias mientras juega (`th-v-*` y `el-v-*` en `story-texts.js`). Salen en la franja de encima de la pantalla.
- Con ellos caben hasta seis frases por partida (`pace.runs.parents`), con 22 segundos de silencio entre dos; con jefes, unos 7.
- La frase de la derrota también sale arriba, para no tapar los botones de la tumba.

## V1.35 · Una familia más cercana

- Historia de la rama `art/prologo-cinematico`: Arthur y Thomas también hablan tras algunos jefes (`a1`, `a2`, `t1`, `t3` en `StoryTexts.beats`) y Eleanor habla más (`e1`, `e5`).
- Frases nuevas en las tres caídas, en la llegada de Oliver y en la despedida bajo el árbol.
- Cuando cae un héroe, su escudo sube y la sombra lo absorbe; son los tres que Oliver recupera en el combate final.
- La partida también se guarda si se cambia de aplicación mientras habla un personaje.
- Del ojo único se conserva el dibujo de la V1.34.

## V1.34 · Un solo ojo en todo el juego

- El Olvido tiene un solo ojo también en el combate final, en las escenas en que se lleva a los héroes, en su presentación y en el álbum (`body()` en `boss-forgotten.js`). Parpadea, sigue a Oliver con la mirada y se abre del todo cuando se le puede hacer daño.
- Las sombras pequeñas que suelta también tienen un solo ojo.

## V1.33 · El Olvido de un solo ojo

- Lámina nueva del encuentro de Oliver con El Olvido (`pocket-scene-olvido.webp`), con un solo ojo, como en el prólogo.

## V1.32 · Prólogo cinematográfico

- Arte nuevo de la rama `art/prologo-cinematico`: cuatro ilustraciones altas (`pocket-scene-cine-*.webp`) que la cámara recorre despacio. Con «menos movimiento» activado se quedan quietas.
- La última frase sale sobre la lámina de Arthur, y la cámara se para con el sombrero y el bastón enteros.
- Las láminas `pro-*` de la V1.31 ya no se usan.

## V1.31 · Prólogo ilustrado

- El prólogo son cinco ilustraciones quietas, sin animación. Cuatro son nuevas (`pocket-scene-pro-*.webp`), montadas por `tools/prologo.py` con el arte aprobado: la sombra sobre el castillo, los ocho jefes, Arthur ante la puerta y Arthur de espaldas ante la horda.

## V1.30 · Prólogo, logo oscuro y lágrimas antes del reflejo

- El logo de la compañía sale en letras claras sobre fondo oscuro.
- Prólogo de cinco páginas al empezar la aventura (`prologo` en `scenes-art.js`): el castillo, la sombra, los ocho monstruos, el mago y lo que hay que hacer. Se vuelve a ver en Archivo → Recuerdos.
- Final: con la pantalla apagada caen primero las lágrimas y después aparece el reflejo. Las que bajan por la cara salen ya de los ojos.

## V1.29 · El reflejo es el niño real

- En la pantalla apagada del final ya no sale Oliver vestido de cuento: es un niño corriente, con pelo corto y jersey de rayas.
- Se le ve desde abajo, como lo ve la propia consola: barbilla y nariz cerca, el techo de la habitación detrás y los pulgares sobre los mandos.
- Corregido: en el combate final, si se jugaba muy rápido, Arthur o Eleanor podían no llegar a aparecer. Ahora vienen siempre.
- Lámina `pocket-scene-reflejo.webp`, dibujada entera por `tools/reflejo.py`.

## V1.28 · El Olvido se lleva a los héroes

- Tres escenas nuevas (`caida` y `cae` en `scenes-art.js`): el jefe final mata a Arthur a los 3 jefes, a Thomas a los 8 y a Eleanor cuando ella vence a los 8. Del que cae queda su escudo: los tres que se le quitan luego en el combate final.
- El que cae ya no se puede elegir (`Saga.open`, `Saga.heir`): Arthur → Thomas → Eleanor → Oliver. Después del final vuelven los cuatro.
- Las tres lápidas salen ahora al caer Eleanor, y Oliver aparece justo después.
- Corregido: la entrada de Oliver al castillo (`me`) no salía, porque el juego ya lo dejaba elegido. Ahora sale al tocar su tarjeta o al pulsar JUGAR.
- Textos a juego: «Tú te los llevaste.» y «Falta uno. El que se los llevó.».
- Botón provisional «Ver escenas» en el menú, para verlas sin jugar. No guarda nada. Se quita con `TRY_END` en `index.html` y `preview` en `scenes.js`.

## V1.27 · El final: la consola se apaga

- Tras el rótulo final, la pantalla se apaga (`apaga`), calla la música y el cristal negro refleja a Oliver mientras caen lágrimas encima (`reflejo`, en `scenes-art.js`). La lámina sale de su hoja de modelo con `tools/reflejo.py`. Es la única vez que se ve al niño real.
- La historia cuadra en el tiempo: Oliver ya no «estrena» la consola, la vuelve a encender («A ver si todavía funciona…»). El final añade «Nevaba mucho.» y «No la había vuelto a encender hasta ahora.».
- Las tres pistas del viaje salen siempre antes de las tres lápidas (`clues.family`).
- El Olvido se ve a tamaño real: primero Oliver y, al responder Arthur, la cámara va hasta el monstruo (`olvido:mira`).

## V1.26 · Portada y láminas aprobadas

- Integra la rama `art/approved-story-review`: portada dinámica (Thomas y el martillo, Arthur, Eleanor y el dragón) y las láminas `entra`, `llega`, `familia`, `alba`, `adios` y `olvido`.
- La portada vuelve a tener capas que se mueven (arquera, dragón y esfera). Corregido el recorte en `tools/pack-pocket-siege-splash.cjs`: quedaban en el fondo puntos del ala y un trozo del arco.
- Tras el final, Oliver aparece en la muralla de la portada.
- No se toman de esa rama los personajes: parte de la V1.18 y habría deshecho a Thomas y a Oliver. Los fotogramas de Eleanor son idénticos a los actuales, y su retrato allí tenía borrados el pelo y la ropa.

## V1.25 · Las bolas de cada héroe, fijas

- Las cuatro bolas en prueba desde la V1.18 pasan a ser las del juego: Mago (se carga y estalla), Guerrero (aplasta), Arquera (se parte en dos) y Oliver (pequeña y saltarina, con sus padres disparando a los lados).
- Fuera el botón «Probar bolas nuevas», su pantalla y la partida de prueba. La tarjeta de cada héroe dice qué hace su bola.

- Arranque nuevo (`marca` en `scenes-art.js`): pantalla clara, el nombre de la compañía baja en puntos gordos, se para en el centro y suena la campanilla (`ding` en `audio.js`). Un toque mientras baja no lo salta: permite que el móvil suene.

## V1.24 · Jefes tardíos más cortos

- Desde el quinto mundo la vida de los jefes sube menos del doble por mundo (`bossEase` en `index.html`), sin depender de lo que se tardara antes. Los cuatro primeros mundos y las tropas no cambian.

## V1.23 · Repaso de errores

- Con el móvil tumbado se cortaban la pestaña «Archivo» y las opciones de Sonido y Control: ahí se quedan solo los iconos.
- Probado sin fallos: 288 duelos contra los nueve jefes con los cuatro héroes, partidas largas, datos guardados estropeados, archivos que no cargan, cerrar y reabrir a mitad, toques al azar y memoria.

## V1.22 · Arte definitivo de la familia

- Integra la rama `art/final-family-models`: portada, cinco láminas de la historia y El Olvido, retratos, y figuras y animaciones nuevas de Thomas, Eleanor y Oliver. Arthur conserva las suyas de la V1.18.
- Corregido en `tools/family-final.cjs`: el recorte de los retratos borraba la barba de Arthur y la ropa de Thomas y Eleanor.
- Corregido en `splash.js`: la portada se encogía y quedaba cortada a los lados. Ahora va a tamaño real y llena la pantalla.

## V1.21 · La Arquera vuelve al Plinko

- Fuera la flecha que saltaba (V1.20): dejaba de ser un Plinko. Ahora su bola cae y rebota como siempre, y se parte en dos, una a cada lado, en el primer pivote; cada mitad, otra vez en el siguiente (`part` en `style.js`). Una bola acaba en cuatro, más pequeñas y flojas.
- La bola de Oliver es casi negra, con brillo y estela marcada, para verla mejor.

## V1.20 · La flecha de la Arquera

En prueba. Sustituye a la flecha recta de la V1.18: ahora vuela en línea recta, el pivote que toca la desvía hacia el enemigo más cercano (dos desvíos como mucho) y, al dar, salta a otro enemigo próximo, hasta tres, perdiendo algo de fuerza. Pasa sobre los muros. Contra un jefe pega más, porque ahí no tiene a dónde saltar. Dibujo en 16 direcciones (`aim`, `stick` y `ARROW` en `style.js`).

## V1.19 · La bola de Oliver

En prueba, como las demás de la V1.18: más pequeña, un 35 % más rápida y muy saltarina. Sale despedida de cada pivote y rebota una vez en el suelo (`peg`, `floor` y `spring` en `style.js`). Los tiros de sus padres no cambian.

## V1.18 · Bolas de cada héroe (en prueba) y martillazo

- **Menú › Probar bolas nuevas** (`style.js`): botón provisional. Partida normal con sus jefes, con cualquiera de los cuatro héroes y sin guardar oro, récord ni historia. En la pausa se cambia entre las bolas nuevas y las de antes. El juego normal sigue con las de antes.
  - Mago: se carga en cada pivote (hasta 5) y estalla al dar. Sin rebotes pega menos.
  - Guerrero: bola grande y pesada, que apenas rebota; atraviesa a quien tumba y empuja al resto.
  - Arquera: flecha recta que pasa sobre los muros; más daño de lejos y al repetir objetivo, un solo golpe por tiro.
  - Oliver: tiro flojo; sus padres disparan cruzado hacia él y un enemigo tocado por ambos recibe más daño. Pegado a un lado pierde a uno.
  - Para dejarlas fijas o quitarlas, ver la cabecera de `style.js`.
  - En el enlace público el botón va oculto: `TRY_BALLS=false` en `index.html`.
- **Martillazo** (`slam.js`, en todas las partidas): martillo gigante, grietas y ola de roca que levanta a los enemigos y les quita vida al pasar. Mismo daño y aturdimiento que antes.

## V1.17 · Orden de inicio

Al abrir el juego: **ECHO SYSTEMS → splash → menú**. La primera vez que se pulsa JUGAR sale el inicio de la historia y, al acabar, empieza la partida. Hasta entonces Oliver no habla en los menús (`Saga.fresh`). Quien ya ha jugado no la vuelve a ver, salvo que borre el progreso. Esto sustituye al orden de la V1.06.

## V1.16 · Guardado seguro y pistas

- Partida a medias (`resume.js`): se guarda cada pocos segundos, al salir del juego y al ir al menú. El menú ofrece «Seguir». El tablero empieza limpio; tiempo, mundo, corazones, cartas, reliquias y oro se conservan. El jefe vuelve con las vidas que le quedaban.
- Ajustes › Copia (`backup.js`): un código con todo el avance, para recuperarlo o llevarlo a otro móvil. Se comprueba antes de usarlo y se pregunta antes de sustituir nada. Sonido, vibración y control no viajan.
- La tumba enseña (`hints.js`): si se cae ante un jefe que aún no se ha vencido, sale una pista del acto en el que se cayó (27 en total).

## V1.15 · Empezar en el último mundo

- Con Eleanor y Oliver, mientras les falte algún jefe, se puede empezar en el último mundo alcanzado o en uno anterior (`depart.js`). La pantalla dice qué jefes faltan en cada uno. Las partidas guardadas lo deducen de los jefes ya vencidos.
- Enemigos y jefes son los de siempre. A cambio se sale con las cartas y reliquias que se suelen llevar a esas alturas, y las tres últimas cartas se eligen.
- El reloj, el récord, las tumbas, los trofeos de tiempo y el diario cuentan solo lo jugado.

## V1.14 · Cada jefe, su campo y su música

- Campo propio de cada jefe (`arenas.js`): charca elástica, raíces, telarañas que frenan la bola, lápidas que suben y bajan, columnas, aspas de roca, placas de hielo que resbalan, carámbanos y, para The Forgotten, solo runas que giran. Sale al entrar el jefe y se hunde al caer; el centro queda libre para apuntarle.
- Un tema musical por jefe, uno suave para las lápidas y otro para la llegada al castillo (`audio.js`). Los cuatro mundos conservan el suyo.
- Golpe flojo, medio y fuerte suenan distinto (`feel.js`). Donde el navegador lo permite también vibra, con su opción en Ajustes. iPhone no deja vibrar a las páginas web.
- Ballesta, Abrojos, Furia, Brújula, Campana y Rastrillo salen desde la primera partida; el camino de novedades pasa de 19 a 17 pasos y las partidas guardadas se adaptan.
- Archivo › Partidas (`diary.js`): en qué minuto se cae, con qué héroe y ante quién, en las últimas 40. «Copiar informe» lo pasa a texto para ajustar la dificultad; no sale del móvil por sí solo.

## V1.13 · El arte de Oliver

- Oliver usa ya su arte definitivo (`arte/oliver`): capucha remendada, capa y tirachinas, con 12 dibujos de animación más herido y derrotado. También sus caras, su tarjeta y su figura en las tumbas.
- Las escenas de la historia son láminas: castillo sitiado, lápida de Arthur, las tres lápidas (se encienden de una en una, con su nombre y fecha), Oliver en la puerta, Arthur le recibe, la familia, el alba y el adiós. La sombra de The Forgotten sale antes del combate final.
- «Nuevo héroe desbloqueado»: cinta, rayos, figura grande y nombre, para Thomas, Eleanor y Oliver.
- `tools/oliver-pack.py` convierte las imágenes a los cuatro tonos exactos (`pocket-oliver.webp`, `pocket-scene-*.webp`). `scenes-art.js` ajusta cada lámina al ancho de la pantalla punto por punto: todos los píxeles miden lo mismo y no hay bordes borrosos.
- Se sigue dibujando por código: el encendido (`marca`), el amuleto y el cierre.

## V1.12 · Tableros distintos en cada partida

- Antes, el segundo diseño de piezas de cada campo no salía hasta vencer a ocho jefes, y siempre se empezaba en el Claro. Ahora `dist/layout.js` reparte las piezas de nuevo en cada campo.
- 12 formaciones de runas para campos abiertos y 10 para los partidos; seis se mueven despacio (noria, gemelas, vaivén, rueda, peine y vela). Los huecos se rellenan con lotes de piezas ya aprendidas. Nada se pisa ni toca un muro en su recorrido, y se evitan las formaciones de las últimas partidas (`toy-attack-fields-v1`).
- Seis campos nuevos (14 en total): Islas, Zigzag, Embudo, Arco, Compuerta y Péndulo. Se aprenden junto a los que ya había. Cada campo tiene variantes de muro y espejo (`v` en `divide.js`).
- Dos piezas nuevas: Mortero (se traga la bola y la dispara al enemigo más cercano, +25% de daño) y Palanca (baja los muros 6 s).
- Mientras haya jefe, las piezas especiales del centro se esconden y queda un pasillo recto hasta él.
- Cada partida empieza en un campo abierto distinto del anterior; la primera de todas, en el Claro.

## V1.11 · Seis poderes nuevos

- `dist/arsenal.js`: Ballesta (dispara sola), Abrojos (la bola perdida deja una trampa), Rastrillo (frena al primero que llega a la muralla y se recarga), Furia (las bajas seguidas dan daño), Brújula (las bolas buscan) y Campana (cada muchos golpes aturde a la tropa).
- 16 combos nuevos (40 en total) y 6 evoluciones: Salva, Campo Minado, Bastión, Berserker, Cacería y Tañido.
- Se abren en dos pasos nuevos de `learn.js` (de tres cartas cada uno). Quien ya había pasado ese punto los tiene abiertos al entrar.
- Seis iconos nuevos a 18 y 36 píxeles en `pocket-icons.webp` y en su fuente `icon-art.png`.

## V1.10 · Fortaleza en la partida

- Subir de nivel, cofre, reliquia y la lápida final (también en la práctica de jefes) usan el sistema de `fort.js`. Premios, probabilidades, precios y tiempos no cambian.
- `Fort.stage(id,{title,top,html,foot})` monta un momento de partida: escena arriba, contenido en medio y los botones siempre fijos abajo. Antes, en iPhone, los del final y los del cofre de cinco premios quedaban cortados.
- `Fort.trim()` quita combos de la fila de poderes si no caben; `Fort.resume(id)` reanuda la pantalla al volver del Taller.

## V1.09 · Sin puertas

- Se quita la elección entre dos puertas tras cada jefe, con sus efectos (Fuente, Atajo, Feria, Mina, Nido y Guarida), su misión y sus frases. Ya no existe `paths.js`. Quien tuviera esa misión a medias recibe otra.
- Los enemigos siguen entrando por los lados: eso no cambia.
- Las burbujas se quedan 1,3 segundos más mientras se juega (`pace.stay` en `story-texts.js`) y otra frase tarda más en relevarlas.

## V1.08 · Fortaleza

Todos los menús comparten un sistema visual: `dist/fort.js`. No cambian precios, habilidades, estadísticas, desbloqueos, mecánicas ni datos guardados.

- **Navegación:** Inicio, Héroes, Taller y Archivo están siempre abajo. Misiones, Bestiario, Trofeos, Tumbas y Recuerdos cuelgan del Archivo. Las pantallas secundarias llevan «Volver» arriba a la izquierda y los Ajustes están arriba a la derecha.
- **Pantalla nueva:** `Fort.open(id,{title,tab,back,html,…})`. Pone cabecera de almenas, cuerpo desplazable, navegación o Volver y el movimiento de entrada.
- **Piezas:** `Fort.row`, `Fort.art` (dibujos en lienzo), `Fort.face`, `Fort.pips`, `Fort.bar`, `Fort.ask` (confirmación) y `Fort.options` (sonido, control y diálogos; las usan Ajustes y Pausa).
- **Tamaños:** dentro del CSS de `fort.js`, `8p` son 8 píxeles de la consola. `--tap` mantiene los botones en unos 44 px reales.
- **Al salir de un menú:** `Fort.leave()` retira el estilo antes de que otra pantalla se mida.

## V1.07 · Puño de armadura

La pieza que lanza la bola al centro (`bankpeg`) deja de ser un guante de boxeo y pasa a ser un puño de armadura con cadena (`pocket-pegs.js`). Solo cambia el dibujo y su nombre en la ayuda («Puño»): choca y empuja igual.

## V1.06 · Encendido

Al abrir el juego: **ECHO SYSTEMS → intro → splash → menú** (`opening()` en `splash.js`).

- La primera vez la intro lleva los diálogos de Oliver y se pasa tocando. Las demás veces sale sola, sin texto, unos 3 segundos; un toque la salta. El nombre de la compañía también se puede saltar.
- Los pasos están en `scenes` de `story-texts.js`: `boot`, `hello`, `intro` y `short`. El rótulo es `marca` en `scenes-art.js`.
- Los dibujos se cargan mientras tanto.

## V1.05 · Dos mundos

Sigue el documento «Revisión narrativa y dirección creativa».

- **El mundo real solo se oye; el de fantasía se ve.** Fuera las ilustraciones de Navidad, la foto, el coche, la maleta, la habitación y la consola. El final transcurre en el castillo, en la muralla y bajo el roble, con un amanecer y una despedida (`scenes-art.js`: `castillo:paz`, `arbol:noche|alba|adios`, `muralla`, `amuleto`).
- **Oliver, escudero:** túnica con cinturón, capa, capucha, botas, espada de madera y escudo redondo (`oliver.js`, sigue siendo un dibujo provisional).
- **The Forgotten** ya no lleva cuadros con recuerdos, sino tres escudos del castillo: estrella, martillo y arco. Mismas reglas y vida.
- **Lápidas** sin años: nombre, emblema y el mismo día, 26 de diciembre.
- **Mucho menos que contar:** de 327 a 259 frases. Se quitan los 16 recuerdos que salían tras los jefes y casi todo lo familiar. En la primera etapa solo se sabe que la consola es un regalo del abuelo.
- **Las pistas del viaje**, una por partida y en orden: `a2-nevaba` → `a3-detras` → `a3-jugar`.
- **Las tres lápidas** salen con cinco jefes vencidos con Eleanor si ya se han oído las dos primeras pistas; si no, con los ocho. Oliver se desbloquea igual que antes, con los ocho.
- **Los jefes nuevos ya no paran la partida** al presentarse. Las pausas quedan para lo importante, solo si no hay enemigos cerca de la muralla, y la música baja mientras duran (`Chip.soft`).
- Los identificadores que siguen existiendo no cambian: las partidas guardadas valen. Lo que se quitó se ignora.
- Son propuestas, no vienen en el guion: lo que dice la familia dentro del juego (salvo contra The Forgotten), `beats` o3/o6/o8 y las frases `w1-` que no son `w1-regalo`.

## V1.04 · Los diálogos no estorban

- **Franja encima de la pantalla:** lo que se dice jugando sale en la carcasa, por encima del LCD, donde no llega el dedo ni se tapa el juego (`above()` en `narrative.js`). También las respuestas de la familia con Oliver. La pantalla cede entre 16 y 27 píxeles de alto (3-4 %) en móvil y tableta.
- Las frases que paran la partida salen arriba y en grande. Menús y escenas, como estaban.
- **Mucho menos hablar jugando:** de unas 20 frases por partida a 3-6. Tope en `pace.runs` (al aprender 5, normal 3, con Oliver 5) y 30 segundos de silencio entre dos (`pace.silence`). No cuentan los primeros pasos del tutorial, el objetivo ni las frases que paran.
- **Los recuerdos pequeños salen al acabar la partida**, uno cada vez; ya no mientras se juega (salvo con Oliver).
- El objetivo no se repite al empezar si ya se dijo en el menú.

## V1.03 · Recuerdos pequeños

- **58 frases nuevas** (327 en total) para conocer a la familia antes de saber qué pasó: `w1-` a `w6-` en `story-texts.js`. Todas son propuestas.
- Salen en los ratos tranquilos (suceso `lull`), en orden y como mucho tres por partida (`pace.lulls`), o cuando viene a cuento: al ver abejas, nieve, un hada… (`fresh`: si no encuentran hueco en unos segundos, esperan a la próxima).
- **Lo que se siembra al principio se contesta al final:** cuando juega Oliver, su familia responde a frases que él dijo antes (el silbido, la bici, los caramelos de menta). Solo salen si se oyó la primera (`after`).
- En la fase 4 casi calla. Después del final no se dice qué fue de Oliver.
- La sorpresa del momento sale antes que el recuerdo que despierta.

## V1.02 · La introducción ya no se bloquea

- Si la pantalla cambiaba de tamaño durante una escena (al esconderse la barra del navegador o girar el móvil), el velo de «toca para seguir» de la partida quedaba encima y se tragaba los toques. Pasaba desde la V0.99.

## V1.01 · Una sola página en el enlace

- Si el móvil guardaba un archivo de la versión anterior (por ejemplo `story-texts.js`) y recibía los demás nuevos, el juego no pasaba del encendido. El enlace lleva ahora todo el código dentro de la página (`tools/una-pagina.py`); en `dist` sigue por archivos.
- `siege-motion/runtime.js` busca sus láminas desde la página, no desde su propio archivo.

## V1.00 · Oliver juega contigo

Solo cambian los diálogos: ni el juego, ni los jefes, ni el orden de la historia, ni los desbloqueos.

- **269 frases** en `story-texts.js` (antes unas 50), más las de los recuerdos y las escenas. Cuatro categorías (`cats`):

| Categoría | Para qué | Pausa entre frases | Se repite |
|---|---|---|---|
| `reveal` | la historia; paran la partida | por acontecimientos | no |
| `tutorial` | Oliver descubre cómo se juega | 5-10 s | no |
| `memory` | recuerdos de su vida | 40-60 s | no |
| `reaction` | bromas y sorpresas | 15-25 s (menos en las 3 primeras partidas; más según avanza la historia) | con variantes y descansos |

- **Prioridad:** revelación, tutorial, recuerdo, reacción. Las victorias contra jefes pasan por delante del tutorial. Los recuerdos y revelaciones esperan en una cola guardada; lo demás es del momento y, si no puede salir enseguida, se olvida. Ya no hay tope de frases por partida.
- **Oliver es el tutorial.** `coach.js` conserva pasos, condiciones, iconos y flechas; el texto lo dice Oliver (`coach:show:<paso>`). Con «Diálogos: no» vuelve el cartel escrito. Quien ya sabe jugar no recibe explicaciones.
- **Habla desde el encendido**, en los menús (héroes, Taller, misiones, Libro, tumbas, trofeos), con las 19 piezas, las 20 familias de enemigos, las 8 sorpresas y en las pantallas de premio, siempre sobre la carcasa y sin recibir toques.
- **Jefes:** sorpresa al llegar, el truco cuando se ve de verdad en el combate (`boss:weakness`) y frase al vencer (`boss:beat`, desde la derrota real en `Bosses.reward`). El recuerdo espera a que acabe la frase.
- **Tono:** la partida que sigue a un capítulo va sin bromas; tras las tres lápidas, casi silencio. Con Oliver dentro contesta su familia, en el LCD.
- La práctica no habla ni cuenta para la historia.
- **Guardado** compatible con `toy-attack-story-v1`: mismos ids; `shown` cuenta ahora cuántas veces ha salido cada frase y `last` en qué partida.

Para añadir una frase basta una fila en su bloque de `story-texts.js`; la cabecera explica campos y sucesos. Los sucesos se lanzan con `Narrative.emit(nombre, detalle)` donde pasa cada cosa, y los menús con `Narrative.visit`.

**Propuestas que no venían en el documento:** las segundas variantes, las piezas Doblón, Elemento, Guante y Flecha, todas las de la familia (`k-`), las de después del final (`z-`) y la segunda parte de cada presentación de jefe.

## V0.99 · El niño guía la historia

- **Un hilo claro:** ocho monstruos han robado los recuerdos del castillo y cada jefe vencido devuelve uno. Oliver lo explica al abrir el juego por primera vez.
- **24 recuerdos** (`beats` en `story-texts.js`): ocho al vencer a cada jefe por primera vez, ocho más con Eleanor, que recuerda el viaje, y ocho conversaciones con la familia cuando juega Oliver. Salen siempre al acabar el combate, en orden; los que falten se cuentan antes del capítulo que los necesita.
- **Oliver presenta a cada jefe** la primera vez y da la pista para vencerlo.
- **Objetivo en sus palabras** en el menú y al empezar cada partida (`aims`).
- **Diálogos grandes:** los que paran ocupan todo el ancho de la carcasa y la franja vacía de debajo del campo; se escriben letra a letra. Un toque completa el texto y otro pasa. Las frases sueltas también crecen, salen más a menudo y dejan libre el botón rojo.
- Dibujos nuevos, también provisionales: `castillo` y `recuerdo` en `scenes-art.js`.

## V0.98 · «One More Game»: la historia es la progresión

No hay modo historia ni mundo nuevo: todo pasa en las partidas de siempre.

- **Héroes por jefes, ya no por bajas.** Arthur desde el principio; Thomas con 3 jefes distintos; Eleanor con los 8. Oliver, tras vencer a los 8 **con Eleanor** (las victorias con otros no cuentan). Mientras Oliver no termine su partida, los demás esperan sin perder nada.
- **Orden fijo de la historia:** lápida del abuelo (con Thomas) → Eleanor → foto de Navidad → las tres lápidas → Oliver → The Forgotten → final. Cada capítulo sale entre partidas, uno por partida. Si faltan pistas anteriores, se cuentan justo antes.
- **The Forgotten**, jefe secreto de Oliver, en tres actos (`dist/boss-forgotten.js`). Sale tras su octavo jefe; si se pierde, en el siguiente intento aparece en el sitio del primer jefe. Arthur, Thomas y Eleanor ayudan un momento, pero no le quitan vida.
- **Después del final:** los cuatro héroes, el jefe secreto en el Libro, Oliver en la presentación y «Recuerdos» en el menú para volver a ver las escenas. «Diálogos: no» calla los comentarios, no los capítulos.
- **Entre los dos jefes de un mundo** sale antes el que aún hace falta.
- **Partidas guardadas:** oro, Taller, trofeos y récord se conservan. Los héroes se recalculan con los jefes ya vencidos (sus trofeos).

Archivos: `saga.js` (jefes por héroe, capítulos y desbloqueos; `toy-attack-saga-v1`), `story-texts.js` (todos los textos, pistas y escenas), `narrative.js` (frases por fuera y por dentro de la pantalla), `scenes.js` (escenas), `scenes-art.js`, `oliver.js`, `pix.js`.

**Arte provisional, hecho por código, a la espera del definitivo:**
- Oliver: basta añadir su lámina `oliver` a siege-motion con las posturas de los demás héroes; el juego la usará sola en la partida. Su cara de menús está en `oliver.js`.
- The Forgotten: `body()` en `boss-forgotten.js`.
- Ilustraciones de `scenes-art.js`: lápidas, foto, Navidad, regalo, coche, asiento trasero, habitación y árbol.

**Textos propuestos que no venían en el guion:** casi todos los de `beats`, `aims`, la escena `intro` y las presentaciones de jefes (V0.99), las cuatro frases de Oliver por mundo (`a5-bosque`, `a5-cripta`, `a5-volcan`, `a5-cumbre`) y «No quiero olvidaros» (`a5-olvidar`).

## V0.97 · Dos tipos de frase

- Las frases de `story-texts.js` con `stop:true` paran la partida (estado `talk`) hasta tocar la pantalla; las demás siguen saliendo mientras se juega.
- Se distinguen por la trama sobre la pantalla, el aviso «TOCA PARA SEGUIR» y el borde granate de la burbuja. El toque no mueve al héroe ni lanza el poder.
- Una frase que para puede tener varias partes: `text:['una','otra']`. Como mucho una por partida (`pace.stops`).

## V0.96 · La Arquera

- El Pícaro pasa a llamarse Arquera (Eleanor, la madre). Mismo dibujo y mismas reglas; por dentro sigue siendo `rapid`.
- Frase nueva en la fase 2, que además es pista obligatoria para la fase 3.

## V0.95 · La historia, primera parte

Quien juega comenta la partida desde fuera de la pantalla, en una burbuja sobre los mandos de la carcasa. No cambia ninguna mecánica.

- `dist/story-texts.js`: nombres, ritmo, requisitos de cada fase y todas las frases. Es lo único que hay que tocar para cambiar, añadir o traducir textos; la cabecera explica cada campo y la lista de eventos.
- `dist/narrative.js`: observa el estado del juego cada 0,2 s, lo traduce a eventos, guarda las frases en cola y las enseña en un momento tranquilo (sin jefe, elección ni aviso en pantalla).
- Ritmo: cada frase una sola vez, 30 s entre frases y 3 por partida como mucho. Se guarda en `toy-attack-story-v1`; «Resetear» lo borra y «Diálogos» (en la pausa) lo apaga.
- Abiertas las fases 1 y 2 (`lastPhase`). La 3 y la 4 ya tienen frases, cerradas. La 5 (cuarta lápida y respuesta dentro de la pantalla) está por hacer.
- La carcasa lleva grabado «ECHO SYSTEMS · MODEL PS-88».

## V0.94 · Oro por los poderes al máximo y más combos

- Un poder al máximo sigue en el mazo: si le toca salir, su carta es oro (+25) con su icono y «MÁX» (`Loot.maxed`).
- `dist/arcana.js`: Ráfaga (empuja a la tropa), Marca (recibe más daño), Almas (persiguen a otro enemigo) y Trébol (golpe crítico). Se desbloquean en dos pasos nuevos de `learn.js`.
- 17 combos nuevos (24 en total) y 3 evoluciones: Tifón, Segador y Premio Gordo. Todos los poderes combinan con algo.
- La segunda carta suele ofrecer un poder que combine con los que ya se llevan.

## V0.93 · No se pasa de mundo sin vencer al jefe

- El reloj del mundo (`roomTime`, `stage`) se para a 2 s del final mientras viva el jefe o quede premio por recoger. El reloj de la partida y la dificultad siguen corriendo.

## V0.92 · Más ligero en el móvil

- Láminas de jefes y héroes compactas (`tools/siege-pack.py` → `dist/siege-motion/packed`): mismos píxeles, 232 MB en memoria en vez de 728 y 2 MB de descarga en vez de 9. **Si cambia una lámina de `atlases`, hay que ejecutar `python3 tools/siege-pack.py`**; con `--check` comprueba que coinciden.
- Las posturas se preparan antes de usarse, fuera del dibujo.
- El paso a cuatro tonos lo hace la gráfica (WebGL) con el mismo resultado; sin WebGL, sigue el método anterior.
- En pantallas de 90-120 Hz, si pintar cuesta, se pinta uno de cada dos refrescos.
- Iconos de habilidades, reliquias e interfaz dibujados a mano.

## V0.91 · Las marcas de los jefes no tapan sus caras

- El escudo, las flechas de punto débil, el anillo y la vela del Lich suben según el alto de cada jefe (`TALL` en `bosses.js`).
- Coloso: el puño que cae se ve en el suelo (antes solo quedaba el brazo suelto) y los brazos salen de los hombros.
- El cofre ya no desaparece un instante al abrirse.
- Suelo: se amplía una sola vez y se desplaza entero (`floorSheet` en `pocket.js`); antes sus píxeles se deformaban en cada paso. En el cambio de mundo, la escalera y las dos salas avanzan a la vez.
- Cripta: al entrar y salir, la luz se cierra o se abre alrededor del héroe; el velo a medias borraba el dibujo del suelo.

## V0.90 · Repaso de las láminas de héroes y jefes

- `python3 tools/siege-fix.py` repasa `dist/siege-motion/atlases` (repetible): cierra los bordes cortados del Yeti y del Coloso sin puños, quita los destellos en los que el jefe desaparecía y cambia los fundidos a puntos por figuras que se hunden o salen del suelo.
- La derrota de los jefes se ve en partida: el adaptador la buscaba con otro nombre. Las explosiones siguen encima.
- El récord va en dos líneas en la lápida: en las del Pícaro y el Guerrero tocaba el borde de la piedra.
- Presentaciones nuevas de los ocho jefes (`arte/pocket-refresh/boss-intro-poses.png` → `node tools/boss-scenes.cjs`), con el mismo diseño que en el combate.
- Pendiente: el libro, las tumbas y el retrato del Pícaro usan todavía el diseño anterior.

## V0.89 · Bestiario LCD a 54 puntos

- 48 enemigos normales redibujados, cuatro tonos exactos y transparencia binaria sin rebaba clara. 24 fotogramas de movimiento, 6 de impacto y 10 de derrota por enemigo.
- Atlas separado `dist/pocket-enemies54.webp` y metadatos `dist/pocket-enemies54.json`; `node tools/enemies54.cjs` regenera el atlas desde `arte/pocket-enemies54/`.
- La presentación del LCD aumenta su densidad 1.5× sin alterar coordenadas, colisiones, tamaño visual, velocidad, héroes ni jefes. El atlas anterior sirve de reserva si no se carga el nuevo.

## V0.88 · Revisión de código y salida desde la pausa

- Pausa: botón «Volver al menú». Guarda oro, bajas, misiones y libro; la partida dejada a medias no cuenta como tumba ni como récord.
- Puerta «Guarida»: el jefe tiene de verdad una vida más (los duelos fijan tres y pisaban la extra) y con ella repite su primer acto.
- El mercader ya no puede pasar del máximo de corazones; el libro avisa de cada premio, no solo del primero.
- Los rótulos largos entran al momento (antes se dibujaban fuera de la pantalla casi un segundo).

## V0.87 · Sorpresas, puertas y motivos para volver

- `dist/events.js`: ocho sorpresas al azar (duende, mercader, lluvia de oro, tormenta, cofre, hada, estampida y fiebre del oro). Nunca coinciden con un jefe, no repiten las dos últimas y ninguna quita corazones. Empiezan en la segunda partida; mientras dura una llegan menos tropas.
- `dist/paths.js`: tras cada jefe, dos puertas (tranquila o peligrosa con más premio) cuyo efecto dura hasta el siguiente. Aparecen cuando ya se han abierto tres novedades.
- `dist/goals.js`: tres misiones a la vez que pagan oro. `dist/book.js`: libro de monstruos por mundos; 60 bajas de una familia pagan 40 de oro. `dist/graves.js`: cementerio con las seis mejores partidas y quién acabó con ellas.
- El botón «Jefes» desaparece: los jefes ya vencidos se repiten desde el libro (`dist/practice.js`).
- El castillo crece en ocho aspectos (0 a 7) según lo comprado en el Taller (`Progress.castle`); se ve en la partida y en el Taller.
- Resetear borra también misiones, libro y tumbas.

## V0.86 · La muerte, con lápida

- `dist/wound.js`: con el último corazón el héroe salta y cae fuera de la pantalla, y la luz se cierra en círculo.
- `dist/tomb.js`: pantalla final de noche; la lápida cae de golpe, el tiempo se graba en la piedra (con el récord debajo) y sube el alma del héroe. Datos y botones salen a los 2,5 s; un toque lo salta. La escena se encoge si la pantalla va justa.
- En la práctica de jefes la lápida pone lo que duró el combate.
- Con movimiento reducido aparece todo ya grabado.

## V0.85 · Perder un corazón y tirada de reliquias

- `dist/wound.js`: al perder un corazón se parte uno grande en pantalla, la consola se sacude con el borde en rojo, hay medio segundo a cámara lenta, vibra (donde el navegador lo permite) y la muralla queda rota en ese punto hasta recuperar la vida. En el último, la pantalla final espera a que se vea.
- `dist/relics.js`: tras cada jefe giran dos rodillos que se paran al tocar (o solos); se elige una de las dos. Sale cualquiera; la del jefe vencido tiene el triple de papeletas pero ya no es segura. Una de cada seis tiradas da las dos.
- En la práctica de jefes también hay tirada al vencer; no se guarda.
- Con movimiento reducido no hay sacudida, cámara lenta, vibración ni giro.

## V0.84 · Los ocho jefes tienen duelo propio

- `dist/boss-lich.js` · Lich. 1: trileros; enseña cuál es, se baraja con dos copias y hay que acertarle (una copia rota maldice). 2: portales; sale del que está lleno y solo entonces se le puede dar. 3: ritual; enseña en orden las zonas a salvo y descarga en ese orden.
- `dist/boss-bull.js` · Minotauro. 1: hay que atraerlo al escudo de hierro y apartarse. 2: clava el hacha y la arrastra; quedarse detrás, y sin ella está indefenso. 3: ola que recorre la muralla y embestidas.
- `dist/boss-lava.js` · Coloso. 1: golpes seguidos calientan la coraza hasta partirla. 2: dos puños que aplastan media muralla; tirar los dos lo abre. 3: erupciones por casillas alternas.
- `dist/boss-dragon.js` · Dragón. 1: chorro que persigue; golpearle la boca lo atraganta. 2: vuela soltando carámbanos; hay que derribarlo. 3: el hielo cierra la muralla hasta que se atraganta.
- `dist/boss-yeti.js` · Yeti. 1: romper la bola antes de que la lance. 2: pulso con un bloque de hielo. 3: ventisca que arrastra hacia los pinchos.
- `dist/duel.js`: esqueleto común (`make`), golpes anunciados (`strike`) y piezas golpeables (`puppet`). Lo que queda ardiendo se puede cruzar corriendo; quema si te quedas.
- Durante un duelo llegan menos tropas y, en los mundos avanzados, marchan más despacio. Todos los jefes tienen tres actos.

## V0.83 · Jefes, uno a uno: Reina Araña

- `dist/boss-spider.js`. 1: tres huevos la protegen y se abre al romperlos; si maduran, nacen arañas. Lanza telas: quien queda preso tiene un instante para soltarse antes de que caiga el veneno. 2: se cuelga de la muralla y salta a morder; hay que cortar el hilo a bolazos para que caiga. 3: deja telas que frenan, lanza veneno en ráfaga y después queda agotada.
- Los avisos de tropas nuevas esperan a que acabe el duelo.

## V0.82 · Botón «Jefes»

- `dist/practice.js`: menú → Jefes abre la lista de los ocho y lleva directo al duelo, en su mundo y con mejoras acordes. Al acabar se puede repetir o cambiar de jefe. No guarda oro, bajas, trofeos, récord ni novedades.

## V0.81 · Jefes, uno a uno: Árbol

- `dist/boss-tree.js`: enraizado, quita sitio en la muralla. 1: se abre al acertar sus tres runas marcadas mientras brotan raíces por zonas. 2: lanza frutas que suben hacia el héroe; reventadas vuelven a él y lo abren, si llegan explotan. 3: zarzas en toda la muralla menos un hueco que se mueve; mientras duran, está abierto.
- `dist/duel.js`: base común de los duelos (dureza por mundo, pérdida de corazón con respiro, franja de aviso).
- Las ráfagas del Bosque se dibujan más suaves.

## V0.80 · Jefes, uno a uno: Rey Slime

- `dist/boss-slime.js`: duelo propio en tres actos (uno por vida). 1: sus crías lo protegen y escupe charcos que frenan. 2: salta, su sombra sigue al héroe y cae; si acierta quita un corazón, si falla queda aplastado y vulnerable. 3: se parte en dos mitades que se turnan; si no caen las dos en 10 s, la primera vuelve.
- En el primer mundo avisa con más tiempo; desde el sexto, sombra más rápida y saltos dobles. Al empezar el acto 3 sale un corazón.
- `Bosses` delega en `solo[jefe]`: los siguientes duelos irán cada uno en su módulo.

## V0.79 · Más lento y tres momentos de premio

- `dist/moments.js`: nivel (franja de rayos, el héroe brilla al volver), cofre (cae, tiembla y se abre) y reliquia (pantalla a oscuras y dos altares). Van separados: el nivel espera a que pasen cofre y reliquia, y hay un respiro de 3,5 s entre momentos.
- Reliquias: se elige entre dos; dibujos de 72 píxeles en `dist/relics.webp` (los genera `tools/icons.cjs`).
- Ritmo: la mitad de subidas de nivel, pero cada una da +16% de fuerza; enemigos más lentos, grupos y hordas más espaciados; mundos de 130 s con el jefe a los 78.

## V0.78 · Aprender poco a poco

- `dist/learn.js`: se empieza con el campo abierto, 5 tipos de pieza, 8 cartas y un solo objeto. Cada jefe vencido abre una novedad (15 en total) que queda guardada y se anuncia en el cofre; una partida de más de 25 s sin jefe también abre una, en la pantalla final.
- Al principio salen dos familias de tropa por mundo, sin cabecillas ni apoyos; la primera vez que llega cada una se explica con una frase.
- El Taller enseña sus mejoras por tandas (las ya compradas siempre se ven).
- Ritmo: mundos de 110 s con el jefe a los 62, primera horda a los 80–90 s, dureza y cantidad suben más despacio, menos subidas de nivel y consejos más espaciados.
- «Resetear» también devuelve el aprendizaje al principio.

## V0.77 · Retratos nuevos

- Retratos de cuerpo entero en el selector de héroes, dibujados a mano en `dist/pocket-icons.webp`. `tools/icons.cjs` los copia tal cual y ya no los regenera.

## V0.76 · Sin botones de prueba

- Fuera el menú «Campos». Nuevo botón **Resetear** en el menú principal, con confirmación: borra oro, Taller, trofeos, héroes, récord y consejos vistos; conserva sonido y velocidad del control.

## V0.75 · Campo nuevo tras cada jefe

- El campo ya no cambia con el reloj sino **al vencer a cada jefe** (`Divide.beaten`): tras el cofre y la reliquia sale del suelo el siguiente, con su nombre, y dura hasta el próximo jefe.
- Octava forma, Aspas: dos brazos que giran. Ocho campos sin repetir: el Claro abre siempre y los demás se barajan en cada partida.

## V0.74 · Un campo por bioma

- `divide.js` pasa de un muro a **siete formas**: Claro, Muro, Rampas, Placas (móviles), Setos, Ruinas y Pasillos. Son cápsulas (segmento con grosor) con un único cálculo de rebote; las bolas nunca se quedan quietas encima.
- Primera vuelta: bosque Claro, cripta Muro, volcán Rampas, cumbre Placas. Segunda: Setos, Ruinas, Pasillos, Placas.
- Cada forma trae sus piezas, carriles y dureza (`hard`), y el material del mundo: seto, ladrillo, roca con lava o hielo.
- Menú «Campos», con un plano de cada uno, para jugar una partida entera con la misma forma y comparar.

## V0.73 · Muro central y arranque con calma

- `dist/divide.js` (`Divide`): un muro parte el campo en dos y las bolas rebotan en él, así que hay que cambiar de lado para defender. Los grupos se turnan de lado, las hordas llegan por los dos y ningún enemigo cruza. La torre de la punta señala el lado desatendido. Con un jefe el muro se recoge y el campo queda entero.
- `board.js`: tableros nuevos con piezas distintas a cada lado y runas repartidas; el pleno pide pasar por ambos.
- Arranque con menos gente (`crowd`: grupos de tres que crecen hasta los tres minutos y medio), primera horda más tarde y disparo más pausado, pero enemigos más duros (`TOUGH`, `warmup`).
- Consejo nuevo en partida: «El muro para el tiro».

## V0.72 · Balance

- La carta de Daño multiplicaba sin tope (×1,2 cada vez) y, junto a la experiencia, disparaba la partida: con ella ganabas siempre y sin ella morías de golpe. Ahora **cada nivel** da un 7 % de fuerza sea cual sea la carta, y Daño suma un 12 % fijo, hasta 8 veces.
- Cada nivel cuesta más experiencia que el anterior (`xpNeed` = 7 + 3,2·n), así que matar más ayuda sin desbocarse.
- La vida de los enemigos sube antes y de forma más gradual (`DOUBLING`, `STEEP_AT`, `STEEP`): aprieta desde el principio y sin muro repentino.
- Menos oro por bajas y cofres, para que el Taller siga siendo una meta a largo plazo.

## V0.71 · Economía al estilo Vampire Survivors

- `dist/economy.js` (`Loot`). **Gemas = experiencia**: las sueltan los enemigos y hay que recogerlas; vuelan al héroe si se pone en su columna o si las toca una bola. Matar ya no da experiencia directa.
- **Oro** aparte (cristales del tablero, algunas bajas, cofres y trofeos): paga el Taller y el cambio de cartas. El banco que hubiera se conserva.
- Seis poderes como mucho por partida. Llenos los huecos, las cartas solo suben los tuyos; con todo al máximo salen oro o corazón. Botón «Saltar» (+10 de oro).
- Los jefes dejan un **cofre** con 1, 3 o 5 mejoras de lo que ya llevas (65/25/10 %) y oro. Las **evoluciones** salen solo del cofre, con sus dos poderes al máximo.
- Objetos del suelo: imán (atrae todas las gemas), bomba, reloj, corazón y doble disparo.
- Subidas de nivel más seguidas (`xpNeed` de 7 a 59; unas 20 por partida) y Daño +20 % por nivel (antes +24 %).
- Taller: nuevos Saber (experiencia) e Imán (alcance), y «Devolver», que recupera todo lo gastado.

## V0.70 · Efectos nuevos, píxel a píxel

- `dist/effects.js` (`Fx`): efectos con los cuatro tonos y la misma rejilla de píxel. Solo pintan; no cambian la partida.
- Explosiones en forma de nube que se abre y se deshace en bocanadas (como mucho cinco a la vez); los meteoritos dejan marca en el suelo.
- Cada enemigo cae según lo que es: los slimes dejan baba, los muertos sueltan huesos, los de fuego arden, los de nieve y los de piedra se rompen y el resto se va en humo. Los jefes, con cuatro explosiones.
- Rayos quebrados que cambian de forma, congelados dentro de un cristal y burbujas en los envenenados.
- Las gemas saltan al caer, brillan y vuelan hasta el marcador. Los orcos y gólems levantan polvo al pisar.
- Ambiente propio y discreto: hojas, motas de luz, brasas y copos. Con «menos movimiento» se apaga.

## V0.69 · Mundos largos, tropas propias y jefes con vidas

- Cada mundo dura 90 s (antes 60) y tiene un jefe, a los 48 s, siempre uno de sus dos.
- Ningún enemigo aparece en dos mundos. Bosque: slimes, goblins, lobos, abejas y setas. Cripta: huesos, murciélagos, arañas, momias, ojos y fantasmas. Volcán: diablillos, orcos, salamandras, tortugas y gólems. Cumbre: pingüinos, muñecos, caballeros y magos.
- Se mueven distinto: los slimes avanzan a saltos y los goblins serpentean; los muertos salen de la tierra dentro del tablero (hasta que salen no reciben golpes) y los murciélagos se lanzan de golpe; los orcos y gólems avanzan a pisotones, con más vida y más lentos; en la cumbre las filas patinan juntas. Varias tropas llevan formación propia.
- Los jefes tienen varias barras de vida: 2 en el primer mundo, 3 en los siguientes y 4 desde la segunda vuelta (×N en el marcador). Al perder una se rehacen, cierran la guardia, llaman a tropas de su mundo y pelean más deprisa.

## V0.68 · Golpes más limpios

- Fuera las estrellas y las pausas de la V0.66. Ahora el enemigo retrocede en la dirección de la bola y vuelve con suavidad, y saltan unas pocas esquirlas hacia ese lado. Los golpes fuertes lo echan más atrás y suenan graves.
- También se quitan las partículas antiguas de cada golpe, que llenaban la pantalla de puntos.

## V0.67 · Vuelve el mago de la referencia

- El retrato del mago en «Elige héroe» y su icono vuelven a salir del dibujo de referencia. Los golpes de la V0.66 se quedan.

## V0.66 · Golpes con peso

- **Golpes:** un destello limpio en el punto de choque. Los fuertes empujan más, suenan graves y detienen la acción unas centésimas (como mucho dos veces por segundo). Los jefes caen con una pausa y una cadena de estallidos. Con movimiento reducido no hay pausas. El humo de las bajas se quita porque tapaba al enemigo.

## V0.65 · El castillo

- **Tres planos:** torreón al fondo (torres, portón con rastrillo, estandartes, ventanas y antorchas), adarve de losas con la sombra del héroe y, por delante de sus pies, las almenas y la cara de la muralla. El héroe ya está dentro del castillo y no pegado encima.
- `Pocket.castle` pinta el fondo (guardado en un lienzo, solo se animan las antorchas) y `Pocket.rampart` lo de delante. A 1 punto = 1 píxel; en pantallas más altas el torreón crece.

## V0.64 · Ritmo nivelado y tutoriales

- **Ritmo:** la vida enemiga sube más despacio y la presión viene de más grupos y más prisa; desde 1:40 la cuesta se empina poco a poco. Medido con partidas simuladas: las bajas ya no se hunden a partir del minuto 3, las subidas de nivel no se cortan y la partida dura unos 5-6 minutos.
- **Experiencia:** cada nivel pide algo más, con un tope de 91, en vez de crecer sin límite.
- **Consejos (`dist/coach.js`):** carteles pequeños que salen cuando hacen falta, sin parar el juego: deslizar, apuntar, rebotes, runas, muralla y poder. Cada uno se va al hacerlo y no se repite. Se quitan desde la pausa.
- **Cómo jugar:** en el menú y la pausa; cinco escenas animadas y el catálogo de las 19 piezas.
- `tools/ritmo.cjs`: simula partidas con jugador torpe, normal o bueno y da los datos del ritmo.

## V0.63 · Los héroes de la referencia, tal cual

- `arte/heroes/`: la imagen de referencia y su cuadrícula original recuperada, un mapa de píxeles por héroe. De ahí salen los retratos de «Elige héroe», el icono del menú y los personajes de la partida.
- `tools/heroes.cjs`: 24 fotogramas de reposo y 26 de ataque moviendo piezas del propio dibujo (orbe y báculo, arco y flecha, martillo), a 1 punto = 1 píxel. Usar `node tools/cast-frames.cjs` y `node tools/icons.cjs`.
- El héroe pisa el borde de la muralla; en pantallas con pocos puntos la experiencia es una línea fina arriba del todo y los datos se pintan por encima del sombrero.

## V0.62 · Retratos nuevos de los héroes

- **Elige héroe:** caras en grande del mago seta, el pícaro asustado y el guerrero del cuerno roto, redibujadas a 1 píxel a partir del nuevo diseño. También cambian en el icono de héroe del menú.
- La altura de los retratos sale del hueco real de la pantalla, así que «Volver» cabe siempre entero.

## V0.61 · Presentación a tamaño real y menú oscuro

- **Presentación:** la ilustración ya no se estira; 1 punto del dibujo = 1 píxel en cualquier pantalla. El logo queda arriba y «PRESS START» abajo; la escena se recorta o el cielo crece según el hueco, y el dragón se recoloca para no taparse con el logo.
- Cada pieza animada lleva solo sus puntos (antes el dragón arrastraba trozos del logo y del orbe) y un borde oscuro que la separa del fondo.
- **Menú principal:** fondo oscuro y solo el logo arriba, sin el desfile de personajes.

## V0.60 · Pocket Siege — nueva identidad y presentación

- Nuevo logotipo y splash aprobado: dibujo raster de 320×568, cuatro colores LCD exactos, sin suavizado ni dithering. Se conserva el original en `arte/splash/pocket-siege-320.png`; herramienta de importación en `tools/pack-pocket-siege-splash.cjs`.
- Presentación animada por capas: entrada del dragón y el arquero, caída del logo, proyectil que se desplaza y rebota, destellos de impacto y parpadeo del texto. Todo se pinta sobre la rejilla LCD, sin interpolación. El mago y el guerrero permanecen en la ilustración base; no son ciclos dibujados nuevos.
- Nuevo nombre visible, logo del menú e icono. Las claves de progreso, controles, físicas, reglas y sonido existentes no cambian.
- Conserva las animaciones de combate y mejoras de V0.59. Respeta reducción de movimiento.

## V0.59 · Animación más limpia y contenida

- **Sin parpadeo:** cada criatura tiene un único dibujo limpio y la animación solo mueve piezas enteras (cabeza, patas, alas, cola) o quita y repite siempre las mismas filas lisas. La cara no se deforma. El parpadeo medido baja un 70 %.
- **Menos exagerado:** los movimientos, los golpes y las derrotas quedan en torno a la mitad de amplitud y los ciclos van más despacio. La medida general es `CALM` en `tools/cast-frames.cjs`.
- **Tamaño de siempre:** los monstruos vuelven a unos 34 píxeles y los jefes a sus dos tallas anteriores (en la V0.58 se habían agrandado). Cada uno se redibuja limpio a esa medida; el píxel sigue siendo único.
- El destello de golpe dura un fotograma y no se repite antes de medio segundo.

## V0.58 · Muralla Arcana: nombre, logotipo y animación de dibujos animados

- **Nombre nuevo:** Toy Attack pasa a llamarse **Muralla Arcana**. El progreso guardado se conserva (las claves internas no cambian).
- **Logotipo** dibujado punto a punto (`tools/logo.cjs`): menú, presentación e icono del juego. Versiones para compartir en `arte/logo/`.
- **Criaturas a su tamaño original:** los 48 enemigos y 8 jefes de `arte/pocket-refresh` ya no se encogen; se ven alrededor de un 40 % más grandes. La zona de golpe y la dificultad no cambian.
- **Animación fluida** (`tools/cast-frames.cjs` → `dist/pocket-cast.webp/json`): ciclos de 24 fotogramas con aplastar y estirar, arrastre y anticipación según la familia; 6 fotogramas de golpe y 10 de derrota. Los héroes pasan a 24 de reposo y 26 de ataque.
- **Un solo tamaño de píxel:** nada se amplía ni se reduce al pintarlo y todo cae en la rejilla. Contornos de un punto, sin líneas dobles ni puntos sueltos.
- **Jefes:** la ilustración de llegada usa el dibujo nuevo, salta a escena y respira (`tools/boss-scenes.cjs`).
- **Cripta:** en la oscuridad asoma tenue el dibujo de cada criatura en vez de dos puntos por ojos.

## V0.57 — Actualización artística del bestiario

- 56 diseños aprobados: 48 enemigos de 128×128 y 8 jefes de 256×256. Siluetas simplificadas, personalidad cartoon, cuatro tonos exactos y fondo transparente. Los originales editables están en `arte/pocket-refresh/`.
- Actualizados los tres atlas activos: combate (1.024 celdas de animación, 16 por ciclo y dos tallas de jefe), miniaturas y retratos de aparición. Las poses se adaptan automáticamente a los ciclos originales; no se han generado nuevos ciclos dibujados a mano.
- No se cambia el código de ejecución, los héroes, pivotes, interfaz, sonido ni las mecánicas. Ver `arte/pocket-refresh/README.md` para regenerar los atlas.
- Prueba del motor sin audio: partida de 8 segundos a 120 Hz, con render en el lienzo LCD. Pendiente comprobar las animaciones en Safari/iPhone real.

## V0.57 — Presentación, música de consola y letra original

- **Presentación** (`dist/splash.js`, `tools/splash.cjs`): Mago, Pícaro y Guerrero suben a la muralla de noche, cae el título y espera un toque, que también enciende el sonido.
- **Sonido de consola** (`dist/audio.js`): dos voces de pulso, bajo triangular y ruido, generados al vuelo sin archivos. Música propia para el menú, cada mundo y los jefes; se acelera con la muralla en peligro. Avisos para nivel, reliquia, poder listo, vida perdida, récord y jefe vencido.
- El botón de sonido pasa por Música, Efectos y Mudo, y se recuerda (`toy-attack-music`, además de `toy-attack-muted`).
- **Letra**: los títulos vuelven a la forma cuadrada original de Press Start 2P; se mantiene la tilde legible en mayúsculas.
- Pendiente: escuchar la mezcla y probar la fluidez en un móvil real.

## V0.56 — Un solo píxel, caras grandes, iconos nuevos y cámara de aventura

- **Píxel único**: letras, títulos, iconos, figuras y caras se dibujan a tamaño real; nada se amplía. Tres letras propias (`Toy Pixel 8/16/32`, derivadas de Press Start 2P con licencia OFL, `tools/pixel-font.py`). Las mayúsculas con tilde ya se leen bien.
- **Elegir héroe**: retrato grande de cada uno (`tools/faces.cjs`); los bloqueados salen en sombra con su progreso.
- **Iconos**: 61 nuevos en dos tallas (`tools/icons.cjs`). Cada mejora, poder, reliquia y compra del Taller tiene el suyo.
- **Cámara desde arriba e inclinada**: suelos de baldosas de 16×16 (`tools/floors.cjs`), muros laterales por mundo, azotea y cara sur de la muralla, piezas con altura y sombras. Al cambiar de mundo la cámara se desliza a la sala siguiente por una escalera.
- No cambian las reglas ni la dificultad.
- Pendiente: probar fluidez en un móvil real.

## V0.55 — Tropas, ocho jefes y llegada ilustrada

- **Un solo estilo**: se quita el selector de estilo; el juego usa siempre la consola verde. El arte pintado queda solo como fuente y reserva si falla la carga.
- **Tropas** (`dist/troops.js`): los enemigos llegan en grupos de una misma familia (20 tropas, 5 por mundo) con cabecilla y formación compacta. Si quedan pocos a la vista entra otro grupo. Por las puertas laterales salen parejas.
- **Ocho enemigos nuevos**: lobo (la manada corre a la vez), abeja (zigzag), momia (se levanta una vez), ojo (esquiva), salamandra (al caer enciende una pieza), tortuga (se esconde), muñeco de nieve (crece) y pingüino (patina).
- **Cuatro jefes nuevos**: Roble Maldito (golpear 4 runas), Rey Lich (se desvanece y marca dónde vuelve), Coloso de Lava (golpes seguidos lo agrietan) y Yeti (romper su bola de nieve). Cada uno con trofeo y reliquia. No se repite jefe hasta ver los ocho.
- **Llegada del jefe**: alarma, ilustración propia, nombre y pista; se salta con un toque. Después entra a pisotones.
- Arte: `tools/creatures.cjs` (dibujo vectorial), `tools/pocket-frames.cjs` (muñecos), `tools/boss-scenes.cjs` (ilustraciones).
- Simulación: 0 % del tiempo sin enemigos a la vista (antes 0,6 %) y menos de 0,5 % con menos de tres (antes 7,4 %).
- Pendiente: probar fluidez y sonido en un móvil real.

## V0.54 — Mundos con reglas propias y reliquias de jefe
- `dist/worlds.js`: Bosque, rachas de viento que curvan el tiro (la mira enseña la curva). Cripta, a oscuras: las runas encendidas alumbran y lo alumbrado recibe +35% de daño; un pleno ilumina todo 7 s. Volcán, dos piezas al rojo encienden las bolas y estallan al tercer golpe. Cumbre helada, las bolas no pierden velocidad y las tropas retroceden más.
- Al entrar en un mundo, un rótulo breve con su nombre y su regla; no detiene la partida.
- `dist/relics.js`: cada jefe vencido deja elegir una de tres reliquias (la primera, la suya). Hay once y caben cinco por partida; después, los jefes dan más gemas.
- La mira de puntos ahora se ve también en el estilo Pocket.

## V0.53 — Progreso entre partidas
- `dist/progress.js`: los cristales recogidos se guardan siempre, aunque se gasten en cambios durante la partida, se reinicie o se salga de la app a mitad.
- Taller (menú y pantalla final): ocho mejoras permanentes — Fuerza, Ritmo, Muralla (hasta 4 vidas), Ventaja (mejoras de salida), Poder, Cazador (jefes), Fortuna y Cambio (gratis). Cada nivel cuesta más.
- Trofeos: vencer a cada jefe, aguantar 3, 5 y 8 minutos y sumar 25 plenos; pagan cristales una vez. Los héroes siguen desbloqueándose por bajas.
- Guardado en el dispositivo: `toy-attack-progress-v1`. No se comparte entre navegadores ni móviles.
- Menú compacto en pantallas bajas.

## V0.52 — Tablero de pinball fijo
- `dist/board.js`: las piezas ya no caminan entre las tropas. Forman un tablero fijo entre la muralla y los enemigos, con 6 diseños de 60 s que rotan. Las filas dejan pasillos rectos entre piezas para disparar directo.
- Runas: se encienden al tocarlas; con todas encendidas hay pleno (bolas extra y carga del poder). Las piezas rotas vuelven a los 8 s si su sitio está libre.
- `dist/pocket-pegs.js`: piezas de máquina sin caras (tambor, revólver, dianas, paletas, cuñas, runas en rombo) en lugar de criaturas.
- Las dianas dan cristales al completar las tres, no en cada golpe.
- Equilibrio: como el tablero se aprovecha mucho más, las tropas tienen más vida (`TOUGH` 1,45) y la amenaza se dobla cada 45 s (`DOUBLING`) en vez de cada 60.
- Sustituye a `settlePeg` y a las piezas por oleada de V0.50.

## V0.51 — Jefes que hay que pensar
- `dist/bosses.js`: los jefes llevan guardia y casi no reciben daño (×0,03) hasta que se provoca su punto débil (×3). Escudo y anillo = cerrado; flechas = golpéalo ahora.
  - Dragón: abre la boca al apuntarte; si le das bastante, corta el ataque y queda aturdido.
  - Rey Slime: suelta crías que vuelven a curarle; mientras vivan, casi no recibe daño.
  - Minotauro: embiste hacia tu columna; si estás cerca de un borde, se estampa y queda aturdido.
  - Reina Araña: intocable mientras quede algún huevo; después, 7 s expuesta.
- El poder del héroe rompe cualquier guardia unos segundos.
- Presentación con nombre y pista, dibujos un 20–50 % mayores (`tools/pocket-frames.cjs`), bordes de arena, aplastan los pivotes que pisan y llegan menos tropas durante el combate.
- Suben despacio hacia la muralla: si llegan, cuestan una vida. Al vencerlos: cristales y una vida si falta.
- Primer jefe en la tercera horda y después cada dos; su vida crece menos con el tiempo.

## V0.50 — Pivotes con vida
- `dist/pocket-pegs.js` (estilo Pocket): los 19 pivotes pasan de disco con símbolo a criatura u objeto. Miran la bola más cercana, parpadean y reaccionan al golpe; los normales cambian con el mundo.
- Enseñan su estado: el huevo se agrieta, el cristal pierde puntas, la bomba parpadea en su último golpe, el glotón muestra las bolas tragadas, el tótem despierta y el muñeco de nieve duerme mientras se recarga.
- La espada giratoria y la rampa se dibujan con la forma real del choque.
- `settlePeg`: los pivotes nuevos ya no nacen encima de los de la oleada anterior; buscan hueco en su columna (hasta 36 unidades) y, si no lo hay, no salen.

## V0.49 — Una sola rejilla de píxeles
- Letra, héroes, enemigos, pivotes, bolas, iconos, suelo y cabecera comparten rejilla: 1 píxel del dibujo = 1 píxel de la pantalla LCD, y cada uno ocupa un número entero de píxeles reales del móvil (`Pocket.layout`, 240–430 de ancho). Los titulares usan la letra al doble.
- Se dibuja en un lienzo pequeño y `Pocket.present` fija cada píxel a uno de los cuatro tonos: sin bordes difuminados.
- Los menús miden en `--lp` (un píxel de la pantalla). Pivotes redondos e iconos pequeños son mapas de píxeles hechos a medida; los pivotes miden lo mismo que su zona de choque.
- Héroes y jefes llevan dos tallas en `pocket-frames.webp` para verse grandes en cualquier pantalla.
- Corregido (V0.48): en algunas pantallas un radio negativo durante la carga detenía el bucle del juego. El bucle ya no se para por un fallo de dibujo.

## V0.48 — La consola
- **Máquina visible:** cuerpo de plástico crema, marco hundido, cristal con reflejo, deslizador, botón de poder con doce pilotos de carga, altavoz y marca. Se dibuja a resolución completa en capas propias (`Pocket.layout/machine/controls`); los menús se abren dentro de la pantalla.
- **Letra retro:** Press Start 2P (licencia OFL en `dist/vendor/`), sin suavizado y a escala entera.
- **Gráficos legibles:** `tools/pocket-grid.cjs` recupera la rejilla de píxeles original de las láminas. Enemigos ×2, jefes ×3; héroes y dragón usan sus ciclos dibujados ×2. En pantallas de densidad ×1–2 la escala puede no ser entera. Todos los enemigos salvo el dragón se animan ahora según su familia.
- **Héroe el doble de grande**, sobre un cielo claro; cabecera compacta. Pivotes oscuros con símbolo claro.
- Nuevo `dist/pocket-mini.webp` (iconos y pivotes); `pocket-atlas.webp` lo genera `tools/pocket-frames.cjs` (no usar `pack-pocket.cjs` después: lo sobrescribe). Se retiran `pocket-icons.webp` y `pocket-casing.webp`, ya sin uso; la lámina de la carcasa sigue en `arte/pocket/`.
- Reglas intactas. La altura del tablero varía un poco en Pocket porque la consola ocupa espacio.

## V0.47 — Estilo Pocket
- Integra el arte de la rama `chatgpt/pocket-art-v042` (LCD de cuatro tonos, carcasa crema y deslizador verde) sobre la V0.46, conservando poderes, controles, muralla y suelos en movimiento. Las reglas y las colisiones no cambian.
- El juego arranca en **Pocket**; el último botón del menú alterna con **Pintado** (el arte gouache de V0.46) y la elección se recuerda (`toy-attack-style`). Si el arte Pocket no carga, se usa el pintado.
- `tools/pocket-frames.cjs` genera `dist/pocket-frames.webp`: 47 personajes × 16 fotogramas a tamaño real de píxel. 11 usan los ciclos dibujados de la rama; los otros 36 se animan según su familia (limo, volador, fantasma, araña, caminante, pesado, jefe).
- Suelos Pocket sin costura, a escala y en trama clara; los tonos oscuros quedan para personajes, bolas y pivotes.
- `dist/pocket.js` traduce los colores a cuatro tonos al dibujar, sin releer la pantalla en cada fotograma. Resolución interna de 430–640 píxeles de ancho, elegida para que todos los píxeles midan lo mismo.
- Regenerar: `npm install --no-save sharp && node tools/pocket-frames.cjs`. `pocket-motion.*` es material fuente de esa herramienta; el juego no lo carga.
- Pendiente: fluidez y sonido en un móvil real.

## V0.46 — Personajes separados del fondo

- Suelos con menos color, brillo y detalle (tono por mundo en `tools/pack-cartoon.cjs`); el volcán conserva la lava. Niebla y reflejos más tenues.
- Los enemigos llevan un borde claro fino (`rim()`), incluido en el atlas; las piezas no, para distinguirlos.

## V0.45 — Arte gouache y héroes animados

- Integra el arte pintado de la rama `chatgpt/gouache-art-v041` (personajes, iconos, suelos y materiales) con los poderes, controles y muralla de V0.44.
- Héroes con 59 fotogramas cada uno: reposo, paso, carga, golpe y recuperación. `tools/animate-heroes.cjs` los genera a partir de las nueve poses pintadas; `CartoonMotion.play` elige el fotograma según el ritmo de tiro, la velocidad y el poder.
- `tools/pack-cartoon.cjs` recorta respetando el borde pintado y convierte cada suelo en una tesela sin costura ni estiramiento, algo apagada para que destaquen los personajes. La lava late.
- Escenarios a la escala de los personajes: `widen()` une tres columnas de la misma pintura por el corte que menos se nota; en el bosque deja un solo camino.
- Para regenerar: `npm install --no-save sharp`, `node tools/pack-cartoon.cjs` y `node tools/animate-heroes.cjs`.
- Solo cambia lo visual: reglas, físicas y dificultad son las de V0.44.

## V0.44 — Poderes de los héroes

- Medallón de poder a la derecha de la franja del pulgar. Se carga con las bajas (1,5 % cada una, los jefes diez veces más), con el tiempo (0,6 % por segundo) y al perder una vida (35 %).
- Mago: nueve meteoritos sobre los grupos. Pícaro: 22 flechas que atraviesan todo bajo el héroe. Guerrero: martillazo que hace retroceder, daña y aturde.
- El daño es una parte de la vida de cada criatura, así que vale lo mismo al principio y al final; los jefes reciben solo un 10 %.
- Se lanza con un toque, con un segundo dedo sin soltar el control o con la barra espaciadora. Arrastrar desde el medallón mueve al héroe y no gasta el poder.
- Iconos con una sola forma, números de nivel más legibles y, si falla la carga del arte, tres intentos y figuras de V0.39 en lugar de los robots.
- Simulado: mediana de 401-426 s sin poder y 406-470 s con él. Sin probar en un móvil real.

## V0.43 — Suelo ilustrado

- `dist/world-bg.js` ya no usa WebGL ni aspecto realista: dibuja cada mundo con formas planas, contorno y sombra en dos tonos, como los personajes. Se genera a la resolución de la pantalla y se repite sin costura.
- Sigue avanzando con los pivotes y tiene piezas animadas: hierba y sombra de copas, antorchas y niebla, lava y brasas, brillos y copos.
- Sustituye al suelo realista de V0.41.

## V0.42 — Recorte limpio, tamaños y muralla

- `tools/pack-cartoon.cjs` separa las figuras sobre la lámina entera: elimina los restos de fondo, la sombra pintada y las motas de figuras vecinas. Los huecos cerrados se indican en `pockets`.
- Goblins, murciélagos y demás criaturas pequeñas se dibujan más grandes (`enemySize`). Los radios de colisión no cambian.
- Vuelve la muralla de piedra bajo el héroe (`drawWall`).

## V0.41 — Suelo vivo

- `dist/world-bg.js` sustituye los tableros pintados, que salían estirados, por suelos generados con WebGL: textura con relieve, iluminada en cada fotograma.
- El suelo avanza a la misma velocidad que los pivotes. Movimiento propio de cada mundo: luz entre los árboles, antorchas y niebla, lava, ventisca.
- Menos brillo y contraste para que destaquen los personajes. Con "reducir movimiento" activado solo queda el avance.
- Baja la resolución del suelo si el móvil va lento. Sin WebGL se usa el tablero pintado, recortado a su proporción real.
- Las reglas y físicas no cambian.

## V0.40 — Cartoon 2D
- Arte original ilustrado: 66 sprites de entidades (3 héroes, 44 enemigos/jefes y 19 pivotes), 30 iconos y 4 tableros, en cuatro atlas WebP con metadatos.
- El render 2D es el activo; los modelos y atlas V0.39 se conservan. No se modifican las reglas ni físicas.
- Tres poses por héroe (reposo, anticipación, disparo); movimiento por familia, rebote, flotación, squash/stretch, retroceso, impacto, desaparición y pulsos de pivotes mediante animación procedural. Los enemigos no tienen ciclos de fotogramas dibujados individualmente.
- Los originales se conservan en `arte/cartoon/`; la integración está en `dist/cartoon-*.js` y los atlas en `dist/cartoon-*.webp`. 
- Para probar: sirve `dist/` con un servidor HTTP estático (por ejemplo `npx http-server dist`) y abre el index. Para reconstruir atlas: `npm install --no-save sharp` y `node tools/pack-cartoon.cjs`.
- Ver documentación de arte en `arte/cartoon/README.md`.

## Arte de referencia

`arte/` contiene el atlas de estilo, las láminas limpias y los textos (`PROMPTS.md`) para trabajar el arte con otra IA. Se regenera con `node tools/style-atlas.js`. El juego no carga nada de esa carpeta.

## Cambios de V0.39

- Temática RPG de fantasía: 14 familias de criaturas y jefes (slimes, goblins, orcos, esqueletos, dragón...). Los tipos de enemigo y sus reglas no cambian; `family` en `toy-3d.js` asigna el cuerpo de cada uno.
- Héroes en lugar de cañones: Mago, Pícaro y Guerrero, con los mismos valores y desbloqueos que antes.
- Mundos: Bosque, Cripta, Volcán y Cumbre Helada. Interfaz de madera, oro y pergamino. Habilidades renombradas.
- Fuente Germania One incluida en `dist/vendor/` (licencia OFL).
- `tools/bake-atlas.js` regenera los sprites de respaldo y del menú desde los modelos 3D. Ejecutarlo al cambiar una criatura.

## Cambios de V0.38

- Control relativo: el cañón se mueve con el dedo sin saltar hacia él. Un toque rápido lo lleva a ese punto. Velocidad ajustable (Suave, Normal, Rápido) en el menú y la pausa.
- Un único juego de iconos (`iconPaths` en `index.html`) para cartas, marcador, avisos y habilidades activas. Textos reducidos.
- Arte: contorno de dibujo animado, reflejos de plástico, suelo ilustrado por sala (`paintMat` en `toy-3d.js`), cañón nuevo, barrera a rayas, humo y estrellas.
- Calidad adaptativa: si el móvil va lento, baja la resolución y después quita el contorno.

## Cambios de V0.37

- Zona para el pulgar bajo el tablero, con un mando que sigue al cañón. Arrastrar sobre el tablero sigue funcionando.
- Cada grupo entra deslizándose completo, para que se vea antes de recibir disparos.
- Puertas laterales: desde el segundo 12, juguetes ligeros entran por los lados con un aviso previo de 1,5 s.

## Cambios de V0.36

Arte:
- Cuatro salas que cambian el color de la máquina cada minuto: Juguetería, Dormitorio, Jardín y Desván.
- Colores más vivos, tapete que avanza con los juguetes, y juguetes que parpadean, saltan, se aplastan al recibir golpes y se enfadan cerca de la línea.
- Menú, cartas de mejora (con iconos), pausa, final y marcador rediseñados. Números de daño y estelas del color de cada bola.

Diseño:
- Perder una vida hace retroceder a los juguetes y les quita un 35% de su vida (no afecta a los jefes).
- Los cristales permiten cambiar las opciones de mejora: 40, y 30 más por cada uso en la partida.
- Mira de puntería y disparo más recto (desvío lateral de ±22 a ±10).
- Progreso hasta la próxima oleada y vida del jefe en el marcador.
- Pausa automática al salir de la pestaña, botón de sonido y respeto a "reducir movimiento".

Sin cambios: control por arrastre, bucle de juego, físicas de rebote, enemigos y datos guardados.

## Ejecutar

No requiere instalar dependencias. Desde la raíz del repositorio:

```sh
python3 -m http.server 8000 --directory dist
```

Abre http://localhost:8000. Se recomienda un servidor HTTP local porque el juego usa módulos JavaScript.

## Archivos

- `dist/index.html`: juego, interfaz, lógica y físicas.
- `dist/toy-3d.js`: render 3D.
- `dist/toy-atlas.js`, `toy-atlas.json`, `toy-atlas.png`: atlas de recursos.
- `dist/vendor/`: Three.js y librerías incluidas (con licencia original).

## Colaboración con ChatGPT y Claude

Este repositorio es el punto de partida compartido. Antes de cambiar el juego, revisar el código y confirmar la versión base. Mantener el control táctil y el bucle de juego; documentar cambios y probarlos en móvil.

