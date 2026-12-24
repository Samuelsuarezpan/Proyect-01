# Dirección artística Gouache 2D (V0.41)
Reinterpretación pictórica de la V0.40: mismas siluetas RPG y elementos, gouache mate y pincel seco, 2–3 valores de volumen, sin contorno negro grueso; no se cambia la temática. Mantener personajes diferenciados de pivotes por silueta y tamaño.

## Láminas originales 
01–04: héroes, enemigos y jefes (orden y nomenclatura en ../orden.json). 05: piezas y pivotes. 06: iconos de habilidades/UI. 07: cuatro biomas (bosque, cripta, volcán, hielo). 09: materiales de interfaz (madera, pergamino, oro, madera oscura y cuatro piedras por mundo); 08: poses de los tres héroes; filas Mago/Pícaro/Guerrero, columnas reposo/anticipación/disparo.

## Exportación
El script tools/pack-cartoon.cjs recorta, elimina el fondo, centra y empaqueta en celdas cuadradas WebP con transparencia. cartoon-data.json describe los rectángulos. Mantener los identificadores del juego para futuras sustituciones.

## Animación
cartoon-anim.js separa tiempos visuales de las físicas: personajes ligeros saltan, voladores flotan, masas pesadas oscilan, slimes se deforman; el daño y la muerte alteran escala, rotación y opacidad. Los héroes usan tres poses ilustradas más interpolaciones visuales. Los pivotes reaccionan al impacto. Mantiene el ajuste de movimiento reducido. No son animaciones esqueléticas ni ciclos ilustrados cuadro por cuadro para cada enemigo.
