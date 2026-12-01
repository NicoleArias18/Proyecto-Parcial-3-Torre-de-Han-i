"""Comprobaciones reproducibles de la campaña. Ejecutar con python -m unittest."""

import unittest

from interfaz import Sesion
from motor_juego import JuegoHanoi


def solucion(n, origen=1, destino=3, auxiliar=2):
    """Genera la ruta mínima para las pruebas de cada cantidad de discos."""
    if n:
        yield from solucion(n - 1, origen, auxiliar, destino)
        yield origen, destino
        yield from solucion(n - 1, auxiliar, destino, origen)


def entrar(sesion, nivel):
    sesion.elegir_nivel(nivel)
    while sesion.pantalla == "historia":
        sesion.continuar()


class PruebasAventura(unittest.TestCase):
    def test_movimiento_valido_invalido_y_reinicio(self):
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
        juego = JuegoHanoi(3, limite_movimientos=7)
        for origen, destino in solucion(3):
            juego.mover_disco(origen, destino)
        self.assertEqual(juego.movimientos_restantes, 0)
        self.assertEqual(juego.estado_partida(), "victoria")


if __name__ == "__main__":
    unittest.main()
