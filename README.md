# cambiaTREN!

Juego de atención: los trenes salen de un túnel y avanzan solos. Toca los desvíos para que cada uno llegue a la estación de su color. Son 15 niveles que se suben como una torre, siempre desde el primero: hay 3 vidas para toda la subida y al perderlas se vuelve a empezar. Desde el nivel 6 hay un taller que pinta algunos trenes de otro color (el letrero muestra con cuál salen) y desde el 11 un semáforo a la salida del túnel: por 4 segundos no sale ningún tren y los de afuera van a media velocidad, con un uso al empezar y otro cada 10 trenes; toda partida se puede ganar sin usarlo. Los aciertos seguidos forman una racha que pasa de nivel en nivel, y salvar un tren a último momento es un «¡Justo!»: solo se celebran, no cambian la dificultad. El tren negro está en todos los niveles y no va a una estación: cruza otro túnel. Quedan guardados los récords de cada nivel. Hay tres modos: Normal, Difícil y Experto. Cambian la cantidad de trenes, la velocidad y el tiempo para decidir.

HTML, CSS y JavaScript, sin dependencias ni compilación. Se instala como app, funciona sin internet y se actualiza sola: busca versiones nuevas al abrir, al volver a la app y cada media hora, y cambia en el menú, nunca en medio de una partida (`js/app/update.js`).

```
npm start            # http://localhost:5180
npm test             # reglas, mapas y música
npm run version-pwa  # después de cambiar el juego: actualiza la copia para jugar sin internet
npm run dificultad   # mide qué tan difícil es cada nivel, con jugadores simulados
npm run calibrar     # busca la espera máxima entre trenes para que cada nivel sea más difícil que el anterior
```

## Organización

- `js/engine`: reglas, mapas y niveles. No sabe nada de la pantalla.
- `js/ui`: tablero, trenes, paisajes, inicio y pantallas entre niveles.
- `js/audio`: música, efectos y sonidos de locomotora (`train.js`), generados al momento (no hay archivos de sonido).
- `js/app`: une todo, guarda los récords.
- `tests`: pruebas, y un jugador automático (`robot.js`).

## Cambiar niveles

Los mapas se dibujan con texto en `js/engine/levels.js`: `T` túnel, `o` estación, `├ ┤ ┬ ┴` desvíos. Ahí mismo están la cantidad de trenes y la velocidad de cada modo.

El túnel está siempre en el mismo lugar (a la izquierda, al centro; arriba si la pantalla es vertical) y lo que cambia son las vías. Cada nivel tiene 5 estaciones como máximo, una por color. Las pruebas exigen que se llegue a todas las estaciones, que cada nivel traiga más trenes que el anterior y que ninguno sea imposible: antes de empezar, el motor revisa cada partida (`js/engine/fair.js`) y descarta las que piden decidir más rápido de lo que promete su nivel (`calm`). Además se simulan subidas completas: en Normal un jugador tranquilo llega al 15 cerca de una de cada tres veces, en Difícil un buen jugador cerca de la mitad, y en Experto un jugador experto termina cerca de una de cada tres.

Con `?prueba` en la dirección, la partida queda visible en `window.partida`.
