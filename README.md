# Cambiavía

Juego de atención: los trenes salen de un túnel y avanzan solos. Toca los desvíos para que cada uno llegue a la estación de su color. Son 15 niveles que se suben como una torre, siempre desde el primero: con un solo error se vuelve a empezar. Quedan guardados los récords de cada nivel. Entre fácil, medio y difícil cambian la cantidad de trenes y la velocidad.

HTML, CSS y JavaScript, sin dependencias ni compilación.

```
npm start            # http://localhost:5180
npm test             # reglas, mapas y música
npm run dificultad   # mide qué tan difícil es cada nivel
```

## Organización

- `js/engine`: reglas, mapas y niveles. No sabe nada de la pantalla.
- `js/ui`: tablero, trenes, paisajes, inicio y pantallas entre niveles.
- `js/audio`: música y efectos, generados al momento (no hay archivos de sonido).
- `js/app`: une todo, guarda los récords.
- `tests`: pruebas, y un jugador automático (`robot.js`).

## Cambiar niveles

Los mapas se dibujan con texto en `js/engine/levels.js`: `T` túnel, `o` estación, `├ ┤ ┬ ┴` desvíos. Ahí mismo están la cantidad de trenes y la velocidad de cada modo.

El túnel está siempre en el mismo lugar (a la izquierda, al centro; arriba si la pantalla es vertical) y lo que cambia son las vías. Cada nivel tiene 5 estaciones como máximo, una por color. Las pruebas exigen que se llegue a todas las estaciones, que cada nivel traiga más trenes que el anterior y que ninguno sea imposible: con un toque cada 1 segundo en fácil, 0,8 en medio y 0,6 en difícil se deben ganar, sin ningún error, al menos 17 de 20 partidas.

Con `?prueba` en la dirección, la partida queda visible en `window.partida`.
