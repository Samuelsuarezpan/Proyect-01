# Pocket Siege — animaciones V0.89
Paquete visual para el proyecto Samuelsuarezpan/Proyect-01 (main, V0.89). Se revisaron README, index.html, pocket.js, wound.js, bosses.js, duel.js y los ocho módulos boss-*.js de GitHub. La lógica de tres actos es de V0.80–V0.84, conservada en V0.89.

## Contenido
- 136 clips corporales de 24 fotogramas (3264 fotogramas): tres héroes y ocho jefes.
- 10 atlas de piezas visuales independientes de 24 fotogramas (240 adicionales).
- PNG con cuatro verdes LCD #102c20 / #35603b / #8bac50 / #c7d98b y alfa binaria en los atlas corporales. Celdas de 128×128 héroes y 256×256 jefes, seis columnas y cuatro filas. El margen de la celda no es tamaño de la silueta. Muestreo nearest-neighbor.
- La arquera conserva el diseño de cara 2. Se han añadido poses corporales y deformaciones localizadas, no una animación dibujada a mano fotograma por fotograma.
- manifest.json: dimensiones, ancla y rutas; state-selector.js: asociación de estados, temporizadores y clips; runtime.js: dibujado sin cambiar reglas. props/: piezas de propuesta, independientes (el adaptador no sustituye aún el dibujo dinámico de las piezas).
- Integración: modifica exclusivamente las llamadas visuales en dist/index.html y dist/wound.js; no escribe en boss-*.js, duel.js ni bosses.js, y no altera mecánicas ni colisiones.

## Tres actos reales
| Jefe | Acto 1 | Acto 2 | Acto 3 |
|---|---|---|---|
| Dragón | Carga de boca, chorro, atragantado | Despegue, vuelo, derribo | Cerco, vuelve a abrir la boca |
| Rey Slime | Crías, espiración de baba, vulnerabilidad | Agacharse, salto, aplastado | Mitades, saltos alternos, recomposición controlada por la lógica |
| Minotauro | Apuntar, embestir, aturdido | Empuñar, lanzar hacha, sin arma | Pisotón, ola, embestida |
| Reina Araña | Nido, telaraña, vulnerabilidad | Colgarse, apuntar, morder, caer | Tejer, veneno, agotamiento |
| Roble | Runas, raíces, abierto | Fruta, retorno, abierto | Aviso, zarzas, abierto mientras se mueven |
| Lich | Mostrar, barajar, elegir | Portal, aparición, maldición | Mostrar ritual, descarga, agotamiento |
| Coloso | Calor, lava, coraza rota | Puños, carga, sin puños | Aviso, erupción, agotamiento |
| Yeti | Levantar bola, lanzar, aplastado | Empujar bloque, resistir, aplastado | Aviso, ventisca, agotamiento |

Los avisos, hitboxes y efectos independientes se mantienen sincronizados con los módulos originales. El selector no escribe estados, RNG, temporizadores ni daño. Los GIFs son **demostraciones de los clips con algunas piezas de contexto**, no partidas capturadas en vivo ni duraciones definitivas de ataque.

## Héroes
Mago: reposo, carga, tiro, recuperación, lanzamiento de meteoritos (1.7 s), impacto y derrota. Arquera: tiro y ráfaga (22 flechas de la habilidad actual). Guerrero: martillo y onda de poder (impacto a los 0.28 s de su poder de 0.75 s), impacto y derrota.

## Ejecutar y comprobar
La integración visual está incorporada en dist/index.html y dist/wound.js. Servir dist con el servidor habitual. El juego recupera los sprites antiguos si una imagen aún no está disponible.
- Prueba de selección/paleta: `node dist/siege-motion/verify.cjs` (requiere sharp).
- Pendiente de validar: los tres actos de cada jefe en partida, tanto en modo normal como movimiento reducido, y el rendimiento en iPhone.

La instalación se verificó en copia local del index y wound de V0.89: las anclas de sustitución coincidieron y el JavaScript pasó la comprobación de sintaxis. No se pudo lanzar el navegador local (binario ausente); no se ha validado una partida completa ni el rendimiento móvil. El adaptador de piezas visuales independientes tiene que completarse si se quieren sustituir las piezas procedurales del juego.
