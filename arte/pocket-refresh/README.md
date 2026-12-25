# Toy Attack — bestiario aprobado (V0.57)

- 48 enemigos, celdas RGBA de 128×128; 8 jefes, celdas RGBA de 256×256.
- Los originales se distribuyen en las cinco láminas PNG; index.json identifica las coordenadas y los límites de cada personaje.
- Cuatro colores exactos: #102c20, #35603b, #8bac50, #c7d98b.
- El motor usa sus celdas LCD existentes. Se importan los originales mediante remuestreo de vecino más próximo, sin alterar escalas de colisión, controles o reglas.
- El atlas animado conserva las 16 posiciones por ciclo y las dos escalas de los jefes. Las nuevas poses intermedias se derivan de la nueva pose base y de las dimensiones/movimientos del ciclo previo, con deformaciones locales por familia; no son animaciones dibujadas a mano de principio a fin.
- También se sustituyen las miniaturas y los retratos de aparición de los ocho jefes.
- Para reproducir la importación: extraer los tres WebP anteriores (commit be5702cbc2e7204346df94ad496f9cbaf80712f5) a una carpeta y ejecutar `node tools/refresh-enemy-art.cjs /ruta/a/la/carpeta` desde el repo (requiere sharp). Los archivos resultantes se encuentran en dist/.
