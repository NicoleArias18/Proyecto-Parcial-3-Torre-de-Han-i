# Pilares del Reino

Juego de las Torres de Hanói para la asignatura Manejo y Estructura de Datos. Una viajera despierta a Ladrillo en el Bosque Escondido. Para despertar a los demás habitantes de piedra, deberá reconstruir los pilares de cinco regiones.

## Ejecutar el juego

Desde la carpeta que contiene `main.py`, con Python 3.9 o posterior, ejecuta

```sh
python main.py
```

El programa abre el juego en el navegador y muestra su dirección local en la terminal. Las ilustraciones, la tipografía y los scripts se sirven desde el proyecto. La aplicación funciona sin conexión a internet y usa la biblioteca estándar de Python. Usa Ctrl+C en la terminal para cerrar el servidor. La partida y las crónicas se conservan mientras el servidor esté abierto, incluso si se recarga la página.

## Jugar

Selecciona el Bosque Escondido en el mapa y pulsa **Comenzar historia**. Avanza por la conversación de la viajera con Ladrillo para entrar al tablero. Arrastra el disco superior al poste de la derecha, marcado con una estrella. Con teclado, usa Tab para enfocar un poste y Enter o Espacio para recoger y soltar. Escape cancela la selección.

El bosque empieza con tres discos y movimientos ilimitados. Cada capítulo agrega automáticamente un disco. Al ganar, Python prepara un diccionario con el pilar, los discos, los movimientos realizados y el mínimo teórico. Vuelve al mapa y pulsa **Continuar historia** para abrir el siguiente episodio. Una derrota permite reintentar o volver al mapa.

La barra superior permite activar la pantalla completa y configurar los efectos de sonido. La preferencia de audio se guarda en el navegador. Ladrillo explica las reglas en el prólogo y su manual **Cómo jugar** se desbloquea tras ganar el bosque.

| Capítulo | Discos | Mínimo teórico | Movimientos disponibles |
| --- | ---: | ---: | ---: |
| Bosque Escondido | 3 | 7 | Ilimitados |
| Minas de Cristal | 4 | 15 | 20 |
| Ciudad Celestial | 5 | 31 | 38 |
| Reino Fragmentado | 6 | 63 | 72 |
| Pilares Restaurados | 7 | 127 | 140 |

El epílogo se abre desde el mapa después de restaurar el quinto pilar.

## Funcionamiento técnico

| Archivo | Responsabilidad |
| --- | --- |
| [pila.py](pila.py) | Representa cada torre con una lista en orden de base a cima. `peek` consulta el último elemento. `pop` y `push` retiran o agregan el disco superior. |
| [motor_juego.py](motor_juego.py) | `JuegoHanoi.mover_disco` comprueba que la partida siga activa, que las torres existan y sean distintas, que haya un disco en el origen y que quepa en el destino. Solo entonces mueve la pieza y actualiza los contadores. |
| [niveles.py](niveles.py) | Calcula el mínimo con `2**n - 1` y prepara la cantidad de discos y el límite de cada nivel. |
| [historia.py](historia.py) | Contiene los mundos y los diálogos. `Historia` usa un conjunto para recordar qué pilares se han restaurado y qué recuerdos están disponibles. |
| [interfaz.py](interfaz.py) | `Sesion` coordina el mapa, los diálogos, el movimiento, reinicio, victoria, derrota y continuación. El servidor local entrega el tablero y recibe las acciones del navegador. |
| [juego.js](web/js/juego.js) y [arte.js](web/js/arte.js) | Interpretan el arrastre y el teclado, presentan los mensajes de Python y dibujan las torres, los discos y los personajes. |
| [main.py](main.py) | Inicia el servidor y abre el navegador. |

**Un movimiento, de principio a fin.** Al levantar el disco, la pantalla muestra una copia temporal bajo el puntero. Al soltarlo, el navegador envía el origen, el destino y el número del disco. Python verifica que la pieza siga en la cima y consulta el motor. La interfaz vuelve a dibujar las tres pilas con el estado recibido. La victoria se comprueba antes de la derrota para reconocer una solución que use exactamente el último movimiento disponible.

