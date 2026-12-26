# cambiaTREN!

Juego de atención: los trenes salen de un túnel y avanzan solos. Toca los desvíos para que cada uno llegue a la estación de su color. Son 15 niveles que se suben como una torre, siempre desde el primero: hay 5 vidas para toda la subida y al perderlas se vuelve a empezar. Desde el nivel 4 hay un taller que pinta algunos trenes de otro color (el letrero muestra con cuál salen), desde el 7 un semáforo a la salida del túnel: por 4 segundos no sale ningún tren y los de afuera van a media velocidad, con un uso al empezar y otro cada 10 trenes (toda partida se puede ganar sin usarlo), y desde el 10 dos estaciones conectadas, que se cambian el color cada vez que entra un tren a una de ellas. Los aciertos seguidos forman una racha que pasa de nivel en nivel, y salvar un tren a último momento es un «¡Justo!»: solo se celebran, no cambian la dificultad. El tren negro está en todos los niveles y no va a una estación: cruza otro túnel. Quedan guardados los récords de cada nivel (la torre marca un corazón dorado si salió limpio o los corazones perdidos) y, por modo, la mejor subida completa: la que perdió menos corazones. El gran reto es terminar cada modo sin perder ninguno. Hay tres modos: Normal, Difícil y Experto. Cambian la cantidad de trenes, la velocidad y el tiempo para decidir.

Cada nivel parte con una cuenta regresiva de 5 segundos sobre el túnel de salida: se ve el tablero completo y se pueden acomodar los desvíos, pero todavía no sale ningún tren ni se puede usar el semáforo (`LOOK` en `js/app/play.js`).

HTML, CSS y JavaScript, sin dependencias ni compilación. Se instala como app, funciona sin internet y se actualiza sola: busca versiones nuevas al abrir, al volver a la app y cada media hora, y cambia en el menú, nunca en medio de una partida (`js/app/update.js`).

```
npm start            # http://localhost:5180
npm test             # reglas, mapas y música
npm run version-pwa  # después de cambiar el juego: actualiza la copia para jugar sin internet
npm run dificultad   # mide qué tan difícil es cada nivel, con jugadores simulados
npm run calibrar     # elige el programa de salida de cada nivel, para que cada uno sea más difícil que el anterior
```

## Organización

- `js/engine`: reglas, mapas y niveles. No sabe nada de la pantalla.
- `js/ui`: tablero, trenes, paisajes, inicio y pantallas entre niveles.
- `js/audio`: música, efectos y sonidos de locomotora. Las muestras de `samples` se mezclan con los efectos sintetizados según el paisaje y el clima. Se guardan para jugar sin conexión. Las ruedas siguen la distancia recorrida y la posición del tren en `rails.js`. El menú y la pausa permiten ajustar música, trenes y ambiente.
- `js/app`: une todo, guarda los récords.
- `tests`: pruebas, y un jugador automático (`robot.js`).

## Cambiar niveles

Los mapas se dibujan con texto en `js/engine/levels.js`: `T` túnel, `o` estación, `├ ┤ ┬ ┴` desvíos. Ahí mismo están la cantidad de trenes y la velocidad de cada modo. `shop` dice dónde va el taller de pintura (desde el nivel 4) y `swap`, el desvío de las dos estaciones conectadas (desde el 10): cada vez que entra un tren a una, se cambian el color entre ellas. El semáforo está desde el 7.

Los niveles 1 a 5 tienen cinco versiones, de la A a la E, y los demás dos, A y B (`js/engine/versions.js`), con otras vías, otros trenes y otro paisaje, pero igual de difíciles. En cada partida nueva toca una que no haya salido en las tres anteriores. Donde hay dos, se alternan, y además se sortea el clima (`SKIES` en `js/ui/landscapes.js`). Para pedir una: `?prueba&version=D`; para medirla: `node tests/calibrar.js normal 3 D`.

Cada nivel está programado entero, y aparte en cada modo: colores, orden de salida, momentos de calma y de esfuerzo, trenes que se pintan y cambios de estación. Siempre es igual. Después de tocar un mapa o un número hay que correr `npm run calibrar` y copiar lo que entrega.

El túnel está siempre en el mismo lugar (a la izquierda, al centro; arriba si la pantalla es vertical) y lo que cambia son las vías. Cada nivel tiene 5 estaciones como máximo, una por color. Las pruebas exigen que se llegue a todas las estaciones, que cada nivel traiga más trenes que el anterior y que ninguno sea imposible: `js/engine/fair.js` mide cada programa, y no se acepta ninguno que pida decidir más rápido de lo que promete su nivel (`calm`). Además se simulan subidas completas: en Normal un jugador tranquilo termina, igual que un buen jugador en Difícil y un experto en Experto, unas ocho de cada diez veces; sin perder un corazón, muy pocas.

Con `?prueba` en la dirección, la partida queda visible en `window.partida`.
