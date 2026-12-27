# cambiaTREN!

Juego de atención: los trenes salen de un túnel y avanzan solos. Toca los desvíos para que cada uno llegue a la estación de su color. Hay tres modos, Normal, Difícil y Experto, y cada uno es una torre de 15 niveles propios que se sube siempre desde el primero, con 5 vidas para toda la subida. Se puede practicar suelto un nivel ya superado tocándolo en la torre, y cada día hay un viaje de tres niveles. Los logros desbloquean diseños. Los modos se abren en orden: Difícil al completar Normal, y Experto al completar Difícil (`openModes` en `js/app/storage.js`); con `?prueba` están todos abiertos. El tren negro está en todos los niveles y no va a una estación: cruza otro túnel. Los aciertos seguidos forman una racha que pasa de nivel en nivel, y salvar un tren a último momento es un «¡Justo!»: solo se celebran, no cambian la dificultad. Quedan guardados los récords de cada nivel (la torre marca un corazón dorado si salió limpio o los corazones perdidos) y, por modo, la mejor subida completa: la que perdió menos corazones. El gran reto es terminar cada modo sin perder ninguno.

| | Normal | Difícil | Experto |
|---|---|---|---|
| Desvíos | 2 a 4 | 3 a 5 | 4 a 6 |
| Trenes | 10 a 28 | 15 a 38 | 20 a 48 |
| Taller de pintura | desde el 4 | desde el 4 | desde el 4 |
| Semáforo | desde el 7 | desde el 7 | desde el 7 |
| Estaciones conectadas | desde el 10 | desde el 10 | desde el 5 |
| Doble taller | | desde el 5 | desde el 6 |
| Rescate | | desde el 10 | desde el 7 |
| Desvíos unidos | | | desde el 5 |

## Las seis mecánicas

Nunca hay más de tres en un tablero, contando el semáforo. Cada una se explica la primera vez que aparece.

- **Taller de pintura.** Pinta algunos trenes de otro color. El letrero muestra con cuál salen.
- **Semáforo.** Por 4 segundos no sale ningún tren y los de afuera van a media velocidad. Hay un uso al empezar y otro cada 10 trenes. Toda partida se puede ganar sin usarlo.
- **Estaciones conectadas.** Dos estaciones que se cambian el color cada vez que entra un tren a una de ellas. Las que se turnan funcionan igual con un solo color: una abierta y otra cerrada. Así hay 5 y 6 desvíos sin pasar de cinco colores.
- **Doble taller.** Un segundo taller en un ramal: un tren puede cambiar de color dos veces.
- **Rescate.** Una persona o un animal queda en la vía y hay que tocarlo antes de que llegue el tren. Si no, un fantasma se sube al tren y al llegar cuesta una vida.
- **Desvíos unidos.** Dos desvíos en ramas distintas, unidos por una barra turquesa: un toque mueve los dos.

Cada nivel parte con una cuenta regresiva de 5 segundos sobre el túnel de salida: se ve el tablero completo y se pueden acomodar los desvíos, pero todavía no sale ningún tren ni se puede usar el semáforo (`LOOK` en `js/app/play.js`).

HTML, CSS y JavaScript, sin dependencias ni compilación. Se instala como app, funciona sin internet y se actualiza sola.

## Actualizaciones

El inicio muestra la versión abajo a la izquierda (`js/ui/version.js`). El juego busca una nueva al abrir, al volver a la app, al recuperar internet y cada media hora (`js/app/update.js`). Si la hay, la versión en uso (`sw.js`) baja nada más que los archivos que cambiaron, y el mismo cartel muestra una barra con los bytes que van llegando. Al terminar, el juego se recarga en el menú, nunca en medio de una partida, y avisa que se actualizó. Si la descarga se corta, se sigue jugando con la versión actual y continúa sola, sin repetir los archivos que ya llegaron completos. Los récords y logros no se tocan.

Para publicar una versión: cambiar el número en `js/version.js` y `package.json`, y correr `npm run version-pwa`. La versión en uso lee `VERSION`, `NAME` y `FILES` del `sw.js` publicado, así que esas líneas tienen que conservar su forma.

## Instalar y girar

El inicio ofrece instalar el juego (`js/app/install.js` y `js/ui/install.js`). En Android abre la ventana de instalar del navegador; si no la hay, y siempre en iPhone y iPad, muestra los pasos según el aparato, el navegador y la versión. En iPhone y iPad la app instalada no ve lo guardado en Safari: empieza de cero, y la guía lo avisa.

En celulares se juega en horizontal: derecho, un aviso tapa todo y la partida queda en pausa. Instalado en Android además se fija solo. La posición es `WANT`, en `js/ui/turn.js`. En tablets y computadores se juega como sea.

```
npm start            # http://localhost:5180
npm test             # reglas, mapas y música
npm run version-pwa  # después de cambiar el juego: actualiza la copia para jugar sin internet
npm run dificultad   # mide qué tan difícil es cada nivel, con jugadores simulados
npm run calibrar -- experto       # elige el programa de salida de cada tablero de un modo; con nivel y versión, solo ese: experto 13 C
```

