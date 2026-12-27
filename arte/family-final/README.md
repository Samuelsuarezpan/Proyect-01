# Pocket Siege — modelos definitivos de la familia
Base: V1.18, main 45f7a1e99322c5651898233631b46d4268453635.

- Arthur = normal (mago). Thomas = impact (guerrero). Eleanor = rapid (arquera). Oliver = oliver.
- Los cuatro archivos *-model son las hojas aprobadas por Samuel. Son la referencia canónica, no sustituir por versiones anteriores.
- *-poses son las nueve poses generadas por héroe: reposo, anticipación, disparo, recuperación, carga, poder, daño, derrota, parpadeo. Las animaciones usan estas poses y desplazamientos enteros dentro de los clips existentes.
- story-panels: llegada, familia, alba, despedida, en ese orden. entra, olvido y splash son ilustraciones individuales.
- La integración utiliza los mismos identificadores, dimensiones de celda, anclajes, estados de animación, rutas de escena y reglas de desbloqueo.
- Regenerar: `node tools/family-final.cjs` (requiere sharp) y `python3 tools/siege-pack.py`. Verificar: `python3 tools/siege-pack.py --check`.
- El splash usa una ilustración unificada en vez de las capas antiguas de héroes y dragón; conserva logo, indicación de inicio, partículas y aparición de Oliver después del desenlace.
- Pendiente de revisión artística y prueba en navegador móvil: continuidad de poses, legibilidad de retratos, encuadres de escenas/splash. No se modifican las reglas ni diálogos del juego.

## Arthur: revisión de animación v2

El diseño definitivo de Arthur no cambia. Nuevas hojas secuenciales: `arthur-cast-v2.png` (12 poses de ataque, anticipación y recuperación) y `arthur-secondary-v2.png` (12 poses de respiración, carga, lanzamiento especial, daño y derrota). Mejoras en el acting de barba, sombrero, bastón y postura. El adaptador mantiene los nueve clips originales, sus 24 fotogramas y las fases de juego.

Después de ejecutar `tools/family-final.cjs`, ejecutar `node tools/arthur-motion-v2.cjs` antes de `python3 tools/siege-pack.py`. La revisión no sustituye los otros héroes ni las ilustraciones. Comprobaciones automáticas: `node dist/siege-motion/verify.cjs` y `python3 tools/siege-pack.py --check`. Prueba visual en el navegador móvil pendiente.