**Por qué el mínimo es 2ⁿ − 1.** Para pasar el disco mayor al destino hay que apartar los otros n − 1 discos, mover el mayor y colocar los n − 1 encima. De ahí sale la recurrencia T(n) = 2T(n − 1) + 1, con T(0) = 0.

## Pruebas y evidencias

Ejecuta las pruebas desde la misma carpeta que `main.py`.

```sh
python -m unittest -v
```

[Las pruebas de la campaña](test_aventura.py) comprueban el recorrido desde el mapa hasta el epílogo de los cinco capítulos, así como movimientos inválidos, contadores, bloqueos, reinicio, reintento y victoria con el último movimiento disponible.

| Prueba en el navegador | Resultado observado |
| --- | --- |
| [Mapa inicial](evidencias/00-mapa.png) | Solo el bosque está disponible. |
| [Primer diálogo](evidencias/00-conversacion.png) | La viajera encuentra el reino antes de despertar a Ladrillo. |
| [Inicio](evidencias/01-bosque.png) | Tres discos en origen, cero movimientos y mínimo de siete. |
| [Arrastre válido](evidencias/02-movimiento-valido.png) | El disco 1 pasa de Origen a Destino. El contador sube a uno. |
| [Arrastre inválido](evidencias/03-movimiento-invalido.png) | Se intenta colocar el disco 2 sobre el 1. El mensaje explica el rechazo y el contador sigue en uno. |
| [Reinicio](evidencias/04-reinicio.png) | Los tres discos vuelven al origen y el contador vuelve a cero. |
| [Victoria](evidencias/05-victoria.png) | Los tres discos llegan al destino en siete movimientos. |
| [Continuación](evidencias/06-minas.png) | Tras volver al mapa y continuar la historia se abre Minas de Cristal con cuatro discos y veinte movimientos disponibles. |
| [Derrota](evidencias/07-derrota.png) | Se agota el límite de las minas. «Continuar» permite intentarlo de nuevo. |
| [Vista móvil](evidencias/08-vista-movil.png) | Las tres torres caben en una pantalla de 390 píxeles de ancho. |

## Guía para la defensa

Un integrante puede mostrar cómo se guarda una torre en una pila. Otro puede seguir un movimiento válido y otro inválido por el motor. El tercero puede explicar el mínimo teórico y las condiciones de victoria y derrota. El cuarto puede demostrar el arrastre, la progresión y los diálogos. El quinto puede ejecutar las pruebas y comparar las capturas con los contadores del tablero.

<details>
<summary>Arte del bosque y de la viajera</summary>

El [santuario](web/img/santuario.png) y la [viajera](web/img/viajera.png) se prepararon con la herramienta integrada de generación de imágenes. El tablero, las plataformas, los discos y Ladrillo se dibujan en una cuadrícula de píxeles. Los cinco [escenarios de la campaña](web/img/pixel/) y la vista inicial del reino se dibujaron con la herramienta integrada de generación de imágenes. La indicación fue componer seis panoramas con siluetas sencillas, contornos escalonados, pocos tonos por objeto y fondos despejados para el tablero.

El [mapa](web/img/pixel/mapa.png) se creó con la herramienta integrada de generación de imágenes. La ilustración muestra cinco islas conectadas por piedras bajo un cielo violeta con luna creciente. Cada isla lleva un hito de su capítulo.

**Indicaciones de arte del santuario.** Santuario de piedra en un bosque esmeralda, con árboles antiguos, helechos, arcos en ruinas y luz dorada entre las hojas. Paisaje panorámico, píxeles escalonados y primer plano despejado para componer las torres durante la partida.

**Indicaciones de arte de la viajera.** Tomar el perfil superior derecho de la referencia. Conservar su pose, el cabello corto, el ojo horizontal, la silueta de la capa y las piernas finas. Dar color al cabello en berenjena, a la capa en lavanda y a la bufanda en dorado. Usar fondo transparente.

</details>