## Organización

- `js/engine`: reglas, mapas y niveles. No sabe nada de la pantalla.
- `js/ui`: tablero, trenes, paisajes, inicio y pantallas entre niveles.
- `js/audio/mechanics.js`: los sonidos de las seis mecánicas, un bloque con título para cada una (tabla más abajo).
- `js/audio`: música, efectos y sonidos de locomotora. Las muestras de `samples` se mezclan con los efectos sintetizados según el paisaje y el clima. Se guardan para jugar sin conexión. Las ruedas siguen la distancia recorrida y la posición del tren en `rails.js`. El menú y la pausa permiten ajustar música, trenes y ambiente.
- `js/app`: une todo, guarda los récords.
- `tests`: pruebas, y un jugador automático (`robot.js`).

## Cambiar niveles

Son 135 tableros: 15 niveles por modo con tres versiones cada uno (A, B y C), y ninguno se repite, ni dado vuelta. Se dibujan con texto: `T` túnel, `o` estación, `├ ┤ ┬ ┴` desvíos.

- `js/engine/levels.js`: la versión A de Normal, los modos (trenes, velocidad, tiempo para decidir) y las reglas de cada mecánica.
- `js/engine/versions.js`: las versiones B y C de Normal.
- `js/engine/boards-dificil.js` y `js/engine/boards-experto.js`: los de Difícil y Experto.

Cada tablero dice qué trae, en casillas `[x, y]`: `shop` el taller, `second` el segundo taller, `signal` el semáforo (en Normal está siempre desde el 7), `swap` el desvío de las estaciones conectadas, `turns` los de las que se turnan, `link` los dos desvíos unidos y `rescue` los lugares donde puede quedar alguien.

En cada partida nueva toca una versión que no haya salido en las últimas. Para pedir una: `?prueba&version=C`. Con `?prueba` la partida queda visible en `window.partida`.

Cada tablero está programado entero: colores, orden de salida, momentos de calma y de esfuerzo, trenes que se pintan, cambios de estación y rescates. Siempre es igual. Después de tocar un mapa o un número hay que correr `npm run calibrar` y copiar el `program` que entrega.

Los nombres de los niveles son distintos en cada modo: los de Normal están en `MAPS` y los otros en `NAMES`, en `js/engine/levels.js`.

El túnel está siempre en el mismo lugar (a la izquierda, al centro; arriba si la pantalla es vertical) y lo que cambia son las vías.

## Colores

Hay diez colores además del negro, y dos más (lima y lila) que se desbloquean con logros. En cada nivel se sortean cuatro (`js/engine/colors.js`), casi siempre distintos de los del nivel anterior, y nunca se repiten en un tablero. Solo cambia cómo se ve: los trenes salen en el mismo orden y al mismo ritmo, así que la dificultad es la misma.

Los que se parecen no van juntos (`ALIKE`): los de un tablero se distinguen al menos tanto como los cuatro de antes (rojo, azul, amarillo y verde), también con daltonismo rojo-verde. Lo mide `tests/colores.test.js`. Tampoco sale un color que se confunda con algo del tablero: turquesa con la barra de los desvíos unidos, morado con el marco de las estaciones conectadas, ni celeste o turquesa con la estación cerrada.

Los colores de la vía también cambian: hay siete combinaciones, y seis más que se desbloquean, de balasto, durmientes y rieles (`js/ui/track-paint.js`), todas apagadas para que resalten los trenes y las estaciones. En cada nivel se sortea una, distinta de la anterior, entre las que no se pierden en el suelo de ese paisaje. Lo mide `tests/vias.test.js`.

## Logros

Son 46, en `js/engine/awards.js`: qué hay que hacer, qué medalla dan y qué premio. Veinte desbloquean un diseño: seis vías (`TRACKS` en `js/ui/track-paint.js`), seis locomotoras (`LOCOS` en `js/ui/train-view.js`), seis estaciones (`HOUSES` en `js/ui/buildings.js`) y dos colores (`EXTRA` en `js/engine/colors.js`). En cada nivel se sortea un diseño entre los de siempre y los desbloqueados; uno recién ganado sale primero. Nunca cambian la dificultad, y la locomotora y la estación siguen siendo enteras de su color.

Cada logro se calcula con lo guardado en el aparato, así que quien ya jugaba recibe los que se pueden comprobar. Lo que se cuenta en cada nivel está en `saveDeeds` (`js/app/storage.js`). Para ver un diseño: `?prueba&via=nieve&tren=real&estacion=gala`.

## Viaje del día

Tres niveles del modo elegido, uno de cada tercio de la torre, con 5 vidas para los tres. Salen de la fecha (`js/engine/daily.js`), así que a todos les tocan los mismos sin necesitar servidor. No cuenta como subida ni cambia los récords de la torre. Queda el mejor resultado de cada día.

