# Encargada de las reglas de Hanói: movimientos, victoria y derrota.
# Recibe pedidos de interfaz.py y usa las pilas de pila.py.

import pila


class JuegoHanoi:
    def __init__(self, num_discos, limite_movimientos=None):
        # Encargada de armar el tablero: 3 torres y los discos en la torre 1.
        if num_discos < 1:
            raise ValueError("El numero de discos debe ser al menos 1")

        self.num_discos = num_discos
        self.movimientos_realizados = 0
        self.limite_movimientos = limite_movimientos  # Se guarda para poder reiniciar igual
        self.movimientos_restantes = limite_movimientos  # None = movimientos ilimitados

        self.torres = {
            "1": pila.crear_pila(),  # Origen (aquí empiezan los discos)
            "2": pila.crear_pila(),  # Auxiliar (apoyo)
            "3": pila.crear_pila()   # Destino (aquí hay que reunirlos)
        }

        # Disco grande abajo, chico arriba (ej. 3, 2, 1).
        for disco in range(num_discos, 0, -1):
            pila.push(self.torres["1"], disco)

    def mover_disco(self, origen, destino):
        # Encargada de intentar un movimiento. Si algo está mal, no mueve nada.
        origen = str(origen)
        destino = str(destino)

        if self.verificar_victoria():
            return False, "La partida ya termino: todos los discos estan en la torre destino."
        if self.verificar_derrota():
            return False, "La partida ya termino: se agotaron los movimientos."

        if origen not in self.torres or destino not in self.torres:
            return False, "Error: Debes elegir torres validas (1, 2 o 3)."

        if origen == destino:
            return False, "Movimiento invalido: La torre de origen y destino son la misma."

        torre_origen = self.torres[origen]
        torre_destino = self.torres[destino]

        if pila.is_empty(torre_origen):
            return False, f"Movimiento invalido: La torre {origen} esta vacia."

        disco_a_mover = pila.peek(torre_origen)
        disco_destino = pila.peek(torre_destino)

        # Regla de Hanói: un disco grande no puede ir sobre uno más chico.
        if disco_destino is not None and disco_a_mover > disco_destino:
            return False, f"Movimiento invalido: No puedes poner el disco {disco_a_mover} sobre el disco {disco_destino}."

        disco = pila.pop(torre_origen)
        pila.push(torre_destino, disco)

        self.movimientos_realizados += 1
        if self.movimientos_restantes is not None:
            self.movimientos_restantes -= 1

        return True, f"Disco {disco} movido de la torre {origen} a la {destino}."

    def verificar_victoria(self):
        # Encargada de revisar si todos los discos ya están en la torre 3.
        return pila.size(self.torres["3"]) == self.num_discos

    def verificar_derrota(self):
        # Encargada de revisar si se acabaron los movimientos (nivel 1 nunca pierde así).
        if self.movimientos_restantes is None:
            return False
        return self.movimientos_restantes <= 0 and not self.verificar_victoria()

    def estado_partida(self):
        # Encargada de decir cómo va la partida: victoria, derrota o jugando.
        if self.verificar_victoria():
            return "victoria"
        if self.verificar_derrota():
            return "derrota"
        return "jugando"

    def reiniciar_partida(self, limite_movimientos=None):
        # Encargada de volver el tablero al inicio del nivel.
        if limite_movimientos is None:
            limite_movimientos = self.limite_movimientos
        self.__init__(self.num_discos, limite_movimientos)


# Prueba rápida: python motor_juego.py
if __name__ == "__main__":
    juego = JuegoHanoi(num_discos=3, limite_movimientos=10)
    print("Torres iniciales:", juego.torres)

    exito, mensaje = juego.mover_disco("1", "3")
    print(mensaje)

    exito, mensaje = juego.mover_disco("1", "3")
    print(mensaje)

    print("Torres despues de pruebas:", juego.torres)
    print("Movimientos restantes:", juego.movimientos_restantes)
