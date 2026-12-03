# Encargada de servir la carpeta web y de mandar/recibir jugadas al navegador.
# Las reglas las decide motor_juego.py; la historia sale de historia.py.

import errno
import json
import os
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Lock
import webbrowser

import historia
import niveles
from motor_juego import JuegoHanoi

CARPETA_WEB = Path(__file__).resolve().parent / "web"
PUERTO = 8765
NOMBRES_TORRES = {"1": "Origen", "2": "Auxiliar", "3": "Destino"}


class Sesion:
    # Encargada de guardar cómo va UNA partida: mapa, diálogo, tablero y capítulos abiertos.
    def __init__(self):
        self.historia = historia.Historia()
        self.resumen = {}
        self.epilogo_leido = False
        self.nivel_desbloqueado = 1
        self.abrir_nivel(1)
        self.pantalla = "mapa"

    def abrir_nivel(self, nivel):
        # Encargada de pedir la ficha a niveles.py y armar un tablero nuevo.
        self.nivel_actual = nivel
        self.datos = niveles.obtener_datos_nivel(nivel)
        self.juego = JuegoHanoi(self.datos["num_discos"], self.datos["limite_movimientos"])
        self.pantalla = "juego"
        self.mensaje = ""
        self.error = False
        self.paso = 0

    def snapshot(self):
        # Encargada de armar el paquete que la web necesita para dibujar.
        return {
            "pantalla": self.pantalla, "mensaje": self.mensaje, "error": self.error,
            "nivel_actual": self.nivel_actual, "nivel_desbloqueado": self.nivel_desbloqueado,
            "completados": sorted(self.historia.completados), "mundos": historia.MUNDOS,
            "datos": self.datos, "resumen": self.resumen, "paso": self.paso,
            "dialogos": historia.DIALOGOS[6 if self.pantalla == "epilogo" else self.nivel_actual],
            "epilogo_pendiente": 5 in self.historia.completados and not self.epilogo_leido,
            "torres": {k: list(v) for k, v in self.juego.torres.items()},
            "movimientos_realizados": self.juego.movimientos_realizados,
            "movimientos_restantes": self.juego.movimientos_restantes,
            "guia": historia.GUIAS[self.nivel_actual],
        }

    def avisar(self, mensaje):
        # Encargada de dejar un aviso de error para la barra de instrucciones.
        self.mensaje = mensaje
        self.error = True

    def volver_mapa(self):
        self.pantalla = "mapa"
        self.mensaje = ""
        self.error = False

    def elegir_nivel(self, nivel):
        # Encargada de entrar a un capítulo. Rechaza números raros o pilares aún cerrados.
        if type(nivel) is not int or nivel not in historia.MUNDOS:
            self.avisar("Ese capítulo no existe.")
        elif nivel > self.nivel_desbloqueado:
            self.avisar("Restaura el pilar anterior para abrir este capítulo.")
        else:
            self.abrir_nivel(nivel)
            self.pantalla = "historia"

    def mover(self, origen, destino, disco=None):
        # Encargada de mandar el arrastre a motor_juego.py y actualizar victoria/derrota.
        if self.pantalla != "juego":
            return
        torre = self.juego.torres.get(str(origen))
        if disco is not None and torre and disco != torre[-1]:
            self.avisar("Solo puedes mover el disco superior.")
            return
        exito, mensaje = self.juego.mover_disco(origen, destino)
        self.mensaje = mensaje.removeprefix("Movimiento invalido: ").replace("vacia", "vacía")
        self.error = not exito
        if not exito:
            return
        pieza = self.juego.torres[str(destino)][-1]
        self.mensaje = f"Disco {pieza} de {NOMBRES_TORRES[str(origen)]} a {NOMBRES_TORRES[str(destino)]}."
        estado = self.juego.estado_partida()
        if estado == "victoria":
            self.resumen = {"Pilar": historia.MUNDOS[self.nivel_actual]["titulo"],
                            "Discos": self.juego.num_discos, "Movimientos": self.juego.movimientos_realizados,
                            "Mínimo teórico": self.datos["minimo_teorico"]}
            self.historia.desbloquear_por_nivel(self.nivel_actual)
            siguiente = niveles.obtener_siguiente_nivel(self.nivel_actual)
            self.nivel_desbloqueado = max(self.nivel_desbloqueado, siguiente or self.nivel_actual)
        if estado in ("victoria", "derrota"):
            self.pantalla = estado

    def reiniciar(self):
        # Encargada de devolver los discos al origen. No se puede desde victoria o el mapa.
        if self.pantalla not in ("juego", "derrota"):
            return
        self.juego.reiniciar_partida()
        self.pantalla = "juego"
        self.error = False
        self.mensaje = "Tablero reiniciado. Los discos vuelven al origen."

    def continuar(self):
        # Encargada de pasar la conversación o abrir el epílogo.
        if self.pantalla == "mapa" and 5 in self.historia.completados and not self.epilogo_leido:
            self.pantalla = "epilogo"
            self.paso = 0
        elif self.pantalla in ("historia", "epilogo"):
            capitulo = 6 if self.pantalla == "epilogo" else self.nivel_actual
            if self.paso + 1 < len(historia.DIALOGOS[capitulo]):
                self.paso += 1
            elif capitulo == 6:
                self.epilogo_leido = True
                self.pantalla = "mapa"
            else:
                self.pantalla = "juego"