## Clima

Hay quince climas y el cielo despejado: sol, lluvia, tormenta, granizo, arcoíris, nubes que pasan, viento con hojas, pétalos, nieve, ventisca, niebla, viento de arena, ceniza, estrellas fugaces y aurora. Cada partida pasa por tres, sorteados entre los que calzan con el lugar (`skiesOf` en `js/ui/landscapes.js`). Quedan siempre por debajo de las vías, así no tiñen ni tapan los trenes, los desvíos ni la gente. El sonido los acompaña.

## Dificultad

`js/engine/fair.js` calcula, para cada tablero, qué toques hacen falta y cuánto rato hay para cada uno. No se acepta ninguno que pida decidir más rápido de lo que promete su nivel (`calm`), que no se pueda ganar sin usar el semáforo o que, desde el nivel 4, deje más de 5 segundos sin nada que tocar.

Además se simulan subidas completas con tres personas de mentira (`PEOPLE` en `tests/robot.js`), hechas con mediciones de personas de verdad:

- Ver y elegir: 274 ms para reaccionar a una sola cosa y 475 para elegir entre cuatro ([Deary, Liewald y Nissan, 2011](https://www.doi.org/10.3758/S13428-010-0024-1)). Con la edad se demora más: 472 ms a los 18-24 años y 590 a los 59-65 ([Woods y otros, 2015](https://pmc.ncbi.nlm.nih.gov/articles/PMC4407573)).
- Mover el dedo: 148 ms, y 105 más por cada bit de dificultad, según la distancia y el tamaño de lo que se toca ([Bi, Li y Zhai, 2013](https://research.google/pubs/ffitts-law-modeling-finger-touch-with-fitts-law/)).
- Atención: se siguen unos 4 objetos a la vez, y 4,6 quienes juegan seguido; después de atender algo cuesta notar lo siguiente por 0,41 s, y 0,30 quienes juegan ([Dye y Bavelier, 2009](https://pmc.ncbi.nlm.nih.gov/articles/PMC2824025)).

Cuánto más rápida que el promedio es la persona experta, cuánto se distrae y cuánto se adelanta son estimaciones nuestras.

La meta es que quien juega el modo pensado para él lo termine más o menos la mitad de las veces. Con 200 subidas simuladas por casilla:

| Termina la torre | Normal | Difícil | Experto |
|---|---|---|---|
| Jugador tranquilo | 42 % | 0 % | |
| Buen jugador | 99 % | 51 % | 0 % |
| Jugador experto | | 100 % | 45 % |

## Sonidos de las mecánicas

Todos en `js/audio/mechanics.js`.

| Mecánica | Sonidos |
|---|---|
| Taller | `paintGate`, `paintSpray`, `paint` |
| Semáforo | `brake`, `green`, `charged`, `refuse` |
| Estaciones conectadas | `swap` |
| Doble taller | `paintSecond` |
| Rescate | `rescueCall`, `rescueSaved`, `ghostEnter`, `ghostArrive` |
| Desvíos unidos | `linkedSwitch` |

### Audio y fluidez en la versión 2.3

Cada partida combina un fondo del lugar con sus tres climas. El cielo despejado deja solo el lugar. La niebla costera tiene una bocina lejana y la del interior usa viento filtrado. Los rescates se oyen hacia el lado correspondiente del tablero. La música de cada nivel tiene una segunda frase y un puente con arpegios.

El juego prepara hasta dos muestras a la vez y conserva las del paisaje actual. Si dos intervalos consecutivos de un segundo quedan por debajo de 32 cuadros por segundo, reduce partículas y movimiento decorativo hasta el final de ese nivel. Los avisos, los trenes y los controles permanecen activos.

En pantallas táctiles de alta densidad se dibujan menos partículas, una sola capa móvil de nubes y rayos solares estáticos. La pausa y las explicaciones detienen el ciclo de dibujo y las animaciones CSS del tablero.

### Música prerenderizada en la versión 2.4

Los 15 archivos de `js/audio/music/` ocupan unos 10,7 MB y se guardan con el resto del juego para jugar sin conexión. El reproductor decodifica solo el tema en uso. Cada archivo tiene la introducción, una vuelta y otra con cambio de solista. El reloj de audio programa las entradas, los ecos y la batería de los últimos trenes. Si falla la lectura, la partitura sigue disponible para tocarla en vivo.

En equipos táctiles dos reflejos estéreo cortos sustituyen la reverberación por convolución. Los avisos urgentes reducen brevemente la música, independientemente de la acción del semáforo y de los controles de volumen.

Para regenerar las grabaciones después de editar las partituras, se necesitan Python con Playwright, Chromium y FFmpeg. Inicia `npm start` y ejecuta `python3 herramientas/musica.py` desde la raíz en otra terminal. Luego ejecuta `npm run version-pwa` y `node --test tests/music.test.js tests/pwa.test.js`. Si Chromium está en otra ruta, indica el ejecutable en `CHROMIUM`.
