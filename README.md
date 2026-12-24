# Toy Attack — V0.12

Prototipo de supervivencia Plinko de Samuel Suárez Pan. Copia del proyecto de ChatGPT Sites (versión guardada 24, 22/12/2026).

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