class Manejador(SimpleHTTPRequestHandler):
    # Encargada de entregar HTML/CSS/JS y de leer las acciones /api/...
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(CARPETA_WEB), **kwargs)

    def log_message(self, formato, *args):
        pass

    def do_GET(self):
        # Encargada de mandar el estado actual o un archivo de la carpeta web.
        if self.path.split("?")[0] == "/api/estado":
            with self.server.candado:
                self.enviar_json(self.server.sesion.snapshot())
        else:
            super().do_GET()

    def do_POST(self):
        # Encargada de recibir un clic o un movimiento. Rechaza textos que no sean JSON válido.
        try:
            largo = int(self.headers.get("Content-Length", 0))
            if not 0 <= largo <= 4096:
                raise ValueError
            datos = json.loads(self.rfile.read(largo) or b"{}")
            if not isinstance(datos, dict):
                raise ValueError
        except (ValueError, UnicodeError):
            self.enviar_json({"error": "Se esperaba una acción de juego."}, 400)
            return

        with self.server.candado:
            sesion = self.server.sesion
            if self.path == "/api/mapa":
                sesion.volver_mapa()
            elif self.path == "/api/nivel":
                sesion.elegir_nivel(datos.get("nivel"))
            elif self.path == "/api/mover":
                sesion.mover(datos.get("origen"), datos.get("destino"), datos.get("disco"))
            elif self.path == "/api/reiniciar":
                sesion.reiniciar()
            elif self.path == "/api/continuar":
                sesion.continuar()
            else:
                self.enviar_json({"error": "Acción desconocida."}, 404)
                return
            self.enviar_json(sesion.snapshot())

    def enviar_json(self, datos, codigo=200):
        # Encargada de devolver el paquete al navegador.
        cuerpo = json.dumps(datos, ensure_ascii=False).encode("utf-8")
        self.send_response(codigo)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Cache-Control", "no-store")
        self.send_header("Content-Length", str(len(cuerpo)))
        self.end_headers()
        self.wfile.write(cuerpo)


class ServidorLocal(ThreadingHTTPServer):
    # En Windows no se reutiliza el puerto, para no mezclar dos partidas.
    allow_reuse_address = os.name != "nt"


def crear_servidor(puerto=None, host=None):
    # Encargada de encender el servidor. En la nube usa PORT; en la PC usa 8765.
    publico = "PORT" in os.environ
    if puerto is None:
        puerto = int(os.environ.get("PORT", PUERTO))
    if host is None:
        host = "0.0.0.0" if publico else "127.0.0.1"
    servidor = ServidorLocal((host, puerto), Manejador)
    servidor.sesion = Sesion()
    servidor.candado = Lock()
    return servidor


def iniciar():
    # Encargada de abrir el juego. Si el puerto 8765 está ocupado, busca otro.
    publico = "PORT" in os.environ
    try:
        servidor = crear_servidor()
    except OSError as error:
        if publico or error.errno != errno.EADDRINUSE:
            raise
        servidor = crear_servidor(0)
    with servidor:
        visible = "0.0.0.0" if publico else "127.0.0.1"
        url = f"http://{visible}:{servidor.server_port}/"
        print(f"Pilares del Reino en {url}  (Ctrl+C para cerrar)")
        if not publico:
            webbrowser.open(f"http://127.0.0.1:{servidor.server_port}/")
        try:
            servidor.serve_forever()
        except KeyboardInterrupt:
            print("Juego cerrado.")
