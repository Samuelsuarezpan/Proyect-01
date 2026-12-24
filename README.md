# Toy Attack — V0.42 Pocket

Prototipo de supervivencia Plinko de Samuel Suárez Pan. Copia del proyecto de ChatGPT Sites (versión guardada 24, 22/12/2026).

La importación inicial se etiquetó V0.12, pero el juego ya mostraba V0.35; se continúa la numeración del juego.

## V0.42 — Pocket
- Revisión exclusivamente visual sobre V0.41. Pantalla LCD de 280 píxeles internos de ancho, cuatro tonos de verde, carcasa física crema/verde y deslizador táctil integrado. La pantalla se dibuja a la cadencia del navegador; las físicas continúan a 120 Hz.
- Arte original: 66 entidades (3 héroes, 44 enemigos/jefes, 19 pivotes), 30 iconos, 9 poses y 4 escenarios. 11 ciclos de 16 fotogramas (176 celdas, 70 ms por fotograma), incluidos tres héroes y ocho enemigos representativos. El resto de variantes conserva sus sprites propios, con actuación procedural por familia, congelación, impacto, aviso de ataque, muerte y pulsos. No se modifican las colisiones ni el control.
- Assets activos: `dist/pocket-*.webp`, `dist/pocket-data.json`, `dist/pocket-motion.json`, `dist/pocket-anim.js`, `dist/pocket-loader.js`. Láminas fuente compactas con sus cuadrículas originales en `arte/pocket/`; atlas de movimiento editable por celdas de 64 px. Se conservan todos los gráficos anteriores.
- Para reconstruir atlas estáticos: `npm install --no-save sharp` y `node tools/pack-pocket.cjs`. Los ciclos ya están empaquetados; el importador `tools/pack-pocket-motion.cjs` admite GIFs de reemplazo. Para jugar, servir `dist/` por HTTP (por ejemplo `npx http-server dist`).
- Prueba automatizada: `node test-pocket.cjs` (requiere @napi-rs/canvas). El rendimiento real en Safari/iPhone queda pendiente de medición.
 
## V0.41 — Gouache ilustrado
- Revisión exclusivamente estética sobre V0.40: misma temática RPG, mismas criaturas, mismos identificadores, mismos colores funcionales, mismas reglas y físicas.
- Los 66 sprites, los 30 iconos, las nueve poses de los tres héroes y los cuatro mundos se han repintado con gouache mate, volumen por manchas de color, grano de pincel y contornos suaves. Las animaciones procedurales existentes se mantienen.
- Se añade una lámina de ocho materiales pintados, aplicada en el menú, cartas, controles y marco del tablero; las bolas tienen un acabado mate. Elementos auxiliares (barras, partículas y avisos) permanecen procedurales por claridad y rendimiento.
- Los atlas siguen en `dist/cartoon-*.webp`; `dist/gouache-ui.webp` contiene materiales. Las nueve láminas fuente están en `arte/cartoon/`. Versión previa preservada en la rama chatgpt/cartoon-art-v040.
- Para reconstruir: `npm install --no-save sharp` y `node tools/pack-cartoon.cjs`. Para jugar: servir `dist/` por HTTP.
 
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

