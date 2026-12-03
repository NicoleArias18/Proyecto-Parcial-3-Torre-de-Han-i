# Encargada de las torres: cada torre es una pila (el último disco que entra es el primero que sale).
# motor_juego.py usa estas funciones para poner, quitar y mirar discos.

def crear_pila():
    # Encargada de devolver una torre vacía.
    return []


def is_empty(pila):
    # Encargada de decir si la torre no tiene discos.
    return len(pila) == 0


def push(pila, disco):
    # Encargada de colocar un disco arriba de la torre.
    pila.append(disco)


def pop(pila):
    # Encargada de sacar el disco de arriba. Si la torre está vacía, no hace nada.
    if is_empty(pila):
        return None
    return pila.pop()


def peek(pila):
    # Encargada de mirar el disco de arriba sin quitarlo. Vacía = no hay disco.
    if is_empty(pila):
        return None
    return pila[-1]


def size(pila):
    # Encargada de contar cuántos discos hay en la torre.
    return len(pila)


# Prueba rápida: python pila.py
if __name__ == "__main__":
    torre_prueba = crear_pila()
    push(torre_prueba, 3)
    push(torre_prueba, 2)
    push(torre_prueba, 1)

    print("Torre inicial:", torre_prueba)
    print("Disco en la cima", peek(torre_prueba))
    print("sacando disco:", pop(torre_prueba))
    print("Torre actual:", torre_prueba)
    print("Cantidad de discos:", size(torre_prueba))
