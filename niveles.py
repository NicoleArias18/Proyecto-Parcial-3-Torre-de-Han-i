# Encargada de la ficha de cada capítulo: cuántos discos y cuál es el límite.
# interfaz.py le pide los datos; motor_juego.py arma el tablero con eso.

def calcular_minimo_teorico(num_discos: int) -> int:
    # Encargada de calcular el mínimo de jugadas: 2^n - 1.
    if num_discos < 1:
        raise ValueError("El número de discos debe ser al menos 1")
    return (2**num_discos) - 1


# Nivel 1 sin límite. Del 2 al 5 hay margen extra sobre el mínimo.
CONFIGURACION_NIVELES = {
    1: {
        "nombre": "Nivel 1 - Tutorial (Modo libre)",
        "num_discos": 3,
        "limite_movimientos": None,
    },
    2: {
        "nombre": "Nivel 2 - Básico",
        "num_discos": 4,
        "limite_movimientos": 20,  # mínimo 15 + margen
    },
    3: {
        "nombre": "Nivel 3 - Intermedio",
        "num_discos": 5,
        "limite_movimientos": 38,  # mínimo 31 + margen
    },
    4: {
        "nombre": "Nivel 4 - Avanzado",
        "num_discos": 6,
        "limite_movimientos": 72,  # mínimo 63 + margen
    },
    5: {
        "nombre": "Nivel 5 - Maestro Hanói",
        "num_discos": 7,
        "limite_movimientos": 140,  # mínimo 127 + margen
    }
}

DISCOS_INICIALES = (2, 3, 4)


def obtener_datos_nivel(nivel: int, discos_iniciales: int = 3) -> dict:
    # Encargada de armar la ficha lista para jugar. Rechaza nivel o discos inválidos.
    if nivel not in CONFIGURACION_NIVELES:
        raise ValueError(f"El nivel {nivel} no existe")

    datos = CONFIGURACION_NIVELES[nivel].copy()
    if discos_iniciales not in DISCOS_INICIALES:
        raise ValueError("Elige entre 2 y 4 discos iniciales.")

    # Si cambian los discos del tutorial, el límite de los otros niveles se ajusta igual.
    minimo_base = calcular_minimo_teorico(datos["num_discos"])
    discos_base_nivel_1 = CONFIGURACION_NIVELES[1]["num_discos"]
    datos["num_discos"] += discos_iniciales - discos_base_nivel_1
    datos["minimo_teorico"] = calcular_minimo_teorico(datos["num_discos"])
    if datos["limite_movimientos"] is not None:
        datos["limite_movimientos"] += datos["minimo_teorico"] - minimo_base
    return datos


def obtener_siguiente_nivel(nivel_actual: int):
    # Encargada de decir cuál capítulo sigue. None = ya no hay más.
    siguiente = nivel_actual + 1
    if siguiente in CONFIGURACION_NIVELES:
        return siguiente
    return None


# Prueba rápida: python niveles.py (recorre los 5 capítulos)
if __name__ == "__main__":
    import motor_juego

    nivel = 1
    while nivel is not None:
        datos = obtener_datos_nivel(nivel)
        juego = motor_juego.JuegoHanoi(
            num_discos=datos["num_discos"],
            limite_movimientos=datos["limite_movimientos"]
        )
        print(
            f"{datos['nombre']} | Discos: {juego.num_discos} | "
            f"Mínimo teórico: {datos['minimo_teorico']} | "
            f"Límite: {juego.movimientos_restantes}"
        )
        nivel = obtener_siguiente_nivel(nivel)
    print("Juego finalizado")
