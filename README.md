# Pilares del Reino

Juego de las Torres de Hanói para la asignatura Manejo y Estructura de Datos. Una viajera despierta a Ladrillo en el Bosque Escondido. Para despertar a los demás habitantes de piedra, deberá reconstruir los pilares de cinco regiones.

## Ejecutar el juego

Desde la carpeta que contiene `main.py`, con Python 3.9 o posterior, ejecuta

```sh
python main.py
```

El programa abre el juego en el navegador y muestra su dirección local en la terminal. Las ilustraciones, la tipografía y los scripts se sirven desde el proyecto. La aplicación funciona sin conexión a internet y usa la biblioteca estándar de Python. Usa Ctrl+C en la terminal para cerrar el servidor. La partida se conserva mientras el servidor esté abierto, incluso si se recarga la página.

El juego también está desplegado como servicio web en Render (ver `render.yaml`). Al detectar la variable `PORT` del entorno, el mismo `main.py` escucha en `0.0.0.0` y no intenta abrir un navegador.

## Jugar

Tras la pantalla de carga —que precarga imágenes, fuente y estado con una barra de progreso— aparece el mapa del reino, una panorámica que se recorre arrastrando horizontalmente. Selecciona el Bosque Escondido y pulsa **Comenzar historia**. Avanza por la conversación de la viajera con Ladrillo para entrar al tablero; con el botón **Anterior** puedes releer el diálogo previo y con **Volver al mapa** regresas al atlas en cualquier momento. Arrastra el disco superior al poste de la derecha, marcado con una estrella. Con teclado, usa Tab para enfocar un poste y Enter o Espacio para recoger y soltar. Escape cancela la selección.

El bosque empieza con tres discos y movimientos ilimitados. Cada capítulo agrega automáticamente un disco. Al ganar, Python prepara un diccionario con el pilar, los discos, los movimientos realizados y el mínimo teórico. Vuelve al mapa y pulsa **Continuar historia** para abrir el siguiente episodio. Una derrota permite reintentar o volver al mapa.

Los botones dentro de la imagen permiten activar la pantalla completa, configurar los efectos de sonido, volver al mapa y reiniciar el nivel. La preferencia de audio se guarda en el navegador. Ladrillo explica las reglas en el prólogo y su manual **Cómo jugar** se desbloquea tras ganar el bosque.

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
| [interfaz.py](interfaz.py) | `Sesion` coordina el mapa, los diálogos, el movimiento, reinicio, victoria, derrota y continuación. El servidor entrega el tablero y recibe las acciones del navegador; detecta el puerto de la nube cuando corre desplegado. |
| [index.html](web/index.html) | Cascarón de la página con la pantalla de carga, el contenedor `#app`, las ventanas modales y el anuncio para lectores de pantalla. |
| [juego.js](web/js/juego.js) | Pide el estado por la API, decide y dibuja cada vista, interpreta el arrastre y el teclado, y anima la pantalla de carga mientras precarga los recursos. |
| [campana.js](web/js/campana.js) | Pinta el mapa panorámico arrastrable y las escenas de diálogo con máquina de escribir; sintetiza todo el audio con WebAudio. |
| [arte.js](web/js/arte.js) | Dibuja los iconos, plataformas y discos pixel art por código en un canvas y los entrega como dataURL. |
| [estilo.css](web/css/estilo.css) | Toda la presentación: paleta, overlays sobre las imágenes, animaciones y diseño adaptable. |
| [main.py](main.py) | Inicia el servidor y abre el navegador. |
| [render.yaml](render.yaml) y [requirements.txt](requirements.txt) | Configuran el despliegue del juego como servicio web en Render. |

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
| <img src="evidencias/mapa-00.png" alt="Mapa inicial" width="320"><br>[Mapa inicial](evidencias/mapa-00.png) | Solo el bosque está disponible. |
| <img src="evidencias/Inicio%2000.png" alt="Primer diálogo" width="320"><br>[Primer diálogo](evidencias/Inicio%2000.png) | La viajera encuentra el reino antes de despertar a Ladrillo. |
| <img src="evidencias/bosque-01.png" alt="Inicio" width="320"><br>[Inicio](evidencias/bosque-01.png) | Tres discos en origen, cero movimientos y movimientos ilimitados. |
| <img src="evidencias/movimiento-valido-02.png" alt="Arrastre válido" width="320"><br>[Arrastre válido](evidencias/movimiento-valido-02.png) | El disco 1 pasa de Origen a Destino. El contador sube a uno. |
| <img src="evidencias/movimiento-imvalido-03.png" alt="Arrastre inválido" width="320"><br>[Arrastre inválido](evidencias/movimiento-imvalido-03.png) | Se intenta colocar el disco 2 sobre el 1. El mensaje explica el rechazo y el contador sigue en uno. |
| <img src="evidencias/reinicio-04.png" alt="Reinicio" width="320"><br>[Reinicio](evidencias/reinicio-04.png) | Los tres discos vuelven al origen y el contador vuelve a cero. |
| <img src="evidencias/victoria-05.png" alt="Victoria" width="320"><br>[Victoria](evidencias/victoria-05.png) | Los tres discos llegan al destino con éxito. |
| <img src="evidencias/minas-06.png" alt="Continuación" width="320"><br>[Continuación](evidencias/minas-06.png) | Tras volver al mapa y continuar la historia se abre Minas de Cristal con cuatro discos y veinte movimientos disponibles. |
| <img src="evidencias/derrota-07.png" alt="Derrota" width="320"><br>[Derrota](evidencias/derrota-07.png) | Se agota el límite de las minas. «Continuar» permite intentarlo de nuevo. |
| <img src="evidencias/vista-movil-08.jpeg" alt="Vista móvil" width="180"><br>[Vista móvil](evidencias/vista-movil-08.jpeg) | Las tres torres caben en una pantalla de 390 píxeles de ancho. |


<details>
<summary>Arte del bosque y de la viajera</summary>

El [santuario](web/img/santuario.png) y la [viajera](web/img/viajera.png) se prepararon con la herramienta integrada de generación de imágenes. El tablero, las plataformas, los discos y Ladrillo se dibujan en una cuadrícula de píxeles. Los cinco [escenarios de la campaña](web/img/pixel/) y la vista inicial del reino se dibujaron con la herramienta integrada de generación de imágenes. La indicación fue componer seis panoramas con siluetas sencillas, contornos escalonados, pocos tonos por objeto y fondos despejados para el tablero.

<img src="web/img/santuario.png" alt="Santuario del bosque" width="360"> <img src="web/img/viajera.png" alt="La viajera" width="140">

El [mapa](web/img/pixel/mapa.png) se creó con la herramienta integrada de generación de imágenes. La ilustración muestra cinco islas conectadas por piedras bajo un cielo violeta con luna creciente. Cada isla lleva un hito de su capítulo.

<img src="web/img/pixel/mapa.png" alt="Mapa del reino con las cinco islas" width="640">

</details>
