# Encargada de comprobar que la campaña sigue las reglas. Ejecutar: python -m unittest

import unittest

from interfaz import Sesion
from motor_juego import JuegoHanoi


def solucion(n, origen=1, destino=3, auxiliar=2):
    # Encargada de armar la ruta más corta para las pruebas.
    if n:
        yield from solucion(n - 1, origen, auxiliar, destino)
        yield origen, destino
        yield from solucion(n - 1, auxiliar, destino, origen)


def entrar(sesion, nivel):
    # Encargada de saltar el diálogo y dejar el tablero listo.
    sesion.elegir_nivel(nivel)
    while sesion.pantalla == "historia":
        sesion.continuar()


class PruebasAventura(unittest.TestCase):
    def test_movimiento_valido_invalido_y_reinicio(self):
        # Un movimiento bueno se queda; los inválidos no cambian el tablero.
        sesion = Sesion()
        entrar(sesion, 1)
        sesion.mover(1, 3, 1)
        antes = sesion.snapshot()
        self.assertEqual(antes["torres"], {"1": [3, 2], "2": [], "3": [1]})
        self.assertEqual(antes["movimientos_realizados"], 1)
        for origen, destino, disco in [(1, 3, 2), (1, 1, 2), (1, 2, 3), (2, 3, None)]:
            with self.subTest(origen=origen, destino=destino, disco=disco):
                sesion.mover(origen, destino, disco)
                self.assertTrue(sesion.error)
                self.assertEqual(sesion.snapshot()["torres"], antes["torres"])
                self.assertEqual(sesion.juego.movimientos_realizados, 1)
        sesion.reiniciar()
        self.assertEqual(sesion.juego.movimientos_realizados, 0)
        self.assertEqual(sesion.juego.torres["1"], [3, 2, 1])

    def test_mapa_y_prologo(self):
        # El capítulo 2 empieza cerrado; en historia no se pueden mover discos.
        sesion = Sesion()
        self.assertEqual(sesion.pantalla, "mapa")
        sesion.elegir_nivel(2)
        self.assertEqual(sesion.pantalla, "mapa")
        sesion.elegir_nivel(1)
        self.assertEqual(sesion.pantalla, "historia")
        sesion.mover(1, 3)
        self.assertEqual(sesion.juego.movimientos_realizados, 0)
        sesion.continuar()
        self.assertEqual(sesion.paso, 1)

    def test_campana_y_epilogo(self):
        # Gana los 5 pilares por la ruta mínima y luego lee el epílogo.
        sesion = Sesion()
        for nivel in range(1, 6):
            entrar(sesion, nivel)
            n = nivel + 2
            self.assertEqual(sesion.juego.num_discos, n)
            for origen, destino in solucion(n):
                sesion.mover(origen, destino)
            self.assertEqual(sesion.pantalla, "victoria")
            self.assertEqual(sesion.resumen["Movimientos"], 2**n - 1)
            self.assertEqual(sesion.resumen["Mínimo teórico"], 2**n - 1)
            sesion.volver_mapa()
        self.assertTrue(sesion.snapshot()["epilogo_pendiente"])
        sesion.continuar()
        self.assertEqual(sesion.pantalla, "epilogo")
        while sesion.pantalla == "epilogo":
            sesion.continuar()
        self.assertEqual(sesion.pantalla, "mapa")
        self.assertFalse(sesion.snapshot()["epilogo_pendiente"])

    def test_derrota_y_reintento_con_limite(self):
        # Gasta el límite del capítulo 2 y comprueba que reiniciar no borra el pilar 1.
        sesion = Sesion()
        entrar(sesion, 1)
        for origen, destino in solucion(3):
            sesion.mover(origen, destino)
        sesion.volver_mapa()
        entrar(sesion, 2)
        for _ in range(10):
            sesion.mover(1, 2)
            sesion.mover(2, 1)
        self.assertEqual(sesion.pantalla, "derrota")
        sesion.reiniciar()
        self.assertEqual(sesion.nivel_actual, 2)
        self.assertEqual(sesion.juego.movimientos_restantes, 20)
        self.assertEqual(sesion.juego.movimientos_realizados, 0)
        self.assertEqual(sesion.historia.completados, {1})

    def test_victoria_en_el_ultimo_movimiento_disponible(self):
        # Si ganas justo al gastar el último movimiento, cuenta como victoria.
        juego = JuegoHanoi(3, limite_movimientos=7)
        for origen, destino in solucion(3):
            juego.mover_disco(origen, destino)
        self.assertEqual(juego.movimientos_restantes, 0)
        self.assertEqual(juego.estado_partida(), "victoria")


if __name__ == "__main__":
    unittest.main()
