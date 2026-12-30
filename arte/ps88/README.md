# ECHO PS-88 · consola retro

Diseño del 30 de diciembre de 2026: carcasa marfil desgastada, logotipo ECHO, botón A granate y reflejo de Oliver sin dedos visibles.

## Composición

Todas las capas WebP (933 × 1686 px) comparten el mismo lienzo y están alineadas: no recortar ni escalar individualmente. Renderizar en orden `02`, `03`, `06`, `07`, `01`, `04`, `05`. La carcasa tiene el hueco de pantalla transparente y los alojamientos vacíos para las dos piezas móviles. La capa de reflejo es una imagen completa del cristal con Oliver, no una máscara de silueta; fundir su opacidad a cero para revelar el cristal oscuro de abajo. La capa de juego puede entrar dentro del mismo hueco al encenderse. Para los controles, usar los pivotes de `layers.json`: escalar ligeramente el botón A y mover el deslizador por X; una sombra dinámica sutil mejora el contacto con la carcasa. `preview.webp` es la composición de comprobación, no un sprite móvil. Los rangos de recorrido son recomendaciones iniciales de animación.

Estos recursos son nuevos y no sustituyen todavía ninguna escena o lógica de V1.45.

## Lágrimas de Oliver

`06-lagrima-izquierda.webp` y `07-lagrima-derecha.webp` son capas de humedad independientes, extraídas del retoque realista y con pequeños márgenes de piel difuminados. La izquierda y derecha se refieren a los lados de la pantalla. Revelarlas de arriba hacia abajo con un clip animado y opacidad progresiva para imitar la caída: no desplazar las capas, ya que el borde de piel debe permanecer registrado con el rostro. Fundirlas junto con el reflejo cuando se encienda la consola. `preview-lagrimas.webp` muestra ambas capas al 100 %. `preview.webp` conserva la variante sin lágrimas. No se ha modificado la lógica del juego.
